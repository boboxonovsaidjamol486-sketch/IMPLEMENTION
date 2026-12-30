/** The signed record and its HMAC (TDOC-02 §15.3). No database and no configuration here. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { canonicalize, type Json } from "./canonical.ts";

export const STREAM = "platform";
export const ALGORITHM = "HMAC-SHA-256";
const DOMAIN = "wil:audit:v1\n";

export type Keys = Readonly<Record<string, Buffer>>;

/** Every stored column except record_hash and the database-assigned db_txid. */
export type SignedFields = {
  id: string;
  actor_user_id: string | null;
  actor_type: string;
  action: string;
  target_type: string;
  target_id: string | null;
  occurred_at: string;
  reason: string | null;
  previous_value: Json;
  new_value: Json;
  outcome: string;
  request_id: string | null;
  metadata: Json;
  previous_hash: string | null;
  stream_id: string;
  sequence_no: number;
  algorithm: string;
  key_version: number;
};

export function sign(fields: SignedFields, keys: Keys): string {
  const key = keys[String(fields.key_version)];
  if (!key) throw new Error(`no audit key for version ${fields.key_version}`);
  return createHmac("sha256", key)
    .update(DOMAIN + canonicalize(fields))
    .digest("hex");
}

export function signatureMatches(fields: SignedFields, hash: string, keys: Keys): boolean {
  const expected = Buffer.from(sign(fields, keys), "utf8");
  const actual = Buffer.from(hash, "utf8");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export type StoredRow = Omit<SignedFields, "occurred_at" | "sequence_no"> & {
  occurred_at: Date;
  sequence_no: string | number;
  record_hash: string;
};

/** Rebuilds exactly what was signed from a row read back from the database. */
export function fieldsFromRow(row: StoredRow): SignedFields {
  return {
    id: row.id,
    actor_user_id: row.actor_user_id,
    actor_type: row.actor_type,
    action: row.action,
    target_type: row.target_type,
    target_id: row.target_id,
    occurred_at: row.occurred_at.toISOString(),
    reason: row.reason,
    previous_value: row.previous_value,
    new_value: row.new_value,
    outcome: row.outcome,
    request_id: row.request_id,
    metadata: row.metadata,
    previous_hash: row.previous_hash,
    stream_id: row.stream_id,
    sequence_no: Number(row.sequence_no),
    algorithm: row.algorithm,
    key_version: row.key_version,
  };
}
