import { randomUUID } from "node:crypto";
import type { Sql } from "postgres";
import type { Keyring } from "@/lib/audit/keyring";
import { appendAudit } from "@/lib/audit/writer";

export type BootstrapResult = "ok" | "unknown_account" | "mfa_required" | "owner_exists" | "target_not_eligible";

/**
 * One-time creation of the first Owner. `sql` must be the wil_owner_bootstrap connection, which the web
 * application never holds. `hasVerifiedMfa` asks the Auth server.
 */
export async function bootstrapOwner(
  sql: Sql,
  keys: Keyring,
  input: { email: string; reason: string; hasVerifiedMfa: (userId: string) => Promise<boolean> },
): Promise<BootstrapResult> {
  const reason = input.reason.trim();
  if (!reason) throw new Error("A reason is required");
  const [found] = await sql`select find_account_id(${input.email}) as id`;
  const target = found?.id as string | null;
  if (!target) return "unknown_account";
  const mfa = await input.hasVerifiedMfa(target);

  return sql.begin("isolation level read committed", async (tx): Promise<BootstrapResult> => {
    const about = {
      actorType: "SYSTEM" as const,
      actorUserId: null,
      targetType: "profile" as const,
      targetId: target,
      reason: reason.slice(0, 500),
      requestId: randomUUID(),
    };
    const done = mfa
      ? ((await tx`select bootstrap_owner(${target}) as r`)[0]!.r as {
          result: string;
          before?: string[];
          after?: string[];
        })
      : { result: "mfa_required" };
    if (done.result === "ok") {
      await appendAudit(tx, keys, {
        ...about,
        action: "owner.bootstrapped",
        previousValue: { roles: done.before! },
        newValue: { roles: done.after! },
        outcome: "SUCCESS",
      });
    } else {
      await appendAudit(tx, keys, {
        ...about,
        action: "owner.bootstrap_denied",
        previousValue: null,
        newValue: { because: done.result },
        outcome: "DENIED",
      });
    }
    return done.result as BootstrapResult;
  }) as Promise<BootstrapResult>;
}
