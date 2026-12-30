/**
 * Signs this browser out. The client library keeps the cookies when the Auth server fails, so they
 * are removed here as well: a visitor told they are signed out must not stay signed in.
 */
export async function endSession(
  auth: { signOut: (options: { scope: "local" }) => Promise<{ error: unknown }> },
  store: { getAll: () => { name: string }[]; delete: (name: string) => void },
): Promise<unknown> {
  try {
    return (await auth.signOut({ scope: "local" })).error;
  } catch (error) {
    return error;
  } finally {
    for (const { name } of store.getAll()) if (name.startsWith("sb-")) store.delete(name);
  }
}
