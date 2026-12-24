import "server-only";

/** Stable response envelopes (TDOC-01 §8.2). Never cached: responses may be user-specific. */
const headers = () => ({ "cache-control": "no-store", "x-request-id": crypto.randomUUID() });

export function ok(data: unknown) {
  return Response.json({ data }, { headers: headers() });
}

export function fail(status: number, code: string, message: string) {
  const h = headers();
  return Response.json({ error: { code, message, requestId: h["x-request-id"] } }, { status, headers: h });
}
