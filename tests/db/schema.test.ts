import { randomUUID } from "node:crypto";
import type { Sql, TransactionSql } from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authorizationContext } from "@/domain/authorization/context";
import { GUEST_PERMISSIONS, PERMISSIONS } from "@/domain/authorization/permissions";
import { activateAccount } from "@/lib/audit/activate";
import { appendAudit } from "@/lib/audit/writer";
import { insertAuthUser, keyring, testDatabase } from "./setup";

let db: Awaited<ReturnType<typeof testDatabase>>;
let sql: Sql;
beforeAll(async () => {
  db = await testDatabase("wil_m1_test");
  sql = db.sql;
});
afterAll(() => db?.close());

async function newUser({ verified = true, name = "Ada" } = {}) {
  const id = await insertAuthUser(sql, { confirmed: verified, name });
  if (verified) await activateAccount(db.writer, keyring(), id);
  return id;
}

/** Status and role changes need an audit record in the same transaction. The event here is a test stand-in. */
function audited(user: string, change: (tx: TransactionSql) => unknown) {
  return sql.begin(async (tx) => {
    await change(tx);
    await appendAudit(tx, keyring(), {
      action: "account.activated",
      actorType: "SYSTEM",
      actorUserId: null,
      targetType: "profile",
      targetId: user,
      reason: "email verified",
      previousValue: { status: "PENDING_VERIFICATION" },
      newValue: { status: "ACTIVE", roles: ["REGISTERED_USER"] },
      outcome: "SUCCESS",
      requestId: randomUUID(),
    });
  });
}
const roleId = async (code: string) => (await sql`select id from roles where code = ${code}`)[0]!.id as string;
const permissionId = async (code: string) =>
  (await sql`select id from permissions where code = ${code}`)[0]!.id as string;
const grantRole = async (user: string, code: string, expires: Date | null = null) => {
  const role = await roleId(code);
  return audited(
    user,
    (tx) => tx`insert into user_roles (user_id, role_id, granted_at, expires_at)
      values (${user}, ${role}, now() - interval '2 hours', ${expires})`,
  );
};

/** Run queries exactly as the API would for this user: restricted role plus JWT claims. */
function as<T>(userId: string | null, run: (tx: TransactionSql) => Promise<T>) {
  return sql.begin(async (tx) => {
    await tx.unsafe(`set local role ${userId ? "authenticated" : "anon"}`);
    await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: userId ?? "" })}, true)`;
    return run(tx);
  });
}
const context = async (user: string) => {
  const [row] = await as(user, (tx) => tx`select my_authorization_context() as c`);
  return authorizationContext.parse(row!.c);
};

describe("catalog", () => {
  it("has the 12 approved tables and the MFA approval table, all with RLS", async () => {
    const rows = await sql`select relname, relrowsecurity from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r'`;
    expect(rows).toHaveLength(13);
    expect(rows.every((r) => r.relrowsecurity)).toBe(true);
  });
  it("matches the permission list in code", async () => {
    const rows = await sql`select code from permissions`;
    expect(rows.map((r) => r.code).sort()).toEqual([...PERMISSIONS].sort());
  });
  it("seeds the documented default grants", async () => {
    const rows = await sql`select r.code, count(rp.permission_id)::int as n from roles r
      left join role_permissions rp on rp.role_id = r.id group by r.code`;
    expect(Object.fromEntries(rows.map((r) => [r.code, r.n]))).toEqual({
      OWNER: PERMISSIONS.length,
      ADMIN: 0,
      MODERATOR: 8,
      CONTENT_EDITOR: 6,
      REGISTERED_USER: 13,
      GUEST: GUEST_PERMISSIONS.size,
    });
    const editor =
      await sql`select 1 from role_permissions rp join roles r on r.id = role_id join permissions p on p.id = permission_id
      where r.code = 'CONTENT_EDITOR' and p.code in ('content.review', 'content.publish')`;
    expect(editor).toHaveLength(0);
  });
});

describe("identity linkage", () => {
  it("keeps an unverified account pending with no role", async () => {
    const user = await newUser({ verified: false });
    const c = await context(user);
    expect(c.status).toBe("PENDING_VERIFICATION");
    expect(c.roles).toEqual([]);
  });
  it("activates on verification and ignores a role in sign-up metadata", async () => {
    const user = await newUser({ verified: false });
    await sql`update auth.users set email_confirmed_at = now() where id = ${user}`;
    expect(await activateAccount(db.writer, keyring(), user)).toBe(true);
    const c = await context(user);
    expect(c.status).toBe("ACTIVE");
    expect(c.roles).toEqual(["REGISTERED_USER"]);
    expect(c.roleGrants).toHaveLength(13);
  });
  it("copes with blank and oversized display names", async () => {
    expect((await context(await newUser({ name: "   " }))).displayName).toBe("Member");
    expect((await context(await newUser({ name: "x".repeat(200) }))).displayName).toHaveLength(50);
  });
});

