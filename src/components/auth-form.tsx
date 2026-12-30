"use client";

import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/lib/auth/form-state";
import { Button } from "./button";
import { Field } from "./field";

type Action = (previous: FormState, form: FormData) => Promise<FormState>;

function Status({ state }: { state: FormState }) {
  return (
    <>
      {state.error ? (
        <p role="alert" className="error">
          {state.error}
        </p>
      ) : null}
      <p role="status">{state.done}</p>
    </>
  );
}

function Form({
  action,
  submit,
  fields,
}: {
  action: Action;
  submit: string;
  fields: (state: FormState) => ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction}>
      <Status state={state} />
      {fields(state)}
      <Button pending={pending}>{submit}</Button>
    </form>
  );
}

const email = (state: FormState) => (
  <Field
    name="email"
    label="Email"
    type="email"
    autoComplete="email"
    maxLength={254}
    defaultValue={state.values?.email}
    error={state.fieldErrors?.email}
  />
);

export function SignUpForm({ action }: { action: Action }) {
  return (
    <Form
      action={action}
      submit="Create account"
      fields={(state) => (
        <>
          <Field
            name="displayName"
            label="Display name"
            autoComplete="nickname"
            maxLength={50}
            defaultValue={state.values?.displayName}
            error={state.fieldErrors?.displayName}
          />
          {email(state)}
          <Field
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="At least 15 characters. A few unrelated words work well."
            error={state.fieldErrors?.password}
          />
        </>
      )}
    />
  );
}

export function SignInForm({ action }: { action: Action }) {
  return (
    <Form
      action={action}
      submit="Sign in"
      fields={(state) => (
        <>
          {email(state)}
          <Field name="password" label="Password" type="password" autoComplete="current-password" />
        </>
      )}
    />
  );
}

export function ConfirmForm({ action, tokenHash }: { action: Action; tokenHash: string }) {
  return (
    <Form
      action={action}
      submit="Confirm my email"
      fields={() => <input type="hidden" name="token_hash" value={tokenHash} />}
    />
  );
}
