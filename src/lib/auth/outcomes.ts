/**
 * Maps provider errors to what the visitor is told. Pure. Provider messages are never shown, and
 * no result differs according to whether an email address is registered.
 */
export const MESSAGES = {
  checkEmail:
    "Check your email. If this address can be registered or still needs confirming, a confirmation link has been sent to it.",
  badCredentials: "Wrong email or password, or the email address is not confirmed yet.",
  badLink: "This confirmation link is invalid or has expired.",
  wait: "Too many attempts. Wait a little and try again.",
  unavailable: "The service is not available right now. Try again later.",
  weakPassword: "Choose a different password of at least 15 characters.",
  invalidEmail: "Enter a valid email address.",
} as const;

export type ProviderError = { code?: string | undefined; status?: number | undefined };

const isRateLimit = (e: ProviderError) =>
  e.status === 429 ||
  e.code === "over_request_rate_limit" ||
  e.code === "over_email_send_rate_limit";

export function signUpFailure(e: ProviderError): keyof typeof MESSAGES {
  // The per-address resend limit only applies to an address that already has an unconfirmed
  // account, so showing "wait" for it would reveal the registration.
  if (e.code === "over_email_send_rate_limit") return "checkEmail";
  if (e.code === "user_already_exists" || e.code === "email_exists") return "checkEmail";
  if (isRateLimit(e)) return "wait";
  if (e.code === "weak_password") return "weakPassword";
  if (e.code === "email_address_invalid") return "invalidEmail";
  return "unavailable";
}

export function signInFailure(e: ProviderError): keyof typeof MESSAGES {
  if (isRateLimit(e)) return "wait";
  if (
    e.code === "invalid_credentials" ||
    e.code === "email_not_confirmed" ||
    e.code === "user_banned"
  )
    return "badCredentials";
  return "unavailable";
}

export function confirmFailure(e: ProviderError): keyof typeof MESSAGES {
  if (isRateLimit(e)) return "wait";
  if (e.status !== undefined && e.status >= 400 && e.status < 500) return "badLink";
  return "unavailable";
}
