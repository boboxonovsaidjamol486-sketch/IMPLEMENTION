import Link from "next/link";
import { SignInForm } from "@/components/auth-form";
import { signIn } from "../auth-actions";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ confirmed?: string }>;
}) {
  const { confirmed } = await searchParams;
  return (
    <main>
      <h1>Sign in</h1>
      {confirmed === "1" ? <p>Your email is confirmed. Sign in to continue.</p> : null}
      <SignInForm action={signIn} />
      <p>
        New here? <Link href="/sign-up">Create an account</Link>
      </p>
    </main>
  );
}
