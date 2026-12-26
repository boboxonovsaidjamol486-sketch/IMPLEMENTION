import "server-only";
import { redirect } from "next/navigation";
import { authorizationContext, type AuthorizationContext } from "@/domain/authorization/context";
import { activateVerifiedAccount } from "@/lib/audit/server";
import { supabaseServer } from "@/lib/supabase/server";

export type Account = {
  context: AuthorizationContext;
  aal: "aal1" | "aal2";
  /** A verified factor exists, so this session must reach aal2 before it is treated as fully signed in. */
  hasVerifiedFactor: boolean;
  totpFactorId: string | null;
  sessionId: string | null;
  viaRecoveryCode: boolean;
};

/** Identity comes from the Auth server (getUser), never from an unverified cookie. Returns null on any doubt. */
export async function currentAccount(): Promise<Account | null> {
  const supabase = await supabaseServer();
  const { data: auth, error } = await supabase.auth.getUser();
  if (error || !auth.user) return null;
  const load = async () => {
    const { data, error: contextError } = await supabase.rpc("my_authorization_context");
    return contextError ? authorizationContext.safeParse(null) : authorizationContext.safeParse(data);
  };
  let context = await load();
  if (context.success && context.data.status === "PENDING_VERIFICATION" && auth.user.email_confirmed_at) {
    try {
      await activateVerifiedAccount(auth.user.id);
      context = await load();
    } catch (cause) {
      // Fail closed: without its audit record the account stays pending.
      console.error("account activation failed", cause instanceof Error ? cause.message : "unknown error");
    }
  }
  if (!context.success || context.data.userId !== auth.user.id) return null;
  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const { data: token } = await supabase.auth.getClaims();
  // Factors come from the Auth server, so a token that outlived a removed factor no longer counts as aal2.
  const verified = (auth.user.factors ?? []).filter((f) => f.status === "verified");
  // A session keeps every method it has used, so only the latest second factor describes it now.
  const usedAt = (method: string) =>
    Math.max(
      0,
      ...(level?.currentAuthenticationMethods ?? []).map((m) =>
        typeof m !== "string" && m.method === method ? m.timestamp : 0,
      ),
    );
  return {
    context: context.data,
    aal: verified.length > 0 && level?.currentLevel === "aal2" ? "aal2" : "aal1",
    hasVerifiedFactor: verified.length > 0,
    totpFactorId: verified.find((f) => f.factor_type === "totp")?.id ?? null,
    sessionId: token?.claims.session_id ?? null,
    viaRecoveryCode: usedAt("mfa/recovery_code") > usedAt("totp"),
  };
}

export const isPrivileged = (account: Account) => account.context.roles.some((r) => r === "OWNER" || r === "ADMIN");

/** For protected pages and actions: signed in, and past the second step whenever one is enrolled. */
export async function requireAccount(): Promise<Account> {
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
  if (account.hasVerifiedFactor && account.aal !== "aal2") redirect("/mfa");
  return account;
}
