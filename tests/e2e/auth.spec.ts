import { expect, test } from "@playwright/test";
import { signIn, signUp } from "./helpers";

// Runs only against a real Supabase stack (CI, or locally after `supabase start`).
test.skip(process.env.E2E_SUPABASE !== "1", "needs a running Supabase stack");

test("sign up, confirm by email, sign out, sign in", async ({ page, request }) => {
  const email = await signUp(page, request, "Reader");
  await expect(page.getByText("registered user")).toBeVisible();
  const cookies = await page.context().cookies();
  expect(cookies.filter((c) => c.name.startsWith("sb-")).every((c) => c.httpOnly)).toBe(true);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in$/);
  await signIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
});
