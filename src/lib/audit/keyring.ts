import { z } from "zod";

export type Keyring = { active: number; key(version: number): Buffer | undefined };

const MIN_KEY_BYTES = 32;
const version = z.string().regex(/^[1-9]\d{0,8}$/);

/**
 * AUDIT_HMAC_KEYS is JSON such as {"1":"<base64>","2":"<base64>"}. Retired keys stay listed so that old
 * records remain verifiable. Errors never include key material.
 */
export function parseKeyring(keysJson: string | undefined, activeVersion: string | undefined): Keyring {
  let raw: unknown;
  try {
    raw = JSON.parse(keysJson ?? "");
  } catch {
    throw new Error("AUDIT_HMAC_KEYS is not valid JSON");
  }
  const parsed = z.record(version, z.base64()).safeParse(raw);
  if (!parsed.success) throw new Error("AUDIT_HMAC_KEYS must map version numbers to base64 keys");
  const keys = new Map(Object.entries(parsed.data).map(([v, k]) => [Number(v), Buffer.from(k, "base64")]));
  for (const [v, k] of keys) {
    if (k.length < MIN_KEY_BYTES) throw new Error(`audit key ${v} is shorter than ${MIN_KEY_BYTES} bytes`);
  }
  if (new Set([...keys.values()].map((k) => k.toString("hex"))).size !== keys.size) {
    throw new Error("audit key versions must use different keys");
  }
  const active = Number(version.safeParse(activeVersion).data);
  if (!keys.has(active)) throw new Error("AUDIT_HMAC_ACTIVE_KEY does not name a key in AUDIT_HMAC_KEYS");
  return { active, key: (v) => keys.get(v) };
}
