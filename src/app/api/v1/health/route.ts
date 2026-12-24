import { ok } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Liveness only. It does not claim the database or Auth service is reachable. */
export function GET() {
  return ok({ status: "up" });
}
