import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { canonicalize } from "@/lib/audit/canonical";
import { sign, signatureMatches, type SignedFields } from "@/lib/audit/chain";
import { EVENTS, parseEvent } from "@/lib/audit/events";

describe("canonical JSON (RFC 8785)", () => {
  it("orders members by UTF-16 code units at every level", () => {
    // The member order of the sorting example in RFC 8785 §3.2.3.
    const input = { "€": 1, "\r": 2, "\ufb33": 3, "1": 4, "😀": 5, "\u0080": 6, ö: 7 };
    expect(canonicalize(input)).toBe('{"\\r":2,"1":4,"\u0080":6,"ö":7,"€":1,"😀":5,"\ufb33":3}');
    expect(canonicalize({ b: [{ d: 1, c: null }], a: true })).toBe(
      '{"a":true,"b":[{"c":null,"d":1}]}',
    );
  });

  it.each([1.5, Number.NaN, 2 ** 60, "\ud800", undefined, new Date(), 1n])(
    "refuses %s",
    (value) => {
      expect(() => canonicalize(value as never)).toThrow();
    },
  );
});

describe("signing", () => {
  const keys = { "1": randomBytes(32) };
  const fields: SignedFields = {
    id: "00000000-0000-4000-8000-000000000001",
    actor_user_id: null,
    actor_type: "SYSTEM",
    action: "mfa.recovery_attempted",
    target_type: "profile",
    target_id: null,
    occurred_at: "2026-01-01T00:00:00.000Z",
    reason: null,
    previous_value: null,
    new_value: null,
    outcome: "SUCCESS",
    request_id: null,
    metadata: {},
    previous_hash: null,
    stream_id: "platform",
    sequence_no: 1,
    algorithm: "HMAC-SHA-256",
    key_version: 1,
  };

  it("covers every field", () => {
    const hash = sign(fields, keys);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(signatureMatches(fields, hash, keys)).toBe(true);
    for (const name of Object.keys(fields) as (keyof SignedFields)[]) {
      if (name === "key_version") continue;
      expect(signatureMatches({ ...fields, [name]: "changed" }, hash, keys), name).toBe(false);
    }
    expect(signatureMatches(fields, hash, { "1": randomBytes(32) })).toBe(false);
    expect(() => sign({ ...fields, key_version: 2 }, keys)).toThrow();
  });
});

describe("event allowlist", () => {
  it("is exactly the list of TDOC-12 §21.4", async () => {
    const { readFileSync } = await import("node:fs");
    const doc = readFileSync(
      new URL(
        "../../docs/TECHNICAL_DOCUMENTATION/12_API_INTEGRATION_SPECIFICATION.md",
        import.meta.url,
      ),
      "utf8",
    );
    const section = doc.split("### 21.4 Audit events")[1]!.split("### 21.5")[0]!;
    const listed = [...section.matchAll(/`([a-z]+\.[a-z_]+)`/g)].map((m) => m[1]!);
    expect(Object.keys(EVENTS).sort()).toEqual(listed.sort());
  });

  it("refuses extra fields, wrong outcomes and a user event without an actor", () => {
    const base = {
      action: "mfa.recovery_attempted",
      actorId: null,
      actorType: "SYSTEM",
      targetId: null,
    } as const;
    expect(parseEvent(base).outcome).toBe("SUCCESS");
    expect(() => parseEvent({ ...base, metadata: { code: "123456" } })).toThrow();
    expect(() => parseEvent({ ...base, next: { password: "x" } })).toThrow();
    expect(() => parseEvent({ ...base, outcome: "DENIED" })).toThrow();
    expect(() => parseEvent({ ...base, actorType: "USER" })).toThrow();
  });
});

describe("audit verifier command", () => {
  it("stops when --checkpoint has no file, instead of skipping the checkpoint", async () => {
    const { spawnSync } = await import("node:child_process");
    const run = spawnSync(process.execPath, ["scripts/audit-verify.ts", "--checkpoint"], {
      encoding: "utf8",
      env: {
        PATH: process.env.PATH,
        NODE_ENV: "test",
        AUDIT_VERIFY_DATABASE_URL: "postgres://wil_audit_verifier:x@127.0.0.1:1/none", // secret-scan:allow
        AUDIT_HMAC_KEYS: JSON.stringify({ "1": randomBytes(32).toString("base64") }),
      },
    });
    expect(run.status).toBe(2);
    expect(run.stderr).toContain("--checkpoint needs a file path");
  });
});
