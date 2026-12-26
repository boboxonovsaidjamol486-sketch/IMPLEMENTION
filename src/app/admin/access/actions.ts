"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorize } from "@/domain/authorization/policy";
import { currentAccount, requireAccount } from "@/lib/account";
import { trusted } from "@/lib/audit/server";
import type { FormState } from "@/lib/forms";
import { applyChange, change } from "@/lib/governance/service";
import { supabaseServer } from "@/lib/supabase/server";

const MESSAGES: Record<string, string> = {
  verification_required: "Enter a current authenticator code and a reason.",
  self_change: "You cannot change your own access.",
  target_is_owner: "The Owner's access cannot be changed here.",
  target_not_eligible: "That account is not eligible.",
  already_assigned: "That role is already assigned.",
  not_assigned: "There is nothing to remove.",
  owner_only: "Only the Owner can do that.",
  bad_expiry: "The end date must be in the future.",
  mfa_not_trusted: "This session's authenticator is not approved.",
  code_mismatch: "That confirmation code does not match their authenticator.",
  admin_role_required: "That permission can only be allowed for an Admin.",
};

export async function findAccount(_: FormState, form: FormData): Promise<FormState> {
  const account = await requireAccount();
  if (!authorize(account.context, "roles.view", { aal: account.aal }).allowed) return { error: "Not permitted." };
  const email = z.email().safeParse(form.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  const [row] = await trusted().sql`select find_account_id(${email.data}) as id`;
  if (!row?.id) return { error: "No account uses that address." };
  redirect(`/admin/access?account=${row.id}`);
}

/** Every signed-in attempt goes to applyChange, which records refusals as well as changes. */
export async function changeAccess(_: FormState, form: FormData): Promise<FormState> {
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const expires = text("expires") ? new Date(`${text("expires")}T23:59:59.000Z`).toISOString() : null;
  const kind = text("kind");
  const input = change.safeParse({
    kind,
    targetId: text("targetId"),
    ...(kind.startsWith("role.") && { role: text("role") }),
    ...(kind === "role.assign" && { expiresAt: expires }),
    ...(kind === "override.set" && { permission: text("permission"), effect: text("effect"), expiresAt: expires }),
    ...(kind === "override.revoke" && { overrideId: text("overrideId") }),
    ...(kind === "mfa.approve" && { code: text("confirmation") }),
  });
  if (!input.success) return { error: "Check the form and try again." };

  // Recent authentication means a code entered for this action.
  let recentAuth = false;
  const code = text("code");
  if (/^\d{6}$/.test(code) && account.totpFactorId) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: account.totpFactorId, code });
    recentAuth = !error;
  }

  try {
    const { sql, keys } = trusted();
    const actor = {
      context: account.context,
      sessionId: account.sessionId,
      aal: account.aal,
      recentAuth,
      reason: text("reason"),
    };
    const outcome = await applyChange(sql, keys, actor, input.data);
    if (!outcome.ok) return { error: MESSAGES[outcome.because] ?? "Not permitted." };
  } catch (cause) {
    console.error("access change failed", cause instanceof Error ? cause.message : "unknown error");
    return { error: "This could not be recorded, so nothing was changed." };
  }
  revalidatePath("/admin/access");
  return { sent: true };
}
