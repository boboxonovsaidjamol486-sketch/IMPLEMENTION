import "server-only";
import postgres from "postgres";
import { serverEnv } from "@/lib/env";
import { activateAccount } from "./activate";
import type { AuditEvent } from "./events";
import { parseKeyring } from "./keyring";
import { appendAudit } from "./writer";

const globalForAudit = globalThis as unknown as { auditSql?: ReturnType<typeof postgres> };

/** The least-privilege wil_audit_writer connection and signing keys. prepare:false suits transaction poolers. */
export function trusted() {
  const env = serverEnv();
  const sql = (globalForAudit.auditSql ??= postgres(env.AUDIT_DATABASE_URL, { max: 5, prepare: false }));
  return { sql, keys: parseKeyring(env.AUDIT_HMAC_KEYS, env.AUDIT_HMAC_ACTIVE_KEY) };
}

export async function activateVerifiedAccount(userId: string) {
  const { sql, keys } = trusted();
  return activateAccount(sql, keys, userId);
}

export async function recordAudit(event: AuditEvent) {
  const { sql, keys } = trusted();
  await sql.begin("isolation level read committed", (tx) => appendAudit(tx, keys, event));
}
