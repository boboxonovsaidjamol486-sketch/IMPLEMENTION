import type { AuthorizationContext } from "./context";
import {
  GUEST_PERMISSIONS,
  isPermission,
  OWN_RESOURCE,
  REAUTH_SELF,
  OWNER_ONLY,
  SCOPED,
  SENSITIVE,
} from "./permissions";

export type Request = {
  /** Authenticator assurance level from Supabase. aal2 means MFA was completed. */
  aal?: "aal1" | "aal2";
  isOwnResource?: boolean;
  inScope?: boolean;
  recentAuth?: boolean;
  reason?: string;
};

export type Denial =
  | "unknown_permission"
  | "sign_in_required"
  | "account_status"
  | "not_granted"
  | "explicit_deny"
  | "owner_only"
  | "not_own_resource"
  | "out_of_scope"
  | "verification_required";
export type Decision = { allowed: true } | { allowed: false; because: Denial };

const deny = (because: Denial): Decision => ({ allowed: false, because });

/** The single authorization path (TDOC-03 §13.1). `actor` is null for guests. */
export function authorize(actor: AuthorizationContext | null, permission: string, request: Request = {}): Decision {
  if (!isPermission(permission)) return deny("unknown_permission");
  if (!actor) return GUEST_PERMISSIONS.has(permission) ? { allowed: true } : deny("sign_in_required");

  // Account state is evaluated before any grant. The per-action matrix for limited states is still open,
  // so they get public reads and, where documented, self-export only.
  if (actor.status === "DELETED_ANONYMIZED") return deny("account_status");
  if (actor.status !== "ACTIVE") {
    if (GUEST_PERMISSIONS.has(permission)) return { allowed: true };
    const canExport = ["RESTRICTED", "DELETION_REQUESTED", "DELETION_SCHEDULED"].includes(actor.status);
    if (!(canExport && permission === "profile.export_self")) return deny("account_status");
    if (!request.isOwnResource) return deny("not_own_resource");
    return request.recentAuth === true ? { allowed: true } : deny("verification_required");
  }

  // Owner and Admin must have completed MFA (D1) with an approved authenticator. Otherwise their staff grants
  // do not exist.
  const mfaMissing =
    !(request.aal === "aal2" && actor.trustedMfa) && actor.roles.some((r) => r === "OWNER" || r === "ADMIN");
  const grants = actor.roleGrants.filter((g) => !(mfaMissing && (g.role === "OWNER" || g.role === "ADMIN")));
  const overrides = actor.overrides.filter((o) => o.permission === permission);
  const isOwner = actor.roles.includes("OWNER") && !mfaMissing;

  if (OWNER_ONLY.has(permission) && !isOwner) return deny("owner_only");
  if (!isOwner && overrides.some((o) => o.effect === "DENY")) return deny("explicit_deny");
  const allowedByRole = grants.some((g) => g.permission === permission);
  const allowedByOverride = !mfaMissing && overrides.some((o) => o.effect === "ALLOW");
  if (!allowedByRole && !allowedByOverride) return deny("not_granted");

  if (OWN_RESOURCE.has(permission) && request.isOwnResource !== true) return deny("not_own_resource");
  if (SCOPED.has(permission) && !isOwner && request.inScope !== true) return deny("out_of_scope");
  if (SENSITIVE.has(permission) && !(request.recentAuth === true && request.reason?.trim())) {
    return deny("verification_required");
  }
  if (REAUTH_SELF.has(permission) && request.recentAuth !== true) return deny("verification_required");
  return { allowed: true };
}
