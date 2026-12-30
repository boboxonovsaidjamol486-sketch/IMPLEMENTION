/**
 * What a signed-in session may see on /account (TDOC-03 A.2, TDOC-12 §21.2). Pure, deny by default.
 */
export type AccountAccess = "allowed" | "mfa_required" | "unavailable";

export function accountAccess(input: {
  status: string | null | undefined;
  hasVerifiedFactor: boolean;
  aal: string | null | undefined;
}): AccountAccess {
  if (input.status !== "ACTIVE" && input.status !== "RESTRICTED") return "unavailable";
  if (input.hasVerifiedFactor && input.aal !== "aal2") return "mfa_required";
  return "allowed";
}
