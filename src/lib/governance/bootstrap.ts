import { randomUUID } from "node:crypto";
import type { Sql } from "postgres";
import type { Keyring } from "@/lib/audit/keyring";
import { appendAudit } from "@/lib/audit/writer";

export type OperatorResult =
  "ok" | "unknown_account" | "mfa_required" | "code_mismatch" | "owner_exists" | "not_owner" | "target_not_eligible";

type Input = { email: string; reason: string; code: string };

/** `sql` must be the wil_owner_bootstrap connection, which the web application never holds. */
async function operatorAction(
  sql: Sql,
  keys: Keyring,
  input: Input,
  kind: "bootstrap" | "approve",
): Promise<OperatorResult> {
  const reason = input.reason.trim();
  if (!reason) throw new Error("A reason is required");
  const [found] = await sql`select find_account_id(${input.email}) as id`;
  const target = found?.id as string | null;
  if (!target) return "unknown_account";

  return sql.begin("isolation level read committed", async (tx): Promise<OperatorResult> => {
    const [row] =
      kind === "bootstrap"
        ? await tx`select bootstrap_owner(${target}, ${input.code}) as r`
        : await tx`select approve_owner_factor(${target}, ${input.code}) as r`;
    const done = row!.r as { result: OperatorResult; before?: string[]; after?: string[] };
    const about = {
      actorType: "SYSTEM" as const,
      actorUserId: null,
      targetType: "profile" as const,
      targetId: target,
      reason: reason.slice(0, 500),
      requestId: randomUUID(),
    };
    if (done.result !== "ok") {
      await appendAudit(tx, keys, {
        ...about,
        action: kind === "bootstrap" ? "owner.bootstrap_denied" : "owner.mfa_approval_denied",
        previousValue: null,
        newValue: { because: done.result },
        outcome: "DENIED",
      });
    } else if (kind === "bootstrap") {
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
        action: "owner.mfa_approved",
        previousValue: null,
        newValue: null,
        outcome: "SUCCESS",
      });
    }
    return done.result;
  }) as Promise<OperatorResult>;
}

/** One-time creation of the first Owner, approving the authenticator identified by `code`. */
export const bootstrapOwner = (sql: Sql, keys: Keyring, input: Input) => operatorAction(sql, keys, input, "bootstrap");

/** Re-approves the Owner after a lost or replaced authenticator. */
export const approveOwnerFactor = (sql: Sql, keys: Keyring, input: Input) =>
  operatorAction(sql, keys, input, "approve");
