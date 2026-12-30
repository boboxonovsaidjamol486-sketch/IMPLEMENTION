/** Supabase Auth clients. Server only, anon key only; the browser never talks to Supabase. */
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getServerConfig } from "@/lib/config/server";
import { authCookieOptions } from "./cookies";

/** Client bound to this visitor's session cookies. Create one per request. */
export async function sessionClient() {
  const config = getServerConfig();
  const store = await cookies();
  return createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) {
            store.set(name, value, authCookieOptions(options, config.secureCookies));
          }
        } catch {
          // Server Components cannot write cookies; src/proxy.ts refreshes them there.
        }
      },
    },
  });
}

/** Client that keeps nothing: sign-up and confirmation must not leave a session in the browser. */
export function statelessClient() {
  const config = getServerConfig();
  return createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      flowType: "implicit",
    },
  });
}
