// Verifies the audit chain as the read-only verifier login.
//   node scripts/audit-verify.ts [--checkpoint file] [--save-checkpoint file]
import { readFileSync, writeFileSync } from "node:fs";
import postgres from "postgres";
import { verifyChain, type Checkpoint } from "../src/lib/audit/verify.ts";
import { validateVerifierConfig } from "../src/lib/config/validate.ts";

// An option given without a file must stop the run, not silently skip the checkpoint.
const option = (name: string) => {
  const at = process.argv.indexOf(name);
  if (at === -1) return undefined;
  const value = process.argv[at + 1];
  if (!value || value.startsWith("--")) {
    console.error(`${name} needs a file path`);
    process.exit(2);
  }
  return value;
};

const config = validateVerifierConfig(process.env);
if (!config.ok) {
  console.error(config.errors.join("\n"));
  process.exit(2);
}
const sql = postgres(config.value.auditVerifyDatabaseUrl, { max: 1, prepare: false });
try {
  const from = option("--checkpoint");
  const checkpoint = from ? (JSON.parse(readFileSync(from, "utf8")) as Checkpoint) : undefined;
  const result = await verifyChain(sql, config.value.auditHmacKeys, checkpoint);
  if (!result.ok) {
    console.error(`FAILED at record ${result.sequence}: ${result.problem}`);
    process.exitCode = 1;
  } else {
    console.log(`Verified ${result.records} audit record(s).`);
    const to = option("--save-checkpoint");
    if (to && result.head) writeFileSync(to, JSON.stringify(result.head), { flag: "wx" });
  }
} finally {
  await sql.end();
}
