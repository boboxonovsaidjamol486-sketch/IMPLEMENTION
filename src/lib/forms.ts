import { z } from "zod";

export const signInInput = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(72),
});
export const signUpInput = signInInput.extend({
  displayName: z.string().trim().min(1, "Enter a display name.").max(50, "Use 50 characters or fewer."),
  password: z.string().min(10, "Use at least 10 characters.").max(72, "Use 72 characters or fewer."),
});
export const confirmInput = z.object({ tokenHash: z.string().min(10).max(200) });

export type FormState = { error?: string; sent?: boolean };
