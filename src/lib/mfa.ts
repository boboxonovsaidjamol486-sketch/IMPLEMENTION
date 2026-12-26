import { createHash } from "node:crypto";

/** Same value as public.factor_code(): identifies one authenticator to the person approving it. */
export const factorCode = (factorId: string) =>
  createHash("sha256").update(factorId).digest("hex").slice(0, 10).toUpperCase();

/**
 * Recovery codes need server support in Supabase Auth, which the SDK option does not provide. Off unless the
 * environment states that it has verified that support.
 */
export const recoveryCodesEnabled = () => process.env.MFA_RECOVERY_CODES === "enabled";
