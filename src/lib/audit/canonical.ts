/** RFC 8785 (JCS) serialization. Rejects anything that would not survive a JSON round trip exactly. */
export function canonicalize(value: unknown): string {
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value))) {
      throw new Error("unsupported number in audit data");
    }
    return JSON.stringify(value);
  }
  if (typeof value === "string") {
    if (value.includes("\u0000") || !value.isWellFormed()) throw new Error("unsupported string in audit data");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const record = value as Record<string, unknown>;
    // Default sort compares UTF-16 code units, as JCS requires.
    const members = Object.keys(record)
      .sort()
      .map((k) => `${canonicalize(k)}:${canonicalize(record[k])}`);
    return `{${members.join(",")}}`;
  }
  throw new Error("unsupported value in audit data");
}
