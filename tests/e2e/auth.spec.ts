// M1-SEQ-07 / M1-AC-06: sign-up, confirmation and sign-in through the built application against
// the local Supabase stack (Auth, REST, mail catcher and database). Synthetic accounts only.
import { createHmac, randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import postgres from "postgres";
import { MESSAGES } from "../../src/lib/auth/outcomes";

const need = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for the authentication tests`);
  return value;
};
const API = need("SUPABASE_URL");
const ANON = need("SUPABASE_ANON_KEY");
const MAIL = need("E2E_MAIL_URL");
const DB = need("E2E_DB_URL");
for (const url of [API, MAIL, DB]) {
  if (!["127.0.0.1", "localhost"].includes(new URL(url).hostname)) {
    throw new Error("These tests only run against a local stack");
  }
}

const sql = postgres(DB, { max: 1 });
test.afterAll(async () => sql.end());

type Account = { email: string; password: string; name: string };
const account = (): Account => {
  const id = randomUUID().slice(0, 12);
  return { email: `e2e-${id}@example.test`, password: `Synthetic-${id}-pass`, name: `E2E ${id}` };
};

const submitSignUp = async (page: Page, a: Account) => {
  await page.goto("/sign-up");
  await page.getByLabel("Display name").fill(a.name);
  await page.getByLabel("Email").fill(a.email);
  await page.getByLabel("Password").fill(a.password);
  await page.getByRole("button", { name: "Create account" }).click();
};
const signUp = async (page: Page, a: Account) => {
  await submitSignUp(page, a);
  await expect(page.getByRole("status")).toHaveText(MESSAGES.checkEmail);
};
const signIn = async (page: Page, email: string, password: string) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
};
const refusedSignIn = async (page: Page, email: string, password: string) => {
  await signIn(page, email, password);
  await expect(page.locator("form [role=alert]")).toHaveText(MESSAGES.badCredentials);
  await expect(page).toHaveURL(/\/sign-in/);
};

/** The path of the confirmation link in the newest mail to this address. */
async function confirmationPath(request: APIRequestContext, email: string): Promise<string> {
  let path = "";
  await expect
    .poll(
      async () => {
        const found = await request.get(
          `${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`,
        );
        const first = (await found.json()).messages?.[0];
        if (!first) return "";
        const message = await (await request.get(`${MAIL}/api/v1/message/${first.ID}`)).json();
        const match = /\/auth\/confirm\?token_hash=[A-Za-z0-9_-]+/.exec(String(message.HTML));
        path = match?.[0] ?? "";
        return path;
      },
      { timeout: 15_000 },
    )
    .not.toBe("");
  return path;
}

const confirm = async (page: Page, path: string) => {
  await page.goto(path);
  await page.getByRole("button", { name: "Confirm my email" }).click();
};
const register = async (page: Page, request: APIRequestContext) => {
  const a = account();
  await signUp(page, a);
  await confirm(page, await confirmationPath(request, a.email));
  await expect(page).toHaveURL(/\/sign-in\?confirmed=1/);
  return a;
};

const users = (email: string) =>
  sql`select u.id, p.account_status, p.display_name from auth.users u
      join public.profiles p on p.id = u.id where u.email = ${email}`;
const authCookies = async (page: Page) =>
  (await page.context().cookies()).filter((c) => c.name.startsWith("sb-"));

const api = (request: APIRequestContext, path: string, data: object, token?: string) =>
  request.post(`${API}${path}`, {
    data,
    headers: { apikey: ANON, ...(token ? { authorization: `Bearer ${token}` } : {}) },
  });
const apiToken = async (request: APIRequestContext, a: Account): Promise<string> => {
  const response = await api(request, "/auth/v1/token?grant_type=password", {
    email: a.email,
    password: a.password,
  });
  expect(response.status()).toBe(200);
  return (await response.json()).access_token;
};

function totp(secret: string, now = Date.now()) {
  let bits = "";
  for (const c of secret.replace(/=+$/, ""))
    bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / 30000)));
  const h = createHmac("sha1", key).update(counter).digest();
  const value = h.readUInt32BE(h[h.length - 1]! & 15) & 0x7fffffff;
  return String(value % 1_000_000).padStart(6, "0");
}

test("a 14-character password is refused and 15 is accepted", async ({ page }) => {
  const a = account();
  await submitSignUp(page, { ...a, password: "x".repeat(14) });
  await expect(page.getByText("Use at least 15 characters.")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue(a.email);
  await expect(page.getByLabel("Password")).toHaveValue("");
  expect(await users(a.email)).toHaveLength(0);

  await signUp(page, { ...a, password: "x".repeat(15) });
  expect(await users(a.email)).toHaveLength(1);
});

test("invalid input is refused on the server and creates nothing", async ({ page }) => {
  const a = account();
  await submitSignUp(page, { ...a, name: "   " });
  await expect(page.getByText("Enter a display name.")).toBeVisible();
  expect(await users(a.email)).toHaveLength(0);
});

test("sign-up, confirmation, sign-in and sign-out", async ({ page, request }) => {
  const a = account();
  await signUp(page, a);
  expect(await authCookies(page)).toEqual([]);
  expect((await users(a.email))[0]).toMatchObject({
    account_status: "PENDING_VERIFICATION",
    display_name: a.name,
  });

  // Unverified: the same answer as a wrong password, and no access.
  await refusedSignIn(page, a.email, a.password);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in$/);

  // Opening the link (as a mail scanner would) changes nothing.
  const path = await confirmationPath(request, a.email);
  const opened = await page.goto(path);
  expect(opened!.headers()["referrer-policy"]).toBe("no-referrer");
  expect(opened!.headers()["cache-control"]).toContain("no-store");
  expect((await users(a.email))[0]!.account_status).toBe("PENDING_VERIFICATION");

  await page.getByRole("button", { name: "Confirm my email" }).click();
  await expect(page).toHaveURL(/\/sign-in\?confirmed=1/);
  expect(await authCookies(page)).toEqual([]);
  const [user] = await users(a.email);
  expect(user!.account_status).toBe("ACTIVE");
  const roles = await sql`select r.code from public.user_roles u
    join public.roles r on r.id = u.role_id where u.user_id = ${user!.id}`;
  expect(roles.map((r) => r.code)).toEqual(["REGISTERED_USER"]);
  const records = await sql`select action from public.audit_logs where target_id = ${user!.id}`;
  expect(records.map((r) => r.action)).toEqual(["account.activated"]);

  // The link works once.
  await confirm(page, path);
  await expect(page.locator("form [role=alert]")).toHaveText(MESSAGES.badLink);

  await signIn(page, a.email, a.password);
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText(a.name)).toBeVisible();
  await expect(page.getByText(a.email)).toBeVisible();
  const cookies = await authCookies(page);
  expect(cookies.length).toBeGreaterThan(0);
  for (const cookie of cookies) expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  expect(await page.evaluate(() => document.cookie)).not.toContain("sb-");

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  expect(await authCookies(page)).toEqual([]);

  // The old cookies are useless: the server asks the Auth server, which ended the session.
  await page.context().addCookies(cookies);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("wrong password and unknown address get the same answer", async ({ page, request }) => {
  const a = await register(page, request);
  await refusedSignIn(page, a.email, `${a.password}x`);
  await refusedSignIn(page, account().email, a.password);
  expect(await authCookies(page)).toEqual([]);
});

test("registering a known address says nothing and changes nothing", async ({ page, request }) => {
  const a = await register(page, request);
  const before = await users(a.email);
  const other = { ...a, name: "Someone else", password: "another-password-123" };
  await signUp(page, other); // the same message as for a new address
  expect(await users(a.email)).toEqual(before);
  await refusedSignIn(page, other.email, other.password);
  await signIn(page, a.email, a.password);
  await expect(page).toHaveURL(/\/account$/);
});

// Documents provider behaviour recorded as an open risk (register §29, S7-07): a second sign-up
// for an unconfirmed address neither reveals it nor replaces the first password.
test("a repeated unconfirmed sign-up keeps the first password", async ({ page, request }) => {
  const a = account();
  await signUp(page, a);
  const second = { ...a, password: "second-password-456" };
  await signUp(page, second);
  expect(await users(a.email)).toHaveLength(1);
  await confirm(page, await confirmationPath(request, a.email));
  await expect(page).toHaveURL(/\/sign-in\?confirmed=1/);
  await refusedSignIn(page, a.email, second.password);
});

test("sign-in completes an activation that was interrupted", async ({ page, request }) => {
  const a = account();
  await signUp(page, a);
  const path = await confirmationPath(request, a.email);
  const token_hash = new URL(path, API).searchParams.get("token_hash");
  // Confirm at the Auth server only, as if the application stopped before activating.
  expect((await api(request, "/auth/v1/verify", { type: "email", token_hash })).status()).toBe(200);
  expect((await users(a.email))[0]!.account_status).toBe("PENDING_VERIFICATION");
  await signIn(page, a.email, a.password);
  await expect(page).toHaveURL(/\/account$/);
  expect((await users(a.email))[0]!.account_status).toBe("ACTIVE");
});

test("an expiring session is refreshed, and a forged one is refused", async ({ page, request }) => {
  const a = await register(page, request);
  await signIn(page, a.email, a.password);
  await expect(page).toHaveURL(/\/account$/);

  const read = async () => {
    const parts = (await authCookies(page)).sort((x, y) => x.name.localeCompare(y.name));
    const raw = parts.map((c) => c.value).join("");
    return {
      template: parts[0]!,
      parts,
      session: JSON.parse(Buffer.from(raw.replace(/^base64-/, ""), "base64url").toString("utf8")),
    };
  };
  const write = async (session: object) => {
    const { template, parts } = await read();
    const name = template.name.replace(/\.\d+$/, "");
    for (const part of parts) await page.context().clearCookies({ name: part.name });
    const value = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
    await page.context().addCookies([{ ...template, name, value }]);
  };

  const original = (await read()).session;
  await write({ ...original, expires_at: 1 });
  await page.goto("/account");
  await expect(page.getByText(a.email)).toBeVisible();
  expect((await read()).session.refresh_token).not.toBe(original.refresh_token);

  const current = (await read()).session;
  const [head, body] = current.access_token.split(".");
  await write({ ...current, access_token: `${head}.${body}.forged` });
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("a verified second factor blocks a password-only session", async ({ page, request }) => {
  const a = await register(page, request);
  const token = await apiToken(request, a);
  const factor = await (
    await api(request, "/auth/v1/factors", { factor_type: "totp", friendly_name: "e2e" }, token)
  ).json();
  const challenge = await (
    await api(request, `/auth/v1/factors/${factor.id}/challenge`, {}, token)
  ).json();
  const verified = await api(
    request,
    `/auth/v1/factors/${factor.id}/verify`,
    { challenge_id: challenge.id, code: totp(factor.totp.secret) },
    token,
  );
  expect(verified.status()).toBe(200);

  await signIn(page, a.email, a.password);
  await expect(page.locator("main [role=alert]")).toContainText("second sign-in step");
  await expect(page.getByText(a.name)).toHaveCount(0);
});

test("a cross-origin submission of a server action is refused", async ({ page, request }) => {
  const a = await register(page, request);
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(a.email);
  await page.getByLabel("Password").fill(a.password);
  const sent = page.waitForRequest((r) => r.method() === "POST");
  await page.getByRole("button", { name: "Sign in" }).click();
  const original = await sent;
  await expect(page).toHaveURL(/\/account$/);

  const headers = await original.allHeaders();
  delete headers.cookie;
  const replay = (origin: string) =>
    request.post(original.url(), {
      headers: { ...headers, origin },
      data: original.postDataBuffer()!,
      maxRedirects: 0,
    });
  const same = await replay(headers.origin!);
  expect(same.headers()["set-cookie"] ?? "").toContain("sb-"); // the replay itself works
  const cross = await replay("https://attacker.example");
  expect(cross.headers()["set-cookie"] ?? "").not.toContain("sb-");
  expect(cross.status()).toBeGreaterThanOrEqual(400);
});

test("the client API cannot widen its own access", async ({ page, request }) => {
  const a = await register(page, request);
  const b = await register(page, request);
  const token = await apiToken(request, a);
  const headers = { apikey: ANON, authorization: `Bearer ${token}` };
  const own = await request.get(`${API}/rest/v1/profiles?select=display_name`, { headers });
  expect(await own.json()).toEqual([{ display_name: a.name }]);

  const status = await request.patch(`${API}/rest/v1/profiles?display_name=eq.${a.name}`, {
    headers,
    data: { account_status: "BANNED" },
  });
  expect(status.status()).toBe(403);
  const [user] = await users(b.email);
  const activate = await api(request, "/rest/v1/rpc/activate_account", { target: user!.id }, token);
  expect(activate.ok()).toBe(false);
  const roles = await request.get(`${API}/rest/v1/user_roles`, { headers });
  expect(roles.status()).toBe(403);
});
