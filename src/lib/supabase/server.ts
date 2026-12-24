import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { secureCookies, serverEnv } from "@/lib/env";

/** Server-only client acting as the signed-in user, so RLS applies. No service-role key exists in this app. */
export async function supabaseServer() {
  const env = serverEnv();
  const store = await cookies();
  return createServerClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    // Recovery codes are provided by Supabase Auth; the SDK still labels the API experimental.
    auth: { experimental: { recoveryCodes: true } },
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: secureCookies(), path: "/" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => {
        try {
          all.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; src/proxy.ts refreshes the session instead.
        }
      },
    },
  });
}
