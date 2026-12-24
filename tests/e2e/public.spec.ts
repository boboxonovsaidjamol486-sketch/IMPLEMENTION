import { expect, test } from "@playwright/test";

test("public pages render under a strict CSP without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  for (const path of ["/", "/sign-up", "/sign-in"]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("'nonce-");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.screenshot({ path: `test-results/shots/${path.slice(1) || "home"}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test("protected page and API refuse an anonymous visitor", async ({ page, request }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in$/);
  const me = await request.get("/api/v1/me", { headers: { cookie: "sb-x-auth-token=forged" } });
  expect(me.status()).toBe(401);
  expect((await me.json()).error.code).toBe("unauthenticated");
});

test("the server validates input even if the browser does not", async ({ page }) => {
  await page.goto("/sign-up");
  await page.locator("form").evaluate((f: HTMLFormElement) => (f.noValidate = true));
  await page.getByLabel("Display name").fill("Ada");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("form [role=alert]")).toHaveText("Use at least 10 characters.");
});

test("fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/", "/sign-up"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});
