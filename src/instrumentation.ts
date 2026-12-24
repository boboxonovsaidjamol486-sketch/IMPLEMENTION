import { parseKeyring } from "@/lib/audit/keyring";
import { serverEnv } from "@/lib/env";

export function register() {
  const env = serverEnv();
  // Reject weak or malformed audit keys at startup.
  parseKeyring(env.AUDIT_HMAC_KEYS, env.AUDIT_HMAC_ACTIVE_KEY);
}
