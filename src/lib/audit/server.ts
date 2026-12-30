/** The web server’s only way to write audited changes. */
import "server-only";
import postgres from "postgres";
import { getServerConfig } from "../config/server.ts";
import { auditedTransaction, type Keyring } from "./writer.ts";
import type { AuditEvent } from "./events.ts";

let connection: postgres.Sql | undefined;

export function withAudit<T>(
  work: (tx: postgres.TransactionSql) => Promise<{ result: T; events: AuditEvent[] }>,
): Promise<T> {
  const config = getServerConfig();
  // Prepared statements are off for the transaction pooler (ARC01-02).
  connection ??= postgres(config.auditDatabaseUrl, { max: 5, prepare: false });
  const ring: Keyring = {
    keys: config.auditHmacKeys,
    activeVersion: Number(config.auditActiveKey),
  };
  return auditedTransaction(connection, ring, work);
}
