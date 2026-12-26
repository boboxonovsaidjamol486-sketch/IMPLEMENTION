import { isPrivileged, requireAccount } from "@/lib/account";
import { factorCode, recoveryCodesEnabled } from "@/lib/mfa";
import { MfaPanel } from "./mfa-panel";

export const metadata = { title: "Security" };

export default async function Security({ searchParams }: { searchParams: Promise<{ recovered?: string }> }) {
  const account = await requireAccount();
  const privileged = isPrivileged(account);
  const enrolled = account.totpFactorId !== null;
  const trustedMfa = account.context.trustedMfa;
  const owner = account.context.roles.includes("OWNER");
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
      {enrolled && !trustedMfa && (
        <div className="mb-6 grid gap-2 border-l-4 border-brand pl-4">
          {privileged && <p role="alert">Staff permissions are locked until this authenticator is approved.</p>}
          {account.viaRecoveryCode ? (
            <p>A recovery-code sign-in never unlocks staff permissions. Set up a new authenticator first.</p>
          ) : (
            <p>
              Confirmation code:{" "}
              <strong data-testid="confirmation-code" className="font-mono">
                {factorCode(account.totpFactorId!)}
              </strong>
              . Staff access needs approval: give this code only to {owner ? "your operator" : "the site Owner"}, over a
              channel they trust.
            </p>
          )}
        </div>
      )}
      {privileged && trustedMfa && (
        <p className="mb-6">Replacing this authenticator locks staff permissions until the new one is approved.</p>
      )}
      <MfaPanel
        enrolled={enrolled}
        privileged={privileged}
        recovered={account.viaRecoveryCode}
        recoveryCodes={recoveryCodesEnabled()}
      />
    </section>
  );
}
