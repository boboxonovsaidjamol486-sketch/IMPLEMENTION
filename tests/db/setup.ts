import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import postgres, { type Sql, type TransactionSql } from "postgres";
import { parseKeyring } from "@/lib/audit/keyring";

const adminUrl = process.env.TEST_DATABASE_URL ?? "postgres://postgres@localhost:5433/postgres";

export const keyMaterial = { "1": randomBytes(32).toString("base64"), "2": randomBytes(32).toString("base64") };
export const keyring = (active: 1 | 2 = 1, keys: Record<string, string> = keyMaterial) =>
  parseKeyring(JSON.stringify(keys), String(active));

/** Creates a fresh database with the shim and every migration, plus logins for the two audit roles. */
export async function testDatabase(name: string) {
  const root = postgres(adminUrl, { max: 1, onnotice: () => {} });
  await root.unsafe(`drop database if exists ${name} with (force)`);
  await root.unsafe(`create database ${name}`);
  const url = new URL(adminUrl);
  url.pathname = `/${name}`;
  const sql = postgres(url.toString(), { max: 4, onnotice: () => {} });
  await sql.unsafe(readFileSync("tests/db/supabase-shim.sql", "utf8"));
  for (const file of readdirSync("supabase/migrations").sort()) {
    await sql.unsafe(readFileSync(`supabase/migrations/${file}`, "utf8"));
  }
  const login = async (role: string) => {
    await sql.unsafe(`alter role ${role} login password 'test-only'`);
    const roleUrl = new URL(url);
    roleUrl.username = role;
    roleUrl.password = "test-only";
    return postgres(roleUrl.toString(), { max: 8, prepare: false, onnotice: () => {} });
  };
  const writer = await login("wil_audit_writer");
  const verifier = await login("wil_audit_verifier");
  const close = async () => {
    await Promise.all([writer.end(), verifier.end(), sql.end()]);
    await root.end();
  };
  return { sql, writer, verifier, login, close };
}

let n = 0;
export async function insertAuthUser(sql: Sql | TransactionSql, { confirmed = true, name = "Ada" } = {}) {
  const [row] = await sql`insert into auth.users (email, email_confirmed_at, raw_user_meta_data)
    values (${`u${++n}-${randomBytes(4).toString("hex")}@example.com`}, ${confirmed ? new Date() : null},
      ${sql.json({ display_name: name, role: "OWNER" })})
    returning id`;
  return row!.id as string;
}

export async function addFactor(sql: Sql, userId: string, status: "verified" | "unverified" = "verified") {
  const [row] = await sql`insert into auth.mfa_factors (user_id, status) values (${userId}, ${status}) returning id`;
  return row!.id as string;
}

/** A session as Supabase Auth leaves it after a factor was verified `ago` seconds earlier. */
export async function addSession(sql: Sql, userId: string, factorId: string | null, ago = 0) {
  const [row] = await sql`insert into auth.sessions (user_id, factor_id, aal)
    values (${userId}, ${factorId}, ${factorId ? "aal2" : "aal1"}) returning id`;
  if (factorId) {
    await sql`insert into auth.mfa_amr_claims (session_id, authentication_method, updated_at)
      values (${row!.id}, 'totp', now() - make_interval(secs => ${ago}))`;
  }
  return row!.id as string;
}
