import { z } from "zod";

const status = z.enum(["PENDING_VERIFICATION", "ACTIVE"]);
const uuid = z.uuid();
const role = z.string().regex(/^[A-Z_]+$/);
const roles = z.strictObject({ roles: z.array(role) });
const reason = z.string().trim().min(1).max(500);
const override = z.strictObject({
  permission: z.string().max(60),
  effect: z.enum(["ALLOW", "DENY"]),
  expiresAt: z.iso.datetime().nullable(),
});
const about = { targetType: z.literal("profile"), targetId: uuid, requestId: uuid };
const byUser = { actorType: z.literal("USER"), actorUserId: uuid, ...about };

/**
 * Allowlist of auditable events. Strict schemas keep secrets and stray personal data out of the log;
 * add a schema here before auditing a new action.
 */
export const auditEvent = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("account.activated"),
    actorType: z.literal("SYSTEM"),
    actorUserId: z.null(),
    targetType: z.literal("profile"),
    targetId: uuid,
    reason: z.literal("email verified"),
    previousValue: z.strictObject({ status }),
    newValue: z.strictObject({ status, roles: z.array(z.literal("REGISTERED_USER")) }),
    outcome: z.literal("SUCCESS"),
    requestId: uuid,
  }),
  z.strictObject({
    action: z.literal("owner.bootstrapped"),
    actorType: z.literal("SYSTEM"),
    actorUserId: z.null(),
    ...about,
    reason,
    previousValue: roles,
    newValue: roles,
    outcome: z.literal("SUCCESS"),
  }),
  z.strictObject({
    action: z.enum(["owner.bootstrap_denied", "owner.mfa_approval_denied"]),
    actorType: z.literal("SYSTEM"),
    actorUserId: z.null(),
    ...about,
    reason,
    previousValue: z.null(),
    newValue: z.strictObject({ because: z.string().max(40) }),
    outcome: z.literal("DENIED"),
  }),
  z.strictObject({
    action: z.literal("owner.mfa_approved"),
    actorType: z.literal("SYSTEM"),
    actorUserId: z.null(),
    ...about,
    reason,
    previousValue: z.null(),
    newValue: z.null(),
    outcome: z.literal("SUCCESS"),
  }),
  z.strictObject({
    action: z.literal("mfa.factor_approved"),
    ...byUser,
    reason,
    previousValue: z.null(),
    newValue: z.strictObject({ factorId: uuid }),
    outcome: z.literal("SUCCESS"),
  }),
  z.strictObject({
    action: z.enum(["role.assigned", "role.revoked"]),
    ...byUser,
    reason,
    previousValue: roles,
    newValue: z.strictObject({ roles: z.array(role), expiresAt: z.iso.datetime().nullable() }),
    outcome: z.literal("SUCCESS"),
  }),
  z.strictObject({
    action: z.enum(["permission.override_set", "permission.override_revoked"]),
    ...byUser,
    reason,
    previousValue: override.nullable(),
    newValue: override.nullable(),
    outcome: z.literal("SUCCESS"),
  }),
  z.strictObject({
    action: z.literal("access.change_denied"),
    ...byUser,
    reason: reason.nullable(),
    previousValue: z.null(),
    newValue: z.strictObject({ operation: z.string().max(40), because: z.string().max(40) }),
    outcome: z.literal("DENIED"),
  }),
  z.strictObject({
    action: z.enum([
      "mfa.enrolled",
      "mfa.disable_authorized",
      "mfa.recovery_codes_requested",
      "mfa.recovery_attempted",
      "mfa.recovery_used",
      "mfa.recovery_denied",
    ]),
    ...byUser,
    reason,
    previousValue: z.null(),
    newValue: z.null(),
    outcome: z.enum(["SUCCESS", "DENIED"]),
  }),
  z.strictObject({
    action: z.literal("audit.key_rotated"),
    actorType: z.literal("SYSTEM"),
    actorUserId: z.null(),
    targetType: z.literal("audit_stream"),
    targetId: z.literal("platform"),
    reason: z.literal("active signing key changed"),
    previousValue: z.strictObject({ keyVersion: z.int().positive() }),
    newValue: z.strictObject({ keyVersion: z.int().positive() }),
    outcome: z.literal("SUCCESS"),
    requestId: uuid,
  }),
]);
export type AuditEvent = z.infer<typeof auditEvent>;
