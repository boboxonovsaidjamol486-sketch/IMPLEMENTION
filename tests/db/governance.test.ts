import type { Sql } from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authorizationContext } from "@/domain/authorization/context";
import { authorize } from "@/domain/authorization/policy";
import { activateAccount } from "@/lib/audit/activate";
import { readRecords } from "@/lib/audit/store";
import { verifyChain } from "@/lib/audit/verify";
import { approveOwnerFactor, bootstrapOwner } from "@/lib/governance/bootstrap";
import { applyChange, type Actor, type Change } from "@/lib/governance/service";
import { factorCode } from "@/lib/mfa";
import { addFactor, addSession, insertAuthUser, keyring, testDatabase } from "./setup";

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
const factors = new Map<string, string>();
const factorOf = async (id: string) => {
  if (!factors.has(id)) factors.set(id, await addFactor(sql, id));
  return factors.get(id)!;
};
/** A fresh aal2 session opened with the account's authenticator. */
const sessionOf = async (id: string) => addSession(sql, id, await factorOf(id));
const input = async (id: string, code?: string) => ({
  email: await email(id),
  reason: "first Owner",
  code: code ?? factorCode(await factorOf(id)),
});
const bootstrap = async (id: string, code?: string) => bootstrapOwner(boot, keyring(), await input(id, code));
const context = (id: string, session: string | null = null) =>
  sql.begin(async (tx) => {
    const claims = JSON.stringify({ sub: id, session_id: session });
    await tx`select set_config('request.jwt.claims', ${claims}, true)`;
    return authorizationContext.parse((await tx`select my_authorization_context() as c`)[0]!.c);
  });
