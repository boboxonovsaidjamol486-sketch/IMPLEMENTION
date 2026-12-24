import type { Sql } from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authorizationContext } from "@/domain/authorization/context";
import { authorize } from "@/domain/authorization/policy";
import { activateAccount } from "@/lib/audit/activate";
import { readRecords } from "@/lib/audit/store";
import { verifyChain } from "@/lib/audit/verify";
import { bootstrapOwner } from "@/lib/governance/bootstrap";
import { applyChange, type Actor, type Change } from "@/lib/governance/service";
import { insertAuthUser, keyring, testDatabase } from "./setup";

let db: Awaited<ReturnType<typeof testDatabase>>;
let sql: Sql;
let boot: Sql;
beforeAll(async () => {
  db = await testDatabase("wil_governance_test");
  sql = db.sql;
  boot = await db.login("wil_owner_bootstrap");
});
afterAll(async () => {
  await boot?.end();
  await db?.close();
});

const active = async () => {
  const id = await insertAuthUser(sql);
  await activateAccount(db.writer, keyring(), id);
  return id;
};
const email = async (id: string) => (await sql`select email from auth.users where id = ${id}`)[0]!.email as string;
const bootstrap = async (id: string, mfa = true) =>
  bootstrapOwner(boot, keyring(), { email: await email(id), reason: "first Owner", hasVerifiedMfa: async () => mfa });
