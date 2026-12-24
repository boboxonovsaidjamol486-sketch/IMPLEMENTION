import { z } from "zod";

const status = z.enum(["PENDING_VERIFICATION", "ACTIVE"]);
const uuid = z.uuid();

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
