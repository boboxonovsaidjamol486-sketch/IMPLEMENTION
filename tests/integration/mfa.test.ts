import { beforeEach, describe, expect, it, vi } from "vitest";
import { redeemRecoveryCode, securityAction, verifyChallenge } from "@/app/mfa/actions";
import { currentAccount, type Account } from "@/lib/account";

const { audit, mfa, getUser, rpc, level, signOut, claims } = vi.hoisted(() => ({
  audit: vi.fn(),
  signOut: vi.fn(),
  claims: vi.fn(),
  getUser: vi.fn(),
  rpc: vi.fn(),
  level: vi.fn(),
  mfa: {
    challengeAndVerify: vi.fn(),
    listFactors: vi.fn(),
    enroll: vi.fn(),
    unenroll: vi.fn(),
    recoveryCodes: { verify: vi.fn(), getStatus: vi.fn(), generate: vi.fn(), regenerate: vi.fn() },
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/lib/audit/server", () => ({ recordAudit: audit, activateVerifiedAccount: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  supabaseServer: async () => ({
    auth: { getUser, getClaims: claims, signOut, mfa: { ...mfa, getAuthenticatorAssuranceLevel: level } },
    rpc,
  }),
}));

const factor = { id: "11111111-1111-4111-8111-111111111111", factor_type: "totp", status: "verified" };

/** `methods` are listed oldest first. */
function session(role: "REGISTERED_USER" | "ADMIN", aal: "aal1" | "aal2", factors = [factor], methods: string[] = []) {
  getUser.mockResolvedValue({
    data: { user: { id: "00000000-0000-4000-8000-000000000001", email_confirmed_at: "2026-01-01", factors } },
  });
  rpc.mockResolvedValue({
    data: {
      userId: "00000000-0000-4000-8000-000000000001",
      displayName: "T",
      status: "ACTIVE",
      trustedMfa: false,
      roles: [role],
      roleGrants: [],
      overrides: [],
    },
  });
  level.mockResolvedValue({
    data: {
      currentLevel: aal,
      currentAuthenticationMethods: methods.map((method, i) => ({ method, timestamp: i + 1 })),
    },
  });
}
const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  return data;
};

beforeEach(() => {
  vi.clearAllMocks();
  audit.mockReset();
  mfa.challengeAndVerify.mockResolvedValue({ error: null });
  mfa.recoveryCodes.verify.mockResolvedValue({ error: null });
  signOut.mockResolvedValue({ error: null });
  claims.mockResolvedValue({ data: { claims: { session_id: "22222222-2222-4222-8222-222222222222" } } });
  vi.stubEnv("MFA_RECOVERY_CODES", "enabled");
});

describe("session state", () => {
  it("does not count aal2 once the factor is gone", async () => {
    session("ADMIN", "aal2", []);
    expect(await currentAccount()).toMatchObject({ aal: "aal1", hasVerifiedFactor: false });
  });
  it("sends a password-only session with a factor to the challenge", async () => {
    session("REGISTERED_USER", "aal1");
    await expect(securityAction({}, form({ op: "start" }))).rejects.toThrow("redirect:/mfa");
    expect(mfa.enroll).not.toHaveBeenCalled();
  });
  it("recognises a session opened with a recovery code", async () => {
    session("ADMIN", "aal2", [factor], ["password", "mfa/recovery_code"]);
    expect((await currentAccount()) as Account).toMatchObject({ viaRecoveryCode: true });
  });
});

describe("after replacing a lost authenticator", () => {
  it("stops treating the session as a recovery session once a new code is verified", async () => {
    session("ADMIN", "aal2", [factor], ["password", "mfa/recovery_code", "totp"]);
    expect(await currentAccount()).toMatchObject({ viaRecoveryCode: false });
    expect((await securityAction({}, form({ op: "start" }))).error).toBeDefined();
    expect(mfa.enroll).not.toHaveBeenCalled();
  });
});

