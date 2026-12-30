/**
 * The single authorization decision path (TDOC-03 §13, A.1, A.2, A.8). Deny by default.
 * The context must be built by the server from the database and the verified session, for each
 * request. Nothing in it may come from the client or from user_metadata.
 */
import "server-only";
import { z } from "zod";
import {
  ORDINARY_PERMISSIONS,
  OWNER_ONLY,
  OWN_RESOURCE_ONLY,
  PERMISSIONS,
  PUBLIC_PERMISSIONS,
  ROLES,
  ROLE_BASELINES,
  SENSITIVE,
  SENSITIVE_IN_BULK,
  type Permission,
} from "./catalog";

export const ACCOUNT_STATUSES = [
  "PENDING_VERIFICATION",
  "ACTIVE",
  "RESTRICTED",
  "SUSPENDED",
  "BANNED",
  "DELETION_REQUESTED",
  "DELETION_SCHEDULED",
  "DELETED_ANONYMIZED",
] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

const FRESH_CODE_MS = 2 * 60 * 1000;
const time = z.iso.datetime({ offset: true });

const contextSchema = z.strictObject({
  userId: z.uuid(),
  status: z.enum(ACCOUNT_STATUSES),
  roles: z.array(
    z.strictObject({ code: z.enum(ROLES), expiresAt: time.nullable(), revokedAt: time.nullable() }),
  ),
  grants: z.array(z.strictObject({ role: z.enum(ROLES), permission: z.string() })),
  overrides: z.array(
    z.strictObject({
      permission: z.string(),
      effect: z.enum(["ALLOW", "DENY"]),
      expiresAt: time.nullable(),
      revokedAt: time.nullable(),
      // M1 overrides are global. Any scope is one this policy cannot validate.
      scope: z.unknown().optional(),
    }),
  ),
  /** Live aal2 session opened with the exact factor that has an unrevoked approval. */
  trustedMfa: z.boolean(),
  totpVerifiedAt: time.nullable(),
});
export type AuthorizationContext = z.infer<typeof contextSchema>;

export type AccessRequest = {
  permission: string;
  resource?: { ownerId: string };
  bulk?: boolean;
};

export type DenyReason =
  | "unknown_permission"
  | "not_authenticated"
  | "invalid_context"
  | "account_state"
  | "unevaluable_scope"
  | "explicit_deny"
  | "not_granted"
  | "not_resource_owner"
  | "fresh_code_required";
export type Decision = { allowed: true } | { allowed: false; reason: DenyReason };

const allow: Decision = { allowed: true };
const deny = (reason: DenyReason): Decision => ({ allowed: false, reason });
const known = new Set<string>(PERMISSIONS);

/** A.2 and A.9 items 01 and 02. Anything not listed needs an ACTIVE account. */
function statusPermits(status: AccountStatus, permission: Permission): boolean {
  if (status === "ACTIVE") return true;
  if (permission === "profile.export_self") {
    return ["RESTRICTED", "DELETION_REQUESTED", "DELETION_SCHEDULED"].includes(status);
  }
  if (permission === "profile.delete_self") {
    return ["RESTRICTED", "SUSPENDED", "BANNED"].includes(status);
  }
  return false;
}

/** `context` is `null` for a visitor. `now` is the server clock. */
export function authorize(
  context: unknown,
  request: AccessRequest,
  now: Date = new Date(),
): Decision {
  if (!known.has(request.permission)) return deny("unknown_permission");
  const permission = request.permission as Permission;

  if (context === null) {
    return PUBLIC_PERMISSIONS.has(permission) ? allow : deny("not_authenticated");
  }
  const parsed = contextSchema.safeParse(context);
  if (!parsed.success || Number.isNaN(now.getTime())) return deny("invalid_context");
  const actor = parsed.data;

  const live = (row: { expiresAt: string | null; revokedAt: string | null }) =>
    row.revokedAt === null && (row.expiresAt === null || Date.parse(row.expiresAt) > now.getTime());
  const overrides = actor.overrides.filter((o) => o.permission === permission && live(o));
  if (overrides.some((o) => o.scope !== undefined && o.scope !== null)) {
    return deny("unevaluable_scope");
  }

  // A non-active account still has what any visitor has.
  if (actor.status !== "ACTIVE" && PUBLIC_PERMISSIONS.has(permission)) return allow;
  if (!statusPermits(actor.status, permission)) return deny("account_state");

  const roles = new Set(actor.roles.filter(live).map((r) => r.code));
  const privileged = roles.has("OWNER") || roles.has("ADMIN");

  // A.8.1: the status must be ACTIVE as well as the role and the trusted session.
  const protectedOwner = roles.has("OWNER") && actor.status === "ACTIVE" && actor.trustedMfa;
  if (!protectedOwner && overrides.some((o) => o.effect === "DENY")) return deny("explicit_deny");

  // Without trusted MFA an Owner or Admin keeps only what an ordinary member has.
  const roleCounts = (role: (typeof ROLES)[number]) =>
    roles.has(role) && (!privileged || actor.trustedMfa || role === "REGISTERED_USER");
  // The database may narrow a role baseline but never widen it.
  const fromRole = actor.grants.some(
    (g) =>
      g.permission === permission &&
      roleCounts(g.role) &&
      ROLE_BASELINES[g.role].includes(permission),
  );
  const fromOverride =
    overrides.some((o) => o.effect === "ALLOW") &&
    !OWNER_ONLY.has(permission) &&
    (ORDINARY_PERMISSIONS.has(permission)
      ? !privileged || actor.trustedMfa || ROLE_BASELINES.REGISTERED_USER.includes(permission)
      : privileged && actor.trustedMfa);
  if (!fromRole && !fromOverride) return deny("not_granted");

  if (OWN_RESOURCE_ONLY.has(permission) && request.resource?.ownerId !== actor.userId) {
    return deny("not_resource_owner");
  }

  if (SENSITIVE.has(permission) || (request.bulk && SENSITIVE_IN_BULK.has(permission))) {
    const age = actor.totpVerifiedAt ? now.getTime() - Date.parse(actor.totpVerifiedAt) : NaN;
    if (!actor.trustedMfa || !(age >= 0 && age <= FRESH_CODE_MS)) {
      return deny("fresh_code_required");
    }
  }
  return allow;
}

export class AuthorizationError extends Error {
  constructor(readonly reason: DenyReason) {
    super("not authorized");
    this.name = "AuthorizationError";
  }
}

/** For protected server operations: throws unless the request is allowed. */
export function requirePermission(context: unknown, request: AccessRequest, now?: Date): void {
  const decision = authorize(context, request, now);
  if (!decision.allowed) throw new AuthorizationError(decision.reason);
}
