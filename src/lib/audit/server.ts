import "server-only";
import postgres from "postgres";
import { serverEnv } from "@/lib/env";
import { activateAccount } from "./activate";
import { parseKeyring } from "./keyring";

const globalForAudit = globalThis as unknown as { auditSql?: ReturnType<typeof postgres> };

/** Uses the least-privilege wil_audit_writer connection. prepare:false suits transaction-mode poolers. */
export async function activateVerifiedAccount(userId: string) {
  const env = serverEnv();
  const sql = (globalForAudit.auditSql ??= postgres(env.AUDIT_DATABASE_URL, { max: 5, prepare: false }));
  return activateAccount(sql, parseKeyring(env.AUDIT_HMAC_KEYS, env.AUDIT_HMAC_ACTIVE_KEY), userId);
}
