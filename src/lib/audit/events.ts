/**
 * The only events that may be written (TDOC-12 §21.4). Every shape is strict, so a field that is
 * not listed here (a password, token or code, for example) cannot reach the log.
 */
import { z } from "zod";

const id = z.uuid().transform((v) => v.toLowerCase());
const role = z.enum(["OWNER", "ADMIN", "MODERATOR", "CONTENT_EDITOR", "REGISTERED_USER"]);
const status = z.enum([
  "PENDING_VERIFICATION",
  "ACTIVE",
  "RESTRICTED",
  "SUSPENDED",
  "BANNED",
  "DELETION_REQUESTED",
  "DELETION_SCHEDULED",
  "DELETED_ANONYMIZED",
]);
const permission = z.string().regex(/^[a-z_]+(\.[a-z_]+)+$/);
const effect = z.enum(["ALLOW", "DENY"]);
const code = z.string().regex(/^[a-z_]{1,60}$/);
const instant = z.iso.datetime().nullable();
const version = z.number().int().positive();

const none = z.null().default(null);
const noMetadata = z.strictObject({}).default({});
const factor = z.strictObject({ factor_id: id });

type Shape = {
  target: "profile" | "audit_key";
  outcomes: readonly ("SUCCESS" | "DENIED" | "FAILED")[];
  previous: z.ZodType;
  next: z.ZodType;
  metadata: z.ZodType;
};
const event = (shape: Partial<Shape>): Shape => ({
  target: "profile",
  outcomes: ["SUCCESS"],
  previous: none,
  next: none,
  metadata: noMetadata,
  ...shape,
});
const denied = (metadata: z.ZodType) => event({ outcomes: ["DENIED"], metadata });

export const EVENTS = {
  "account.activated": event({
    previous: z.strictObject({ account_status: status }),
    next: z.strictObject({ account_status: status, role }),
  }),
  "owner.bootstrapped": event({ next: z.strictObject({ role }), metadata: factor }),
  "owner.bootstrap_denied": denied(z.strictObject({ refusal: code })),
  "owner.mfa_approved": event({ metadata: factor }),
  "owner.mfa_approval_denied": denied(z.strictObject({ refusal: code })),
  "mfa.factor_approved": event({ metadata: factor }),
  "role.assigned": event({ next: z.strictObject({ role, expires_at: instant }) }),
  "role.revoked": event({ previous: z.strictObject({ role }) }),
  "permission.override_set": event({
    next: z.strictObject({ permission, effect, expires_at: instant }),
  }),
  "permission.override_revoked": event({
    previous: z.strictObject({ permission, effect }),
  }),
  "access.change_denied": denied(z.strictObject({ operation: code, refusal: code })),
  "mfa.enrolled": event({ metadata: factor }),
  "mfa.disable_authorized": event({ metadata: factor }),
  "mfa.recovery_codes_requested": event({}),
  "mfa.recovery_attempted": event({}),
  "mfa.recovery_used": event({}),
  "mfa.recovery_denied": denied(z.strictObject({ refusal: code })),
  "audit.key_rotated": event({
    target: "audit_key",
    metadata: z.strictObject({ previous_key_version: version, key_version: version }),
  }),
} satisfies Record<string, Shape>;

export type AuditAction = keyof typeof EVENTS;

export type AuditEvent = {
  action: AuditAction;
  actorId: string | null;
  actorType: "USER" | "SYSTEM" | "WORKER";
  targetId: string | null;
  outcome?: "SUCCESS" | "DENIED" | "FAILED";
  reason?: string | null;
  requestId?: string | null;
  previous?: unknown;
  next?: unknown;
  metadata?: unknown;
};

export function parseEvent(input: AuditEvent) {
  if (!Object.hasOwn(EVENTS, input.action)) throw new Error("unknown audit action");
  const shape: Shape = EVENTS[input.action];
  const outcome = input.outcome ?? shape.outcomes[0]!;
  if (!shape.outcomes.includes(outcome)) throw new Error(`${input.action} cannot be ${outcome}`);
  const actorType = z.enum(["USER", "SYSTEM", "WORKER"]).parse(input.actorType);
  const actorId = id.nullable().parse(input.actorId);
  if (actorType === "USER" && actorId === null) throw new Error("a user event needs an actor");
  return {
    action: input.action,
    actor_user_id: actorId,
    actor_type: actorType,
    target_type: shape.target,
    target_id: shape.target === "profile" ? id.nullable().parse(input.targetId) : input.targetId,
    outcome,
    reason: z
      .string()
      .max(500)
      .nullable()
      .parse(input.reason ?? null),
    request_id: z
      .string()
      .max(100)
      .nullable()
      .parse(input.requestId ?? null),
    previous_value: shape.previous.parse(input.previous ?? null) as Record<string, string> | null,
    new_value: shape.next.parse(input.next ?? null) as Record<string, string> | null,
    metadata: shape.metadata.parse(input.metadata ?? {}) as Record<string, string | number>,
  };
}
