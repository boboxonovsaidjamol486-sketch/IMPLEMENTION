import { spawnSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { enroll, MAIL, PASSWORD, signIn, signUp, totp } from "./helpers";

test.skip(process.env.E2E_SUPABASE !== "1", "needs a running Supabase stack");

const operator = (script: "owner:bootstrap" | "owner:approve-mfa", email: string, code: string) => {
  const args = ["run", "-s", script, "--", "--email", email, "--code", code, "--reason", "browser test"];
  const run = spawnSync("npm", args, { encoding: "utf8" });
  return { status: run.status, output: run.stdout + run.stderr };
};

/** Supabase Auth called directly, as someone bypassing this application would. */
async function directClient(email: string) {
  const client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  expect(error).toBeNull();
  const context = async () => {
    const result = await client.rpc("my_authorization_context");
    expect(result.error).toBeNull();
    return result.data as { trustedMfa: boolean; roles: string[] };
  };
  return { mfa: client.auth.mfa, context };
}

const subjects = async (request: APIRequestContext, email: string) => {
  const found = await (await request.get(`${MAIL}/api/v1/search?query=to:${email}`)).json();
  return (found.messages ?? []).map((m: { Subject: string }) => m.Subject).join("\n");
};

const confirmationCode = async (page: Page) => (await page.getByTestId("confirmation-code").textContent())!;

async function lookUp(page: Page, email: string) {
  await page.goto("/admin/access");
  await page.getByLabel("Account email").fill(email);
  await page.getByRole("button", { name: "Find account" }).click();
}

async function assignAdmin(page: Page, secret: string) {
  const form = page.getByRole("form", { name: "Assign a role" });
  await form.getByLabel("Role").selectOption("ADMIN");
  await form.getByLabel("Reason").fill("new administrator");
  await form.getByLabel("Authenticator code").fill(totp(secret));
  await form.getByRole("button", { name: "Assign role" }).click();
  await expect(page.getByTestId("target-roles")).toContainText("admin");
}

async function approve(page: Page, code: string, secret: string) {
  const form = page.getByRole("form", { name: "Approve authenticator" });
  await form.getByLabel("Their confirmation code").fill(code);
  await form.getByLabel("Reason").fill("confirmed in person");
  await form.getByLabel("Authenticator code").fill(totp(secret));
  await form.getByRole("button", { name: "Approve" }).click();
  return form;
}

test("Owner bootstrap, staged Admin activation, direct API attempts and recovery", async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(180_000);
  const email = await signUp(page, request, "Owner");

  // Without MFA the account cannot become Owner.
  expect(operator("owner:bootstrap", email, "0000000000").output).toContain("mfa_required");

  await page.getByRole("link", { name: "Two-step verification" }).click();
  await page.getByRole("button", { name: "Set up authenticator" }).click();
  const first = await enroll(page);
  const ownerCode = await confirmationCode(page);
  await expect.poll(() => subjects(request, email)).toContain("verification method was added");

  expect(operator("owner:bootstrap", email, "0000000000").output).toContain("code_mismatch");
  expect(operator("owner:bootstrap", email, ownerCode).output).toContain("Owner created");
  const replay = operator("owner:bootstrap", email, ownerCode);
  expect(replay.status).toBe(1);
  expect(replay.output).toContain("owner_exists");

  // A second account, in a separate browser.
  const other = await (await browser.newContext()).newPage();
  const otherEmail = await signUp(other, request, "Helper");
  expect((await other.goto("/admin/access"))!.status()).toBe(404);

  await page.goto("/account");
  await expect(page.getByRole("link", { name: "Manage access" })).toBeVisible();
  await lookUp(page, otherEmail);
  await assignAdmin(page, first.secret);
  await expect(page.getByTestId("approval-state")).toContainText("Pending");

  // The new Admin enrolls and is still locked.
  await other.goto("/admin/access");
  await expect(other).toHaveURL(/\/account\/security$/);
  await other.getByRole("button", { name: "Set up authenticator" }).click();
  const helper = await enroll(other);
  await expect(other.getByRole("alert").filter({ hasText: "locked until" })).toBeVisible();
  await expect(other.getByRole("button", { name: "Turn off" })).toHaveCount(0);
  const helperCode = await confirmationCode(other);
  await other.goto("/admin/access");
  await expect(other).toHaveURL(/\/account\/security$/);

  const refused = await approve(page, "0000000000", first.secret);
  await expect(refused.getByRole("alert")).toContainText("does not match");
  await approve(page, helperCode, first.secret);
  await expect(page.getByTestId("approval-state")).toContainText("is approved");
  await other.goto("/account/security");
  await expect(other.getByText("Replacing this authenticator locks")).toBeVisible();

  // The database, not only the application, honours the approval and its removal.
  const direct = await directClient(otherEmail);
  expect((await direct.context()).trustedMfa).toBe(false);
  const factors = await direct.mfa.listFactors();
  const factorId = factors.data!.totp[0]!.id;
  expect((await direct.mfa.challengeAndVerify({ factorId, code: totp(helper.secret) })).error).toBeNull();
  expect((await direct.context()).trustedMfa).toBe(true);
  expect((await direct.mfa.unenroll({ factorId })).error).toBeNull();
  expect((await direct.context()).trustedMfa).toBe(false);
  await expect.poll(() => subjects(request, otherEmail)).toContain("verification method was removed");

  // Someone holding only a new Admin's password enrolls their own authenticator: no privileges.
  const third = await (await browser.newContext()).newPage();
  const thirdEmail = await signUp(third, request, "Newcomer");
  await lookUp(page, thirdEmail);
  await assignAdmin(page, first.secret);
  const attacker = await directClient(thirdEmail);
  const enrolled = await attacker.mfa.enroll({ factorType: "totp", friendlyName: "attacker" });
  expect(enrolled.error).toBeNull();
  const own = { factorId: enrolled.data!.id, code: totp(enrolled.data!.totp.secret) };
  expect((await attacker.mfa.challengeAndVerify(own)).error).toBeNull();
  expect(await attacker.context()).toMatchObject({ trustedMfa: false });
  expect((await attacker.context()).roles).toContain("ADMIN");

  // Password alone no longer reaches anything privileged.
  await page.goto("/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await signIn(page, email);
  await expect(page).toHaveURL(/\/mfa$/);
  await page.goto("/admin/access");
  await expect(page).toHaveURL(/\/mfa$/);
  expect((await page.request.get("/api/v1/me")).status()).toBe(403);

  // Lost device: a recovery code signs in but does not unlock the Owner's permissions.
  await page.getByRole("link", { name: "Use a recovery code instead" }).click();
  await page.getByLabel("Recovery code").fill(first.codes[0]!);
  await page.getByRole("button", { name: "Use code" }).click();
  await expect(page).toHaveURL(/recovered=1$/);
  await page.goto("/account");
  await expect(page.getByRole("link", { name: "Manage access" })).toHaveCount(0);

  await page.goto("/account/security?recovered=1");
  await page.getByRole("button", { name: "Set up a new authenticator" }).click();
  const second = await enroll(page);
  expect(second.codes).not.toContain(first.codes[1]);
  const newCode = await confirmationCode(page);
  await page.goto("/account");
  await expect(page.getByRole("link", { name: "Manage access" })).toHaveCount(0);
  expect(operator("owner:approve-mfa", email, newCode).output).toContain("approved and recorded");
  await page.reload();
  await expect(page.getByRole("link", { name: "Manage access" })).toBeVisible();

  // A spent recovery code is refused.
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