describe("row-level security", () => {
  it("shows users only their own profile", async () => {
    const [a, b] = [await newUser(), await newUser()];
    const rows = await as(a, (tx) => tx`select id from profiles`);
    expect(rows.map((r) => r.id)).toEqual([a]);
    const changed = await as(a, (tx) => tx`update profiles set display_name = 'x' where id = ${b}`);
    expect(changed.count).toBe(0);
  });
  it("lets an active user change the display name but never the status", async () => {
    const user = await newUser();
    expect((await as(user, (tx) => tx`update profiles set display_name = 'New'`)).count).toBe(1);
    await expect(as(user, (tx) => tx`update profiles set account_status = 'BANNED'`)).rejects.toThrow(
      "permission denied",
    );
  });
  it("blocks profile writes from a suspended account", async () => {
    const user = await newUser();
    await audited(user, (tx) => tx`update profiles set account_status = 'SUSPENDED' where id = ${user}`);
    expect((await as(user, (tx) => tx`update profiles set display_name = 'x'`)).count).toBe(0);
  });
  it("closes every other table to anonymous and signed-in clients", async () => {
    const user = await newUser();
    const tables = [
      "roles",
      "permissions",
      "role_permissions",
      "user_roles",
      "user_permission_overrides",
      "audit_logs",
      "platform_settings",
      "outbox_events",
      "background_jobs",
      "job_attempts",
      "dead_letter_jobs",
    ];
    for (const table of tables) {
      for (const who of [user, null]) {
        await expect(as(who, (tx) => tx.unsafe(`select * from ${table}`))).rejects.toThrow("permission denied");
      }
    }
    await expect(as(null, (tx) => tx`select * from profiles`)).rejects.toThrow("permission denied");
    await expect(as(null, (tx) => tx`select my_authorization_context()`)).rejects.toThrow("permission denied");
    await expect(as(user, (tx) => tx`select activate_account(${user})`)).rejects.toThrow("permission denied");
  });
});

describe("grants and lifecycle", () => {
  it("stops an expired or revoked grant at once", async () => {
    const user = await newUser();
    await grantRole(user, "MODERATOR", new Date(Date.now() - 1000));
    expect((await context(user)).roles).toEqual(["REGISTERED_USER"]);
    await audited(user, (tx) => tx`update user_roles set revoked_at = now() where user_id = ${user}`);
    expect((await context(user)).roles).toEqual([]);
  });
  it("prevents a duplicate active assignment", async () => {
    const user = await newUser();
    await expect(grantRole(user, "REGISTERED_USER")).rejects.toThrow("user_roles_active_idx");
  });
  it("protects the Owner from revocation, expiry, deletion and DENY", async () => {
    const user = await newUser();
    await grantRole(user, "OWNER");
    const owner = await roleId("OWNER");
    const where = sql`where user_id = ${user} and role_id = ${owner}`;
    await expect(sql`update user_roles set revoked_at = now() ${where}`).rejects.toThrow("protected");
    await expect(sql`update user_roles set expires_at = now() ${where}`).rejects.toThrow("protected");
    await expect(sql`delete from user_roles ${where}`).rejects.toThrow("protected");
    await expect(sql`insert into user_permission_overrides (user_id, permission_id, effect, granted_by, reason)
      values (${user}, ${await permissionId("roles.assign")}, 'DENY', ${user}, 'x')`).rejects.toThrow("Owner");
  });
  it("rejects undocumented status transitions", async () => {
    const user = await newUser({ verified: false });
    await expect(sql`update profiles set account_status = 'BANNED' where id = ${user}`).rejects.toThrow(
      "invalid account transition",
    );
  });
  it("requires deletion timestamps to match the status", async () => {
    const user = await newUser();
    await expect(sql`update profiles set account_status = 'DELETION_REQUESTED' where id = ${user}`).rejects.toThrow(
      "check constraint",
    );
  });
  const move = (user: string, status: string) =>
    audited(
      user,
      (tx) => tx`update profiles set account_status = ${status},
        deletion_requested_at = coalesce(deletion_requested_at, now()),
        deletion_scheduled_at = case when ${status} = 'DELETION_SCHEDULED' then now() else deletion_scheduled_at end
        where id = ${user}`,
    );
  const stored = async (user: string) =>
    (await sql`select account_status, status_before_deletion from profiles where id = ${user}`)[0]!;

  it.each(["BANNED", "SUSPENDED", "RESTRICTED"])("cannot shed %s through a deletion request", async (held) => {
    for (const scheduled of [false, true]) {
      const user = await newUser();
      await move(user, held);
      await move(user, "DELETION_REQUESTED");
      if (scheduled) await move(user, "DELETION_SCHEDULED");
      await expect(move(user, "ACTIVE")).rejects.toThrow("previous account status");
      await move(user, held);
      expect(await stored(user)).toMatchObject({ account_status: held, status_before_deletion: null });
    }
  });
  it("returns an active account to active after a cancelled deletion", async () => {
    const user = await newUser();
    await move(user, "DELETION_REQUESTED");
    await expect(move(user, "BANNED")).rejects.toThrow("previous account status");
    await move(user, "ACTIVE");
    expect((await stored(user)).account_status).toBe("ACTIVE");
  });
  it("ignores a supplied value for the remembered status", async () => {
    const user = await newUser();
    await move(user, "BANNED");
    await move(user, "DELETION_REQUESTED");
    await sql`update profiles set status_before_deletion = 'ACTIVE' where id = ${user}`;
    expect((await stored(user)).status_before_deletion).toBe("BANNED");
  });
  it("fails closed when a deletion-state account has no remembered status", async () => {
    const id = await insertAuthUser(sql, {});
    await sql`delete from profiles where id = ${id}`;
    await sql`insert into profiles (id, display_name, account_status, deletion_requested_at, status_before_deletion)
      values (${id}, 'x', 'DELETION_REQUESTED', now(), 'ACTIVE')`;
    await expect(move(id, "ACTIVE")).rejects.toThrow("previous account status");
  });
  it("keeps job idempotency keys unique", async () => {
    const add = () => sql`insert into background_jobs (job_type, payload, idempotency_key, max_attempts)
      values ('t', ${sql.json({})}, 'k', 1)`;
    await add();
    await expect(add()).rejects.toThrow("duplicate key");
  });
});