describe("challenge and recovery", () => {
  it("rejects a malformed code without calling the Auth server", async () => {
    session("ADMIN", "aal1");
    expect((await verifyChallenge({}, form({ code: "12" }))).error).toBeDefined();
    expect(mfa.challengeAndVerify).not.toHaveBeenCalled();
  });
  it("does not use a recovery code when the attempt cannot be recorded", async () => {
    session("ADMIN", "aal1");
    audit.mockRejectedValueOnce(new Error("down"));
    expect((await redeemRecoveryCode({}, form({ code: "abcdefgh-ijklmnop" }))).error).toContain("nothing was changed");
    expect(mfa.recoveryCodes.verify).not.toHaveBeenCalled();
  });
  const redeem = () => redeemRecoveryCode({}, form({ code: "abcdefgh-ijklmnop" }));
  const actions = () => audit.mock.calls.map((c) => c[0].action);
  /** The first write (the attempt) succeeds and every later one fails. */
  const failAfterAttempt = () => audit.mockResolvedValueOnce(undefined).mockRejectedValue(new Error("down"));
  const alerts = () => vi.spyOn(console, "error").mockImplementation(() => {});

  it("records the attempt, then the successful use, under one request id", async () => {
    session("ADMIN", "aal1");
    await expect(redeem()).rejects.toThrow("redirect:/account/security?recovered=1");
    expect(actions()).toEqual(["mfa.recovery_attempted", "mfa.recovery_used"]);
    expect(audit.mock.calls[0]![0].requestId).toBe(audit.mock.calls[1]![0].requestId);
    expect(signOut).not.toHaveBeenCalled();
  });
  it("records a refused code as denied", async () => {
    session("ADMIN", "aal1");
    mfa.recoveryCodes.verify.mockResolvedValue({ error: { status: 422 } });
    expect((await redeem()).error).toBe("That code did not work.");
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "mfa.recovery_denied", outcome: "DENIED" });
  });
  it("still answers and alerts when a refusal cannot be recorded", async () => {
    session("ADMIN", "aal1");
    const log = alerts();
    failAfterAttempt();
    mfa.recoveryCodes.verify.mockResolvedValue({ error: { status: 422 } });
    expect((await redeem()).error).toBe("That code did not work.");
    expect(log.mock.calls[0]![0]).toContain("recovery_denial_not_recorded");
    log.mockRestore();
  });
  it("retries, signs out everywhere and alerts when an accepted code cannot be recorded", async () => {
    session("ADMIN", "aal1");
    const log = alerts();
    failAfterAttempt();
    await expect(redeem()).rejects.toThrow("redirect:/sign-in?notice=recovery-unrecorded");
    expect(audit).toHaveBeenCalledTimes(4);
    expect(signOut).toHaveBeenCalledWith({ scope: "global" });
    expect(log.mock.calls[0]![0]).toContain("recovery_used_not_recorded");
    expect(log.mock.calls[0]![0]).not.toContain("abcdefgh");
    log.mockRestore();
  });
  it("says so when other sessions could not be signed out", async () => {
    session("ADMIN", "aal1");
    const log = alerts();
    failAfterAttempt();
    signOut.mockResolvedValueOnce({ error: { status: 500 } });
    await expect(redeem()).rejects.toThrow("notice=recovery-unrecorded-sessions");
    expect(signOut).toHaveBeenLastCalledWith({ scope: "local" });
    log.mockRestore();
  });
  it("does not claim a code is unused when the outcome is unknown", async () => {
    session("ADMIN", "aal1");
    const log = alerts();
    mfa.recoveryCodes.verify.mockRejectedValue(new Error("network"));
    expect((await redeem()).error).toContain("Treat it as used");
    expect(actions()).toEqual(["mfa.recovery_attempted"]);
    log.mockRestore();
  });
  it("sends nothing to the Auth server when recovery codes are not enabled", async () => {
    session("ADMIN", "aal1");
    vi.stubEnv("MFA_RECOVERY_CODES", "disabled");
    expect((await redeem()).error).toContain("not available");
    expect(mfa.recoveryCodes.verify).not.toHaveBeenCalled();
  });
});

describe("changing security settings", () => {
  it("never lets a privileged account turn MFA off", async () => {
    session("ADMIN", "aal2");
    expect((await securityAction({}, form({ op: "disable", code: "123456" }))).error).toContain("must keep");
    expect(mfa.unenroll).not.toHaveBeenCalled();
  });
  it("needs a fresh code to replace an authenticator or issue codes", async () => {
    session("ADMIN", "aal2");
    for (const op of ["start", "codes", "disable"]) {
      expect((await securityAction({}, form({ op }))).error).toBeDefined();
    }
    expect(mfa.enroll).not.toHaveBeenCalled();
    expect(mfa.recoveryCodes.regenerate).not.toHaveBeenCalled();
    expect(mfa.unenroll).not.toHaveBeenCalled();
  });
  it("keeps the authenticator when turning it off cannot be recorded", async () => {
    session("REGISTERED_USER", "aal2");
    audit.mockRejectedValueOnce(new Error("down"));
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    expect((await securityAction({}, form({ op: "disable", code: "123456" }))).error).toBeDefined();
    expect(mfa.unenroll).not.toHaveBeenCalled();
  });
});
