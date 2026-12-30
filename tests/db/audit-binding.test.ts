// M1-SEQ-05 exit verification: a protected change commits only with a record that states it.
import { randomBytes, randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { auditedTransaction } from "@/lib/audit/writer";
import type { AuditEvent } from "@/lib/audit/events";
import { freshDatabase, type FreshDatabase } from "./fresh-database";

const url = process.env.TEST_DATABASE_URL;
if (!url && process.env.CI === "true") throw new Error("TEST_DATABASE_URL is required in CI");

const ring = { keys: { "1": randomBytes(32) }, activeVersion: 1 };
const refused = /matching audit record|cannot be deleted|cannot change|can change|cannot be undone/;
type Tx = postgres.TransactionSql;

describe.skipIf(!url)("audit records are bound to the change", () => {
  let db: FreshDatabase;
  let sql: postgres.Sql;

  beforeAll(async () => {
    db = await freshDatabase(url!);
    sql = db.sql;
  });
  afterAll(async () => db?.drop());

  const run = (work: (tx: Tx) => Promise<AuditEvent[]>) =>
    auditedTransaction(sql, ring, async (tx) => ({ result: null, events: await work(tx) }));
  const newUser = async () => {
    const email = `${randomUUID()}@example.test`;
    const [row] = await sql`insert into auth.users (email) values (${email}) returning id`;
    return row!.id as string;
  };
  const event = (targetId: string, extra: Partial<AuditEvent> & Pick<AuditEvent, "action">) => ({
    actorId: null,
    actorType: "SYSTEM" as const,
    targetId,
    ...extra,
  });
  const activation = (id: string) =>
    event(id, {
      action: "account.activated",
      previous: { account_status: "PENDING_VERIFICATION" },
      next: { account_status: "ACTIVE", role: "REGISTERED_USER" },
    });
  const assigned = (id: string, role: string, expires: string | null = null) =>
    event(id, { action: "role.assigned", next: { role, expires_at: expires } });
  const revoked = (id: string, role: string) =>
    event(id, { action: "role.revoked", previous: { role } });
  const overrideSet = (id: string, effect: string) =>
    event(id, {
      action: "permission.override_set",
      next: { permission: "content.publish", effect, expires_at: null },
    });
  const approval = (id: string, factor: string) =>
    event(id, { action: "mfa.factor_approved", metadata: { factor_id: factor } });
  const setStatus = (tx: Tx, id: string, status: string) =>
    tx`update public.profiles set account_status = ${status} where id = ${id}`;
  const addRole = (tx: Tx, id: string, code: string, expires: string | null = null) =>
    tx`insert into public.user_roles (user_id, role_id, expires_at)
       select ${id}, r.id, ${expires}::timestamptz from public.roles r where r.code = ${code}`;
  const addOverride = (tx: Tx, id: string, effect: string) =>
    tx`insert into public.user_permission_overrides
         (user_id, permission_id, effect, reason, granted_by)
       select ${id}, p.id, ${effect}, 'test', ${id}
       from public.permissions p where p.code = 'content.publish'`;
  const revokeRows = (tx: Tx, table: string, id: string) =>
    tx`update ${tx(table)} set revoked_at = now() where user_id = ${id} and revoked_at is null`;

  it("refuses a status change that the record does not state", async () => {
    const id = await newUser();
    await expect(
      run(async (tx) => {
        await setStatus(tx, id, "ACTIVE");
        return [event(id, { action: "mfa.enrolled", metadata: { factor_id: randomUUID() } })];
      }),
    ).rejects.toThrow(refused);
    await run(async (tx) => {
      await setStatus(tx, id, "ACTIVE");
      await addRole(tx, id, "REGISTERED_USER");
      return [activation(id)];
    });
    // No event describes a ban yet, so it is denied.
    await expect(
      run(async (tx) => {
        await setStatus(tx, id, "BANNED");
        return [activation(id)];
      }),
    ).rejects.toThrow(refused);
  });

  it("requires the recorded role, expiry and operation to match", async () => {
    const id = await newUser();
    const grant = (record: AuditEvent, expires: string | null = null) =>
      run(async (tx) => {
        await addRole(tx, id, "ADMIN", expires);
        return [record];
      });
    await expect(grant(assigned(id, "MODERATOR"))).rejects.toThrow(refused);
    await expect(grant(assigned(id, "ADMIN"), "2031-01-01T00:00:00.000Z")).rejects.toThrow(refused);
    await grant(assigned(id, "ADMIN", "2031-01-01T00:00:00.000Z"), "2031-01-01T00:00:00.000Z");

    const revoke = (record: AuditEvent) =>
      run(async (tx) => {
        await revokeRows(tx, "user_roles", id);
        return [record];
      });
    await expect(revoke(assigned(id, "ADMIN"))).rejects.toThrow(refused);
    await expect(revoke(revoked(id, "MODERATOR"))).rejects.toThrow(refused);
    await revoke(revoked(id, "ADMIN"));
  });

  it("does not let one record cover a second change", async () => {
    const id = await newUser();
    await expect(
      run(async (tx) => {
        await addRole(tx, id, "MODERATOR");
        await addRole(tx, id, "ADMIN");
        return [assigned(id, "MODERATOR")];
      }),
    ).rejects.toThrow(refused);
  });

  it("requires the recorded override effect, and accepts a replacement", async () => {
    const id = await newUser();
    await expect(
      run(async (tx) => {
        await addOverride(tx, id, "DENY");
        return [overrideSet(id, "ALLOW")];
      }),
    ).rejects.toThrow(refused);
    const set = (tx: Tx) => addOverride(tx, id, "DENY").then(() => [overrideSet(id, "DENY")]);
    await run(set);
    await expect(
      run(async (tx) => {
        await revokeRows(tx, "user_permission_overrides", id);
        return [overrideSet(id, "DENY")];
      }),
    ).rejects.toThrow(refused);
    await run(async (tx) => {
      await revokeRows(tx, "user_permission_overrides", id);
      return set(tx);
    });
  });

  it("binds a factor approval to the factor, including replacement", async () => {
    const id = await newUser();
    const [first, second] = [randomUUID(), randomUUID()];
    const approve = (factor: string, recorded: string) =>
      run(async (tx) => {
        await revokeRows(tx, "privileged_factor_approvals", id);
        await tx`insert into public.privileged_factor_approvals (user_id, factor_id, reason)
                 values (${id}, ${factor}, 'test')`;
        return [approval(id, recorded)];
      });
    await expect(approve(first, second)).rejects.toThrow(refused);
    await approve(first, first);
    await approve(second, second);
    await expect(
      run(async (tx) => {
        await revokeRows(tx, "privileged_factor_approvals", id);
        return [approval(id, second)];
      }),
    ).rejects.toThrow(refused);
  });

  it.each(["user_roles", "user_permission_overrides", "privileged_factor_approvals"])(
    "keeps the rows of %s: no delete, truncate or un-revoke",
    async (table) => {
      const id = await newUser();
      await run(async (tx) => {
        await addRole(tx, id, "MODERATOR");
        await addOverride(tx, id, "DENY");
        const factor = randomUUID();
        await tx`insert into public.privileged_factor_approvals (user_id, factor_id, reason)
                 values (${id}, ${factor}, 'test')`;
        return [assigned(id, "MODERATOR"), overrideSet(id, "DENY"), approval(id, factor)];
      });
      await expect(sql`delete from ${sql(table)} where user_id = ${id}`).rejects.toThrow(refused);
      await expect(sql`truncate ${sql(table)}`).rejects.toThrow(refused);
      await expect(
        sql`update ${sql(table)} set user_id = ${await newUser()} where user_id = ${id}`,
      ).rejects.toThrow(refused);
    },
  );

  it("does not let an activated account be reset by deleting its profile", async () => {
    const id = await newUser();
    await run(async (tx) => {
      await setStatus(tx, id, "ACTIVE");
      return [activation(id)];
    });
    await expect(sql`delete from public.profiles where id = ${id}`).rejects.toThrow(refused);
    await expect(sql`truncate public.profiles cascade`).rejects.toThrow(refused);
    const pending = await newUser();
    await expect(sql`delete from public.profiles where id = ${pending}`).resolves.toBeDefined();
  });

  it("fixes who granted access, when and why", async () => {
    const id = await newUser();
    await run(async (tx) => {
      await addRole(tx, id, "MODERATOR");
      return [assigned(id, "MODERATOR")];
    });
    for (const change of [
      sql`granted_by = ${id}`,
      sql`granted_at = now() - interval '1 year'`,
      sql`reason = 'rewritten'`,
      sql`expires_at = now() + interval '1 day'`,
      sql`revoked_by = ${id}`,
    ]) {
      await expect(
        run(async (tx) => {
          await tx`update public.user_roles set ${change} where user_id = ${id}`;
          return [assigned(id, "MODERATOR")];
        }),
      ).rejects.toThrow(refused);
    }
    await run(async (tx) => {
      await tx`update public.user_roles set revoked_at = now(), revoked_by = ${id}
               where user_id = ${id}`;
      return [revoked(id, "MODERATOR")];
    });
    await expect(
      sql`update public.user_roles set revoked_by = null where user_id = ${id}`,
    ).rejects.toThrow(refused);
  });

  it("allows one live override of each kind, so a record covers one row", async () => {
    const id = await newUser();
    await expect(
      run(async (tx) => {
        await addOverride(tx, id, "DENY");
        await addOverride(tx, id, "DENY");
        return [overrideSet(id, "DENY")];
      }),
    ).rejects.toThrow(/already a live override/);
  });
});
