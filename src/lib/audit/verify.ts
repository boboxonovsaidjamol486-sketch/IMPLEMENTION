import type { Keyring } from "./keyring";
import { ALGORITHM, mac, sameHash, signRecord, STREAM } from "./record";
import { toRecord, type Row } from "./store";

/** A signed statement of the chain head. Keep copies somewhere the database's administrators cannot change. */
export type Checkpoint = { streamId: string; sequence: number; recordHash: string; keyVersion: number; mac: string };
export type Result =
  { ok: true; count: number; checkpoint: Checkpoint | null } | { ok: false; sequence: number; problem: string };

const CHECKPOINT_DOMAIN = "wil:audit-checkpoint:v1\n";

/** Verifies every record in sequence order, then compares with a previously exported checkpoint if given. */
export function verifyChain(rows: Row[], keys: Keyring, expected?: Checkpoint): Result {
  let previous: { hash: string; keyVersion: number } | null = null;
  for (const [index, row] of rows.entries()) {
    const sequence = index + 1;
    const fail = (problem: string): Result => ({ ok: false, sequence, problem });
    let record;
    let computed;
    try {
      record = toRecord(row);
      if (record.sequence !== sequence) return fail("sequence gap or reordering");
      if (record.streamId !== STREAM || record.algorithm !== ALGORITHM) return fail("unexpected stream or algorithm");
      if (record.previousHash !== (previous?.hash ?? null)) return fail("previous hash does not match");
      if (previous && record.keyVersion < previous.keyVersion) return fail("key version went backwards");
      const key = keys.key(record.keyVersion);
      if (!key) return fail(`no key for version ${record.keyVersion}`);
      computed = signRecord(record, key);
    } catch {
      return fail("record cannot be canonicalized");
    }
    if (!sameHash(computed, row.record_hash)) return fail("HMAC mismatch");
    previous = { hash: row.record_hash, keyVersion: record.keyVersion };
  }

  if (expected) {
    const { mac: signature, ...body } = expected;
    const key = keys.key(expected.keyVersion);
    const fail = (problem: string): Result => ({ ok: false, sequence: expected.sequence, problem });
    if (!key || !sameHash(mac(key, CHECKPOINT_DOMAIN, body), signature)) return fail("checkpoint signature invalid");
    const anchored = rows[expected.sequence - 1];
    if (!anchored) return fail("chain is shorter than the checkpoint (records removed)");
    if (anchored.record_hash !== expected.recordHash) return fail("history differs from the checkpoint");
  }

  if (!previous) return { ok: true, count: 0, checkpoint: null };
  const body = { streamId: STREAM, sequence: rows.length, recordHash: previous.hash, keyVersion: previous.keyVersion };
  const signature = mac(keys.key(previous.keyVersion)!, CHECKPOINT_DOMAIN, body);
  return { ok: true, count: rows.length, checkpoint: { ...body, mac: signature } };
}
