"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { currentAccount, isPrivileged, requireAccount, type Account } from "@/lib/account";
import type { AuditEvent } from "@/lib/audit/events";
import { recordAudit } from "@/lib/audit/server";
import type { FormState } from "@/lib/forms";
import { supabaseServer } from "@/lib/supabase/server";

const totp = z
  .string()
  .trim()
  .regex(/^\d{6}$/);
const BAD_CODE = "That code did not work. Check the time on your device and try the newest code.";
const NOT_RECORDED = "This could not be recorded, so nothing was changed. Try again in a moment.";

export type SecurityState = {
  error?: string;
  notice?: string;
  setup?: { factorId: string; qr: string; secret: string };
  codes?: string[];
};

type MfaAction = Extract<AuditEvent["action"], `mfa.${string}`>;

function record(account: Account, action: MfaAction, reason: string, outcome: "SUCCESS" | "DENIED" = "SUCCESS") {
  const id = account.context.userId;
  return recordAudit({
    action,
    actorType: "USER",
    actorUserId: id,
    targetType: "profile",
    targetId: id,
    requestId: randomUUID(),
    reason,
    previousValue: null,
    newValue: null,
    outcome,
  });
}

export async function verifyChallenge(_: FormState, form: FormData): Promise<FormState> {
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
  const code = totp.safeParse(form.get("code"));
  if (!code.success || !account.totpFactorId) return { error: BAD_CODE };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: account.totpFactorId, code: code.data });
  if (error) return { error: BAD_CODE };
  redirect("/account");
}

/** The attempt is recorded before the code is sent, so a code can never be used here without a trace. */
export async function redeemRecoveryCode(_: FormState, form: FormData): Promise<FormState> {
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
  const code = z.string().trim().min(10).max(80).safeParse(form.get("code"));
  if (!code.success) return { error: "Enter one of your recovery codes." };
  try {
    await record(account, "mfa.recovery_attempted", "recovery code submitted");
  } catch {
    return { error: NOT_RECORDED };
  }
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.mfa.recoveryCodes.verify({ code: code.data });
  await record(
    account,
    error ? "mfa.recovery_denied" : "mfa.recovery_used",
    "recovery code checked",
    error ? "DENIED" : "SUCCESS",
  );
  if (error) {
    return {
      error: error.status === 429 ? "Too many attempts. Wait 15 minutes and try again." : "That code did not work.",
    };
  }
  redirect("/account/security?recovered=1");
}

/** A fresh authenticator code is the re-authentication step for changing security settings. */
async function stepUp(account: Account, form: FormData) {
  const code = totp.safeParse(form.get("code"));
  if (!code.success || !account.totpFactorId) return false;
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: account.totpFactorId, code: code.data });
  return !error;
}

async function issueCodes(account: Account): Promise<SecurityState> {
  await record(account, "mfa.recovery_codes_requested", "new recovery codes");
  const supabase = await supabaseServer();
  const status = await supabase.auth.mfa.recoveryCodes.getStatus();
  const issued = status.data
    ? await supabase.auth.mfa.recoveryCodes.regenerate()
    : await supabase.auth.mfa.recoveryCodes.generate();
  if (issued.error) return { error: "Recovery codes could not be created. Try again." };
  return { codes: issued.data.codes };
}

export async function securityAction(_: SecurityState, form: FormData): Promise<SecurityState> {
  const account = await requireAccount();
  if (account.context.status !== "ACTIVE") return { error: "Your account cannot change security settings now." };
  const supabase = await supabaseServer();
  const op = z.enum(["start", "confirm", "codes", "disable"]).parse(form.get("op"));

  try {
    if (op === "start") {
      // Replacing an authenticator needs a current code, unless this session was opened with a recovery code.
      if (account.totpFactorId && !account.viaRecoveryCode && !(await stepUp(account, form)))
        return { error: BAD_CODE };
      const { data } = await supabase.auth.mfa.listFactors();
      // Clear abandoned setups.
      for (const f of data?.all ?? []) {
        if (f.factor_type === "totp" && f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const enrolled = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `app-${Date.now()}` });
      if (enrolled.error) return { error: "Setup could not start. Sign in again and retry." };
      const { id, totp: app } = enrolled.data;
      return { setup: { factorId: id, qr: app.qr_code, secret: app.secret } };
    }

    if (op === "confirm") {
      const factorId = z.uuid().parse(form.get("factorId"));
      const code = totp.safeParse(form.get("code"));
      const setup = { factorId, qr: String(form.get("qr")), secret: String(form.get("secret")) };
      if (!code.success) return { error: BAD_CODE, setup };
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.data });
      if (error) return { error: BAD_CODE, setup };
      await record(account, "mfa.enrolled", "authenticator app verified");
      // Replacing a lost device: remove the previous authenticator only after the new one works.
      const { data } = await supabase.auth.mfa.listFactors();
      for (const f of data?.totp ?? []) {
        if (f.id !== factorId) await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      return { ...(await issueCodes(account)), notice: "Two-step verification is on." };
    }

    if (!(await stepUp(account, form))) return { error: BAD_CODE };
    if (op === "codes") return await issueCodes(account);

    if (isPrivileged(account)) return { error: "Owner and Admin accounts must keep two-step verification on." };
    await record(account, "mfa.disable_authorized", "turned off by the account holder");
    // Supabase Auth removes the recovery codes together with the last authenticator.
    const removed = await supabase.auth.mfa.unenroll({ factorId: account.totpFactorId! });
    if (removed.error) return { error: "Two-step verification could not be turned off." };
    return { notice: "Two-step verification is off." };
  } catch (cause) {
    console.error("security action failed", cause instanceof Error ? cause.message : "unknown error");
    return { error: "Something could not be recorded or completed. Reload the page to see the current state." };
  }
}
