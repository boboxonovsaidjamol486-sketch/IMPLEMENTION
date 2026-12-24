import Link from "next/link";
import { signUp } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/ui/field";

export const metadata = { title: "Create account" };

export default function SignUp() {
  return (
    <section className="max-w-sm">
      <h1 className="mb-6 text-3xl">Create your account</h1>
      <AuthForm
        action={signUp}
        submit="Create account"
        sentMessage="Check your email for a link to confirm your address."
      >
        <Field label="Display name" name="displayName" required maxLength={50} autoComplete="nickname" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field
          label="Password"
          name="password"
          type="password"
          required
          minLength={10}
          maxLength={72}
          autoComplete="new-password"
          hint="Use at least 10 characters."
        />
      </AuthForm>
      <p className="mt-6">
        Already have an account? <Link href="/sign-in">Sign in</Link>
      </p>
    </section>
  );
}
