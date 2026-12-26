import { createHmac } from "node:crypto";
import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const MAIL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";
export const PASSWORD = "correct-horse-battery";

/** RFC 6238 code for a base32 secret, as an authenticator app would compute it. */
export function totp(secret: string, at = Date.now()) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.replace(/=+$/, "").toUpperCase()]
    .map((c) => alphabet.indexOf(c).toString(2).padStart(5, "0"))
    .join("");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)));
  const mac = createHmac("sha1", key).update(counter).digest();
  const offset = mac[19]! & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

export async function signUp(page: Page, request: APIRequestContext, name: string) {
  const email = `${name.toLowerCase()}-${Date.now()}@example.com`;
  await page.goto("/sign-up");
  await page.getByLabel("Display name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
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
  return email;
}

export async function signIn(page: Page, email: string) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
}

/** From the security page: enroll the authenticator shown and return its secret and recovery codes. */
export async function enroll(page: Page) {
  const secret = (await page.getByTestId("totp-secret").textContent())!;
  await page.getByLabel("Code from the new setup").fill(totp(secret));
  await page.getByRole("button", { name: "Turn on" }).click();
  const list = page.getByTestId("recovery-codes").getByRole("listitem");
  await expect(list).toHaveCount(10);
  return { secret, codes: await list.allTextContents() };
}
