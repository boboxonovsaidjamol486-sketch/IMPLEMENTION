// M1-SEQ-05 against the real local Supabase database: its auth schema, its roles, the migrations as
// `supabase start` applied them. CI runs this in the end-to-end job. It never resets the database.
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import { auditedTransaction, type Keyring } from "@/lib/audit/writer";
import { verifyChain } from "@/lib/audit/verify";
import type { AuditEvent } from "@/lib/audit/events";

const adminUrl = process.env.STACK_DB_URL;
const writerUrl = process.env.STACK_WRITER_URL;
if (!adminUrl || !writerUrl) throw new Error("STACK_DB_URL and STACK_WRITER_URL are required");
for (const url of [adminUrl, writerUrl]) {
  if (!["127.0.0.1", "localhost"].includes(new URL(url).hostname)) {
    throw new Error("This test only runs against a local database");
  }
}

const stored = JSON.parse(process.env.AUDIT_HMAC_KEYS!) as Record<string, string>;
const ring: Keyring = {
  keys: Object.fromEntries(Object.entries(stored).map(([v, k]) => [v, Buffer.from(k, "base64")])),
  activeVersion: Number(process.env.AUDIT_HMAC_ACTIVE_KEY),
};

const sql = postgres(adminUrl, { max: 4, prepare: false, onnotice: () => {} });
const writer = postgres(writerUrl, { max: 1, prepare: false });
afterAll(async () => {
  await sql.end();
  await writer.end();
});

const newUser = async () => {
  const id = randomUUID();
  const email = `${id}@example.test`;
  await sql`insert into auth.users (id, email) values (${id}, ${email})`;
  return id;
};
const activation = (id: string): AuditEvent => ({
  action: "account.activated",
  actorId: null,
  actorType: "SYSTEM",
  targetId: id,
  previous: { account_status: "PENDING_VERIFICATION" },
  next: { account_status: "ACTIVE", role: "REGISTERED_USER" },
});
const record = (
  targetId: string,
  action: AuditEvent["action"],
  extra: Partial<AuditEvent>,
): AuditEvent => ({ action, actorId: null, actorType: "SYSTEM", targetId, ...extra });
const activate = (id: string, record: AuditEvent) =>
  auditedTransaction(sql, ring, async (tx) => {
    await tx`update public.profiles set account_status = 'ACTIVE' where id = ${id}`;
    return { result: null, events: [record] };
  });

describe("audit binding on the local Supabase database", () => {
  it("commits a matching change and refuses a mismatched or unrecorded one", async () => {
    const id = await newUser();
    await expect(activate(id, activation(randomUUID()))).rejects.toThrow(/matching audit record/);
    await expect(
      sql`update public.profiles set account_status = 'ACTIVE' where id = ${id}`,
    ).rejects.toThrow(/matching audit record/);
    await activate(id, activation(id));
    await expect(sql`delete from public.profiles where id = ${id}`).rejects.toThrow(
      /cannot be deleted/,
    );
  });

  it("keeps one chain under concurrent writers", async () => {
    const ids = await Promise.all(Array.from({ length: 6 }, newUser));
    await Promise.all(ids.map((id) => activate(id, activation(id))));
    expect(await verifyChain(sql, ring.keys)).toMatchObject({ ok: true });
  });

  it("keeps access history fixed and allows one revocation", async () => {
    const id = await newUser();
    await activate(id, activation(id));
    await auditedTransaction(sql, ring, async (tx) => {
      await tx`insert into public.user_roles (user_id, role_id)
               select ${id}, r.id from public.roles r where r.code = 'MODERATOR'`;
      const event = record(id, "role.assigned", { next: { role: "MODERATOR", expires_at: null } });
      return { result: null, events: [event] };
    });
    await expect(sql`delete from public.user_roles where user_id = ${id}`).rejects.toThrow(
      /cannot be deleted/,
    );
    await expect(
      sql`update public.user_roles set reason = 'rewritten' where user_id = ${id}`,
    ).rejects.toThrow(/only the revocation/);
    await auditedTransaction(sql, ring, async (tx) => {
      await tx`update public.user_roles set revoked_at = now(), revoked_by = ${id}
               where user_id = ${id}`;
      const event = record(id, "role.revoked", { previous: { role: "MODERATOR" } });
      return { result: null, events: [event] };
    });
    await expect(
      sql`update public.user_roles set revoked_at = null, revoked_by = null where user_id = ${id}`,
    ).rejects.toThrow(/cannot be undone/);
  });

  it("refuses a second live override from a concurrent transaction", async () => {
    const id = await newUser();
    let waiting = 2;
    let release!: () => void;
    const bothInserted = new Promise<void>((resolve) => (release = resolve));
    const add = () =>
      auditedTransaction(sql, ring, async (tx) => {
        await tx`insert into public.user_permission_overrides
                   (user_id, permission_id, effect, reason, granted_by)
                 select ${id}, p.id, 'DENY', 'stack test', ${id}
                 from public.permissions p where p.code = 'content.publish'`;
        if (--waiting === 0) release();
        await bothInserted;
        const event = record(id, "permission.override_set", {
          next: { permission: "content.publish", effect: "DENY", expires_at: null },
        });
        return { result: null, events: [event] };
      });
    const results = await Promise.allSettled([add(), add()]);
    expect(results.map((r) => r.status).sort()).toEqual(["fulfilled", "rejected"]);
    const [row] = await sql`select count(*)::int as live from public.user_permission_overrides
                            where user_id = ${id} and revoked_at is null`;
    expect(row!.live).toBe(1);
  });

  it("rolls the change back when the record cannot be written", async () => {
    const id = await newUser();
    await sql.unsafe(
      "alter table public.audit_logs add constraint no_writes check (false) not valid",
    );
    try {
      await expect(activate(id, activation(id))).rejects.toThrow(/no_writes/);
    } finally {
      await sql.unsafe("alter table public.audit_logs drop constraint no_writes");
    }
    const [row] = await sql`select account_status from public.profiles where id = ${id}`;
    expect(row!.account_status).toBe("PENDING_VERIFICATION");
  });

  it("is append-only for the writer login and for the table owner", async () => {
    for (const connection of [writer, sql]) {
      for (const statement of [
        "update public.audit_logs set reason = 'x'",
        "delete from public.audit_logs",
        "truncate public.audit_logs",
      ]) {
        await expect(connection.unsafe(statement)).rejects.toThrow(/permission denied|append-only/);
      }
    }
  });

  it("detects a tampered record, then verifies again once it is restored", async () => {
    const edit = async (reason: string | null) => {
      await sql.unsafe("alter table public.audit_logs disable trigger user");
      await sql`update public.audit_logs set reason = ${reason} where sequence_no = 1`;
      await sql.unsafe("alter table public.audit_logs enable trigger user");
    };
    await edit("tampered");
    expect(await verifyChain(sql, ring.keys)).toMatchObject({ ok: false, sequence: 1 });
    await edit(null);
    expect(await verifyChain(sql, ring.keys)).toMatchObject({ ok: true });
  });
});
