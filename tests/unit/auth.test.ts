// M1-SEQ-07: input rules, error mapping, account access and cookie attributes. Pure; no services.
import { describe, expect, it } from "vitest";
import { accountAccess } from "@/lib/auth/access";
import { authCookieOptions } from "@/lib/auth/cookies";
import { endSession } from "@/lib/auth/end-session";
import { MESSAGES, confirmFailure, signInFailure, signUpFailure } from "@/lib/auth/outcomes";
import { signInSchema, signUpSchema, tokenHashSchema } from "@/lib/auth/validation";

const valid = { email: "a@example.test", password: "p".repeat(15), displayName: "Ada" };
const signUpOk = (patch: Partial<typeof valid>) =>
  signUpSchema.safeParse({ ...valid, ...patch }).success;

describe("sign-up input (M1-AC-06)", () => {
  it("refuses a 14-character password and accepts 15", () => {
    expect(signUpOk({ password: "p".repeat(14) })).toBe(false);
    expect(signUpOk({ password: "p".repeat(15) })).toBe(true);
  });

  it("counts characters for the minimum and bytes for the maximum", () => {
    expect(signUpOk({ password: "é".repeat(14) })).toBe(false); // 28 bytes, 14 characters
    expect(signUpOk({ password: "p".repeat(72) })).toBe(true);
    expect(signUpOk({ password: "p".repeat(73) })).toBe(false);
    expect(signUpOk({ password: "é".repeat(37) })).toBe(false); // 74 bytes
  });

  it("applies no composition rule and no trimming", () => {
    const password = "  only spaces around ";
    expect(signUpSchema.parse({ ...valid, password }).password).toBe(password);
  });

  it("trims and bounds the display name, and requires an email address", () => {
    expect(signUpSchema.parse({ ...valid, displayName: "  Ada  " }).displayName).toBe("Ada");
    expect(signUpOk({ displayName: "   " })).toBe(false);
    expect(signUpOk({ displayName: "x".repeat(51) })).toBe(false);
    expect(signUpOk({ email: "not-an-address" })).toBe(false);
  });

  it("drops fields a client adds, such as a role or status", () => {
    const parsed = signUpSchema.parse({ ...valid, role: "OWNER", account_status: "ACTIVE" });
    expect(Object.keys(parsed).sort()).toEqual(["displayName", "email", "password"]);
  });

  it("bounds sign-in passwords and confirmation tokens", () => {
    expect(signInSchema.safeParse({ email: "a@example.test", password: "" }).success).toBe(false);
    expect(
      signInSchema.safeParse({ email: "a@example.test", password: "p".repeat(73) }).success,
    ).toBe(false);
    expect(tokenHashSchema.safeParse("a".repeat(9)).success).toBe(false);
    expect(tokenHashSchema.safeParse("a".repeat(201)).success).toBe(false);
    expect(tokenHashSchema.safeParse("a".repeat(56)).success).toBe(true);
  });
});

describe("error mapping", () => {
  it("answers a registered address the same way as a new one", () => {
    for (const code of ["user_already_exists", "email_exists", "over_email_send_rate_limit"]) {
      expect(signUpFailure({ code, status: 429 })).toBe("checkEmail");
    }
  });

  it("gives one answer for wrong credentials and unconfirmed email", () => {
    for (const code of ["invalid_credentials", "email_not_confirmed", "user_banned"]) {
      expect(signInFailure({ code, status: 400 })).toBe("badCredentials");
    }
  });

  it("separates rate limits, bad links and outages", () => {
    expect(signInFailure({ status: 429 })).toBe("wait");
    expect(signUpFailure({ code: "over_request_rate_limit" })).toBe("wait");
    expect(confirmFailure({ code: "otp_expired", status: 403 })).toBe("badLink");
    expect(confirmFailure({ status: 500 })).toBe("unavailable");
    expect(signInFailure({ code: "unexpected_failure", status: 500 })).toBe("unavailable");
    expect(signUpFailure({ code: "something_new" })).toBe("unavailable");
  });

  it("never repeats provider text", () => {
    for (const message of Object.values(MESSAGES)) {
      expect(message).not.toMatch(/supabase|gotrue|sql|token_hash/i);
    }
  });
});

describe("account access (TDOC-03 A.2)", () => {
  const base = { status: "ACTIVE", hasVerifiedFactor: false, aal: "aal1" };

  it("allows only ACTIVE and RESTRICTED, and denies everything else", () => {
    expect(accountAccess(base)).toBe("allowed");
    expect(accountAccess({ ...base, status: "RESTRICTED" })).toBe("allowed");
    for (const status of [
      "PENDING_VERIFICATION",
      "SUSPENDED",
      "BANNED",
      "DELETION_REQUESTED",
      "DELETION_SCHEDULED",
      "DELETED_ANONYMIZED",
      "UNKNOWN",
      null,
      undefined,
    ]) {
      expect(accountAccess({ ...base, status })).toBe("unavailable");
    }
  });

  it("requires aal2 once a factor is verified", () => {
    expect(accountAccess({ ...base, hasVerifiedFactor: true })).toBe("mfa_required");
    expect(accountAccess({ ...base, hasVerifiedFactor: true, aal: null })).toBe("mfa_required");
    expect(accountAccess({ ...base, hasVerifiedFactor: true, aal: "aal2" })).toBe("allowed");
  });
});

describe("auth cookies (TDOC-14 §19.3)", () => {
  it("overrides a script-readable or cross-site proposal", () => {
    const options = authCookieOptions(
      { httpOnly: false, sameSite: "none" as const, maxAge: 0 },
      true,
    );
    expect(options).toEqual({
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 0,
    });
  });
});

describe("sign-out (M1-ACT-04)", () => {
  const run = async (signOut: () => Promise<{ error: unknown }>) => {
    const names = ["sb-x-auth-token.0", "sb-x-auth-token.1", "theme"];
    const deleted: string[] = [];
    const error = await endSession(
      { signOut },
      { getAll: () => names.map((name) => ({ name })), delete: (n) => deleted.push(n) },
    );
    return { error, deleted };
  };
  const authCookies = ["sb-x-auth-token.0", "sb-x-auth-token.1"];

  it("removes only the auth cookies, also when the Auth server fails", async () => {
    expect(await run(async () => ({ error: null }))).toEqual({ error: null, deleted: authCookies });
    expect((await run(async () => ({ error: "down" }))).deleted).toEqual(authCookies);
    expect((await run(() => Promise.reject(new Error("network")))).deleted).toEqual(authCookies);
  });
});
