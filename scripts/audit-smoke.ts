// CI only, against the throwaway local stack: writes two records as the writer login, the second
// with a newer key, so that the verifier has a real chain to check.
import postgres from "postgres";
import { auditedTransaction } from "../src/lib/audit/writer.ts";

const url = new URL(process.env.AUDIT_DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname)) {
  throw new Error("The audit smoke test only runs against a local database");
}
const all = JSON.parse(process.env.AUDIT_HMAC_KEYS!) as Record<string, string>;
const keys = Object.fromEntries(Object.entries(all).map(([v, k]) => [v, Buffer.from(k, "base64")]));
const sql = postgres(url.toString(), { max: 1, prepare: false });
try {
  for (const activeVersion of [1, Number(process.env.AUDIT_HMAC_ACTIVE_KEY)]) {
    await auditedTransaction(sql, { keys, activeVersion }, async () => ({
      result: null,
      events: [
        { action: "mfa.recovery_attempted", actorId: null, actorType: "SYSTEM", targetId: null },
      ],
    }));
  }
  console.log("Audit smoke records written.");
} finally {
  await sql.end();
}
