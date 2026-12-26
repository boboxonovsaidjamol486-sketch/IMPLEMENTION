import Link from "next/link";
import { redirect } from "next/navigation";
import { verifyChallenge } from "@/app/mfa/actions";
import { signOut } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { currentAccount } from "@/lib/account";
import { recoveryCodesEnabled } from "@/lib/mfa";

export const metadata = { title: "Two-step verification" };

export default async function Challenge() {
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
  if (!account.hasVerifiedFactor || account.aal === "aal2") redirect("/account");
  return (
    <section className="max-w-sm">
      <h1 className="mb-3 text-3xl">Two-step verification</h1>
      <p className="mb-6">Enter the 6-digit code from your authenticator app.</p>
      <AuthForm action={verifyChallenge} submit="Verify">
        <Field
          label="Code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          pattern="\d{6}"
          maxLength={6}
        />
      </AuthForm>
      <p className="my-6">
        {recoveryCodesEnabled() ? (
          <Link href="/mfa/recover">Use a recovery code instead</Link>
        ) : (
          "Lost your authenticator? Contact the site Owner."
        )}
      </p>
      <form action={signOut}>
        <Button variant="secondary">Sign out</Button>
      </form>
    </section>
  );
}
