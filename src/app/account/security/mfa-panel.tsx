"use client";

import { useActionState } from "react";
import { securityAction, type SecurityState } from "@/app/mfa/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

const code = (id: string, label: string) => (
  <Field label={label} name="code" id={id} inputMode="numeric" autoComplete="one-time-code" required maxLength={6} />
);

/** Stays mounted while the server state changes, so recovery codes are not lost after enrollment. */
export function MfaPanel({
  enrolled,
  privileged,
  recovered,
  recoveryCodes,
}: {
  enrolled: boolean;
  privileged: boolean;
  recovered: boolean;
  recoveryCodes: boolean;
}) {
  const [state, action, pending] = useActionState<SecurityState, FormData>(securityAction, {});
  const { setup, codes } = state;

  return (
    <div className="grid gap-6">
      {state.notice && (
        <p role="status" className="border-l-4 border-brand pl-4">
          {state.notice}
        </p>
      )}
      {state.error && (
        <p role="alert" className="text-danger">
          {state.error}
        </p>
      )}

      {codes && (
        <section aria-labelledby="codes">
          <h2 id="codes" className="mb-2 text-xl">
            Recovery codes
          </h2>
          <p className="mb-3">Save these now. They are shown only once, and each works once.</p>
          <ul
            data-testid="recovery-codes"
            className="grid gap-1 rounded-sm border border-strong bg-elevated p-4 font-mono"
          >
            {codes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      {setup && !codes ? (
        <form action={action} className="grid gap-4">
          <input type="hidden" name="op" value="confirm" />
          <input type="hidden" name="factorId" value={setup.factorId} />
          <input type="hidden" name="qr" value={setup.qr} />
          <input type="hidden" name="secret" value={setup.secret} />
          <p>Scan this with your authenticator app, or type the key.</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- inline data URI from the Auth server */}
          <img src={setup.qr} alt="QR code for your authenticator app" width={180} height={180} />
          <p className="break-all font-mono text-sm" data-testid="totp-secret">
            {setup.secret}
          </p>
          {code("confirm-code", "Code from the new setup")}
          <Button disabled={pending}>Turn on</Button>
        </form>
      ) : (
        <form action={action} className="grid gap-4">
          <input type="hidden" name="op" value="start" />
          {enrolled && !recovered && code("replace-code", "Current code")}
          <Button disabled={pending}>{enrolled ? "Set up a new authenticator" : "Set up authenticator"}</Button>
        </form>
      )}

      {enrolled && (recoveryCodes || !privileged) && (
        <form action={action} className="grid gap-4 border-t border-strong pt-6">
          <p>Enter a current code to make a change.</p>
          {code("change-code", "Authenticator code")}
          <div className="flex flex-wrap gap-3">
            {recoveryCodes && (
              <Button variant="secondary" name="op" value="codes" disabled={pending}>
                Create new recovery codes
              </Button>
            )}
            {!privileged && (
              <Button variant="secondary" name="op" value="disable" disabled={pending}>
                Turn off
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
