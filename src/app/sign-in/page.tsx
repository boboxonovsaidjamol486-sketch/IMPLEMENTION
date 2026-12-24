import Link from "next/link";
import { signIn } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/ui/field";

export const metadata = { title: "Sign in" };

export default function SignIn() {
  return (
    <section className="max-w-sm">
      <h1 className="mb-6 text-3xl">Sign in</h1>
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
