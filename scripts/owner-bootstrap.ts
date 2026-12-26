/**
 * Operator-only, run from a trusted machine:
 *   npm run owner:bootstrap   -- --email <email> --code <confirmation code> --reason "<why>"
 *   npm run owner:approve-mfa -- --email <email> --code <confirmation code> --reason "<why>"
 * The Owner reads the code from their security page and passes it over a channel the operator trusts.
 */
import { parseArgs } from "node:util";
import postgres from "postgres";
import { parseKeyring } from "../src/lib/audit/keyring";
import { approveOwnerFactor, bootstrapOwner } from "../src/lib/governance/bootstrap";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    code: { type: "string" },
    reason: { type: "string" },
    "approve-mfa": { type: "boolean" },
  },
});
if (!values.email || !values.code || !values.reason)
  throw new Error("Usage: --email <email> --code <code> --reason <text>");
const url = process.env.BOOTSTRAP_DATABASE_URL;
if (!url) throw new Error("BOOTSTRAP_DATABASE_URL is not set");

const keys = parseKeyring(process.env.AUDIT_HMAC_KEYS, process.env.AUDIT_HMAC_ACTIVE_KEY);
const sql = postgres(url, { max: 1, prepare: false });
const run = values["approve-mfa"] ? approveOwnerFactor : bootstrapOwner;
const result = await run(sql, keys, { email: values.email, code: values.code, reason: values.reason });
await sql.end();

if (result !== "ok") {
  console.error(`Refused: ${result}`);
  process.exit(1);
}
console.log(
  `${values["approve-mfa"] ? "Owner authenticator approved" : "Owner created"} and recorded. Disable the wil_owner_bootstrap login now.`,
);
