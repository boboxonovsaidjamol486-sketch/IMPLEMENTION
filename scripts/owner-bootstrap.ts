/**
 * Operator-only, run from a trusted machine:
 *   npm run owner:bootstrap -- --email you@example.com --reason "Initial Owner"
 * The account must already be confirmed, active and enrolled in MFA.
 */
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { parseKeyring } from "../src/lib/audit/keyring";
import { bootstrapOwner } from "../src/lib/governance/bootstrap";

function need(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const { values } = parseArgs({ options: { email: { type: "string" }, reason: { type: "string" } } });
if (!values.email || !values.reason) throw new Error("Usage: owner:bootstrap -- --email <email> --reason <text>");

const keys = parseKeyring(process.env.AUDIT_HMAC_KEYS, process.env.AUDIT_HMAC_ACTIVE_KEY);
const admin = createClient(need("SUPABASE_URL"), need("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const sql = postgres(need("BOOTSTRAP_DATABASE_URL"), { max: 1, prepare: false });

const result = await bootstrapOwner(sql, keys, {
  email: values.email,
  reason: values.reason,
  hasVerifiedMfa: async (userId) => {
    const { data, error } = await admin.auth.admin.mfa.listFactors({ userId });
    if (error) throw new Error("could not read the account's MFA factors");
    return data.factors.some((f) => f.factor_type === "totp" && f.status === "verified");
  },
});
await sql.end();

if (result !== "ok") {
  console.error(`Owner bootstrap refused: ${result}`);
  process.exit(1);
}
console.log("Owner created and recorded. Disable the wil_owner_bootstrap login now.");
