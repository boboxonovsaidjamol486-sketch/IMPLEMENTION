import { describe, expect, it } from "vitest";
import {
  validateOperatorConfig,
  validateServerConfig,
  validateVerifierConfig,
  type Env,
} from "@/lib/config/validate";

const key = (n: number) => Buffer.alloc(32, n).toString("base64");

const good: Env = {
  APP_ENV: "ci",
  APP_URL: "http://localhost:3100",
  SUPABASE_URL: "http://127.0.0.1:54321",
  SUPABASE_ANON_KEY: "synthetic-anon-key",
  AUDIT_DATABASE_URL: "postgres://wil_audit_writer:synthetic@127.0.0.1:54322/postgres", // secret-scan:allow
  AUDIT_HMAC_KEYS: JSON.stringify({ "1": key(1), "2": key(2) }),
  AUDIT_HMAC_ACTIVE_KEY: "2",
};

function errorsFor(change: Record<string, string | undefined>) {
  const result = validateServerConfig({ ...good, ...change });
  return result.ok ? [] : result.errors;
}

describe("validateServerConfig", () => {
  it("accepts a complete synthetic configuration", () => {
    const result = validateServerConfig(good);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.secureCookies).toBe(false);
      expect(result.value.mfaRecoveryCodes).toBe(false);
      expect(result.value.auditActiveKey).toBe("2");
    }
  });

  it.each([
    "APP_ENV",
    "APP_URL",
    "SUPABASE_URL",
    "SUPABASE_ANON_KEY",
    "AUDIT_DATABASE_URL",
    "AUDIT_HMAC_KEYS",
    "AUDIT_HMAC_ACTIVE_KEY",
  ])("fails closed when %s is missing", (name) => {
    expect(errorsFor({ [name]: undefined }).some((e) => e.startsWith(name))).toBe(true);
    expect(errorsFor({ [name]: "  " }).some((e) => e.startsWith(name))).toBe(true);
  });

  it("rejects an unknown APP_ENV", () => {
    expect(errorsFor({ APP_ENV: "prod" })).toContain(
      "APP_ENV must be one of local, ci, staging, production",
    );
  });

  it("requires https and Secure cookies in staging and production", () => {
    expect(errorsFor({ APP_ENV: "staging" })).toContain(
      "APP_URL must use https when APP_ENV is staging or production",
    );
    const result = validateServerConfig({
      ...good,
      APP_ENV: "production",
      APP_URL: "https://example.test",
    });
    expect(result.ok && result.value.secureCookies).toBe(true);
  });

  it("requires the audit writer role in AUDIT_DATABASE_URL", () => {
    expect(errorsFor({ AUDIT_DATABASE_URL: "postgres://postgres:x@h/db" })).toContain(
      "AUDIT_DATABASE_URL must log in as the wil_audit_writer role",
    );
    expect(errorsFor({ AUDIT_DATABASE_URL: "http://h/db" })).toContain(
      "AUDIT_DATABASE_URL must be a postgres:// or postgresql:// URL",
    );
  });

  it("validates HMAC keys: JSON, base64, 32 bytes, distinct, active key listed", () => {
    expect(errorsFor({ AUDIT_HMAC_KEYS: "nope" })[0]).toMatch(/JSON object/);
    expect(errorsFor({ AUDIT_HMAC_KEYS: "[]" })[0]).toMatch(/JSON object/);
    expect(errorsFor({ AUDIT_HMAC_KEYS: "{}" })[0]).toMatch(/at least one/);
    expect(errorsFor({ AUDIT_HMAC_KEYS: JSON.stringify({ "1": "!!!!" }) })[0]).toMatch(/base64/);
    expect(
      errorsFor({
        AUDIT_HMAC_KEYS: JSON.stringify({ "1": Buffer.alloc(31, 1).toString("base64") }),
      })[0],
    ).toMatch(/at least 32 bytes/);
    expect(errorsFor({ AUDIT_HMAC_KEYS: JSON.stringify({ "1": key(1), "2": key(1) }) })[0]).toMatch(
      /repeats/,
    );
    expect(errorsFor({ AUDIT_HMAC_KEYS: JSON.stringify({ one: key(1) }) })[0]).toMatch(
      /positive integers/,
    );
    expect(errorsFor({ AUDIT_HMAC_ACTIVE_KEY: "3" })).toContain(
      "AUDIT_HMAC_ACTIVE_KEY must name a version listed in AUDIT_HMAC_KEYS",
    );
  });

  it("parses MFA_RECOVERY_CODES, default disabled", () => {
    const on = validateServerConfig({ ...good, MFA_RECOVERY_CODES: "enabled" });
    expect(on.ok && on.value.mfaRecoveryCodes).toBe(true);
    expect(errorsFor({ MFA_RECOVERY_CODES: "yes" })).toContain(
      "MFA_RECOVERY_CODES must be enabled or disabled",
    );
  });

  it("refuses operator-only variables and any service-role key on the web server", () => {
    expect(errorsFor({ BOOTSTRAP_DATABASE_URL: "postgres://u:p@h/d" })).toContain(
      "BOOTSTRAP_DATABASE_URL must not be set on the web server",
    );
    expect(errorsFor({ AUDIT_VERIFY_DATABASE_URL: "postgres://u:p@h/d" })).toContain(
      "AUDIT_VERIFY_DATABASE_URL must not be set on the web server",
    );
    expect(errorsFor({ SUPABASE_SERVICE_ROLE_KEY: "x" })).toContain(
      "SUPABASE_SERVICE_ROLE_KEY must not be set: no service-role key is used",
    );
  });

  it("refuses secret-looking NEXT_PUBLIC_ variables", () => {
    expect(errorsFor({ NEXT_PUBLIC_AUDIT_HMAC_KEYS: "x" })[0]).toMatch(
      /NEXT_PUBLIC_AUDIT_HMAC_KEYS must not exist/,
    );
    expect(errorsFor({ NEXT_PUBLIC_SITE_NAME: "x" })).toEqual([]);
  });

  it("never puts values in error messages", () => {
    const secret = "very-secret-password-value";
    const errors = errorsFor({
      AUDIT_DATABASE_URL: `postgres://other:${secret}@h/db`,
      AUDIT_HMAC_KEYS: `{"1":"${secret}"}`,
      SUPABASE_SERVICE_ROLE_KEY: secret,
      APP_URL: secret,
    });
    expect(errors.length).toBeGreaterThan(0);
    for (const e of errors) expect(e).not.toContain(secret);
  });
});

describe("operator and verifier configuration", () => {
  it("requires BOOTSTRAP_DATABASE_URL for the operator script", () => {
    expect(validateOperatorConfig({}).ok).toBe(false);
    expect(validateOperatorConfig({ BOOTSTRAP_DATABASE_URL: "postgres://u:p@h/d" }).ok).toBe(true);
  });

  it("requires the verifier role and valid keys for verification", () => {
    expect(validateVerifierConfig({}).ok).toBe(false);
    const ok = validateVerifierConfig({
      AUDIT_VERIFY_DATABASE_URL: "postgres://wil_audit_verifier:p@h/d",
      AUDIT_HMAC_KEYS: good.AUDIT_HMAC_KEYS,
    });
    expect(ok.ok).toBe(true);
    const wrongRole = validateVerifierConfig({
      AUDIT_VERIFY_DATABASE_URL: "postgres://wil_audit_writer:p@h/d",
      AUDIT_HMAC_KEYS: good.AUDIT_HMAC_KEYS,
    });
    expect(wrongRole.ok).toBe(false);
  });
});
