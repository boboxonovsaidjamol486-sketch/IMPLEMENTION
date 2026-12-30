/** The activation change and its audit record, for one audited transaction. */
import type postgres from "postgres";
import type { AuditEvent } from "../audit/events.ts";

export function activationWork(userId: string, requestId: string) {
  return async (tx: postgres.TransactionSql) => {
    const [row] = await tx<{ activated: boolean }[]>`
      select public.activate_account(${userId}) as activated`;
    const activated = row?.activated === true;
    const events: AuditEvent[] = activated
      ? [
          {
            action: "account.activated",
            actorId: userId,
            actorType: "USER",
            targetId: userId,
            requestId,
            previous: { account_status: "PENDING_VERIFICATION" },
            next: { account_status: "ACTIVE", role: "REGISTERED_USER" },
          },
        ]
      : [];
    return { result: activated, events };
  };
}
