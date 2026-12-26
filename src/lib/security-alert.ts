/** A structured line for log monitoring. Never pass codes, tokens or secrets. */
export function securityAlert(event: string, userId: string) {
  console.error(JSON.stringify({ level: "SECURITY_ALERT", event, userId, at: new Date().toISOString() }));
}
