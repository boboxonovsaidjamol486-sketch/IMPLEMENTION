import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmForm } from "@/components/auth-form";
import { MESSAGES } from "@/lib/auth/outcomes";
import { tokenHashSchema } from "@/lib/auth/validation";
import { confirmEmail } from "../../auth-actions";

export const metadata: Metadata = { referrer: "no-referrer" };

/** Opening the link changes nothing: mail scanners follow links. Confirmation needs the button. */
export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string | string[] }>;
}) {
  const token = tokenHashSchema.safeParse((await searchParams).token_hash);
  return (
    <main>
      <h1>Confirm your email</h1>
      {token.success ? (
        <>
          <p>Press the button only if you just created this account yourself.</p>
          <ConfirmForm action={confirmEmail} tokenHash={token.data} />
        </>
      ) : (
        <p role="alert" className="error">
          {MESSAGES.badLink}
        </p>
      )}
      <p>
        <Link href="/sign-in">Go to sign in</Link>
      </p>
    </main>
  );
}
