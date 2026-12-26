import { unresolvedRecoveryAttempts } from "@/lib/audit/reconcile";
import { describe, expect, it } from "vitest";
import { canonicalize } from "@/lib/audit/canonical";
import { auditEvent } from "@/lib/audit/events";
import { parseKeyring } from "@/lib/audit/keyring";

describe("canonical form (RFC 8785)", () => {
  it("sorts members by UTF-16 code units and normalizes numbers", () => {
    expect(canonicalize({ b: [1.0, -0, 1e-30, 4.5, 2e-3], a: { "€": 1, "\r": 2, "1": null } })).toBe(
      '{"a":{"\\r":2,"1":null,"€":1},"b":[1,0,1e-30,4.5,0.002]}',
    );
  });
  it("refuses values that cannot round-trip", () => {
    for (const bad of [NaN, Infinity, 2 ** 53, "\u0000", "\ud800", undefined, new Date(), () => 1]) {
      expect(() => canonicalize({ bad })).toThrow();
    }
  });
});

describe("keyring", () => {
  const key = Buffer.alloc(32, 1).toString("base64");
  it("accepts a 256-bit key", () => expect(parseKeyring(`{"1":"${key}"}`, "1").active).toBe(1));
  it("rejects missing, short, reused or unselected keys without echoing them", () => {
    const short = Buffer.alloc(16, 1).toString("base64");
    for (const [keys, active] of [
      [undefined, "1"],
      ["not json", "1"],
      [`{"1":"${short}"}`, "1"],
      [`{"1":"${key}","2":"${key}"}`, "2"],
      [`{"1":"${key}"}`, "2"],
      [`{"1":"${key}"}`, undefined],
    ]) {
      let message = "";
      try {
        parseKeyring(keys, active);
      } catch (e) {
        message = (e as Error).message;
      }
      expect(message).not.toBe("");
      expect(message).not.toContain(key);
      expect(message).not.toContain(short);
    }
  });
});

describe("event allowlist", () => {
  it("rejects unknown actions and extra fields such as a password", () => {
    expect(auditEvent.safeParse({ action: "anything.else" }).success).toBe(false);
    const id = "00000000-0000-4000-8000-000000000001";
    const event = {
      action: "account.activated",
      actorType: "SYSTEM",
      actorUserId: null,
      targetType: "profile",
      targetId: id,
      reason: "email verified",
      previousValue: { status: "PENDING_VERIFICATION" },
      newValue: { status: "ACTIVE", roles: ["REGISTERED_USER"] },
      outcome: "SUCCESS",
      requestId: id,
    };
    expect(auditEvent.safeParse(event).success).toBe(true);
    expect(auditEvent.safeParse({ ...event, newValue: { ...event.newValue, password: "x" } }).success).toBe(false);
  });
});

describe("unresolved recovery attempts", () => {
  it("lists attempts that have no recorded result", () => {
    const row = (action: string, request_id: string) => ({ action, request_id });
    const rows = [
      row("mfa.recovery_attempted", "a"),
      row("mfa.recovery_used", "a"),
      row("mfa.recovery_attempted", "b"),
      row("mfa.recovery_denied", "b"),
      row("mfa.recovery_attempted", "c"),
    ];
    expect(unresolvedRecoveryAttempts(rows)).toEqual([row("mfa.recovery_attempted", "c")]);
  });
});
