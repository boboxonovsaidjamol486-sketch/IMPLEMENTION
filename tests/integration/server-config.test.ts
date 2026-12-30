import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const key = Buffer.alloc(32, 7).toString("base64");
const base = {
  APP_ENV: "ci",
  APP_URL: "http://localhost:3100",
  SUPABASE_URL: "http://127.0.0.1:54321",
  SUPABASE_ANON_KEY: "synthetic-anon-key",
  AUDIT_DATABASE_URL: "postgres://wil_audit_writer:synthetic@127.0.0.1:54322/postgres", // secret-scan:allow
  AUDIT_HMAC_KEYS: JSON.stringify({ "1": key }),
  AUDIT_HMAC_ACTIVE_KEY: "1",
};

beforeEach(() => {
  vi.resetModules();
  for (const name of Object.keys(base)) vi.stubEnv(name, base[name as keyof typeof base]);
});
afterEach(() => vi.unstubAllEnvs());

describe("server configuration loader and health route", () => {
  it("loads valid configuration and the health route reports ok", async () => {
    const { getServerConfig } = await import("@/lib/config/server");
    expect(getServerConfig().appEnv).toBe("ci");
    const { GET } = await import("@/app/api/v1/health/route");
    const response = GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("throws without leaking values and the health route answers 503 when invalid", async () => {
    vi.stubEnv("AUDIT_HMAC_ACTIVE_KEY", "9");
    vi.stubEnv("SUPABASE_URL", "not a url secret-marker");
    const { getServerConfig } = await import("@/lib/config/server");
    expect(() => getServerConfig()).toThrow(/AUDIT_HMAC_ACTIVE_KEY/);
    try {
      getServerConfig();
    } catch (e) {
      expect(String(e)).not.toContain("secret-marker");
    }
    const { GET } = await import("@/app/api/v1/health/route");
    const response = GET();
    expect(response.status).toBe(503);
    expect(JSON.stringify(await response.json())).not.toContain("AUDIT");
  });
});
