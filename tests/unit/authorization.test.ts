// M1-SEQ-06: M1-AC-05, M1-AC-11, M1-AC-12 (TDOC-13 §20.2).
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PERMISSIONS, ROLES, ROLE_BASELINES, type Role } from "@/lib/authorization/catalog";
import {
  ACCOUNT_STATUSES,
  authorize,
  requirePermission,
  type AuthorizationContext,
} from "@/lib/authorization/policy";

const spec = readFileSync(
  new URL(
    "../../docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md",
    import.meta.url,
  ),
  "utf8",
);
const between = (from: string, to: string) => spec.slice(spec.indexOf(from), spec.indexOf(to));

const NOW = new Date("2026-12-30T12:00:00.000Z");
const PAST = "2026-12-30T11:00:00.000Z";
const FUTURE = "2026-12-30T13:00:00.000Z";
const me = randomUUID();
const own = { ownerId: me };

const context = (roles: Role[], extra: Partial<AuthorizationContext> = {}) => ({
  userId: me,
  status: "ACTIVE" as const,
  roles: roles.map((code) => ({ code, expiresAt: null, revokedAt: null })),
  grants: roles.flatMap((role) => ROLE_BASELINES[role].map((permission) => ({ role, permission }))),
  overrides: [],
  trustedMfa: false,
  totpVerifiedAt: null,
  ...extra,
});
const override = (permission: string, effect: "ALLOW" | "DENY", extra = {}) => ({
  permission,
  effect,
  expiresAt: null,
  revokedAt: null,
  ...extra,
});
const owner = (extra: Partial<AuthorizationContext> = {}) =>
  context(["OWNER", "REGISTERED_USER"], {
    trustedMfa: true,
    totpVerifiedAt: NOW.toISOString(),
    ...extra,
  });
const can = (actor: unknown, permission: string, resource = own) =>
  authorize(actor, { permission, resource }, NOW).allowed;

const PUBLIC = ["content.read_public", "profile.read_public", "collections.read_public"];

describe("catalogue matches TDOC-03", () => {
  it("has the 57 codes", () => {
    const table = between("## 11. Granular permission catalog", "## 12. Default role");
    const codes = [...table.matchAll(/^\| `([a-z_.]+)` \| .+ \|$/gm)].map((m) => m[1]!);
    expect([...PERMISSIONS].sort()).toEqual(codes.sort());
    expect(codes).toHaveLength(57);
  });

  it.each(["MODERATOR", "CONTENT_EDITOR", "REGISTERED_USER", "GUEST"] as const)(
    "has the %s baseline",
    (role) => {
      const block = between("### 12.2 Explicit role baselines", "## 13. Authorization").split(
        `**${role}**`,
      )[1]!;
      const line = block.split("\n").find((l) => l.startsWith("- Default grants:"))!;
      const codes = [...line.matchAll(/`([a-z_]+\.[a-z_.]+)`/g)].map((m) => m[1]!);
      expect([...ROLE_BASELINES[role]].sort()).toEqual(codes.sort());
    },
  );
});

describe("M1-AC-05 every permission for every account status", () => {
  // A.2 with A.9 items 01 and 02, written out independently of the policy.
  const allowedStatuses = (permission: string): readonly string[] => {
    if (PUBLIC.includes(permission)) return ACCOUNT_STATUSES;
    if (permission === "profile.export_self") {
      return ["ACTIVE", "RESTRICTED", "DELETION_REQUESTED", "DELETION_SCHEDULED"];
    }
    if (permission === "profile.delete_self") {
      return ["ACTIVE", "RESTRICTED", "SUSPENDED", "BANNED"];
    }
    return ["ACTIVE"];
  };

  it.each(ACCOUNT_STATUSES)("%s", (status) => {
    for (const permission of PERMISSIONS) {
      // The Owner holds all 57, so only the status can refuse.
      expect([permission, can(owner({ status }), permission)]).toEqual([
        permission,
        allowedStatuses(permission).includes(status),
      ]);
    }
  });

  it.each(ROLES)("%s holds exactly its baseline", (role) => {
    const actor = context([role], { trustedMfa: true, totpVerifiedAt: NOW.toISOString() });
    expect(PERMISSIONS.filter((p) => can(actor, p))).toEqual(
      PERMISSIONS.filter((p) => ROLE_BASELINES[role].includes(p)),
    );
  });

  it("denies unknown codes to everyone", () => {
    for (const actor of [null, owner(), context(["REGISTERED_USER"])]) {
      for (const code of ["users.manage", "", "CONTENT.PUBLISH", "content.*", "__proto__"]) {
        expect(authorize(actor, { permission: code }, NOW)).toEqual({
          allowed: false,
          reason: "unknown_permission",
        });
      }
    }
  });

  it("gives a visitor the public reads only", () => {
    expect(PERMISSIONS.filter((p) => can(null, p)).sort()).toEqual([...PUBLIC].sort());
  });

  it.each([
    ["undefined", undefined],
    ["an empty object", {}],
    ["an unknown status", { ...owner(), status: "FROZEN" }],
    [
      "an unknown role",
      { ...owner(), roles: [{ code: "ROOT", expiresAt: null, revokedAt: null }] },
    ],
    ["an extra field", { ...owner(), user_metadata: { role: "OWNER" } }],
    ["a text MFA flag", { ...owner(), trustedMfa: "true" }],
    [
      "a bad expiry",
      { ...owner(), overrides: [override("users.view", "DENY", { expiresAt: "x" })] },
    ],
  ])("denies everything for %s", (_label, actor) => {
    expect(PERMISSIONS.filter((p) => can(actor, p))).toEqual([]);
  });
});

