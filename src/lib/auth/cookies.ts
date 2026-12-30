/** Auth cookie attributes (TDOC-14 §19.3). Applied over whatever the client library proposes. */
export function authCookieOptions<T extends object>(proposed: T, secure: boolean) {
  return { ...proposed, httpOnly: true, sameSite: "lax" as const, secure, path: "/" };
}
