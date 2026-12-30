import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";

// Schema, RLS and trigger tests arrive with M1-SEQ-04. This proves the CI database is reachable
// and recent enough. In CI (CI=true) a missing TEST_DATABASE_URL is a failure, not a skip.
const url = process.env.TEST_DATABASE_URL;
const required = process.env.CI === "true";

describe.skipIf(!url && !required)("database connectivity", () => {
  const sql = url ? postgres(url, { max: 1 }) : undefined;
  afterAll(async () => {
    await sql?.end();
  });

  it("has TEST_DATABASE_URL set", () => {
    expect(url).toBeTruthy();
  });

  it("is PostgreSQL 16 or newer", async () => {
    const [row] = await sql!`select current_setting('server_version_num')::int as v`;
    expect(row!.v).toBeGreaterThanOrEqual(160000);
  });
});
