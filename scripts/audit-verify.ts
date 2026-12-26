/**
 * Read-only integrity check. Connect as wil_audit_verifier.
 *   npm run audit:verify -- [--checkpoint file.json] [--save-checkpoint file.json] [--min-records n]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import postgres from "postgres";
import { parseKeyring } from "../src/lib/audit/keyring";
import { unresolvedRecoveryAttempts } from "../src/lib/audit/reconcile";
import { readRecords } from "../src/lib/audit/store";
import { verifyChain } from "../src/lib/audit/verify";

const { values } = parseArgs({
  options: { checkpoint: { type: "string" }, "save-checkpoint": { type: "string" }, "min-records": { type: "string" } },
});
const url = process.env.AUDIT_VERIFY_DATABASE_URL;
if (!url) throw new Error("AUDIT_VERIFY_DATABASE_URL is not set");
const keys = parseKeyring(process.env.AUDIT_HMAC_KEYS, process.env.AUDIT_HMAC_ACTIVE_KEY);
const sql = postgres(url, { max: 1, prepare: false });
const expected = values.checkpoint ? JSON.parse(readFileSync(values.checkpoint, "utf8")) : undefined;
const rows = await readRecords(sql);
const result = verifyChain(rows, keys, expected);
await sql.end();

if (!result.ok) {
  console.error(`AUDIT VERIFICATION FAILED at sequence ${result.sequence}: ${result.problem}`);
  process.exit(1);
}
if (result.count < Number(values["min-records"] ?? 0)) {
  console.error(`AUDIT VERIFICATION FAILED: only ${result.count} records`);
  process.exit(1);
}
console.log(`Audit chain verified: ${result.count} records`);
const unresolved = unresolvedRecoveryAttempts(rows);
if (unresolved.length) console.warn(`WARNING: ${unresolved.length} recovery-code attempt(s) have no recorded result`);
if (values["save-checkpoint"] && result.checkpoint) {
  writeFileSync(values["save-checkpoint"], JSON.stringify(result.checkpoint), { flag: "wx" });
}
