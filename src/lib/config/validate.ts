/**
 * Pure configuration validation (TDOC-14 §19.1). No side effects, no `server-only`,
 * so it can be unit-tested. Error messages name variables and rules, never values.
 */

export type Env = Readonly<Record<string, string | undefined>>;
export type ConfigResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export const APP_ENVS = ["local", "ci", "staging", "production"] as const;
export type AppEnv = (typeof APP_ENVS)[number];

export type ServerConfig = {
  appEnv: AppEnv;
  appUrl: string;
  secureCookies: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  auditDatabaseUrl: string;
  auditHmacKeys: Readonly<Record<string, Buffer>>;
  auditActiveKey: string;
  mfaRecoveryCodes: boolean;
};

export type OperatorConfig = { bootstrapDatabaseUrl: string };
export type VerifierConfig = {
  auditVerifyDatabaseUrl: string;
  auditHmacKeys: Readonly<Record<string, Buffer>>;
};

const MIN_KEY_BYTES = 32;

/** Variables that must never exist: the design uses no service-role key (TDOC-14 §19.1). */
const FORBIDDEN_SERVER_VARIABLES = ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY"];
/** Public (browser-exposed) variables must not carry secret material. */
const SECRET_NAME_PATTERN = /SECRET|SERVICE_ROLE|HMAC|DATABASE_URL|PASSWORD|PRIVATE|TOKEN/i;

function present(env: Env, name: string): string | undefined {
  const value = env[name];
  return value === undefined || value.trim() === "" ? undefined : value;
}

