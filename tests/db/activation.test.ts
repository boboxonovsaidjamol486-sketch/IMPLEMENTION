// M1-SEQ-07: activate_account() (TDOC-02 §18.6) with its audit record, on the migrated schema.
import { randomBytes, randomUUID } from "node:crypto";
import type postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { auditedTransaction } from "@/lib/audit/writer";
import { activationWork } from "@/lib/auth/activation";
import { freshDatabase, type FreshDatabase } from "./fresh-database";

const url = process.env.TEST_DATABASE_URL;
if (!url && process.env.CI === "true") throw new Error("TEST_DATABASE_URL is required in CI");

const ring = { keys: { "1": randomBytes(32) }, activeVersion: 1 };

describe.skipIf(!url)("account activation", () => {
  let db: FreshDatabase;
  let sql: postgres.Sql;

  beforeAll(async () => {
    db = await freshDatabase(url!);
    sql = db.sql;
  });
  afterAll(async () => db?.drop());

  const newUser = async (confirmed: boolean) => {
    const id = randomUUID();
    await sql`insert into auth.users (id, email, email_confirmed_at)
      values (${id}, ${`${id}@example.test`}, ${confirmed ? new Date() : null})`;
    return id;
  };
  // The writer role, as the application logs in.
  const asWriter = (userId: string) => {
    const work = activationWork(userId, randomUUID());
    return auditedTransaction(sql, ring, async (tx) => {
      await tx`set local role wil_audit_writer`;
      return work(tx);
    });
  };
  const state = async (id: string) => {
    const [profile] = await sql`select account_status from public.profiles where id = ${id}`;
    const roles = await sql`select r.code from public.user_roles u
      join public.roles r on r.id = u.role_id where u.user_id = ${id}`;
    const records = await sql`select action from public.audit_logs where target_id = ${id}`;
    return {
      status: profile!.account_status as string,
      roles: roles.map((r) => r.code as string),
      records: records.map((r) => r.action as string),
    };
  };
  const activated = {
    status: "ACTIVE",
    roles: ["REGISTERED_USER"],
    records: ["account.activated"],
  };
  const pending = { status: "PENDING_VERIFICATION", roles: [], records: [] };

  it("activates a confirmed pending account once, with one record", async () => {
    const id = await newUser(true);
    expect(await asWriter(id)).toBe(true);
    expect(await state(id)).toEqual(activated);
    expect(await asWriter(id)).toBe(false);
    expect(await state(id)).toEqual(activated);
  });

  it("refuses an unconfirmed email and an unknown account", async () => {
    const id = await newUser(false);
    expect(await asWriter(id)).toBe(false);
    expect(await state(id)).toEqual(pending);
    expect(await asWriter(randomUUID())).toBe(false);
  });

  it("rolls the activation back when no record is written", async () => {
    const id = await newUser(true);
    await expect(sql`select public.activate_account(${id})`).rejects.toThrow(
      /matching audit record/,
    );
    expect(await state(id)).toEqual(pending);
  });

  it("cannot be executed by a client or service role", async () => {
    const roles = await sql`select r as role, has_function_privilege(r,
        'public.activate_account(uuid)', 'execute') as allowed
      from unnest(array['anon','authenticated','service_role','wil_audit_verifier',
        'wil_owner_bootstrap','wil_audit_writer']) r`;
    expect(roles.filter((r) => r.allowed).map((r) => r.role)).toEqual(["wil_audit_writer"]);
  });
});
