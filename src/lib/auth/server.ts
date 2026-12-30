import "server-only";
import { randomUUID } from "node:crypto";
import { withAudit } from "@/lib/audit/server";
import { activationWork } from "./activation";
import { accountAccess, type AccountAccess } from "./access";
import { sessionClient } from "./supabase";

export function activateAccount(userId: string): Promise<boolean> {
  return withAudit(activationWork(userId, randomUUID()));
}

/** Logs the failure class only: no message, address or token. */
export function logAuthFailure(step: string, error: unknown): void {
  const code = (error as { code?: unknown } | null)?.code;
  console.error(`auth ${step} failed (${typeof code === "string" ? code : "no code"})`);
}

export type CurrentAccount =
  | { access: "signed_out" }
  | { access: Exclude<AccountAccess, "allowed"> }
  | { access: "allowed"; email: string; displayName: string; status: string };

/** Validates the session with the Auth server on every call; cookie contents alone are not trusted. */
export async function currentAccount(): Promise<CurrentAccount> {
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { access: "signed_out" };

  // Own row only, through RLS, with the visitor's own token.
  const profile = await supabase
    .from("profiles")
    .select("display_name, account_status")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile.error) {
    logAuthFailure("profile read", profile.error);
    return { access: "unavailable" };
  }
  const level = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const access = accountAccess({
    status: profile.data?.account_status,
    hasVerifiedFactor: (data.user.factors ?? []).some((f) => f.status === "verified"),
    aal: level.error ? null : level.data.currentLevel,
  });
  if (access !== "allowed") return { access };
  return {
    access,
    email: data.user.email ?? "",
    displayName: profile.data!.display_name,
    status: profile.data!.account_status,
  };
}
