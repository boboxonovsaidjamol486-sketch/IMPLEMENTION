"use server";

import { redirect } from "next/navigation";
import { confirmInput, signInInput, signUpInput, type FormState } from "@/lib/forms";
import { supabaseServer } from "@/lib/supabase/server";

const UNAVAILABLE = "We could not reach the sign-in service. Try again in a moment.";
const fields = (form: FormData) => Object.fromEntries(form);

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const input = signUpInput.safeParse(fields(form));
  if (!input.success) return { error: input.error.issues[0]?.message };
  const { email, password, displayName } = input.data;
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName } } });
  if (error) {
    if (error.status === 429) return { error: "Too many attempts. Wait a few minutes and try again." };
    if (error.code === "weak_password") return { error: "Choose a stronger password." };
    // Do not reveal whether an address is registered.
    if (error.code !== "user_already_exists") return { error: UNAVAILABLE };
  }
  return { sent: true };
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const input = signInInput.safeParse(fields(form));
  if (!input.success) return { error: input.error.issues[0]?.message };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  if (error) {
    if (error.status === 429) return { error: "Too many attempts. Wait a few minutes and try again." };
    if (!error.status || error.status >= 500) return { error: UNAVAILABLE };
    return { error: "Email or password is incorrect, or the email is not confirmed yet." };
  }
  redirect("/account");
}

/** Confirmation happens on a button press, so mail scanners that open links cannot use up the token. */
export async function confirmEmail(_: FormState, form: FormData): Promise<FormState> {
  const input = confirmInput.safeParse(fields(form));
  const invalid = { error: "This link is invalid or has expired. Sign up again to get a new one." };
  if (!input.success) return invalid;
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.verifyOtp({ type: "email", token_hash: input.data.tokenHash });
  if (error) return invalid;
  redirect("/account");
}

export async function signOut() {
  const supabase = await supabaseServer();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
