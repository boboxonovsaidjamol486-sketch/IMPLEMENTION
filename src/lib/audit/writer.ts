/**
 * Appends to the audit chain inside the caller's transaction, so a protected change and its record
 * commit together or not at all. Fails closed: an unreadable or unverifiable head stops the write.
 */
import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { ALGORITHM, STREAM, fieldsFromRow, sign, signatureMatches } from "./chain.ts";
import type { Keys, SignedFields, StoredRow } from "./chain.ts";
import { parseEvent, type AuditEvent } from "./events.ts";

export type Keyring = { keys: Keys; activeVersion: number };
type Head = { sequence: number; hash: string | null; keyVersion: number };

async function lockAndReadHead(tx: postgres.TransactionSql, keys: Keys): Promise<Head | null> {
  // The same lock the database trigger takes; writers queue here until the holder commits.
  await tx`select pg_advisory_xact_lock(hashtext(${"wil.audit." + STREAM}))`;
  const [row] = await tx<StoredRow[]>`
    select * from public.audit_logs where stream_id = ${STREAM}
    order by sequence_no desc limit 1`;
  if (!row) return null;
  if (!signatureMatches(fieldsFromRow(row), row.record_hash, keys)) {
    throw new Error("the newest audit record does not verify; audited writes are stopped");
  }
  return { sequence: Number(row.sequence_no), hash: row.record_hash, keyVersion: row.key_version };
}

async function insert(
  tx: postgres.TransactionSql,
  event: AuditEvent,
  head: Head | null,
  ring: Keyring,
): Promise<Head> {
  const parsed = parseEvent(event);
  const fields: SignedFields = {
    id: randomUUID(),
    ...parsed,
    occurred_at: new Date().toISOString(),
    previous_hash: head?.hash ?? null,
    stream_id: STREAM,
    sequence_no: (head?.sequence ?? 0) + 1,
    algorithm: ALGORITHM,
    key_version: ring.activeVersion,
  };
  const hash = sign(fields, ring.keys);
  const json = (value: unknown) => (value === null ? null : tx.json(value as postgres.JSONValue));
  await tx`
    insert into public.audit_logs (id, actor_user_id, actor_type, action, target_type, target_id,
      occurred_at, reason, previous_value, new_value, outcome, request_id, metadata,
      previous_hash, record_hash, stream_id, sequence_no, algorithm, key_version, db_txid)
    values (${fields.id}, ${fields.actor_user_id}, ${fields.actor_type}, ${fields.action},
      ${fields.target_type}, ${fields.target_id}, ${fields.occurred_at}, ${fields.reason},
      ${json(fields.previous_value)}, ${json(fields.new_value)}, ${fields.outcome},
      ${fields.request_id}, ${json(fields.metadata)}, ${fields.previous_hash}, ${hash},
      ${fields.stream_id}, ${fields.sequence_no}, ${fields.algorithm}, ${fields.key_version},
      pg_current_xact_id())`;
  return { sequence: fields.sequence_no, hash, keyVersion: fields.key_version };
}

export async function appendAudit(
  tx: postgres.TransactionSql,
  ring: Keyring,
  event: AuditEvent,
): Promise<void> {
  if (event.action === "audit.key_rotated") throw new Error("rotation is recorded by the writer");
  if (!ring.keys[String(ring.activeVersion)]) throw new Error("the active audit key is missing");
  let head = await lockAndReadHead(tx, ring.keys);
  if (head && ring.activeVersion < head.keyVersion) {
    throw new Error("the active audit key is older than the chain; audited writes are refused");
  }
  if (head && ring.activeVersion > head.keyVersion) {
    head = await insert(
      tx,
      {
        action: "audit.key_rotated",
        actorId: null,
        actorType: "SYSTEM",
        targetId: String(ring.activeVersion),
        metadata: { previous_key_version: head.keyVersion, key_version: ring.activeVersion },
      },
      head,
      ring,
    );
  }
  await insert(tx, event, head, ring);
}

/** Runs a protected change and writes its records in one transaction. */
export async function auditedTransaction<T>(
  sql: postgres.Sql,
  ring: Keyring,
  work: (tx: postgres.TransactionSql) => Promise<{ result: T; events: AuditEvent[] }>,
): Promise<T> {
  const outcome = await sql.begin("isolation level read committed", async (tx) => {
    const { result, events } = await work(tx);
    for (const event of events) await appendAudit(tx, ring, event);
    return { result };
  });
  return (outcome as { result: T }).result;
}
