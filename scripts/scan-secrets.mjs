// Repository secret scan (TDOC-13 TEST13-03). Scans git-tracked files only.
// A line containing `secret-scan:allow` is skipped (use for documented throwaway test values).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PATTERNS = [
  ["private key block", /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["AWS access key id", /\bAKIA[0-9A-Z]{16}\b/],
  ["live payment key", /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/],
  ["Anthropic API key", /\bsk-ant-[A-Za-z0-9_-]{20,}\b/],
  [
    "database URL with a password",
    /postgres(?:ql)?:\/\/[^\s:@/]+:(?!replace-me|\$\{|\$[A-Za-z_])[^\s@/]{3,}@/,
  ],
];
const FORBIDDEN_FILE = /(^|\/)(\.env(\..+)?|.*\.pem|.*\.p12|id_rsa|id_ed25519)$/;
const ALLOWED_FILE = /(^|\/)\.env\.example$/;

function jwtRole(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

/** @returns {string[]} descriptions of findings (never the secret itself) */
export function findSecrets(path, text) {
  const findings = [];
  if (FORBIDDEN_FILE.test(path) && !ALLOWED_FILE.test(path)) {
    findings.push(`${path}: file type must not be committed`);
  }
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    if (line.includes("secret-scan:allow")) return;
    for (const [label, pattern] of PATTERNS) {
      if (pattern.test(line)) findings.push(`${path}:${index + 1}: ${label}`);
    }
    for (const token of line.match(
      /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g,
    ) ?? []) {
      if (jwtRole(token) === "service_role")
        findings.push(`${path}:${index + 1}: service-role token`);
    }
  });
  return findings;
}

function main() {
  const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter(Boolean);
  const findings = [];
  for (const file of files) {
    if (file === "package-lock.json") continue;
    let text;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (text.includes("\0")) continue;
    findings.push(...findSecrets(file, text));
  }
  if (findings.length > 0) {
    console.error("Secret scan failed:\n" + findings.map((f) => `  ${f}`).join("\n"));
    process.exit(1);
  }
  console.log(`Secret scan passed: ${files.length} tracked files checked.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
