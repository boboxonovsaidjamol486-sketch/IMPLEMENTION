import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findSecrets } from "../../scripts/scan-secrets.mjs";
import { scanBundleDir } from "../../scripts/scan-bundles.mjs";

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe("repository secret scan", () => {
  it("flags secret shapes without printing them", () => {
    const pk = "-----BEGIN " + "PRIVATE KEY-----";
    const jwt =
      "eyJhbGciOiJIUzI1NiJ9." +
      Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url") +
      ".c2lnbmF0dXJlLXNpZw";
    const text = [pk, `token ${jwt}`, "DB=postgres://app:hunter2hunter@db.example/x"].join("\n"); // secret-scan:allow
    const findings = findSecrets("a.txt", text);
    expect(findings).toHaveLength(3);
    for (const f of findings) {
      expect(f).not.toContain("hunter2hunter");
      expect(f).not.toContain(jwt);
    }
  });

  it("allows placeholders, anon-role tokens and marked throwaway values", () => {
    const anon =
      "eyJhbGciOiJIUzI1NiJ9." +
      Buffer.from(JSON.stringify({ role: "anon" })).toString("base64url") +
      ".c2lnbmF0dXJlLXNpZw";
    expect(findSecrets("a.md", "postgres://wil_audit_writer:replace-me@127.0.0.1/x")).toEqual([]);
    expect(findSecrets("a.md", anon)).toEqual([]);
    expect(
      findSecrets("ci.yml", "url: postgres://postgres:postgres@localhost/x # secret-scan:allow"),
    ).toEqual([]);
  });

  it("rejects committed env and key files but allows .env.example", () => {
    expect(findSecrets(".env.local", "A=1")).toHaveLength(1);
    expect(findSecrets("keys/server.pem", "x")).toHaveLength(1);
    expect(findSecrets(".env.example", "A=1")).toEqual([]);
  });
});

describe("browser bundle scan", () => {
  function bundle(content: string) {
    const root = mkdtempSync(join(tmpdir(), "bundle-"));
    dirs.push(root);
    mkdirSync(join(root, "chunks"));
    writeFileSync(join(root, "chunks", "app.js"), content);
    return root;
  }
  const env = {
    AUDIT_HMAC_KEYS: JSON.stringify({ "1": Buffer.alloc(32, 9).toString("base64") }),
    AUDIT_DATABASE_URL: "postgres://wil_audit_writer:pw-123456@h/db", // secret-scan:allow
  };

  it("passes a clean bundle", () => {
    expect(scanBundleDir(bundle("console.log('hello')"), env)).toEqual([]);
  });

  it("fails when a secret value or name is present", () => {
    const value = Buffer.alloc(32, 9).toString("base64");
    expect(scanBundleDir(bundle(`var k="${value}"`), env)).toHaveLength(1);
    expect(scanBundleDir(bundle("process.env.AUDIT_DATABASE_URL"), env).length).toBeGreaterThan(0);
  });

  it("fails closed when the directory is missing or empty", () => {
    expect(scanBundleDir(join(tmpdir(), "no-such-bundle-dir"), env)).toHaveLength(1);
    const empty = mkdtempSync(join(tmpdir(), "empty-"));
    dirs.push(empty);
    expect(scanBundleDir(empty, env)).toHaveLength(1);
  });
});
