import { randomUUID } from "node:crypto";
import type { Sql, TransactionSql } from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { activateAccount } from "@/lib/audit/activate";
import { signRecord } from "@/lib/audit/record";
import { readRecords, toRecord } from "@/lib/audit/store";
import { verifyChain, type Checkpoint } from "@/lib/audit/verify";
import { insertAuthUser, keyMaterial, keyring, testDatabase } from "./setup";

let db: Awaited<ReturnType<typeof testDatabase>>;
let sql: Sql;
beforeAll(async () => {
  db = await testDatabase("wil_audit_test");
  sql = db.sql;
});
afterAll(() => db?.close());

const status = async (id: string) =>
  (await sql`select account_status from profiles where id = ${id}`)[0]!.account_status;
const records = () => readRecords(db.verifier);
const verify = async (expected?: Checkpoint) => verifyChain(await records(), keyring(), expected);
const activate = async (keys = keyring()) => {
  const id = await insertAuthUser(sql);
  await activateAccount(db.writer, keys, id);
  return id;
};

/** Act as a database superuser who has switched the protections off, verify, then roll everything back. */
async function afterTampering(tamper: (tx: TransactionSql) => Promise<unknown>, expected?: Checkpoint) {
  const rollback = new Error("rollback");
  let result: ReturnType<typeof verifyChain> | undefined;
  await sql
    .begin(async (tx) => {
      await tx`alter table audit_logs disable trigger user`;
      await tamper(tx);
      result = verifyChain(await readRecords(tx), keyring(), expected);
      throw rollback;
    })
    .catch((e) => {
      if (e !== rollback) throw e;
    });
  return result!;
}

describe("writing", () => {
  it("starts with an empty, valid chain", async () => {
    expect(await verify()).toEqual({ ok: true, count: 0, checkpoint: null });
  });
  it("records an activation once, atomically", async () => {
    const id = await activate();
    expect(await activateAccount(db.writer, keyring(), id)).toBe(false);
    expect(await status(id)).toBe("ACTIVE");
    const rows = await records();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ action: "account.activated", target_id: id, previous_hash: null, key_version: 1 });
    expect((await verify()).ok).toBe(true);
  });
  it("does nothing for an unconfirmed address", async () => {
    const id = await insertAuthUser(sql, { confirmed: false });
    expect(await activateAccount(db.writer, keyring(), id)).toBe(false);
    expect(await status(id)).toBe("PENDING_VERIFICATION");
  });
  it("stays sequential under concurrent writers", async () => {
    const ids = await Promise.all(Array.from({ length: 25 }, () => insertAuthUser(sql)));
    const results = await Promise.all(ids.map((id) => activateAccount(db.writer, keyring(), id)));
    expect(results.every(Boolean)).toBe(true);
    const rows = await records();
    expect(rows.map((r) => Number(r.sequence_no))).toEqual(rows.map((_, i) => i + 1));
    expect(await verify()).toMatchObject({ ok: true, count: 26 });
  });
});

describe("fail closed", () => {
  it("refuses a status or role change with no audit record", async () => {
    const id = await activate();
    await expect(sql`update profiles set account_status = 'BANNED' where id = ${id}`).rejects.toThrow("audit record");
    await expect(sql`update user_roles set revoked_at = now() where user_id = ${id}`).rejects.toThrow("audit record");
    await expect(db.writer`select activate_account(${await insertAuthUser(sql)})`).rejects.toThrow("audit record");
    expect(await status(id)).toBe("ACTIVE");
  });
  it("leaves the account pending when the record cannot be written", async () => {
    const id = await insertAuthUser(sql);
    const wrongKey = keyring(1, { "1": Buffer.alloc(32, 9).toString("base64") });
    await expect(activateAccount(db.writer, wrongKey, id)).rejects.toThrow("head failed verification");
    expect(await status(id)).toBe("PENDING_VERIFICATION");
    expect((await verify()).ok).toBe(true);
  });
});

describe("access control", () => {
  const attempts = [
    "update audit_logs set action = 'x'",
    "delete from audit_logs",
    "truncate audit_logs",
    "insert into audit_logs default values",
  ];
  const asRole = (role: string, statement: string) =>
    sql.begin(async (tx) => {
      await tx.unsafe(`set local role ${role}`);
      await tx.unsafe(statement);
    });

  it.each(["anon", "authenticated"])("gives %s no access at all", async (role) => {
    for (const statement of [...attempts, "select * from audit_logs"]) {
      await expect(asRole(role, statement)).rejects.toThrow("permission denied");
    }
  });
  it("does not let service_role change or add records", async () => {
    for (const statement of attempts)
      await expect(asRole("service_role", statement)).rejects.toThrow("permission denied");
  });
  it("lets the writer append but never modify", async () => {
    for (const statement of attempts.slice(0, 3))
      await expect(db.writer.unsafe(statement)).rejects.toThrow("permission denied");
    await expect(db.writer`select * from profiles`).rejects.toThrow("permission denied");
    await expect(db.writer`alter table audit_logs disable trigger user`).rejects.toThrow("must be owner");
  });
  it("keeps the verifier read-only", async () => {
    for (const statement of attempts) await expect(db.verifier.unsafe(statement)).rejects.toThrow("permission denied");
    await expect(db.verifier`select activate_account(${randomUUID()})`).rejects.toThrow("permission denied");
  });
  it("blocks even the table owner while triggers are on", async () => {
    await expect(sql`update audit_logs set action = 'x'`).rejects.toThrow("append-only");
    await expect(sql`delete from audit_logs`).rejects.toThrow("append-only");
  });
  it("rejects a record that does not extend the head", async () => {
    await expect(sql`insert into audit_logs (stream_id, sequence_no, algorithm, key_version, db_txid, actor_type,
        action, target_type, outcome, record_hash)
      values ('platform', 1, 'HMAC-SHA-256', 1, pg_current_xact_id(), 'SYSTEM', 'x', 'x', 'SUCCESS', ${"0".repeat(64)})`).rejects.toThrow(
      "linkage",
    );
  });
});

