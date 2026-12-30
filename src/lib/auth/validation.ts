/** Server-side input rules for M1-ACT-01 to 03 (TDOC-12 §21.3, TDOC-03 A.9). Pure. */
import { z } from "zod";

export const PASSWORD_MIN = 15; // characters
export const PASSWORD_MAX = 72; // bytes: the provider's hashing limit

const email = z.string().trim().max(254).pipe(z.email());
const withinBytes = (value: string) => new TextEncoder().encode(value).length <= PASSWORD_MAX;

export const signUpSchema = z.object({
  email,
  // No trimming and no composition rules: the password is used exactly as typed.
  password: z
    .string()
    .refine((v) => [...v].length >= PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
    .refine(withinBytes, `Use at most ${PASSWORD_MAX} characters (fewer with emoji or accents).`),
  displayName: z
    .string()
    .trim()
    .min(1, "Enter a display name.")
    .max(50, "Use at most 50 characters."),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1).refine(withinBytes),
});

export const tokenHashSchema = z.string().min(10).max(200);
