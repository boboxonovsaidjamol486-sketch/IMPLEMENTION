import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-brand text-white hover:bg-brand-hover",
        secondary: "border border-strong bg-elevated text-ink hover:border-brand",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

type Props = ComponentProps<"button"> & VariantProps<typeof button> & { asChild?: boolean };

export function Button({ className, variant, asChild, ...props }: Props) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(button({ variant }), className)} {...props} />;
}
