"use client";

import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import type { FormState } from "@/lib/forms";
import { changeAccess } from "./actions";

/** Each change asks for its own reason and a fresh authenticator code. */
export function ChangeForm({
  title,
  submit,
  hidden,
  children,
}: {
  title: string;
  submit: string;
  hidden: Record<string, string>;
  children?: ReactNode;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(changeAccess, {});
  const id = `${hidden.kind}-${hidden.overrideId ?? hidden.role ?? ""}`;
  return (
    <form action={action} aria-label={title} className="grid gap-3 rounded-sm border border-strong bg-elevated p-4">
      <h2 className="text-lg">{title}</h2>
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
      <Field label="Reason" name="reason" id={`${id}-reason`} required maxLength={500} />
      <Field
        label="Authenticator code"
        name="code"
        id={`${id}-code`}
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        maxLength={6}
      />
      {state.error && (
        <p role="alert" className="text-danger">
          {state.error}
        </p>
      )}
      {state.sent && <p role="status">Saved and recorded.</p>}
      <Button disabled={pending}>{submit}</Button>
    </form>
  );
}
