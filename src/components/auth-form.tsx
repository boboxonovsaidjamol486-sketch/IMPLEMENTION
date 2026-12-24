"use client";

import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/forms";

type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  sentMessage?: string;
  children: ReactNode;
};

export function AuthForm({ action, submit, sentMessage, children }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  if (state.sent)
    return (
      <p role="status" className="border-l-4 border-brand pl-4">
        {sentMessage}
      </p>
    );
  return (
    <form action={formAction} className="grid gap-4">
      {children}
      {state.error && (
        <p role="alert" className="text-danger">
          {state.error}
        </p>
      )}
      <Button disabled={pending}>{submit}</Button>
    </form>
  );
}
