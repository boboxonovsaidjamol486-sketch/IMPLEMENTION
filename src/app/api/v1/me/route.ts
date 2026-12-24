import { currentAccount } from "@/lib/account";
import { fail, ok } from "@/lib/api";

export async function GET() {
  const account = await currentAccount();
  if (!account) return fail(401, "unauthenticated", "Sign in to continue.");
  const { userId, displayName, status, roles } = account.context;
  return ok({ userId, displayName, status, roles });
}