const context = (id: string) =>
  sql.begin(async (tx) => {
    await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: id })}, true)`;
    return authorizationContext.parse((await tx`select my_authorization_context() as c`)[0]!.c);
  });
const actor = async (id: string, extra: Partial<Actor> = {}): Promise<Actor> => ({
  context: await context(id),
  aal: "aal2",
  recentAuth: true,
  reason: "test reason",
  ...extra,
});
const apply = async (by: string, change: Change, extra: Partial<Actor> = {}) =>
  applyChange(db.writer, keyring(), await actor(by, extra), change);
const last = async () => (await readRecords(db.verifier)).at(-1)!;
const owners = async () =>
  (await sql`select user_id from user_roles ur join roles r on r.id = ur.role_id where r.code = 'OWNER'`).map(
    (r) => r.user_id,
  );

/** Makes audit inserts fail, as an outage of the audit table would. */
async function withBrokenAudit(run: () => Promise<unknown>) {
  await sql`alter table audit_logs add constraint test_outage check (false) not valid`;
  try {
    await run();
  } finally {
    await sql`alter table audit_logs drop constraint test_outage`;
  }
}

let owner: string;
const assign = (targetId: string, role: "ADMIN" | "MODERATOR" = "MODERATOR"): Change => ({
  kind: "role.assign",
  targetId,
  role,
  expiresAt: null,
});

describe("Owner bootstrap", () => {
  it("cannot be run by the web, service or client roles", async () => {
    const id = await active();
    await expect(db.writer`select bootstrap_owner(${id})`).rejects.toThrow("permission denied");
    for (const role of ["authenticated", "anon", "service_role"]) {
      await expect(
        sql.begin(async (tx) => {
          await tx.unsafe(`set local role ${role}`);
          await tx`select bootstrap_owner(${id})`;
        }),
      ).rejects.toThrow("permission denied");
    }
  });

  it("refuses unknown, unconfirmed and MFA-less accounts, and records why", async () => {
    expect(
      await bootstrapOwner(boot, keyring(), {
        email: "nobody@example.com",
        reason: "x",
        hasVerifiedMfa: async () => true,
      }),
    ).toBe("unknown_account");
    expect(await bootstrap(await insertAuthUser(sql, { confirmed: false }))).toBe("target_not_eligible");
    expect(await bootstrap(await active(), false)).toBe("mfa_required");
    expect(await last()).toMatchObject({ action: "owner.bootstrap_denied", outcome: "DENIED" });
    expect(await owners()).toEqual([]);
  });

  it("creates no Owner when the record cannot be written", async () => {
    const id = await active();
    await withBrokenAudit(() => expect(bootstrap(id)).rejects.toThrow("test_outage"));
    expect(await owners()).toEqual([]);
  });

  it("succeeds exactly once under concurrency", async () => {
    const [a, b] = [await active(), await active()];
    const results = await Promise.all([bootstrap(a), bootstrap(b)]);
    expect([...results].sort()).toEqual(["ok", "owner_exists"]);
    owner = results[0] === "ok" ? a : b;
    expect(await owners()).toEqual([owner]);
    expect((await readRecords(db.verifier)).filter((r) => r.action === "owner.bootstrapped")).toHaveLength(1);
  });

  it("refuses replay, even by a direct write", async () => {
    expect(await bootstrap(owner)).toBe("owner_exists");
    const other = await active();
    await expect(
      sql`insert into user_roles (user_id, role_id) select ${other}, id from roles where code = 'OWNER'`,
    ).rejects.toThrow("already exists");
  });
});

describe("role and permission changes", () => {
  it("lets the Owner assign and revoke, with previous and new state", async () => {
    const id = await active();
    expect(await apply(owner, assign(id))).toEqual({ ok: true });
    expect(await last()).toMatchObject({
      action: "role.assigned",
      actor_user_id: owner,
      target_id: id,
      reason: "test reason",
      previous_value: { roles: ["REGISTERED_USER"] },
      new_value: { roles: ["MODERATOR", "REGISTERED_USER"], expiresAt: null },
    });
    expect((await context(id)).roles).toContain("MODERATOR");
    expect(await apply(owner, assign(id))).toEqual({ ok: false, because: "already_assigned" });
    expect(await apply(owner, { kind: "role.revoke", targetId: id, role: "MODERATOR" })).toEqual({ ok: true });
    expect((await context(id)).roles).toEqual(["REGISTERED_USER"]);
    expect(await apply(owner, assign(id))).toEqual({ ok: true });
  });

  it("rejects and records everyone who is not a verified Owner", async () => {
    const [admin, user, target] = [await active(), await active(), await active()];
    await apply(owner, assign(admin, "ADMIN"));
    const attempts: [string, Partial<Actor>, string][] = [
      [user, {}, "owner_only"],
      [admin, {}, "owner_only"],
      [owner, { aal: "aal1" }, "owner_only"],
      [owner, { recentAuth: false }, "verification_required"],
      [owner, { reason: "  " }, "verification_required"],
    ];
    for (const [by, extra, because] of attempts) {
      expect(await apply(by, assign(target), extra)).toEqual({ ok: false, because });
      expect(await last()).toMatchObject({ action: "access.change_denied", actor_user_id: by, outcome: "DENIED" });
    }
    expect((await context(target)).roles).toEqual(["REGISTERED_USER"]);
  });

  it("re-checks the actor inside the database", async () => {
    const [user, target] = [await active(), await active()];
    const [row] = await db.writer`select assign_role(${user}, ${target}, 'ADMIN', null, 'x') as r`;
    expect(row!.r).toEqual({ result: "not_owner" });
  });

  it("protects the Owner and refuses self-change", async () => {
    expect(await apply(owner, assign(owner))).toEqual({ ok: false, because: "self_change" });
    const [row] = await db.writer`select assign_role(${owner}, ${owner}, 'ADMIN', null, 'x') as r`;
    expect(row!.r).toEqual({ result: "self_change" });
    await expect(db.writer`select revoke_role(${owner}, ${owner}, 'OWNER')`).resolves.toBeDefined();
    expect(await owners()).toEqual([owner]);
  });

  it("keeps DENY over ALLOW until the DENY itself is removed", async () => {
    const id = await active();
    const set = (effect: "ALLOW" | "DENY"): Change => ({
      kind: "override.set",
      targetId: id,
      permission: "users.view",
      effect,
      expiresAt: null,
    });
    const may = async () => authorize(await context(id), "users.view", { aal: "aal2", inScope: true });
    expect(await apply(owner, set("DENY"))).toEqual({ ok: true });
    expect(await apply(owner, set("ALLOW"))).toEqual({ ok: true });
    expect(await may()).toEqual({ allowed: false, because: "explicit_deny" });
    const [deny] = await sql`select id from user_permission_overrides where user_id = ${id} and effect = 'DENY'`;
    expect(await apply(owner, { kind: "override.revoke", targetId: id, overrideId: deny!.id })).toEqual({ ok: true });
    expect(await may()).toEqual({ allowed: true });
    expect(
      await apply(owner, {
        kind: "override.set",
        targetId: id,
        permission: "roles.assign",
        effect: "ALLOW",
        expiresAt: null,
      }),
    ).toEqual({ ok: false, because: "owner_only" });
  });

  it("changes nothing when the record cannot be written", async () => {
    const id = await active();
    const change = await actor(owner);
    await withBrokenAudit(() =>
      expect(applyChange(db.writer, keyring(), change, assign(id))).rejects.toThrow("test_outage"),
    );
    expect((await context(id)).roles).toEqual(["REGISTERED_USER"]);
  });

  it("leaves a chain that verifies", async () => {
    expect(verifyChain(await readRecords(db.verifier), keyring())).toMatchObject({ ok: true });
  });
});
