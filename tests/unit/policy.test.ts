import { describe, expect, it } from "vitest";
import { ACCOUNT_STATUSES, type AuthorizationContext } from "@/domain/authorization/context";
import { OWNER_ONLY, PERMISSIONS } from "@/domain/authorization/permissions";
import { authorize, type Decision } from "@/domain/authorization/policy";

type Role = AuthorizationContext["roles"][number];
const actor = (roles: Role[], grants: [Role, string][] = [], extra: Partial<AuthorizationContext> = {}) => ({
  userId: "00000000-0000-4000-8000-000000000001",
  displayName: "Test",
  status: "ACTIVE" as const,
  trustedMfa: true,
  roles,
  roleGrants: grants.map(([role, permission]) => ({ role, permission })),
  overrides: [],
  ...extra,
});
const why = (d: Decision) => (d.allowed ? "allowed" : d.because);
const verified = { aal: "aal2", recentAuth: true, reason: "test" } as const;

describe("authorize", () => {
  it("gives guests public reads only", () => {
    expect(why(authorize(null, "content.read_public"))).toBe("allowed");
    expect(why(authorize(null, "community.comment"))).toBe("sign_in_required");
  });

  it("denies unknown permission codes, even for the Owner", () => {
    expect(why(authorize(actor(["OWNER"], [["OWNER", "made.up"]]), "made.up", verified))).toBe("unknown_permission");
  });

  it("denies everything without a grant", () => {
    for (const p of PERMISSIONS)
      expect(authorize(actor(["ADMIN"]), p, { ...verified, inScope: true }).allowed).toBe(false);
  });

  it("applies account status before grants", () => {
    for (const status of ACCOUNT_STATUSES.filter((s) => s !== "ACTIVE")) {
      const a = actor(["REGISTERED_USER"], [["REGISTERED_USER", "community.comment"]], { status });
      expect(why(authorize(a, "community.comment"))).toBe("account_status");
    }
    const deleted = actor([], [], { status: "DELETED_ANONYMIZED" });
    expect(why(authorize(deleted, "content.read_public"))).toBe("account_status");
  });

  it("lets explicit DENY beat a role grant", () => {
    const a = actor(["MODERATOR"], [["MODERATOR", "reports.view"]], {
      overrides: [{ permission: "reports.view", effect: "DENY" }],
    });
    expect(why(authorize(a, "reports.view", { inScope: true }))).toBe("explicit_deny");
  });

  it("requires the record to be in scope", () => {
    const a = actor(["MODERATOR"], [["MODERATOR", "reports.view"]]);
    expect(why(authorize(a, "reports.view"))).toBe("out_of_scope");
    expect(why(authorize(a, "reports.view", { inScope: true }))).toBe("allowed");
  });

  it("requires ownership for self-service operations", () => {
    const a = actor(["REGISTERED_USER"], [["REGISTERED_USER", "profile.update_self"]]);
    expect(why(authorize(a, "profile.update_self"))).toBe("not_own_resource");
    expect(why(authorize(a, "profile.update_self", { isOwnResource: true }))).toBe("allowed");
  });

  it("gives Admin and Owner nothing from staff roles without MFA", () => {
    for (const role of ["ADMIN", "OWNER"] as const) {
      const a = actor([role], [[role, "settings.view"]]);
      expect(why(authorize(a, "settings.view", { aal: "aal1" }))).toBe("not_granted");
      expect(why(authorize(a, "settings.view", { aal: "aal2" }))).toBe("allowed");
    }
  });

  it("keeps role governance Owner-only, even with an ALLOW override", () => {
    for (const permission of OWNER_ONLY) {
      const admin = actor(["ADMIN"], [], { overrides: [{ permission, effect: "ALLOW" }] });
      expect(why(authorize(admin, permission, verified))).toBe("owner_only");
    }
  });

  it("requires re-authentication and a reason for sensitive actions", () => {
    const owner = actor(["OWNER"], [["OWNER", "roles.assign"]]);
    expect(why(authorize(owner, "roles.assign", { aal: "aal2", recentAuth: true, reason: " " }))).toBe(
      "verification_required",
    );
    expect(why(authorize(owner, "roles.assign", verified))).toBe("allowed");
  });
});

describe("verification and scope from the §25.1 crosswalk", () => {
  const holding = (role: Role, permission: string, extra: Partial<AuthorizationContext> = {}) =>
    actor([role], [[role, permission]], extra);

  it.each(["users.restrict", "users.suspend", "users.restore", "moderation.restrict_user"])(
    "treats %s as sensitive",
    (permission) => {
      const owner = holding("OWNER", permission);
      expect(why(authorize(owner, permission, { aal: "aal2" }))).toBe("verification_required");
      expect(why(authorize(owner, permission, { aal: "aal2", recentAuth: true }))).toBe("verification_required");
      expect(why(authorize(owner, permission, verified))).toBe("allowed");
    },
  );

  it.each(["profile.export_self", "profile.delete_self"])(
    "requires re-authentication but no reason for %s",
    (permission) => {
      const a = holding("REGISTERED_USER", permission);
      expect(why(authorize(a, permission, { isOwnResource: true }))).toBe("verification_required");
      expect(why(authorize(a, permission, { isOwnResource: true, recentAuth: true }))).toBe("allowed");
    },
  );

  it.each(["RESTRICTED", "DELETION_REQUESTED", "DELETION_SCHEDULED"] as const)(
    "requires re-authentication for own-data export while %s",
    (status) => {
      const a = holding("REGISTERED_USER", "profile.export_self", { status });
      expect(why(authorize(a, "profile.export_self", { isOwnResource: true }))).toBe("verification_required");
      expect(why(authorize(a, "profile.export_self", { isOwnResource: true, recentAuth: true }))).toBe("allowed");
    },
  );

  it.each(["content.create_lab", "sources.manage", "topic_library.manage"])(
    "limits %s to the assigned editorial scope",
    (permission) => {
      const editor = holding("CONTENT_EDITOR", permission);
      expect(why(authorize(editor, permission))).toBe("out_of_scope");
      expect(why(authorize(editor, permission, { inScope: true }))).toBe("allowed");
      expect(why(authorize(holding("OWNER", permission), permission, { aal: "aal2" }))).toBe("allowed");
    },
  );
});

describe("untrusted authenticator", () => {
  it("removes privileged grants even at aal2", () => {
    const owner = actor(["OWNER"], [["OWNER", "roles.view"]], { trustedMfa: false });
    expect(why(authorize(owner, "roles.view", verified))).not.toBe("allowed");
    expect(why(authorize({ ...owner, trustedMfa: true }, "roles.view", verified))).toBe("allowed");
  });
});
