import { beforeEach, describe, expect, it, vi } from "vitest";
import { redeemRecoveryCode, securityAction, verifyChallenge } from "@/app/mfa/actions";
import { currentAccount, type Account } from "@/lib/account";

const { audit, mfa, getUser, rpc, level } = vi.hoisted(() => ({
  audit: vi.fn(),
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
  supabaseServer: async () => ({ auth: { getUser, mfa: { ...mfa, getAuthenticatorAssuranceLevel: level } }, rpc }),
}));

const factor = { id: "11111111-1111-4111-8111-111111111111", factor_type: "totp", status: "verified" };

function session(role: "REGISTERED_USER" | "ADMIN", aal: "aal1" | "aal2", factors = [factor], methods: string[] = []) {
  getUser.mockResolvedValue({
    data: { user: { id: "00000000-0000-4000-8000-000000000001", email_confirmed_at: "2026-01-01", factors } },
  });
  rpc.mockResolvedValue({
    data: {
      userId: "00000000-0000-4000-8000-000000000001",
      displayName: "T",
      status: "ACTIVE",
      roles: [role],
      roleGrants: [],
      overrides: [],
    },
  });
  level.mockResolvedValue({
    data: { currentLevel: aal, currentAuthenticationMethods: methods.map((method) => ({ method, timestamp: 1 })) },
  });
}
const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  return data;
};

beforeEach(() => {
  vi.clearAllMocks();
  mfa.challengeAndVerify.mockResolvedValue({ error: null });
  mfa.recoveryCodes.verify.mockResolvedValue({ error: null });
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
  it("records a refused code as denied", async () => {
    session("ADMIN", "aal1");
    mfa.recoveryCodes.verify.mockResolvedValue({ error: { status: 422 } });
    await redeemRecoveryCode({}, form({ code: "abcdefgh-ijklmnop" }));
    expect(audit.mock.calls.at(-1)![0]).toMatchObject({ action: "mfa.recovery_denied", outcome: "DENIED" });
  });
  it("records the attempt, then the use", async () => {
    session("ADMIN", "aal1");
    await expect(redeemRecoveryCode({}, form({ code: "abcdefgh-ijklmnop" }))).rejects.toThrow("recovered=1");
    expect(audit.mock.calls.map((c) => c[0].action)).toEqual(["mfa.recovery_attempted", "mfa.recovery_used"]);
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
