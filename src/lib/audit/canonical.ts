/**
 * RFC 8785 (JCS) canonical JSON, restricted to what the audit log stores. Numbers are limited to
 * safe integers so that a value read back from jsonb serializes exactly as it was signed.
 */
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export function canonicalize(value: Json): string {
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) throw new Error("audit numbers must be safe integers");
    return JSON.stringify(value);
  }
  if (typeof value === "string") {
    if (!value.isWellFormed()) throw new Error("audit strings must be well-formed Unicode");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    // The default sort compares UTF-16 code units, which is the order JCS requires.
    const members = Object.keys(value)
      .sort()
      .map((key) => `${canonicalize(key)}:${canonicalize(value[key] as Json)}`);
    return `{${members.join(",")}}`;
  }
  throw new Error("value is not JSON");
}
