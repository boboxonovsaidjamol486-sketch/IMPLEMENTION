import { createHmac, timingSafeEqual } from "node:crypto";
import { canonicalize } from "./canonical";

export const STREAM = "platform";
export const ALGORITHM = "HMAC-SHA-256";
const DOMAIN = "wil:audit:v1\n";

/** Every stored column that carries meaning is signed. */
export type AuditRecord = {
  id: string;
  streamId: string;
  sequence: number;
  previousHash: string | null;
  algorithm: string;
  keyVersion: number;
  actorUserId: string | null;
  actorType: string;
  action: string;
  targetType: string;
  targetId: string | null;
  occurredAt: string;
  reason: string | null;
  previousValue: unknown;
  newValue: unknown;
  outcome: string;
  requestId: string | null;
  metadata: unknown;
};

export const mac = (key: Buffer, domain: string, value: unknown) =>
  createHmac("sha256", key).update(domain).update(canonicalize(value)).digest("hex");

export const signRecord = (record: AuditRecord, key: Buffer) => mac(key, DOMAIN, record);

export function sameHash(a: string, b: string) {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}
