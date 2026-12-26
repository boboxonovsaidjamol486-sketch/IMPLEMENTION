import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { redeemRecoveryCode } from "@/app/mfa/actions";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/ui/field";
import { currentAccount } from "@/lib/account";
import { recoveryCodesEnabled } from "@/lib/mfa";

export const metadata = { title: "Use a recovery code" };

export default async function Recover() {
  if (!recoveryCodesEnabled()) notFound();
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
  if (!account.hasVerifiedFactor || account.aal === "aal2") redirect("/account");
  return (
    <section className="max-w-sm">
      <h1 className="mb-3 text-3xl">Use a recovery code</h1>
      <p className="mb-6">Each code works once. After signing in, set up your new authenticator.</p>
      <AuthForm action={redeemRecoveryCode} submit="Use code">
        <Field label="Recovery code" name="code" autoComplete="off" required />
      </AuthForm>
      <p className="mt-6">
        <Link href="/mfa">Back to the authenticator code</Link>
      </p>
    </section>
  );
}
