// M1-SEQ-06: the seed on the local Supabase database agrees with the policy's baselines. Read only.
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import { ROLES, ROLE_BASELINES } from "@/lib/authorization/catalog";

const url = process.env.STACK_DB_URL;
if (!url) throw new Error("STACK_DB_URL is required");
if (!["127.0.0.1", "localhost"].includes(new URL(url).hostname)) {
  throw new Error("This test only runs against a local database");
}
const sql = postgres(url, { max: 1, prepare: false });
afterAll(() => sql.end());

describe("role grants on the local Supabase database", () => {
  it.each(ROLES)("%s", async (role) => {
    const rows = await sql`
      select p.code from public.role_permissions rp
      join public.roles r on r.id = rp.role_id
      join public.permissions p on p.id = rp.permission_id
      where r.code = ${role}`;
    expect(rows.map((r) => r.code as string).sort()).toEqual([...ROLE_BASELINES[role]].sort());
  });
});
