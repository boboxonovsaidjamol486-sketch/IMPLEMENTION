import { isPrivileged, requireAccount } from "@/lib/account";
import { MfaPanel } from "./mfa-panel";

export const metadata = { title: "Security" };

export default async function Security({ searchParams }: { searchParams: Promise<{ recovered?: string }> }) {
  const account = await requireAccount();
  const privileged = isPrivileged(account);
  const enrolled = account.totpFactorId !== null;
  return (
    <section className="max-w-md">
      <h1 className="mb-3 text-3xl">Two-step verification</h1>
      {(await searchParams).recovered && (
        <p className="mb-4">
          You signed in with a recovery code. If your device is lost, set up a new authenticator now.
        </p>
      )}
      <p className="mb-6">
        {enrolled
          ? "On. You are asked for a code when you sign in."
          : privileged
            ? "Required for your role. Staff permissions stay locked until you set it up."
            : "Off. An authenticator app adds a second step when you sign in."}
      </p>
      <MfaPanel enrolled={enrolled} privileged={privileged} recovered={account.viaRecoveryCode} />
    </section>
  );
}
