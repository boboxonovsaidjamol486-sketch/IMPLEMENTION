import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authCookieOptions } from "@/lib/auth/cookies";
import { getServerConfig } from "@/lib/config/server";
import { buildCsp, STATIC_SECURITY_HEADERS } from "@/lib/security-headers";

type Refreshed = { name: string; value: string; options: object }[];

/** Refreshes an expiring session, so that pages see current tokens and the browser keeps them. */
async function refreshSession(request: NextRequest): Promise<Refreshed> {
  if (!request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return [];
  const config = getServerConfig();
  const refreshed: Refreshed = [];
  const supabase = createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value, options } of list) {
          request.cookies.set(name, value);
          refreshed.push({
            name,
            value,
            options: authCookieOptions(options, config.secureCookies),
          });
        }
      },
    },
  });
  await supabase.auth.getUser();
  return refreshed;
}

/** Per-request nonce CSP and static security headers on every response; session refresh. */
export async function proxy(request: NextRequest) {
  const refreshed = await refreshSession(request);
  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce, process.env.NODE_ENV === "development");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  for (const [name, value] of Object.entries(STATIC_SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  // The confirmation URL carries a single-use token: send no referrer and keep no copy.
  if (request.nextUrl.pathname === "/auth/confirm") {
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("Cache-Control", "no-store");
  }
  for (const { name, value, options } of refreshed) response.cookies.set(name, value, options);
  if (refreshed.length > 0) response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico).*)" }],
};
