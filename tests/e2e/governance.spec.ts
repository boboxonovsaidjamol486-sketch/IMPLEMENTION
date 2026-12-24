import { spawnSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { enroll, signIn, signUp, totp } from "./helpers";

test.skip(process.env.E2E_SUPABASE !== "1", "needs a running Supabase stack");

const bootstrap = (email: string) =>
  spawnSync("npm", ["run", "-s", "owner:bootstrap", "--", "--email", email, "--reason", "browser test"], {
    encoding: "utf8",
  });

test("Owner bootstrap, MFA, role assignment and recovery", async ({ page, request, browser }) => {
  test.setTimeout(120_000);
  const email = await signUp(page, request, "Owner");

  // Without MFA the account cannot become Owner.
  expect(bootstrap(email).stderr).toContain("mfa_required");

  await page.getByRole("link", { name: "Two-step verification" }).click();
  await page.getByRole("button", { name: "Set up authenticator" }).click();
  const first = await enroll(page);

  const created = bootstrap(email);
  expect(created.stderr + created.stdout).toContain("Owner created");
  const replay = bootstrap(email);
  expect(replay.status).toBe(1);
  expect(replay.stderr).toContain("owner_exists");

  // A second reader, in a separate browser session.
  const other = await (await browser.newContext()).newPage();
  const otherEmail = await signUp(other, request, "Helper");
  expect((await other.goto("/admin/access"))!.status()).toBe(404);

  await page.goto("/account");
  await page.getByRole("link", { name: "Manage access" }).click();
  await page.getByLabel("Account email").fill(otherEmail);
  await page.getByRole("button", { name: "Find account" }).click();

  const form = page.getByRole("form", { name: "Assign a role" });
  await form.getByLabel("Role").selectOption("ADMIN");
  await form.getByLabel("Reason").fill("new administrator");
  await form.getByLabel("Authenticator code").fill("000000" === totp(first.secret) ? "000001" : "000000");
  await form.getByRole("button", { name: "Assign role" }).click();
  await expect(form.getByRole("alert")).toContainText("authenticator code");
  await form.getByLabel("Reason").fill("new administrator");
  await form.getByLabel("Authenticator code").fill(totp(first.secret));
  await form.getByRole("button", { name: "Assign role" }).click();
  await expect(page.getByTestId("target-roles")).toContainText("admin");

  // The new Admin has no authenticator yet: they are told to set one up and may not turn it off later.
  await other.goto("/account");
  await expect(other.getByRole("alert").filter({ hasText: "requires two-step" })).toBeVisible();
  await other.goto("/admin/access");
  await expect(other).toHaveURL(/\/account\/security$/);
  await other.getByRole("button", { name: "Set up authenticator" }).click();
  await enroll(other);
  await expect(other.getByRole("button", { name: "Turn off" })).toHaveCount(0);

  // Password alone no longer reaches anything privileged.
  await page.goto("/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await signIn(page, email);
  await expect(page).toHaveURL(/\/mfa$/);
  await page.goto("/admin/access");
  await expect(page).toHaveURL(/\/mfa$/);
  const me = await page.request.get("/api/v1/me");
  expect(me.status()).toBe(403);

  // Lost device: a recovery code signs in, and a new authenticator replaces the old one.
  await page.getByRole("link", { name: "Use a recovery code instead" }).click();
  await page.getByLabel("Recovery code").fill(first.codes[0]!);
  await page.getByRole("button", { name: "Use code" }).click();
  await expect(page).toHaveURL(/recovered=1$/);
  await page.getByRole("button", { name: "Set up a new authenticator" }).click();
  const second = await enroll(page);
  expect(second.codes).not.toContain(first.codes[1]);

  await page.goto("/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await signIn(page, email);
  await page.getByRole("link", { name: "Use a recovery code instead" }).click();
  await page.getByLabel("Recovery code").fill(first.codes[0]!);
  await page.getByRole("button", { name: "Use code" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "did not work" })).toBeVisible();
  await page.goto("/mfa");
  await page.getByLabel("Code").fill(totp(second.secret));
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/account$/);
});
