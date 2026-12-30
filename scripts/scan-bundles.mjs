// Fails when secret names or values appear in browser bundles (.next/static).
// Run after `next build` with the build environment still set, so values can be compared.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SECRET_NAMES = [
  "AUDIT_HMAC",
  "AUDIT_DATABASE_URL",
  "AUDIT_VERIFY_DATABASE_URL",
  "BOOTSTRAP_DATABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
];
const SECRET_VARIABLES = [
  "AUDIT_DATABASE_URL",
  "AUDIT_VERIFY_DATABASE_URL",
  "BOOTSTRAP_DATABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** Secret values worth searching for, derived from the environment. */
export function secretValues(env) {
  const values = [];
  for (const name of SECRET_VARIABLES) if (env[name]) values.push([name, env[name]]);
  try {
    for (const [version, key] of Object.entries(JSON.parse(env.AUDIT_HMAC_KEYS ?? "{}"))) {
      if (typeof key === "string" && key.length >= 16)
        values.push([`AUDIT_HMAC_KEYS version ${version}`, key]);
    }
  } catch {
    /* malformed keys are the configuration validator's concern */
  }
  return values;
}

/** @returns {string[]} findings, naming files and labels, never values */
export function scanBundleDir(dir, env) {
  if (!existsSync(dir)) return [`${dir} does not exist: build first (the scan fails closed)`];
  const files = walk(dir);
  if (files.length === 0) return [`${dir} is empty: nothing was scanned (the scan fails closed)`];
  const values = secretValues(env);
  const findings = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const name of SECRET_NAMES)
      if (text.includes(name)) findings.push(`${file}: contains name ${name}`);
    for (const [label, value] of values)
      if (text.includes(value)) findings.push(`${file}: contains the value of ${label}`);
  }
  return findings;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? ".next/static";
  const findings = scanBundleDir(dir, process.env);
  if (findings.length > 0) {
    console.error("Bundle scan failed:\n" + findings.map((f) => `  ${f}`).join("\n"));
    process.exit(1);
  }
  console.log(`Bundle scan passed: ${walk(dir).length} files under ${dir}.`);
}
