import { expect, test } from "@playwright/test";

// Runs only against a real Supabase stack (CI, or locally after `supabase start`).
test.skip(process.env.E2E_SUPABASE !== "1", "needs a running Supabase stack");

const MAIL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";

test("sign up, confirm by email, sign out, sign in", async ({ page, request }) => {
  const email = `reader-${Date.now()}@example.com`;
  const password = "correct-horse-battery";
  await page.goto("/sign-up");
  await page.getByLabel("Display name").fill("Ada");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toContainText("Check your email");

  let link = "";
  await expect
    .poll(async () => {
      const found = await (await request.get(`${MAIL}/api/v1/search?query=to:${email}`)).json();
      if (!found.messages?.length) return "";
      const message = await (await request.get(`${MAIL}/api/v1/message/${found.messages[0].ID}`)).json();
      link = /href="([^"]*\/auth\/confirm[^"]*)"/.exec(message.HTML)?.[1]?.replaceAll("&amp;", "&") ?? "";
      return link;
    })
    .toContain("token_hash");

  await page.goto(link);
  await page.getByRole("button", { name: "Confirm email" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText("registered user")).toBeVisible();
  const cookies = await page.context().cookies();
  expect(cookies.filter((c) => c.name.startsWith("sb-")).every((c) => c.httpOnly)).toBe(true);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/account$/);
});
