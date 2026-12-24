import { randomUUID } from "node:crypto";
import type { TransactionSql } from "postgres";
import { auditEvent, type AuditEvent } from "./events";
import type { Keyring } from "./keyring";
import { ALGORITHM, sameHash, signRecord, STREAM, type AuditRecord } from "./record";
import { readRecords, toRecord } from "./store";

/**
 * Appends inside the caller's transaction, so the protected change and its record commit or roll back together.
 * The advisory lock is held until commit, which makes writers to the stream sequential.
 * The transaction must be READ COMMITTED; a stale snapshot is rejected by the database.
 */
export async function appendAudit(tx: TransactionSql, keys: Keyring, input: AuditEvent) {
  const event = auditEvent.parse(input);
  await tx`select pg_advisory_xact_lock(hashtextextended(${"wil:audit:" + STREAM}, 0))`;
  const [row] = await readRecords(tx, { newest: 1 });
  let head = row ? toRecord(row) : null;

  if (head) {
    // Refuse to build on a head that does not verify.
    const key = keys.key(head.keyVersion);
    if (!key || !sameHash(signRecord(head, key), row!.record_hash)) throw new Error("audit head failed verification");
    if (keys.active < head.keyVersion) throw new Error("active audit key is older than the chain");
  }
  let headHash = row?.record_hash ?? null;

  // SQL NULL, not a JSON null, when there is no value.
  const json = (value: unknown) => (value === null ? null : tx.json(value as never));

  const insert = async (next: AuditEvent) => {
    const record: AuditRecord = {
      ...next,
      id: randomUUID(),
      streamId: STREAM,
      sequence: (head?.sequence ?? 0) + 1,
      previousHash: headHash,
      algorithm: ALGORITHM,
      keyVersion: keys.active,
      occurredAt: new Date().toISOString(),
      metadata: {},
    };
    const hash = signRecord(record, keys.key(keys.active)!);
    await tx`insert into audit_logs (id, stream_id, sequence_no, previous_hash, algorithm, key_version,
        actor_user_id, actor_type, action, target_type, target_id, occurred_at, reason, previous_value, new_value,
        outcome, request_id, metadata, record_hash, db_txid)
      values (${record.id}, ${record.streamId}, ${record.sequence}, ${record.previousHash}, ${record.algorithm},
        ${record.keyVersion}, ${record.actorUserId}, ${record.actorType}, ${record.action}, ${record.targetType},
        ${record.targetId}, ${record.occurredAt}, ${record.reason}, ${json(record.previousValue)},
        ${json(record.newValue)}, ${record.outcome}, ${record.requestId}, ${tx.json({})}, ${hash},
        pg_current_xact_id())`;
    head = record;
    headHash = hash;
  };

  if (head && head.keyVersion !== keys.active) {
    await insert({
      action: "audit.key_rotated",
      actorType: "SYSTEM",
      actorUserId: null,
      targetType: "audit_stream",
      targetId: STREAM,
      reason: "active signing key changed",
      previousValue: { keyVersion: head.keyVersion },
      newValue: { keyVersion: keys.active },
      outcome: "SUCCESS",
      requestId: event.requestId,
    });
  }
  await insert(event);
}
