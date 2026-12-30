// LOCAL Supabase compatibility probe (M1-SEQ-03, local part). It talks only to the local stack that
// `supabase start` runs and uses synthetic accounts. It proves nothing about a hosted project.
// Needs: SUPABASE_URL, SUPABASE_ANON_KEY, LOCAL_DB_URL, LOCAL_MAIL_URL (Inbucket API base).
import { createHmac, randomBytes } from "node:crypto";
import postgres from "postgres";

const need = (n) => {
  const v = process.env[n];
  if (!v) throw new Error(`${n} is required`);
  return v;
};
const API = need("SUPABASE_URL").replace(/\/$/, "");
const ANON = need("SUPABASE_ANON_KEY");
const MAIL = need("LOCAL_MAIL_URL").replace(/\/$/, "");
for (const url of [API, MAIL, need("LOCAL_DB_URL")]) {
  const host = new URL(url).hostname;
  if (!["127.0.0.1", "localhost"].includes(host))
    throw new Error("The probe only runs against a local stack");
}

const results = [];
const record = (id, ok, detail) => {
  results.push({ id, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${id}${detail ? ` — ${detail}` : ""}`);
};
const observe = (id, detail) => {
  results.push({ id, ok: null, detail });
  console.log(`INFO ${id} — ${detail}`);
};

async function call(method, path, body, token) {
  const response = await fetch(`${API}${path}`, {
    method,
    redirect: "manual",
    headers: {
      apikey: ANON,
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await response.json();
  } catch {
    /* no body */
  }
  return { status: response.status, json, headers: response.headers };
}

const jwtClaims = (jwt) => JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"));

function totp(secretBase32, now = Date.now()) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of secretBase32.replace(/=+$/, "").toUpperCase())
    bits += alphabet.indexOf(c).toString(2).padStart(5, "0");
  const bytes = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / 30000)));
  const h = createHmac("sha1", bytes).update(counter).digest();
  const o = h[h.length - 1] & 15;
  const code = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(code % 1_000_000).padStart(6, "0");
}

const tag = randomBytes(4).toString("hex");
const email = `probe-${tag}@example.test`;
const goodPassword = `Synthetic-${randomBytes(6).toString("hex")}`; // 22 characters
const pad = (n) => "a1".repeat(Math.ceil(n / 2)).slice(0, n);

// 1. Auth service
const health = await call("GET", "/auth/v1/health");
record("auth-health", health.status === 200, `status ${health.status}`);

// 2. Password length: 15 to 72 (TDOC-03)
const short = await call("POST", "/auth/v1/signup", {
  email: `short-${tag}@example.test`,
  password: pad(14),
});
record(
  "password-14-refused",
  short.status === 422 && short.json?.error_code === "weak_password",
  `status ${short.status}, code ${short.json?.error_code}`,
);
const p15 = await call("POST", "/auth/v1/signup", {
  email: `p15-${tag}@example.test`,
  password: pad(15),
});
record("password-15-accepted", p15.status === 200, `status ${p15.status}`);
const p72 = await call("POST", "/auth/v1/signup", {
  email: `p72-${tag}@example.test`,
  password: pad(72),
});
record("password-72-accepted", p72.status === 200, `status ${p72.status}`);
const p73 = await call("POST", "/auth/v1/signup", {
  email: `p73-${tag}@example.test`,
  password: pad(73),
});
observe(
  "password-73",
  `status ${p73.status}, code ${p73.json?.error_code ?? "none"} (the specified maximum is 72)`,
);

// 3. Sign-up needs confirmation
const signup = await call("POST", "/auth/v1/signup", { email, password: goodPassword });
record(
  "signup-returns-no-session",
  signup.status === 200 && !signup.json?.access_token,
  `status ${signup.status}`,
);
const early = await call("POST", "/auth/v1/token?grant_type=password", {
  email,
  password: goodPassword,
});
record(
  "signin-before-confirmation-refused",
  early.status === 400 && early.json?.error_code === "email_not_confirmed",
  `status ${early.status}, code ${early.json?.error_code}`,
);

// 4. Confirmation email through the local mail catcher, then confirm
let link = null;
// The template in supabase/templates links to the application with a token hash (M1-SEQ-07).
const extractLink = (text) =>
  /\/auth\/confirm\?token_hash=([A-Za-z0-9_-]+)/.exec(text)?.[1] ?? null;
async function mailpitLink() {
  // Mailpit (current Supabase CLI local mail catcher)
  const found = await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`);
  if (!found.ok) return null;
  const first = (await found.json()).messages?.[0];
  if (!first) return null;
  const message = await fetch(`${MAIL}/api/v1/message/${first.ID}`).then((r) => r.json());
  return extractLink(`${message.Text ?? ""} ${message.HTML ?? ""}`);
}
async function inbucketLink() {
  // Inbucket (older CLI versions)
  const box = encodeURIComponent(`probe-${tag}`);
  const list = await fetch(`${MAIL}/api/v1/mailbox/${box}`).then((r) => (r.ok ? r.json() : []));
  if (!Array.isArray(list) || list.length === 0) return null;
  const message = await fetch(`${MAIL}/api/v1/mailbox/${box}/${list[0].id}`).then((r) => r.json());
  return extractLink(`${message.body?.text ?? ""} ${message.body?.html ?? ""}`);
}
for (let i = 0; i < 20 && !link; i++) {
  link = (await mailpitLink().catch(() => null)) ?? (await inbucketLink().catch(() => null));
  if (!link) await new Promise((r) => setTimeout(r, 500));
}
record(
  "confirmation-email-delivered-locally",
  Boolean(link),
  link ? "link found" : "no email within 10 seconds",
);
if (!link) finish();
const verify = await call("POST", "/auth/v1/verify", { type: "email", token_hash: link });
record("confirmation-token-works", verify.status === 200, `status ${verify.status}`);

// 5. Sign-in, aal1
const login = await call("POST", "/auth/v1/token?grant_type=password", {
  email,
  password: goodPassword,
});
record(
  "signin-after-confirmation",
  login.status === 200 && Boolean(login.json?.access_token),
  `status ${login.status}`,
);
if (!login.json?.access_token) finish();
const aal1 = jwtClaims(login.json.access_token);
record("session-claim-aal1", aal1.aal === "aal1", `aal ${aal1.aal}`);
const userId = aal1.sub;

// 6. TOTP enrolment and step-up to aal2
const enroll = await call(
  "POST",
  "/auth/v1/factors",
  { factor_type: "totp", friendly_name: "probe", issuer: "WHAT IF LAB probe" },
  login.json.access_token,
);
record(
  "totp-enroll",
  enroll.status === 200 && Boolean(enroll.json?.totp?.secret),
  `status ${enroll.status}`,
);
if (!enroll.json?.totp?.secret) finish();
const factorId = enroll.json.id;
const challenge = await call(
  "POST",
  `/auth/v1/factors/${factorId}/challenge`,
  {},
  login.json.access_token,
);
const verified = await call(
  "POST",
  `/auth/v1/factors/${factorId}/verify`,
  { challenge_id: challenge.json?.id, code: totp(enroll.json.totp.secret) },
  login.json.access_token,
);
record(
  "totp-verify",
  verified.status === 200 && Boolean(verified.json?.access_token),
  `status ${verified.status}`,
);
if (verified.json?.access_token) {
  const aal2 = jwtClaims(verified.json.access_token);
  record(
    "session-claim-aal2-and-amr",
    aal2.aal === "aal2" && Array.isArray(aal2.amr) && aal2.amr.some((m) => m.method === "totp"),
    `aal ${aal2.aal}, methods ${(aal2.amr ?? []).map((m) => m.method).join(",")}`,
  );
}

// 7. Database read access to the auth tables the design inspects (TDOC-03 / M1-DEP-01), as the local admin login
const sql = postgres(need("LOCAL_DB_URL"), { max: 1 });
try {
  const [s] = await sql`select count(*)::int as n from auth.sessions where user_id = ${userId}`;
  record("db-read-auth.sessions", s.n >= 1, `${s.n} row(s) for the probe user`);
  const [f] =
    await sql`select count(*)::int as n, bool_or(status = 'verified') as verified from auth.mfa_factors where user_id = ${userId}`;
  record(
    "db-read-auth.mfa_factors",
    f.n === 1 && f.verified === true,
    `${f.n} factor(s), verified ${f.verified}`,
  );
  const [a] =
    await sql`select count(*)::int as n from auth.mfa_amr_claims c join auth.sessions s on s.id = c.session_id where s.user_id = ${userId}`;
  record("db-read-auth.mfa_amr_claims", a.n >= 1, `${a.n} row(s)`);
  const [v] = await sql`select current_setting('server_version_num')::int as v`;
  record("db-version", v.v >= 160000, `server_version_num ${v.v}`);
} finally {
  await sql.end();
}

finish();

function finish() {
  const failed = results.filter((r) => r.ok === false);
  console.log(
    `\nLocal probe: ${results.filter((r) => r.ok === true).length} passed, ${failed.length} failed, ${results.filter((r) => r.ok === null).length} observed. This is a local stack, not hosted Supabase.`,
  );
  process.exit(failed.length > 0 ? 1 : 0);
}
