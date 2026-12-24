import type { Sql, TransactionSql } from "postgres";
import { STREAM, type AuditRecord } from "./record";

export type Row = Record<string, unknown> & { record_hash: string };

export async function readRecords(sql: Sql | TransactionSql, { newest }: { newest?: number } = {}) {
  const rows = newest
    ? await sql`select * from audit_logs where stream_id = ${STREAM} order by sequence_no desc limit ${newest}`
    : // Verification reads every row, so a record hidden under another stream name is reported, not skipped.
      await sql`select * from audit_logs order by stream_id <> ${STREAM}, sequence_no`;
  return rows as unknown as Row[];
}

export const toRecord = (r: Row): AuditRecord => ({
  id: r.id as string,
  streamId: r.stream_id as string,
  sequence: Number(r.sequence_no),
  previousHash: r.previous_hash as string | null,
  algorithm: r.algorithm as string,
  keyVersion: r.key_version as number,
  actorUserId: r.actor_user_id as string | null,
  actorType: r.actor_type as string,
  action: r.action as string,
  targetType: r.target_type as string,
  targetId: r.target_id as string | null,
  occurredAt: (r.occurred_at as Date).toISOString(),
  reason: r.reason as string | null,
  previousValue: r.previous_value,
  newValue: r.new_value,
  outcome: r.outcome as string,
  requestId: r.request_id as string | null,
  metadata: r.metadata,
});