function parseUrl(value: string, protocols: string[]): URL | null {
  try {
    const url = new URL(value);
    return protocols.includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function dbUrl(env: Env, name: string, role: string | null, errors: string[]): string | undefined {
  const value = present(env, name);
  if (value === undefined) {
    errors.push(`${name} is required`);
    return undefined;
  }
  const url = parseUrl(value, ["postgres:", "postgresql:"]);
  if (!url || !url.hostname) {
    errors.push(`${name} must be a postgres:// or postgresql:// URL`);
    return undefined;
  }
  if (role !== null && decodeURIComponent(url.username) !== role) {
    errors.push(`${name} must log in as the ${role} role`);
    return undefined;
  }
  return value;
}

function hmacKeys(env: Env, errors: string[]): Record<string, Buffer> | undefined {
  const raw = present(env, "AUDIT_HMAC_KEYS");
  if (raw === undefined) {
    errors.push("AUDIT_HMAC_KEYS is required");
    return undefined;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    errors.push("AUDIT_HMAC_KEYS must be a JSON object of version to base64 key");
    return undefined;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    errors.push("AUDIT_HMAC_KEYS must be a JSON object of version to base64 key");
    return undefined;
  }
  const entries = Object.entries(parsed as Record<string, unknown>);
  if (entries.length === 0) {
    errors.push("AUDIT_HMAC_KEYS must list at least one key version");
    return undefined;
  }
  const keys: Record<string, Buffer> = {};
  const seen = new Set<string>();
  let valid = true;
  for (const [version, value] of entries) {
    if (!/^[1-9][0-9]{0,8}$/.test(version)) {
      errors.push("AUDIT_HMAC_KEYS versions must be positive integers");
      valid = false;
      continue;
    }
    if (
      typeof value !== "string" ||
      value.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(value)
    ) {
      errors.push(`AUDIT_HMAC_KEYS version ${version} must be a base64 string`);
      valid = false;
      continue;
    }
    const bytes = Buffer.from(value, "base64");
    if (bytes.length < MIN_KEY_BYTES) {
      errors.push(
        `AUDIT_HMAC_KEYS version ${version} must decode to at least ${MIN_KEY_BYTES} bytes`,
      );
      valid = false;
      continue;
    }
    const fingerprint = bytes.toString("base64");
    if (seen.has(fingerprint)) {
      errors.push(`AUDIT_HMAC_KEYS version ${version} repeats another version's key`);
      valid = false;
      continue;
    }
    seen.add(fingerprint);
    keys[version] = bytes;
  }
  return valid ? keys : undefined;
}

function publicVariableGuard(env: Env, errors: string[]): void {
  for (const name of FORBIDDEN_SERVER_VARIABLES) {
    if (present(env, name) !== undefined) {
      errors.push(`${name} must not be set: no service-role key is used`);
    }
  }
  for (const name of Object.keys(env)) {
    if (name.startsWith("NEXT_PUBLIC_") && SECRET_NAME_PATTERN.test(name)) {
      errors.push(`${name} must not exist: NEXT_PUBLIC_ variables reach the browser`);
    }
  }
}

/** Configuration for the web server. Fails closed. */
export function validateServerConfig(env: Env): ConfigResult<ServerConfig> {
  const errors: string[] = [];

  const rawEnv = present(env, "APP_ENV");
  let appEnv: AppEnv | undefined;
  if (rawEnv === undefined) errors.push("APP_ENV is required");
  else if (!(APP_ENVS as readonly string[]).includes(rawEnv)) {
    errors.push(`APP_ENV must be one of ${APP_ENVS.join(", ")}`);
  } else appEnv = rawEnv as AppEnv;

  const rawAppUrl = present(env, "APP_URL");
  let appUrl: string | undefined;
  if (rawAppUrl === undefined) errors.push("APP_URL is required");
  else {
    const url = parseUrl(rawAppUrl, ["http:", "https:"]);
    if (!url) errors.push("APP_URL must be an http(s) URL");
    else if ((appEnv === "staging" || appEnv === "production") && url.protocol !== "https:") {
      errors.push("APP_URL must use https when APP_ENV is staging or production");
    } else appUrl = rawAppUrl;
  }

  const rawSupabaseUrl = present(env, "SUPABASE_URL");
  let supabaseUrl: string | undefined;
  if (rawSupabaseUrl === undefined) errors.push("SUPABASE_URL is required");
  else if (!parseUrl(rawSupabaseUrl, ["http:", "https:"]))
    errors.push("SUPABASE_URL must be an http(s) URL");
  else supabaseUrl = rawSupabaseUrl;

  const anonKey = present(env, "SUPABASE_ANON_KEY");
  if (anonKey === undefined) errors.push("SUPABASE_ANON_KEY is required");
  else if (/\s/.test(anonKey)) errors.push("SUPABASE_ANON_KEY must not contain whitespace");

  const auditDatabaseUrl = dbUrl(env, "AUDIT_DATABASE_URL", "wil_audit_writer", errors);
  const keys = hmacKeys(env, errors);

  const active = present(env, "AUDIT_HMAC_ACTIVE_KEY");
  if (active === undefined) errors.push("AUDIT_HMAC_ACTIVE_KEY is required");
  else if (keys && !Object.hasOwn(keys, active)) {
    errors.push("AUDIT_HMAC_ACTIVE_KEY must name a version listed in AUDIT_HMAC_KEYS");
  }

  const recovery = present(env, "MFA_RECOVERY_CODES") ?? "disabled";
  if (recovery !== "enabled" && recovery !== "disabled") {
    errors.push("MFA_RECOVERY_CODES must be enabled or disabled");
  }

  for (const name of ["BOOTSTRAP_DATABASE_URL", "AUDIT_VERIFY_DATABASE_URL"]) {
    if (present(env, name) !== undefined) {
      errors.push(`${name} must not be set on the web server`);
    }
  }
  publicVariableGuard(env, errors);

  if (
    errors.length > 0 ||
    !appEnv ||
    !appUrl ||
    !supabaseUrl ||
    !anonKey ||
    !auditDatabaseUrl ||
    !keys ||
    !active
  ) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      appEnv,
      appUrl,
      secureCookies: appEnv === "staging" || appEnv === "production",
      supabaseUrl,
      supabaseAnonKey: anonKey,
      auditDatabaseUrl,
      auditHmacKeys: keys,
      auditActiveKey: active,
      mfaRecoveryCodes: recovery === "enabled",
    },
  };
}

/** Configuration for the Owner bootstrap script, run on an operator machine only. */
export function validateOperatorConfig(env: Env): ConfigResult<OperatorConfig> {
  const errors: string[] = [];
  const url = dbUrl(env, "BOOTSTRAP_DATABASE_URL", null, errors);
  publicVariableGuard(env, errors);
  if (errors.length > 0 || !url) return { ok: false, errors };
  return { ok: true, value: { bootstrapDatabaseUrl: url } };
}

/** Configuration for audit-chain verification. */
export function validateVerifierConfig(env: Env): ConfigResult<VerifierConfig> {
  const errors: string[] = [];
  const url = dbUrl(env, "AUDIT_VERIFY_DATABASE_URL", "wil_audit_verifier", errors);
  const keys = hmacKeys(env, errors);
  publicVariableGuard(env, errors);
  if (errors.length > 0 || !url || !keys) return { ok: false, errors };
  return { ok: true, value: { auditVerifyDatabaseUrl: url, auditHmacKeys: keys } };
}

export class ConfigError extends Error {
  readonly errors: string[];
  constructor(errors: string[]) {
    super(`Invalid configuration: ${errors.join("; ")}`);
    this.name = "ConfigError";
    this.errors = errors;
  }
}
