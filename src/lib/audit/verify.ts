/** Read-only verification of the whole chain, with an optional externally stored checkpoint. */
import type postgres from "postgres";
import { ALGORITHM, STREAM, fieldsFromRow, signatureMatches } from "./chain.ts";
import type { Keys, StoredRow } from "./chain.ts";

export type Checkpoint = { sequence: number; hash: string };
export type Verification =
  | { ok: true; records: number; head: Checkpoint | null }
  | { ok: false; sequence: number; problem: string };

export async function verifyChain(
  sql: postgres.Sql,
  keys: Keys,
  checkpoint?: Checkpoint,
  batch = 500,
): Promise<Verification> {
  let sequence = 0;
  let hash: string | null = null;
  let keyVersion = 0;
  let checkpointSeen = false;
  // One snapshot, so records appended while we read cannot confuse the result.
  return (await sql.begin("isolation level repeatable read read only", async (tx) => {
    for (;;) {
      const rows = await tx<StoredRow[]>`
        select * from public.audit_logs where stream_id = ${STREAM} and sequence_no > ${sequence}
        order by sequence_no limit ${batch}`;
      for (const row of rows) {
        const next = sequence + 1;
        const fail = (problem: string): Verification => ({ ok: false, sequence: next, problem });
        if (Number(row.sequence_no) !== next) return fail("a record is missing");
        if (row.previous_hash !== hash) return fail("the link to the previous record is broken");
        if (row.algorithm !== ALGORITHM) return fail("unexpected algorithm");
        if (row.key_version < keyVersion) return fail("the key version went backwards");
        if (!keys[String(row.key_version)]) return fail("no key for this record’s version");
        if (!signatureMatches(fieldsFromRow(row), row.record_hash, keys)) {
          return fail("the record does not match its signature");
        }
        if (checkpoint?.sequence === next) {
          if (checkpoint.hash !== row.record_hash) return fail("history differs from checkpoint");
          checkpointSeen = true;
        }
        sequence = next;
        hash = row.record_hash;
        keyVersion = row.key_version;
      }
      if (rows.length < batch) break;
    }
    if (checkpoint && !checkpointSeen) {
      return {
        ok: false,
        sequence: checkpoint.sequence,
        problem: "records up to the checkpoint are missing",
      };
    }
    return { ok: true, records: sequence, head: hash ? { sequence, hash } : null };
  })) as Verification;
}
