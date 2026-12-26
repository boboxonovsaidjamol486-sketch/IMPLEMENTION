/** Recovery attempts with no recorded result: a code may have been used without a record of it. */
export function unresolvedRecoveryAttempts(rows: Record<string, unknown>[]) {
  const resolved = new Set(
    rows.filter((r) => r.action === "mfa.recovery_used" || r.action === "mfa.recovery_denied").map((r) => r.request_id),
  );
  return rows.filter((r) => r.action === "mfa.recovery_attempted" && !resolved.has(r.request_id));
}
