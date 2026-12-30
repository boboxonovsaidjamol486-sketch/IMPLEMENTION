import { redirect } from "next/navigation";
import { Button } from "@/components/button";
import { currentAccount } from "@/lib/auth/server";
import { signOut } from "../auth-actions";

export default async function AccountPage() {
  const account = await currentAccount();
  if (account.access === "signed_out") redirect("/sign-in");
  return (
    <main>
      <h1>Your account</h1>
      {account.access === "allowed" ? (
        <dl>
          <dt>Display name</dt>
          <dd>{account.displayName}</dd>
          <dt>Email</dt>
          <dd>{account.email}</dd>
          <dt>Status</dt>
          <dd>{account.status}</dd>
        </dl>
      ) : account.access === "mfa_required" ? (
        <p role="alert">
          This account needs a second sign-in step, which is not available yet. Nothing is shown.
        </p>
      ) : (
        <p role="alert">This account is not available.</p>
      )}
      <form action={signOut}>
        <Button>Sign out</Button>
      </form>
    </main>
  );
}
