import { randomUUID } from "node:crypto";
import type { Sql, TransactionSql } from "postgres";
import { z } from "zod";
import type { AuthorizationContext } from "@/domain/authorization/context";
import { PERMISSIONS } from "@/domain/authorization/permissions";
import { authorize } from "@/domain/authorization/policy";
import { appendAudit } from "@/lib/audit/writer";
import type { Keyring } from "@/lib/audit/keyring";

export const ASSIGNABLE_ROLES = ["ADMIN", "MODERATOR", "CONTENT_EDITOR"] as const;

const expiresAt = z.iso.datetime().nullable();
export const change = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("role.assign"), targetId: z.uuid(), role: z.enum(ASSIGNABLE_ROLES), expiresAt }),
  z.strictObject({ kind: z.literal("role.revoke"), targetId: z.uuid(), role: z.enum(ASSIGNABLE_ROLES) }),
  z.strictObject({
    kind: z.literal("override.set"),
    targetId: z.uuid(),
    permission: z.enum(PERMISSIONS),
    effect: z.enum(["ALLOW", "DENY"]),
    expiresAt,
  }),
  z.strictObject({ kind: z.literal("override.revoke"), targetId: z.uuid(), overrideId: z.uuid() }),
  z.strictObject({ kind: z.literal("mfa.approve"), targetId: z.uuid(), code: z.string().regex(/^[0-9A-Fa-f]{10}$/) }),
]);
export type Change = z.infer<typeof change>;

const REQUIRED = {
  "role.assign": "roles.assign",
  "role.revoke": "roles.revoke",
  "override.set": "permissions.grant",
  "override.revoke": "permissions.revoke",
  "mfa.approve": "roles.assign",
} as const;

export type Actor = {
  context: AuthorizationContext;
  /** From the verified access token. The database checks the live session behind it. */
  sessionId: string | null;
  aal: "aal1" | "aal2";
  recentAuth: boolean;
  reason: string;
};
export type Outcome = { ok: true } | { ok: false; because: string };

type DbResult = {
  result: string;
  before?: string[];
  after?: string[];
  permission?: string;
  effect?: "ALLOW" | "DENY";
  factorId?: string;
};

async function run(
  tx: TransactionSql,
  actor: string,
  session: string | null,
  c: Change,
  why: string,
): Promise<DbResult> {
  const [row] =
    c.kind === "role.assign"
      ? await tx`select assign_role(${actor}, ${session}, ${c.targetId}, ${c.role}, ${c.expiresAt}, ${why}) as r`
      : c.kind === "role.revoke"
        ? await tx`select revoke_role(${actor}, ${session}, ${c.targetId}, ${c.role}) as r`
        : c.kind === "override.set"
          ? await tx`select set_override(${actor}, ${session}, ${c.targetId}, ${c.permission}, ${c.effect}, ${c.expiresAt}, ${why}) as r`
          : c.kind === "override.revoke"
            ? await tx`select revoke_override(${actor}, ${session}, ${c.targetId}, ${c.overrideId}) as r`
            : await tx`select approve_factor(${actor}, ${session}, ${c.targetId}, ${c.code}, ${why}) as r`;
  return row!.r as DbResult;
}

/**
 * The only route for role and permission changes. The change and its record commit together. Refusals are
 * recorded as DENIED; if recording fails, this throws and nothing changes.
 */
export async function applyChange(sql: Sql, keys: Keyring, actor: Actor, input: Change): Promise<Outcome> {
  const c = change.parse(input);
  const by = { actorType: "USER" as const, actorUserId: actor.context.userId };
  const about = { targetType: "profile" as const, targetId: c.targetId, requestId: randomUUID() };
  const reason = actor.reason.trim().slice(0, 500);

  const denied = (tx: TransactionSql, because: string) =>
    appendAudit(tx, keys, {
      action: "access.change_denied",
      ...by,
      ...about,
      reason: reason || null,
      previousValue: null,
      newValue: { operation: c.kind, because },
      outcome: "DENIED",
    });

  const decision = authorize(actor.context, REQUIRED[c.kind], {
    aal: actor.aal,
    recentAuth: actor.recentAuth,
    reason,
  });

  return sql.begin("isolation level read committed", async (tx): Promise<Outcome> => {
    const because = decision.allowed ? null : decision.because;
    const done = because ? { result: because } : await run(tx, by.actorUserId, actor.sessionId, c, reason);
    if (done.result !== "ok") {
      await denied(tx, done.result);
      return { ok: false, because: done.result };
    }
    const base = { ...by, ...about, reason, outcome: "SUCCESS" as const };
    if (c.kind === "role.assign" || c.kind === "role.revoke") {
      await appendAudit(tx, keys, {
        ...base,
        action: c.kind === "role.assign" ? "role.assigned" : "role.revoked",
        previousValue: { roles: done.before! },
        newValue: { roles: done.after!, expiresAt: c.kind === "role.assign" ? c.expiresAt : null },
      });
    } else if (c.kind === "override.set") {
      await appendAudit(tx, keys, {
        ...base,
        action: "permission.override_set",
        previousValue: null,
        newValue: { permission: c.permission, effect: c.effect, expiresAt: c.expiresAt },
      });
    } else if (c.kind === "mfa.approve") {
      await appendAudit(tx, keys, {
        ...base,
        action: "mfa.factor_approved",
        previousValue: null,
        newValue: { factorId: done.factorId! },
      });
    } else {
      await appendAudit(tx, keys, {
        ...base,
        action: "permission.override_revoked",
        newValue: null,
        previousValue: { permission: done.permission!, effect: done.effect!, expiresAt: null },
      });
    }
    return { ok: true };
  }) as Promise<Outcome>;
}
