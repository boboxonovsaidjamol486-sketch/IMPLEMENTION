import { expect, test } from "@playwright/test";

test("home page renders the scaffold", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "WHAT IF LAB" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("health route reports ok without configuration detail", async ({ request }) => {
  const response = await request.get("/api/v1/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("unknown routes return 404", async ({ request }) => {
  expect((await request.get("/no-such-page")).status()).toBe(404);
});

test("responses carry the HTTP security baseline with a fresh nonce each time", async ({
  request,
}) => {
  const first = await request.get("/");
  const second = await request.get("/");
  for (const response of [first, second]) {
    const h = response.headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toBe("camera=(), microphone=(), geolocation=()");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["content-security-policy"]).not.toContain("unsafe-inline");
  }
  const nonce = (r: typeof first) =>
    /'nonce-([^']+)'/.exec(r.headers()["content-security-policy"] ?? "")?.[1];
  expect(nonce(first)).toBeTruthy();
  expect(nonce(first)).not.toBe(nonce(second));
});

test("the page's own scripts carry the nonce and run under the policy", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (m) => /content security policy/i.test(m.text()) && violations.push(m.text()));
  const response = await page.goto("/");
  const nonce = /'nonce-([^']+)'/.exec(response!.headers()["content-security-policy"] ?? "")?.[1];
  expect(nonce).toBeTruthy();
  const scripts = await page.locator("script[nonce]").count();
  expect(scripts).toBeGreaterThan(0);
  expect(violations).toEqual([]);
});
