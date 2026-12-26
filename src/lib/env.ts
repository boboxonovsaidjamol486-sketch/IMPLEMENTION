import { z } from "zod";

const schema = z.object({
  APP_ENV: z.enum(["local", "ci", "staging", "production"]),
  APP_URL: z.url(),
  SUPABASE_URL: z.url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  AUDIT_DATABASE_URL: z.url(),
  AUDIT_HMAC_KEYS: z.string().min(1),
  AUDIT_HMAC_ACTIVE_KEY: z.string().min(1),
  MFA_RECOVERY_CODES: z.enum(["enabled", "disabled"]).default("disabled"),
});

/** Fails closed: a missing or ambiguous environment identity stops the request. */
export function serverEnv() {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    // Names only, never values.
    throw new Error(`Invalid environment: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`);
  }
  return parsed.data;
}

export const secureCookies = () => ["staging", "production"].includes(process.env.APP_ENV ?? "production");
