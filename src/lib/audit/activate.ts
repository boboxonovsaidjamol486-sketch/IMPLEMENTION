import { randomUUID } from "node:crypto";
import type { Sql } from "postgres";
import type { Keyring } from "./keyring";
import { appendAudit } from "./writer";

/** Activates a verified account and records it atomically. Safe to call repeatedly. */
export async function activateAccount(sql: Sql, keys: Keyring, userId: string): Promise<boolean> {
  return sql.begin("isolation level read committed", async (tx) => {
    const [row] = await tx`select activate_account(${userId}) as activated`;
    if (!row?.activated) return false;
    await appendAudit(tx, keys, {
      action: "account.activated",
      actorType: "SYSTEM",
      actorUserId: null,
      targetType: "profile",
      targetId: userId,
      reason: "email verified",
      previousValue: { status: "PENDING_VERIFICATION" },
      newValue: { status: "ACTIVE", roles: ["REGISTERED_USER"] },
      outcome: "SUCCESS",
      requestId: randomUUID(),
    });
    return true;
  }) as Promise<boolean>;
}
