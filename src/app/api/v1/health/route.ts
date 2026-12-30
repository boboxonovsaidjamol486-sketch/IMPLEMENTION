import { getServerConfig } from "@/lib/config/server";

export const dynamic = "force-dynamic";

/** Liveness plus "configuration is valid". Reveals no configuration detail. */
export function GET(): Response {
  try {
    getServerConfig();
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
  return Response.json({ status: "ok" }, { headers: { "cache-control": "no-store" } });
}
