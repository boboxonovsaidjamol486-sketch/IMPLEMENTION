import { defineConfig } from "@playwright/test";

const realSupabase = process.env.E2E_SUPABASE === "1";

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: { baseURL: "http://localhost:3100", screenshot: "only-on-failure", trace: "retain-on-failure" },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100/api/v1/health",
    reuseExistingServer: false,
    env: {
      APP_ENV: "ci",
      APP_URL: "http://localhost:3100",
      // Without a Supabase stack, point at a closed port: public pages must still work.
      SUPABASE_URL: realSupabase ? process.env.SUPABASE_URL! : "http://127.0.0.1:9",
      SUPABASE_ANON_KEY: realSupabase ? process.env.SUPABASE_ANON_KEY! : "not-a-real-key",
      AUDIT_DATABASE_URL: realSupabase ? process.env.AUDIT_DATABASE_URL! : "postgres://nobody@127.0.0.1:9/none",
      AUDIT_HMAC_KEYS: realSupabase
        ? process.env.AUDIT_HMAC_KEYS!
        : `{"1":"${Buffer.alloc(32, 7).toString("base64")}"}`,
      AUDIT_HMAC_ACTIVE_KEY: "1",
      MFA_RECOVERY_CODES: realSupabase ? "enabled" : "disabled",
    },
  },
});