describe("tamper detection", () => {
  const edits = [
    "id = gen_random_uuid()",
    "actor_type = 'USER'",
    "actor_user_id = (select id from profiles limit 1)",
    "action = 'account.other'",
    "target_type = 'x'",
    "target_id = gen_random_uuid()::text",
    "occurred_at = occurred_at - interval '1 second'",
    "reason = 'edited'",
    "previous_value = null",
    `new_value = '{"status":"BANNED"}'`,
    "outcome = 'DENIED'",
    "request_id = null",
    `metadata = '{"note":"x"}'`,
    "key_version = 2",
    "previous_hash = repeat('0', 64)",
    "record_hash = repeat('0', 64)",
    "sequence_no = 1000",
  ];
  it.each(edits)("detects an edited record: %s", async (edit) => {
    const result = await afterTampering((tx) => tx.unsafe(`update audit_logs set ${edit} where sequence_no = 2`));
    expect(result.ok).toBe(false);
  });
  it("allows only the one global stream", async () => {
    await expect(
      afterTampering((tx) => tx`update audit_logs set stream_id = 'other' where sequence_no = 2`),
    ).rejects.toThrow("audit_logs_single_stream");
  });
  it("detects a record planted in another stream even if that constraint is dropped", async () => {
    const result = await afterTampering(async (tx) => {
      await tx`alter table audit_logs drop constraint audit_logs_single_stream`;
      await tx`insert into audit_logs
        select (jsonb_populate_record(a, jsonb_build_object('id', gen_random_uuid(), 'stream_id', 'shadow'))).*
        from audit_logs a where sequence_no = 1`;
    });
    expect(result.ok).toBe(false);
  });
  it("detects a record removed from the middle", async () => {
    const result = await afterTampering((tx) => tx`delete from audit_logs where sequence_no = 3`);
    expect(result).toMatchObject({ ok: false, sequence: 3 });
  });
  it("detects a forged record appended without the key", async () => {
    const result = await afterTampering(
      (tx) => tx`insert into audit_logs
      select (jsonb_populate_record(a, jsonb_build_object('id', gen_random_uuid(), 'sequence_no', a.sequence_no + 1,
        'previous_hash', a.record_hash, 'record_hash', repeat('a', 64)))).*
      from audit_logs a order by sequence_no desc limit 1`,
    );
    expect(result).toMatchObject({ ok: false, problem: "HMAC mismatch" });
  });
  it("needs a checkpoint to detect removal of the newest records", async () => {
    const before = await verify();
    if (!before.ok) throw new Error("expected a valid chain");
    const removeTail = (tx: TransactionSql) => tx`delete from audit_logs where sequence_no > 5`;
    // A documented limitation: a truncated chain is still internally consistent.
    expect((await afterTampering(removeTail)).ok).toBe(true);
    expect(await afterTampering(removeTail, before.checkpoint!)).toMatchObject({ ok: false });
    expect(await verify(before.checkpoint!)).toMatchObject({ ok: true });
    expect(await verify({ ...before.checkpoint!, sequence: 1 })).toMatchObject({ ok: false });
  });
  it("detects history rewritten by someone holding the wrong key", async () => {
    const rows = await records();
    let previous: string | null = null;
    const forged = rows.map((row, i) => {
      const record = { ...toRecord(row), previousHash: previous, ...(i === 1 && { reason: "rewritten" }) };
      previous = signRecord(record, Buffer.alloc(32, 9));
      return { ...row, reason: record.reason, previous_hash: record.previousHash, record_hash: previous };
    });
    expect(verifyChain(forged, keyring())).toMatchObject({ ok: false, sequence: 1 });
  });
});

describe("key rotation", () => {
  it("writes a transition record and verifies both versions", async () => {
    const before = (await records()).length;
    await activate(keyring(2));
    await activate(keyring(2));
    const rows = await records();
    expect(rows.slice(before).map((r) => [r.action, r.key_version])).toEqual([
      ["audit.key_rotated", 2],
      ["account.activated", 2],
      ["account.activated", 2],
    ]);
    expect((await verify()).ok).toBe(true);
    const onlyNew = verifyChain(rows, keyring(2, { "2": keyMaterial["2"] }));
    expect(onlyNew).toMatchObject({ ok: false, problem: "no key for version 1" });
  });
  it("will not return to a retired key", async () => {
    const id = await insertAuthUser(sql);
    await expect(activateAccount(db.writer, keyring(1), id)).rejects.toThrow();
    expect(await status(id)).toBe("PENDING_VERIFICATION");
  });
});
