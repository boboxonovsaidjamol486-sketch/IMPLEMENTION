import "server-only";
import { authorizationContext, type AuthorizationContext } from "@/domain/authorization/context";
import { supabaseServer } from "@/lib/supabase/server";

export type Account = { context: AuthorizationContext; aal: "aal1" | "aal2" };

/** Identity comes from the Auth server (getUser), never from an unverified cookie. Returns null on any doubt. */
export async function currentAccount(): Promise<Account | null> {
  const supabase = await supabaseServer();
  const { data: auth, error } = await supabase.auth.getUser();
  if (error || !auth.user) return null;
  const { data, error: contextError } = await supabase.rpc("my_authorization_context");
  const context = authorizationContext.safeParse(data);
  if (contextError || !context.success || context.data.userId !== auth.user.id) return null;
  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return { context: context.data, aal: level?.currentLevel === "aal2" ? "aal2" : "aal1" };
}
