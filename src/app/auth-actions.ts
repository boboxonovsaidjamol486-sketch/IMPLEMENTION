"use server";
/** M1-ACT-01 to 04 (TDOC-12 §21.3). All validation and decisions happen here, on the server. */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { endSession } from "@/lib/auth/end-session";
import { MESSAGES, confirmFailure, signInFailure, signUpFailure } from "@/lib/auth/outcomes";
import { activateAccount, logAuthFailure } from "@/lib/auth/server";
import { sessionClient, statelessClient } from "@/lib/auth/supabase";
import { signInSchema, signUpSchema, tokenHashSchema } from "@/lib/auth/validation";
import type { FormState } from "@/lib/auth/form-state";

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

function fieldErrors(issues: readonly { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0]);
    errors[field] ??= field === "email" ? MESSAGES.invalidEmail : issue.message;
  }
  return errors;
}

export async function signUp(_previous: FormState, form: FormData): Promise<FormState> {
  const values = { email: text(form, "email"), displayName: text(form, "displayName") };
  const input = signUpSchema.safeParse({ ...values, password: text(form, "password") });
  if (!input.success) return { values, fieldErrors: fieldErrors(input.error.issues) };

  try {
    const supabase = statelessClient();
    const { data, error } = await supabase.auth.signUp({
      email: input.data.email,
      password: input.data.password,
      options: { data: { display_name: input.data.displayName } },
    });
    if (error) {
      const outcome = signUpFailure(error);
      if (outcome === "checkEmail") return { done: MESSAGES.checkEmail };
      if (outcome === "unavailable") logAuthFailure("sign-up", error);
      return { values, error: MESSAGES[outcome] };
    }
    if (data.session) {
      // A session here means email confirmation is switched off at the provider. Fail closed.
      await supabase.auth.signOut({ scope: "local" });
      logAuthFailure("sign-up", { code: "email_confirmation_disabled" });
      return { values, error: MESSAGES.unavailable };
    }
    return { done: MESSAGES.checkEmail };
  } catch (error) {
    logAuthFailure("sign-up", error);
    return { values, error: MESSAGES.unavailable };
  }
}

export async function confirmEmail(_previous: FormState, form: FormData): Promise<FormState> {
  const token = tokenHashSchema.safeParse(text(form, "token_hash"));
  if (!token.success) return { error: MESSAGES.badLink };

  try {
    const supabase = statelessClient();
    const { data, error } = await supabase.auth.verifyOtp({
      type: "email",
      token_hash: token.data,
    });
    if (error || !data.user) {
      return { error: MESSAGES[confirmFailure(error ?? { status: 400 })] };
    }
    // The link proves the address, not who is at the keyboard: end the session it created.
    const ended = await supabase.auth.signOut({ scope: "local" });
    if (ended.error) logAuthFailure("confirmation sign-out", ended.error);
    try {
      await activateAccount(data.user.id);
    } catch (failure) {
      // The address stays confirmed; the next sign-in activates the account.
      logAuthFailure("activation", failure);
    }
  } catch (error) {
    logAuthFailure("confirmation", error);
    return { error: MESSAGES.unavailable };
  }
  redirect("/sign-in?confirmed=1");
}

export async function signIn(_previous: FormState, form: FormData): Promise<FormState> {
  const values = { email: text(form, "email") };
  const input = signInSchema.safeParse({ ...values, password: text(form, "password") });
  if (!input.success) return { values, error: MESSAGES.badCredentials };

  try {
    const supabase = await sessionClient();
    const { data, error } = await supabase.auth.signInWithPassword(input.data);
    if (error) {
      const outcome = signInFailure(error);
      if (outcome === "unavailable") logAuthFailure("sign-in", error);
      return { values, error: MESSAGES[outcome] };
    }
    const refuse = async (message: string) => {
      await endSession(supabase.auth, await cookies());
      return { values, error: message };
    };
    try {
      const profile = await supabase
        .from("profiles")
        .select("account_status")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profile.error) {
        logAuthFailure("sign-in profile read", profile.error);
        return await refuse(MESSAGES.unavailable);
      }
      // No readable profile: missing or anonymized.
      if (!profile.data) return await refuse(MESSAGES.badCredentials);
      // Confirmed but still pending: a confirmation whose activation did not complete.
      if (profile.data.account_status === "PENDING_VERIFICATION") {
        await activateAccount(data.user.id);
      }
    } catch (failure) {
      logAuthFailure("sign-in", failure);
      return await refuse(MESSAGES.unavailable);
    }
  } catch (error) {
    logAuthFailure("sign-in", error);
    return { values, error: MESSAGES.unavailable };
  }
  redirect("/account");
}

export async function signOut(): Promise<void> {
  const supabase = await sessionClient();
  const error = await endSession(supabase.auth, await cookies());
  if (error) logAuthFailure("sign-out", error);
  redirect("/sign-in");
}
