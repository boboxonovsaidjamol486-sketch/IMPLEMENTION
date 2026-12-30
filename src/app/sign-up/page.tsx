import Link from "next/link";
import { SignUpForm } from "@/components/auth-form";
import { signUp } from "../auth-actions";

export default function SignUpPage() {
  return (
    <main>
      <h1>Create your account</h1>
      <SignUpForm action={signUp} />
      <p>
        Already registered? <Link href="/sign-in">Sign in</Link>
      </p>
    </main>
  );
}
