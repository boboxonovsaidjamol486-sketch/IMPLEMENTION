/** Fail closed: the server does not start with invalid configuration. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getServerConfig } = await import("@/lib/config/server");
    getServerConfig();
  }
}