describe("overrides, expiry and multiple roles", () => {
  const member = (overrides: ReturnType<typeof override>[]) =>
    context(["REGISTERED_USER"], { overrides });

  it("lets DENY beat a role grant and an ALLOW, in either order", () => {
    const code = "community.comment";
    expect(can(member([override(code, "DENY")]), code)).toBe(false);
    expect(can(member([override(code, "ALLOW"), override(code, "DENY")]), code)).toBe(false);
    expect(can(member([override(code, "DENY"), override(code, "ALLOW")]), code)).toBe(false);
  });

  it("ignores expired and revoked rows, including at the exact expiry time", () => {
    const code = "community.comment";
    for (const gone of [
      { expiresAt: PAST },
      { expiresAt: NOW.toISOString() },
      { revokedAt: PAST },
    ]) {
      expect(can(member([override(code, "DENY", gone)]), code)).toBe(true);
      expect(can(member([override("reports.view", "ALLOW", gone)]), "reports.view")).toBe(false);
      const moderator = context(["MODERATOR"]);
      moderator.roles = [{ code: "MODERATOR", expiresAt: null, revokedAt: null, ...gone }];
      expect(can(moderator, "reports.view")).toBe(false);
    }
    expect(
      can(member([override("reports.view", "ALLOW", { expiresAt: FUTURE })]), "reports.view"),
    ).toBe(true);
  });

  it("combines roles", () => {
    const both = context(["MODERATOR", "CONTENT_EDITOR"]);
    expect(can(both, "reports.view") && can(both, "content.create_lab")).toBe(true);
  });

  it("cannot widen a role through the database grants", () => {
    const tampered = context(["CONTENT_EDITOR"]);
    tampered.grants.push({ role: "CONTENT_EDITOR", permission: "content.publish" });
    expect(can(tampered, "content.publish")).toBe(false);
  });

  it("gives governance codes to nobody by override", () => {
    const admin = context(["ADMIN"], {
      trustedMfa: true,
      totpVerifiedAt: NOW.toISOString(),
      overrides: [override("roles.assign", "ALLOW")],
    });
    expect(can(admin, "roles.assign")).toBe(false);
  });
});

describe("M1-AC-11 Content Editor", () => {
  it.each(["content.review", "content.publish"])("does not hold %s", (code) => {
    expect(can(context(["CONTENT_EDITOR"]), code)).toBe(false);
  });

  // S6-07 (register §31): no grant without the Admin role.
  it.each(["content.review", "content.publish"])("is not given %s by a global ALLOW", (code) => {
    const actor = context(["CONTENT_EDITOR"], { overrides: [override(code, "ALLOW")] });
    expect(can(actor, code)).toBe(false);
  });
});

describe("S6-07 designated Admin account", () => {
  const codes = ["content.review", "content.publish"];
  const grants = codes.map((code) => override(code, "ALLOW"));
  const admin = (extra: Partial<AuthorizationContext> = {}) =>
    context(["ADMIN"], { overrides: grants, trustedMfa: true, ...extra });

  it.each(codes)("holds %s with its own ALLOW and trusted MFA", (code) => {
    expect(can(admin(), code)).toBe(true);
  });

  it.each(codes)("does not hold %s without trusted MFA or without the ALLOW", (code) => {
    expect(can(admin({ trustedMfa: false }), code)).toBe(false);
    expect(can(admin({ overrides: [] }), code)).toBe(false);
  });

  it.each(codes)("loses %s to an explicit DENY", (code) => {
    const overrides = [...grants, override(code, "DENY")];
    expect(can(admin({ overrides }), code)).toBe(false);
  });

  it("gains nothing but the two codes", () => {
    const held = (actor: unknown) => PERMISSIONS.filter((p) => can(actor, p));
    const gained = held(admin()).filter((p) => !held(admin({ overrides: [] })).includes(p));
    expect(gained).toEqual(codes);
  });
});

