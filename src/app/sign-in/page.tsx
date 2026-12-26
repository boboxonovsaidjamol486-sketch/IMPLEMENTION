import Link from "next/link";
import { signIn } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/ui/field";

export const metadata = { title: "Sign in" };

const NOTICES: Record<string, string> = {
  "recovery-unrecorded":
    "Your recovery code was accepted and is now used up, but we could not record it. You have been signed out everywhere. Sign in again and use a different code.",
  "recovery-unrecorded-sessions":
    "Your recovery code is now used up, but we could not record it, and we could not confirm that other sessions were signed out. Contact the site Owner.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const notice = NOTICES[(await searchParams).notice ?? ""];
  return (
    <section className="max-w-sm">
      <h1 className="mb-6 text-3xl">Sign in</h1>
      {notice && (
        <p role="alert" className="mb-6 border-l-4 border-danger pl-4">
          {notice}
        </p>
      )}
      <AuthForm action={signIn} submit="Sign in">
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      </AuthForm>
      <p className="mt-6">
        New here? <Link href="/sign-up">Create an account</Link>
      </p>
    </section>
  );
}
