import { readdirSync, readFileSync } from "node:fs";
import postgres, { type Sql, type TransactionSql } from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authorizationContext } from "@/domain/authorization/context";
import { GUEST_PERMISSIONS, PERMISSIONS } from "@/domain/authorization/permissions";

const adminUrl = process.env.TEST_DATABASE_URL ?? "postgres://postgres@localhost:5433/postgres";
const DB = "wil_m1_test";
const root = postgres(adminUrl, { max: 1, onnotice: () => {} });
let sql: Sql;

beforeAll(async () => {
  await root.unsafe(`drop database if exists ${DB} with (force)`);
  await root.unsafe(`create database ${DB}`);
  const url = new URL(adminUrl);
  url.pathname = `/${DB}`;
  sql = postgres(url.toString(), { max: 4, onnotice: () => {} });
  await sql.unsafe(readFileSync("tests/db/supabase-shim.sql", "utf8"));
  for (const file of readdirSync("supabase/migrations").sort()) {
    await sql.unsafe(readFileSync(`supabase/migrations/${file}`, "utf8"));
  }
});
afterAll(async () => {
  await sql?.end();
  await root.end();
});

let n = 0;
async function newUser({ verified = true, name = "Ada" } = {}) {
  const [row] = await sql`insert into auth.users (email, email_confirmed_at, raw_user_meta_data)
    values (${`u${++n}@example.com`}, ${verified ? new Date() : null}, ${sql.json({ display_name: name, role: "OWNER" })})
    returning id`;
  return row!.id as string;
}
const roleId = async (code: string) => (await sql`select id from roles where code = ${code}`)[0]!.id as string;
const permissionId = async (code: string) =>
  (await sql`select id from permissions where code = ${code}`)[0]!.id as string;
const grantRole = async (user: string, code: string, expires: Date | null = null) =>
  sql`insert into user_roles (user_id, role_id, granted_at, expires_at)
      values (${user}, ${await roleId(code)}, now() - interval '2 hours', ${expires})`;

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
  it("has the 12 approved tables, all with RLS", async () => {
    const rows = await sql`select relname, relrowsecurity from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r'`;
    expect(rows).toHaveLength(12);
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
    await sql`update profiles set account_status = 'SUSPENDED' where id = ${user}`;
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
    await expect(as(user, (tx) => tx`select activate_profile(${user})`)).rejects.toThrow("permission denied");
  });
});

describe("grants and lifecycle", () => {
  it("stops an expired or revoked grant at once", async () => {
    const user = await newUser();
    await grantRole(user, "MODERATOR", new Date(Date.now() - 1000));
    expect((await context(user)).roles).toEqual(["REGISTERED_USER"]);
    await sql`update user_roles set revoked_at = now() where user_id = ${user}`;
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
  it("makes audit records append-only", async () => {
    await sql`insert into audit_logs (actor_type, action, target_type, outcome, record_hash)
      values ('SYSTEM', 'test', 'none', 'SUCCESS', 'fixture')`;
    await expect(sql`update audit_logs set action = 'x'`).rejects.toThrow("append-only");
    await expect(sql`delete from audit_logs`).rejects.toThrow("append-only");
    await expect(sql`truncate audit_logs`).rejects.toThrow("append-only");
  });
  it("keeps job idempotency keys unique", async () => {
    const add = () => sql`insert into background_jobs (job_type, payload, idempotency_key, max_attempts)
      values ('t', ${sql.json({})}, 'k', 1)`;
    await add();
    await expect(add()).rejects.toThrow("duplicate key");
  });
});
