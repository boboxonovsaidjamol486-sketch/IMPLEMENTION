import { Root as Label } from "@radix-ui/react-label";
import type { ComponentProps } from "react";

export function Field({
  label,
  hint,
  name,
  ...props
}: ComponentProps<"input"> & { label: string; hint?: string; name: string }) {
  const id = props.id ?? name;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="font-medium">
        {label}
      </Label>
      <input
        id={id}
        name={name}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="rounded-sm border border-strong bg-elevated px-3 py-2.5"
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-secondary">
          {hint}
        </p>
      )}
    </div>
  );
}
