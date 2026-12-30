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