const actor = async (id: string, extra: Partial<Actor> = {}): Promise<Actor> => {
  const sessionId = extra.sessionId === undefined ? await sessionOf(id) : extra.sessionId;
  return {
    aal: "aal2",
    recentAuth: true,
    reason: "test reason",
    ...extra,
    sessionId,
    context: await context(id, sessionId),
  };
};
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
    await expect(db.writer`select bootstrap_owner(${id}, 'x')`).rejects.toThrow("permission denied");
    for (const role of ["authenticated", "anon", "service_role"]) {
      await expect(
        sql.begin(async (tx) => {
          await tx.unsafe(`set local role ${role}`);
          await tx`select bootstrap_owner(${id}, 'x')`;
        }),
      ).rejects.toThrow("permission denied");
    }
  });

  it("refuses unknown, unconfirmed, MFA-less and mismatched accounts, and records why", async () => {
    expect(
      await bootstrapOwner(boot, keyring(), { email: "nobody@example.com", reason: "x", code: "0".repeat(10) }),
    ).toBe("unknown_account");
    expect(await bootstrap(await insertAuthUser(sql, { confirmed: false }))).toBe("target_not_eligible");
    const bare = await active();
    expect(await bootstrapOwner(boot, keyring(), { email: await email(bare), reason: "x", code: "0".repeat(10) })).toBe(
      "mfa_required",
    );
    const enrolled = await active();
    await factorOf(enrolled);
    expect(await bootstrap(enrolled, "0".repeat(10))).toBe("code_mismatch");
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

  it("re-checks the actor, the session and the fresh code inside the database", async () => {
    const [user, target] = [await active(), await active()];
    const call = async (by: string, session: string | null) =>
      (await db.writer`select assign_role(${by}, ${session}, ${target}, 'ADMIN', null, 'x') as r`)[0]!.r.result;
    expect(await call(user, await sessionOf(user))).toBe("not_owner");
    // An Owner id alone is not enough.
    expect(await call(owner, null)).toBe("mfa_not_trusted");
    expect(await call(owner, "00000000-0000-4000-8000-000000000009")).toBe("mfa_not_trusted");
    // Another account's session, a password-only session and a second, unapproved authenticator.
    expect(await call(owner, await sessionOf(user))).toBe("mfa_not_trusted");
    expect(await call(owner, await addSession(sql, owner, null))).toBe("mfa_not_trusted");
    expect(await call(owner, await addSession(sql, owner, await addFactor(sql, owner)))).toBe("mfa_not_trusted");
    expect(await call(owner, await addSession(sql, owner, await factorOf(owner), 600))).toBe("verification_required");
    expect((await context(target)).roles).toEqual(["REGISTERED_USER"]);
  });

  it("stops honouring an Owner role that has expired or been revoked", async () => {
    const target = await active();
    const session = await sessionOf(owner);
    for (const column of ["expires_at", "revoked_at"]) {
      const rollback = new Error("rollback");
      await sql
        .begin(async (tx) => {
          await tx`alter table user_roles disable trigger user`;
          await tx`update user_roles set ${tx({ granted_at: new Date(Date.now() - 3_600_000), [column]: new Date(Date.now() - 1000) })}
            where user_id = ${owner} and role_id = (select id from roles where code = 'OWNER')`;
          const [row] = await tx`select assign_role(${owner}, ${session}, ${target}, 'ADMIN', null, 'x') as r`;
          expect(row!.r).toEqual({ result: "not_owner" });
          throw rollback;
        })
        .catch((e) => {
          if (e !== rollback) throw e;
        });
    }
  });

  it("protects the Owner and refuses self-change", async () => {
    expect(await apply(owner, assign(owner))).toEqual({ ok: false, because: "self_change" });
    const session = await sessionOf(owner);
    const [row] = await db.writer`select revoke_role(${owner}, ${session}, ${owner}, 'OWNER') as r`;
    expect(row!.r).toEqual({ result: "self_change" });
    expect(await owners()).toEqual([owner]);
  });

  it("keeps DENY over ALLOW until the DENY itself is removed", async () => {
    const id = await active();
    await apply(owner, assign(id, "ADMIN"));
    const session = await sessionOf(id);
    await apply(owner, { kind: "mfa.approve", targetId: id, code: factorCode(await factorOf(id)) });
    const set = (effect: "ALLOW" | "DENY"): Change => ({
      kind: "override.set",
      targetId: id,
      permission: "users.view",
      effect,
      expiresAt: null,
    });
    const may = async () => authorize(await context(id, session), "users.view", { aal: "aal2", inScope: true });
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

  it("refuses an elevated ALLOW for an account that is not an Admin", async () => {
    const id = await active();
    expect(
      await apply(owner, {
        kind: "override.set",
        targetId: id,
        permission: "users.view",
        effect: "ALLOW",
        expiresAt: null,
      }),
    ).toEqual({ ok: false, because: "admin_role_required" });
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

describe("staged privileged activation", () => {
  const permissions = async (id: string, session: string) =>
    authorize(await context(id, session), "users.view", { aal: "aal2", inScope: true }).allowed;
  const approve = async (id: string) =>
    apply(owner, { kind: "mfa.approve", targetId: id, code: factorCode(await factorOf(id)) });
  const allowView = (targetId: string): Change => ({
    kind: "override.set",
    targetId,
    permission: "users.view",
    effect: "ALLOW",
    expiresAt: null,
  });

  it("gives a new Admin nothing until the Owner approves that exact authenticator", async () => {
    const id = await active();
    const session = await sessionOf(id); // enrolled before being assigned
    await apply(owner, assign(id, "ADMIN"));
    await apply(owner, allowView(id));
    expect(await context(id, session)).toMatchObject({ trustedMfa: false, overrides: [] });
    expect(await permissions(id, session)).toBe(false);

    expect(await apply(owner, { kind: "mfa.approve", targetId: id, code: "0".repeat(10) })).toEqual({
      ok: false,
      because: "code_mismatch",
    });
    expect(await approve(id)).toEqual({ ok: true });
    expect(await last()).toMatchObject({ action: "mfa.factor_approved", actor_user_id: owner, target_id: id });
    expect(await permissions(id, session)).toBe(true);

    // A password-only session, and a session on an authenticator added later, stay locked.
    expect(await permissions(id, await addSession(sql, id, null))).toBe(false);
    expect(await permissions(id, await addSession(sql, id, await addFactor(sql, id)))).toBe(false);
  });

  it("locks again when the approved authenticator is removed or the Admin role is reassigned", async () => {
    const id = await active();
    await apply(owner, assign(id, "ADMIN"));
    await apply(owner, allowView(id));
    await approve(id);
    const session = await sessionOf(id);
    expect(await permissions(id, session)).toBe(true);

    await apply(owner, { kind: "role.revoke", targetId: id, role: "ADMIN" });
    // The leftover override grants nothing without the role.
    expect(await permissions(id, session)).toBe(false);
    await apply(owner, assign(id, "ADMIN"));
    expect(await permissions(id, session)).toBe(false);

    await approve(id);
    expect(await permissions(id, session)).toBe(true);
    await sql`delete from auth.mfa_factors where id = ${await factorOf(id)}`;
    expect(await permissions(id, session)).toBe(false);
  });

  it("cannot be approved by anyone but the Owner, or for a non-Admin", async () => {
    const [admin, other] = [await active(), await active()];
    await apply(owner, assign(admin, "ADMIN"));
    const code = factorCode(await factorOf(admin));
    expect(await apply(admin, { kind: "mfa.approve", targetId: admin, code })).toEqual({
      ok: false,
      because: "owner_only",
    });
    const [row] =
      await db.writer`select approve_factor(${admin}, ${await sessionOf(admin)}, ${admin}, ${code}, 'x') as r`;
    expect(row!.r).toEqual({ result: "not_owner" });
    expect(await approve(other)).toEqual({ ok: false, because: "target_not_eligible" });
  });

  it("recovers the Owner only through the operator connection", async () => {
    const replacement = await addFactor(sql, owner);
    const session = await addSession(sql, owner, replacement);
    expect((await context(owner, session)).roleGrants.some((g) => g.role === "OWNER")).toBe(false);
    await expect(db.writer`select approve_owner_factor(${owner}, ${factorCode(replacement)})`).rejects.toThrow(
      "permission denied",
    );
    const request = await input(owner, factorCode(replacement));
    expect(await approveOwnerFactor(boot, keyring(), request)).toBe("ok");
    expect((await context(owner, session)).trustedMfa).toBe(true);
    expect(await last()).toMatchObject({ action: "owner.mfa_approved", actor_type: "SYSTEM" });
    factors.set(owner, replacement);

    const user = await active();
    expect(await approveOwnerFactor(boot, keyring(), await input(user))).toBe("not_owner");
    expect(verifyChain(await readRecords(db.verifier), keyring())).toMatchObject({ ok: true });
  });
});
