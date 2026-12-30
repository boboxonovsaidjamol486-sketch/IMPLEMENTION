// M1-SEQ-05 / M1-AC-04 (TDOC-13 §20.2): records cannot be changed, tampering is detected, and an
// audited change rolls back when its record cannot be written.
import { randomBytes, randomUUID } from "node:crypto";
import postgres from "postgres";
import { beforeEach, describe, expect, it } from "vitest";
import { appendAudit, auditedTransaction, type Keyring } from "@/lib/audit/writer";
import { verifyChain } from "@/lib/audit/verify";
import type { AuditEvent } from "@/lib/audit/events";
import { freshDatabase, type FreshDatabase } from "./fresh-database";

const url = process.env.TEST_DATABASE_URL;
if (!url && process.env.CI === "true") throw new Error("TEST_DATABASE_URL is required in CI");

const keys = { "1": randomBytes(32), "2": randomBytes(32) };
const v1: Keyring = { keys, activeVersion: 1 };
const v2: Keyring = { keys, activeVersion: 2 };

describe.skipIf(!url)("M1-AC-04 audit writer and verifier", () => {
  let db: FreshDatabase;
  let sql: postgres.Sql;

  beforeEach(async () => {
    db = await freshDatabase(url!);
    sql = db.sql;
    return async () => db.drop();
  });

  const newUser = async () => {
    const [row] = await sql`insert into auth.users (email) values ('a@example.test') returning id`;
    return row!.id as string;
  };
  const activated = (id: string, extra: Partial<AuditEvent> = {}): AuditEvent => ({
    action: "account.activated",
    actorId: id,
    actorType: "USER",
    targetId: id,
    previous: { account_status: "PENDING_VERIFICATION" },
    next: { account_status: "ACTIVE", role: "REGISTERED_USER" },
    ...extra,
  });
  const activate = (ring: Keyring, id: string, event: AuditEvent = activated(id)) =>
    auditedTransaction(sql, ring, async (tx) => {
      await tx`update public.profiles set account_status = 'ACTIVE' where id = ${id}`;
      return { result: id, events: [event] };
    });
  const statusOf = async (id: string) => {
    const [row] = await sql`select account_status from public.profiles where id = ${id}`;
    return row!.account_status as string;
  };
  const count = async () => {
    const [row] = await sql`select count(*)::int as n from public.audit_logs`;
    return row!.n as number;
  };
  const chainOf = async (length: number) => {
    for (let i = 0; i < length; i++) await activate(v1, await newUser());
  };
  /** What a database superuser could do: switch the protections off and edit history. */
  const tamper = async (statement: string) => {
    await sql.unsafe("alter table public.audit_logs disable trigger user");
    await sql.unsafe(statement);
    await sql.unsafe("alter table public.audit_logs enable trigger user");
  };

  it("commits the change and its record together, and the chain verifies", async () => {
    const id = await newUser();
    await expect(activate(v1, id)).resolves.toBe(id);
    expect(await statusOf(id)).toBe("ACTIVE");
    await activate(v1, await newUser());
    const result = await verifyChain(sql, keys, undefined, 1);
    expect(result).toMatchObject({ ok: true, records: 2 });
  });

  it("round-trips every stored value, including unusual text and upper-case IDs", async () => {
    const id = await newUser();
    await activate(
      v1,
      id,
      activated(id.toUpperCase(), { reason: 'é \u2028 " \\ 😀', requestId: "r-1" }),
    );
    expect(await verifyChain(sql, keys)).toMatchObject({ ok: true, records: 1 });
  });

  it.each([
    ["the event has an unlisted field", { metadata: { password: "x" } }, v1],
    ["the action is unknown", { action: "account.deleted" }, v1],
    ["the signing key is missing", {}, { keys, activeVersion: 9 }],
    ["the reason is too long", { reason: "x".repeat(501) }, v1],
  ])("rolls the change back when %s", async (_label, extra, ring) => {
    const id = await newUser();
    await expect(
      activate(ring as Keyring, id, activated(id, extra as Partial<AuditEvent>)),
    ).rejects.toThrow();
    expect(await statusOf(id)).toBe("PENDING_VERIFICATION");
    expect(await count()).toBe(0);
  });

  it("rolls the change back when the database refuses the record", async () => {
    const id = await newUser();
    await sql.unsafe(
      "alter table public.audit_logs add constraint no_writes check (false) not valid",
    );
    await expect(activate(v1, id)).rejects.toThrow(/no_writes/);
    expect(await statusOf(id)).toBe("PENDING_VERIFICATION");
  });

  it("rolls back a change whose record describes something else", async () => {
    const id = await newUser();
    await expect(activate(v1, id, activated(randomUUID()))).rejects.toThrow();
    expect(await statusOf(id)).toBe("PENDING_VERIFICATION");
    expect(await count()).toBe(0);
  });

  it("works as the writer login, which cannot change or remove records", async () => {
    const id = await newUser();
    await sql.begin(async (tx) => {
      await tx`set local role wil_audit_writer`;
      await appendAudit(tx, v1, activated(id));
    });
    expect(await count()).toBe(1);
    for (const statement of [
      "update public.audit_logs set action = 'x'",
      "delete from public.audit_logs",
      "truncate public.audit_logs",
      "select * from public.profiles",
    ]) {
      await expect(
        sql.begin(async (tx) => {
          await tx`set local role wil_audit_writer`;
          await tx.unsafe(statement);
        }),
      ).rejects.toThrow(/permission denied/);
    }
  });

  it("lets the verifier login read and nothing else", async () => {
    await chainOf(1);
    const reader = postgres(db.url, { max: 1 });
    try {
      await reader`set role wil_audit_verifier`;
      expect(await verifyChain(reader, keys)).toMatchObject({ ok: true, records: 1 });
      await expect(reader`delete from public.audit_logs`).rejects.toThrow(/permission denied/);
    } finally {
      await reader.end();
    }
  });

  it.each([
    ["an edited field", "update public.audit_logs set reason = 'x' where sequence_no = 2", 2],
    [
      "an edited value",
      `update public.audit_logs set new_value = '{"account_status":"ACTIVE","role":"OWNER"}' where sequence_no = 2`,
      2,
    ],
    ["a removed record", "delete from public.audit_logs where sequence_no = 2", 2],
    [
      "a forged signature",
      "update public.audit_logs set record_hash = repeat('a', 64) where sequence_no = 3",
      3,
    ],
  ])("detects %s", async (_label, statement, sequence) => {
    await chainOf(3);
    await tamper(statement);
    expect(await verifyChain(sql, keys)).toMatchObject({ ok: false, sequence });
  });

  it("detects removal of the newest records only with a checkpoint", async () => {
    await chainOf(3);
    const before = await verifyChain(sql, keys);
    if (!before.ok || !before.head) throw new Error("expected a valid chain");
    await tamper("delete from public.audit_logs where sequence_no = 3");
    expect(await verifyChain(sql, keys)).toMatchObject({ ok: true, records: 2 });
    expect(await verifyChain(sql, keys, before.head)).toMatchObject({ ok: false, sequence: 3 });
  });

  it("stops writing when the newest record does not verify", async () => {
    await chainOf(1);
    await tamper("update public.audit_logs set reason = 'x'");
    const id = await newUser();
    await expect(activate(v1, id)).rejects.toThrow(/does not verify/);
    expect(await statusOf(id)).toBe("PENDING_VERIFICATION");
  });

  it("records a key rotation and refuses an older key afterwards", async () => {
    await chainOf(1);
    await activate(v2, await newUser());
    const rows = await sql`
      select action, key_version from public.audit_logs order by sequence_no`;
    expect(rows.map((r) => `${r.action}:${r.key_version}`)).toEqual([
      "account.activated:1",
      "audit.key_rotated:2",
      "account.activated:2",
    ]);
    expect(await verifyChain(sql, keys)).toMatchObject({ ok: true, records: 3 });
    const id = await newUser();
    await expect(activate(v1, id)).rejects.toThrow(/older/);
    expect(await statusOf(id)).toBe("PENDING_VERIFICATION");
  });

  it("keeps one unbroken chain under concurrent writers", async () => {
    const ids = [];
    for (let i = 0; i < 12; i++) ids.push(await newUser());
    const pool = postgres(db.url, { max: 6 });
    try {
      await Promise.all(
        ids.map((id) =>
          auditedTransaction(pool, v1, async (tx) => {
            await tx`update public.profiles set account_status = 'ACTIVE' where id = ${id}`;
            return { result: null, events: [activated(id)] };
          }),
        ),
      );
    } finally {
      await pool.end();
    }
    expect(await verifyChain(sql, keys)).toMatchObject({ ok: true, records: 12 });
  });
});