describe("M1-AC-12 scope and the Owner DENY exception", () => {
  it.each(["ALLOW", "DENY"] as const)("denies an %s with a scope, even for the Owner", (effect) => {
    for (const scope of ["topic:1", {}, "", 0, false]) {
      const actor = owner({ overrides: [override("content.publish", effect, { scope })] });
      expect(authorize(actor, { permission: "content.publish" }, NOW)).toEqual({
        allowed: false,
        reason: "unevaluable_scope",
      });
    }
  });

  const denied = [override("content.publish", "DENY")];

  it("does not block a qualified Owner", () => {
    expect(can(owner({ overrides: denied }), "content.publish")).toBe(true);
  });

  it.each([
    ["no Owner role", context(["REGISTERED_USER"], { trustedMfa: true, overrides: denied })],
    [
      "an expired Owner role",
      {
        ...owner({ overrides: denied }),
        roles: [{ code: "OWNER" as const, expiresAt: PAST, revokedAt: null }],
      },
    ],
    ["a non-active account", owner({ overrides: denied, status: "RESTRICTED" })],
    ["no trusted MFA", owner({ overrides: denied, trustedMfa: false })],
  ])("blocks with %s", (_label, actor) => {
    expect(can(actor, "content.publish")).toBe(false);
  });
});

describe("privileged sessions, sensitive actions and ownership", () => {
  it.each(["OWNER", "ADMIN"] as const)("gives %s no staff permission without MFA", (role) => {
    const actor = context([role, "REGISTERED_USER", "MODERATOR"], {
      overrides: [override("audit_logs.view", "ALLOW"), override("reports.view", "ALLOW")],
    });
    expect(PERMISSIONS.filter((p) => can(actor, p))).toEqual(
      PERMISSIONS.filter((p) => ROLE_BASELINES.REGISTERED_USER.includes(p)),
    );
  });

  it("lets an Admin use an explicit grant only with MFA", () => {
    const overrides = [override("audit_logs.view", "ALLOW")];
    expect(can(context(["ADMIN"], { overrides }), "audit_logs.view")).toBe(false);
    expect(can(context(["ADMIN"], { overrides, trustedMfa: true }), "audit_logs.view")).toBe(true);
  });

  it.each([
    ["no code", null],
    ["a code 121 seconds old", "2026-12-30T11:57:59.000Z"],
    ["a code from the future", FUTURE],
  ])("refuses a sensitive action with %s", (_label, totpVerifiedAt) => {
    expect(authorize(owner({ totpVerifiedAt }), { permission: "roles.assign" }, NOW)).toEqual({
      allowed: false,
      reason: "fresh_code_required",
    });
  });

  it("asks for a fresh code for a bulk export only", () => {
    const actor = owner({ totpVerifiedAt: null });
    expect(authorize(actor, { permission: "users.export" }, NOW).allowed).toBe(true);
    expect(authorize(actor, { permission: "users.export", bulk: true }, NOW).allowed).toBe(false);
  });

  it("limits self permissions to the actor's own records", () => {
    const actor = context(["REGISTERED_USER"]);
    const request = { permission: "profile.update_self" };
    expect(authorize(actor, request, NOW).allowed).toBe(false);
    expect(can(actor, "profile.update_self", { ownerId: randomUUID() })).toBe(false);
    expect(can(actor, "profile.update_self")).toBe(true);
  });

  it("throws from the server guard", () => {
    expect(() => requirePermission(null, { permission: "users.view" })).toThrow("not authorized");
    expect(() => requirePermission(null, { permission: "content.read_public" })).not.toThrow();
  });
});

describe("A.8.1 requires an ACTIVE account", () => {
  it("keeps a DENY on a restricted Owner where the status still permits the action", () => {
    const overrides = [override("profile.export_self", "DENY")];
    expect(can(owner({ status: "RESTRICTED", overrides }), "profile.export_self")).toBe(false);
    expect(can(owner({ overrides }), "profile.export_self")).toBe(true);
  });
});
