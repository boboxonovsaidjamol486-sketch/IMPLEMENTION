// A new database per test file: the Supabase stub, then every migration in order.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import postgres from "postgres";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

export type FreshDatabase = { sql: postgres.Sql; url: string; drop: () => Promise<void> };

export async function freshDatabase(adminUrl: string): Promise<FreshDatabase> {
  const name = `wil_test_${randomUUID().slice(0, 8)}`;
  const admin = postgres(adminUrl, { max: 1, onnotice: () => {} });
  await admin.unsafe(`create database ${name}`);
  const target = new URL(adminUrl);
  target.pathname = `/${name}`;
  const sql = postgres(target.toString(), { max: 1, onnotice: () => {} });
  await sql.unsafe(read("tests/db/supabase-shim.sql"));
  for (const file of readdirSync(new URL("../../supabase/migrations/", import.meta.url)).sort()) {
    await sql.unsafe(read(`supabase/migrations/${file}`));
  }
  return {
    sql,
    url: target.toString(),
    drop: async () => {
      await sql.end();
      await admin.unsafe(`drop database if exists ${name} with (force)`);
      await admin.end();
    },
  };
}
