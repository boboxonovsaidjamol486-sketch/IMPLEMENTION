// M1-SEQ-04: M1-AC-01, M1-AC-02, M1-AC-03 (TDOC-13 §20.2). Expected values are read from the
// specifications, so a difference between TDOC-02/TDOC-03 and the migrations fails the build.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { freshDatabase, type FreshDatabase } from "./fresh-database";

const url = process.env.TEST_DATABASE_URL;
const required = process.env.CI === "true";
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

const schemaDoc = read("docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md");
const authDoc = read(
  "docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md",
);
const between = (text: string, from: string, to: string) =>
  text.slice(text.indexOf(from), text.indexOf(to));

const tableDoc = between(schemaDoc, "## 18. M1 physical schema", "### 18.4");
const specTables = tableDoc
  .split("#### ")
  .slice(1)
  .map((block) => ({
    name: /^`(\w+)`/.exec(block)![1]!,
    columns: [...block.matchAll(/^\| `(\w+)` \| ([^|]+?) \| (yes|no) \| (.+?) \|$/gm)].map(
      (m) => `${m[1]} ${m[2]} ${m[3]} ${m[4]!.replace(/`/g, "")}`,
    ),
    constraints: [
      ...block.matchAll(/^- `(\w+)`: `((?:PRIMARY|UNIQUE \(|FOREIGN|CHECK).+)`$/gm),
    ].map((m) => `${m[1]} ${m[2]}`),
    indexes: [...block.matchAll(/^- `(\w+)`: `((?:UNIQUE )?btree .+)`$/gm)].map(
      (m) => `${m[1]} ${m[2]}`,
    ),
  }));

const catalogDoc = between(authDoc, "## 11. Granular permission catalog", "## 12. Default role");
const specPermissions = [...catalogDoc.matchAll(/^\| `([a-z_.]+)` \| .+ \|$/gm)].map((m) => m[1]!);
const baselines = between(authDoc, "### 12.2 Explicit role baselines", "## 13. Authorization");
const specGrants = (role: string) => {
  const block = baselines.split(`**${role}**`)[1]!;
  const line = block.split("\n").find((l) => l.startsWith("- Default grants:"))!;
  return [...line.matchAll(/`([a-z_]+\.[a-z_.]+)`/g)].map((m) => m[1]!).sort();
};

const STATUSES = [
  "PENDING_VERIFICATION",
  "ACTIVE",
  "RESTRICTED",
  "SUSPENDED",
  "BANNED",
  "DELETION_REQUESTED",
  "DELETION_SCHEDULED",
  "DELETED_ANONYMIZED",
] as const;
type Status = (typeof STATUSES)[number];

if (!url && required) throw new Error("TEST_DATABASE_URL is required in CI");

describe.skipIf(!url)("M1-SEQ-04 database foundation", () => {
  let db: FreshDatabase;
  let sql: postgres.Sql;

  beforeAll(async () => {
    db = await freshDatabase(url!);
    sql = db.sql;
  });

  afterAll(async () => {
    await db?.drop();
  });

  // Every behavior test runs in a transaction that is always rolled back.
  const rolledBack = async (work: (tx: postgres.TransactionSql) => Promise<void>) => {
    const done = new Error("rollback");
    await expect(
      sql.begin(async (tx) => {
        await work(tx);
        throw done;
      }),
    ).rejects.toBe(done);
  };
  const fails = async (
    tx: postgres.TransactionSql,
    work: (sp: postgres.TransactionSql) => unknown,
  ) => {
    await expect(tx.savepoint(async (sp) => void (await work(sp)))).rejects.toThrow();
  };
  const newUser = async (tx: postgres.TransactionSql, meta: Record<string, string> = {}) => {
    const [row] = await tx`
      insert into auth.users (email, raw_user_meta_data)
      values (${`${randomUUID()}@example.test`}, ${tx.json(meta)}) returning id`;
    return row!.id as string;
  };
  const setStatus = (tx: postgres.TransactionSql, id: string, status: Status) =>
    tx`
      update public.profiles set account_status = ${status},
        deletion_requested_at = case when ${status} in ('DELETION_REQUESTED', 'DELETION_SCHEDULED')
          then coalesce(deletion_requested_at, now()) else deletion_requested_at end,
        deletion_scheduled_at = case when ${status} = 'DELETION_SCHEDULED'
          then now() + interval '30 days' else deletion_scheduled_at end,
        anonymized_at = case when ${status} = 'DELETED_ANONYMIZED' then now() else anonymized_at end
      where id = ${id}`;
  const paths: Record<Status, Status[]> = {
    PENDING_VERIFICATION: [],
    ACTIVE: ["ACTIVE"],
    RESTRICTED: ["ACTIVE", "RESTRICTED"],
    SUSPENDED: ["ACTIVE", "SUSPENDED"],
    BANNED: ["ACTIVE", "BANNED"],
    DELETION_REQUESTED: ["ACTIVE", "DELETION_REQUESTED"],
    DELETION_SCHEDULED: ["ACTIVE", "DELETION_REQUESTED", "DELETION_SCHEDULED"],
    DELETED_ANONYMIZED: [
      "ACTIVE",
      "DELETION_REQUESTED",
      "DELETION_SCHEDULED",
      "DELETED_ANONYMIZED",
    ],
  };
  const userIn = async (tx: postgres.TransactionSql, status: Status) => {
    const id = await newUser(tx);
    for (const step of paths[status]) await setStatus(tx, id, step);
    return id;
  };
  const grantRole = (tx: postgres.TransactionSql, user: string, role: string) => tx`
    insert into public.user_roles (user_id, role_id)
    select ${user}, id from public.roles where code = ${role}`;
  const override = (tx: postgres.TransactionSql, user: string, effect: "ALLOW" | "DENY") => tx`
    insert into public.user_permission_overrides (user_id, permission_id, effect, granted_by, reason)
    select ${user}, id, ${effect}, ${user}, 'test' from public.permissions where code = 'users.view'`;
  const auditRow = (
    tx: postgres.TransactionSql,
    sequence: number,
    previous: string | null,
    target: {
      id?: string;
      action?: string;
      previous?: postgres.JSONValue;
      next?: postgres.JSONValue;
      metadata?: postgres.JSONValue;
    } = {},
  ) => tx`
    insert into public.audit_logs (actor_type, action, target_type, outcome, record_hash,
      previous_hash, stream_id, sequence_no, algorithm, key_version, db_txid, occurred_at,
      target_id, previous_value, new_value, metadata)
    values ('SYSTEM', ${target.action ?? "test"}, 'profile', 'SUCCESS', ${String(sequence).repeat(64).slice(0, 64)},
      ${previous}, 'platform', ${sequence}, 'HMAC-SHA-256', 1, '1', date_trunc('milliseconds', now()), ${target.id ?? null},
      ${tx.json(target.previous ?? null)}, ${tx.json(target.next ?? null)},
      ${tx.json(target.metadata ?? {})})`;

  describe("M1-AC-01 catalog", () => {
    it("has exactly the 13 specified tables", async () => {
      const rows = await sql`select tablename from pg_tables where schemaname = 'public'`;
      expect(specTables).toHaveLength(13);
      expect(rows.map((r) => r.tablename).sort()).toEqual(specTables.map((t) => t.name).sort());
    });

    it.each(specTables)("$name has the specified columns, constraints and indexes", async (t) => {
      const table = `public.${t.name}`;
      const columns = await sql`
        select a.attname as n, format_type(a.atttypid, a.atttypmod) as ty, a.attnotnull as nn,
          pg_get_expr(d.adbin, d.adrelid) as df
        from pg_attribute a
        left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
        where a.attrelid = ${table}::regclass and a.attnum > 0 and not a.attisdropped
        order by a.attnum`;
      expect(columns.map((c) => `${c.n} ${c.ty} ${c.nn ? "no" : "yes"} ${c.df ?? "—"}`)).toEqual(
        t.columns,
      );
      const constraints = await sql`
        select conname as n, pg_get_constraintdef(oid) as d from pg_constraint
        where conrelid = ${table}::regclass and contype in ('p', 'u', 'f', 'c')`;
      expect(constraints.map((c) => `${c.n} ${c.d}`).sort()).toEqual([...t.constraints].sort());
      const indexes = await sql`
        select indexname as n, indexdef as d from pg_indexes
        where schemaname = 'public' and tablename = ${t.name} and indexname not in
          (select conname from pg_constraint where conrelid = ${table}::regclass)`;
      expect(
        indexes
          .map((i) => {
            const unique = String(i.d).startsWith("CREATE UNIQUE") ? "UNIQUE " : "";
            return `${i.n} ${unique}btree ${String(i.d).split(" USING btree ")[1]}`;
          })
          .sort(),
      ).toEqual([...t.indexes].sort());
    });

    it("has exactly the 57 permission codes of TDOC-03 §11", async () => {
      const rows = await sql`select code from public.permissions`;
      expect(specPermissions).toHaveLength(57);
      expect(rows.map((r) => r.code).sort()).toEqual([...specPermissions].sort());
    });

    it("grants each role exactly its TDOC-03 §12 permissions", async () => {
      const expected: Record<string, string[]> = {
        OWNER: [...specPermissions].sort(),
        ADMIN: [],
        MODERATOR: specGrants("MODERATOR"),
        CONTENT_EDITOR: specGrants("CONTENT_EDITOR"),
        REGISTERED_USER: specGrants("REGISTERED_USER"),
        GUEST: specGrants("GUEST"),
      };
      expect(Object.values(expected).map((g) => g.length)).toEqual([57, 0, 8, 6, 13, 3]);
      const roles = await sql`select code from public.roles`;
      expect(roles.map((r) => r.code).sort()).toEqual(Object.keys(expected).sort());
      for (const [role, grants] of Object.entries(expected)) {
        const rows = await sql`
          select p.code from public.role_permissions rp
          join public.roles r on r.id = rp.role_id
          join public.permissions p on p.id = rp.permission_id where r.code = ${role}`;
        expect(rows.map((r) => r.code).sort(), role).toEqual(grants);
      }
    });

    it("can run the seed again without changing anything", async () => {
      const count = () => sql`
        select (select count(*) from public.roles)::int as r,
          (select count(*) from public.permissions)::int as p,
          (select count(*) from public.role_permissions)::int as g`;
      const before = await count();
      await sql.unsafe(read("supabase/migrations/20261230000002_rbac_seed.sql"));
      expect(await count()).toEqual(before);
    });
  });

  describe("M1-AC-02 row-level security and grants", () => {
    it("enables RLS on 13 of 13 tables", async () => {
      const [row] = await sql`
        select count(*)::int as total, count(*) filter (where relrowsecurity)::int as rls
        from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'`;
      expect(row).toEqual({ total: 13, rls: 13 });
    });

    it.each(specTables)("anon cannot read or write $name", async (t) => {
      await rolledBack(async (tx) => {
        await tx`set local role anon`;
        await fails(tx, (sp) => sp`select 1 from ${sp(t.name)}`);
        await fails(tx, (sp) => sp`delete from ${sp(t.name)}`);
      });
    });

    it.each(specTables.filter((t) => t.name !== "profiles"))(
      "authenticated cannot read or write $name",
      async (t) => {
        await rolledBack(async (tx) => {
          await tx`set local role authenticated`;
          await fails(tx, (sp) => sp`select 1 from ${sp(t.name)}`);
          await fails(tx, (sp) => sp`delete from ${sp(t.name)}`);
        });
      },
    );

    it("authenticated reads only its own profile and updates only two columns", async () => {
      await rolledBack(async (tx) => {
        const me = await userIn(tx, "ACTIVE");
        const other = await userIn(tx, "ACTIVE");
        await tx`select set_config('request.jwt.claim.sub', ${me}, true)`;
        await tx`set local role authenticated`;
        const rows = await tx`select id from public.profiles`;
        expect(rows.map((r) => r.id)).toEqual([me]);
        const own = await tx`
          update public.profiles set username = 'me_1', display_name = 'Me' where id = ${me}`;
        expect(own.count).toBe(1);
        const theirs = await tx`
          update public.profiles set display_name = 'x' where id = ${other}`;
        expect(theirs.count).toBe(0);
        await fails(tx, (sp) => sp`update public.profiles set account_status = 'BANNED'`);
        await fails(
          tx,
          (sp) => sp`insert into public.profiles (id, display_name) values (${me}, 'x')`,
        );
        await fails(tx, (sp) => sp`delete from public.profiles`);
      });
    });

    it.each(["RESTRICTED", "SUSPENDED", "BANNED"] as const)(
      "a %s account reads its profile but cannot update it",
      async (status) => {
        await rolledBack(async (tx) => {
          const me = await userIn(tx, status);
          await tx`select set_config('request.jwt.claim.sub', ${me}, true)`;
          await tx`set local role authenticated`;
          expect(await tx`select id from public.profiles`).toHaveLength(1);
          const updated = await tx`update public.profiles set display_name = 'x'`;
          expect(updated.count).toBe(0);
        });
      },
    );

    it("no client role can execute a public function", async () => {
      const rows = await sql`
        select p.proname, r.rolname from pg_proc p
        cross join (values ('anon'), ('authenticated'), ('service_role')) as r(rolname)
        where p.pronamespace = 'public'::regnamespace
          and has_function_privilege(r.rolname, p.oid, 'execute')`;
      expect(rows).toHaveLength(0);
    });
  });

  describe("M1-AC-03 account transitions", () => {
    // TDOC-03 §4.3. A deletion started from ACTIVE (the path used here) returns only to ACTIVE.
    const allowed: Record<Status, Status[]> = {
      PENDING_VERIFICATION: ["ACTIVE"],
      ACTIVE: ["RESTRICTED", "SUSPENDED", "BANNED", "DELETION_REQUESTED"],
      RESTRICTED: ["ACTIVE", "SUSPENDED", "BANNED", "DELETION_REQUESTED"],
      SUSPENDED: ["ACTIVE", "BANNED", "DELETION_REQUESTED"],
      BANNED: ["ACTIVE", "DELETION_REQUESTED"],
      DELETION_REQUESTED: ["ACTIVE", "DELETION_SCHEDULED"],
      DELETION_SCHEDULED: ["ACTIVE", "DELETED_ANONYMIZED"],
      DELETED_ANONYMIZED: [],
    };
    const pairs = STATUSES.flatMap((from) =>
      STATUSES.filter((to) => to !== from).map((to) => ({
        from,
        to,
        ok: allowed[from].includes(to),
      })),
    );

    it.each(pairs)("$from to $to allowed: $ok", async ({ from, to, ok }) => {
      await rolledBack(async (tx) => {
        const id = await userIn(tx, from);
        if (ok) {
          await setStatus(tx, id, to);
          const [row] = await tx`select account_status from public.profiles where id = ${id}`;
          expect(row!.account_status).toBe(to);
        } else {
          await fails(tx, (sp) => setStatus(sp, id, to));
        }
      });
    });

    it.each(["ACTIVE", "RESTRICTED", "SUSPENDED", "BANNED"] as const)(
      "cancelled deletion returns only to %s when it started there",
      async (start) => {
        for (const stage of ["DELETION_REQUESTED", "DELETION_SCHEDULED"] as const) {
          await rolledBack(async (tx) => {
            const id = await userIn(tx, start);
            await setStatus(tx, id, "DELETION_REQUESTED");
            if (stage === "DELETION_SCHEDULED") await setStatus(tx, id, stage);
            // A caller cannot rewrite where the account returns to.
            await tx`
              update public.profiles set status_before_deletion = 'ACTIVE' where id = ${id}`;
            for (const other of ["ACTIVE", "RESTRICTED", "SUSPENDED", "BANNED"] as const) {
              if (other !== start) await fails(tx, (sp) => setStatus(sp, id, other));
            }
            await setStatus(tx, id, start);
            const [row] = await tx`
              select account_status, status_before_deletion, deletion_requested_at
              from public.profiles where id = ${id}`;
            expect(row).toEqual({
              account_status: start,
              status_before_deletion: null,
              deletion_requested_at: null,
            });
          });
        }
      },
    );

    it("a new profile cannot start in another status", async () => {
      await rolledBack(async (tx) => {
        const id = await newUser(tx);
        await tx`delete from public.profiles where id = ${id}`;
        await fails(
          tx,
          (sp) => sp`
            insert into public.profiles (id, display_name, account_status)
            values (${id}, 'x', 'ACTIVE')`,
        );
      });
    });
  });

  describe("triggers", () => {
    it("creates a pending profile and takes no role or status from metadata", async () => {
      await rolledBack(async (tx) => {
        const id = await newUser(tx, {
          display_name: "  Ada  ",
          role: "OWNER",
          account_status: "ACTIVE",
        });
        const [row] = await tx`
          select display_name, account_status from public.profiles where id = ${id}`;
        expect(row).toEqual({ display_name: "Ada", account_status: "PENDING_VERIFICATION" });
        expect(await tx`select 1 from public.user_roles where user_id = ${id}`).toHaveLength(0);
        const blank = await newUser(tx, { display_name: "   " });
        const long = await newUser(tx, { display_name: "a".repeat(80) });
        const names = await tx`
          select display_name from public.profiles where id in (${blank}, ${long})
          order by char_length(display_name)`;
        expect(names.map((n) => n.display_name)).toEqual(["Member", "a".repeat(50)]);
      });
    });

    it("protects the single Owner", async () => {
      await rolledBack(async (tx) => {
        const owner = await userIn(tx, "ACTIVE");
        const other = await userIn(tx, "ACTIVE");
        await grantRole(tx, owner, "OWNER");
        await fails(tx, (sp) => grantRole(sp, other, "OWNER"));
        await fails(tx, (sp) => sp`delete from public.user_roles where user_id = ${owner}`);
        await fails(
          tx,
          (sp) => sp`update public.user_roles set revoked_at = now() where user_id = ${owner}`,
        );
        await fails(tx, (sp) => override(sp, owner, "DENY"));
        for (const status of ["RESTRICTED", "SUSPENDED", "BANNED", "DELETION_REQUESTED"] as const) {
          await fails(tx, (sp) => setStatus(sp, owner, status));
        }
        await override(tx, other, "DENY");
      });
    });

    it.each([
      [
        "a status change",
        "account.activated",
        {
          previous: { account_status: "PENDING_VERIFICATION" },
          next: { account_status: "ACTIVE" },
        },
        async (tx: postgres.TransactionSql, id: string): Promise<void> =>
          void (await setStatus(tx, id, "ACTIVE")),
      ],
      [
        "a role grant",
        "role.assigned",
        { next: { role: "MODERATOR", expires_at: null } },
        async (tx: postgres.TransactionSql, id: string): Promise<void> =>
          void (await grantRole(tx, id, "MODERATOR")),
      ],
      [
        "an override",
        "permission.override_set",
        { next: { permission: "users.view", effect: "ALLOW", expires_at: null } },
        async (tx: postgres.TransactionSql, id: string): Promise<void> =>
          void (await override(tx, id, "ALLOW")),
      ],
      [
        "a factor approval",
        "mfa.factor_approved",
        { metadata: { factor_id: "00000000-0000-4000-8000-00000000000f" } },
        async (tx: postgres.TransactionSql, id: string): Promise<void> =>
          void (await tx`
            insert into public.privileged_factor_approvals (user_id, factor_id, reason)
            values (${id}, '00000000-0000-4000-8000-00000000000f', 'test')`),
      ],
    ])("%s cannot commit without its audit record", async (_label, matching, values, change) => {
      await rolledBack(async (tx) => {
        const id = await newUser(tx);
        await change(tx, id);
        await fails(tx, (sp) => sp`set constraints all immediate`);
        // A record about someone else, or of the wrong kind, does not count.
        await fails(tx, async (sp) => {
          await auditRow(sp, 1, null, { id: randomUUID(), action: matching, ...values });
          await sp`set constraints all immediate`;
        });
        await auditRow(tx, 1, null, { id, action: matching, ...values });
        await tx`set constraints all immediate`;
      });
    });

    it("keeps audit records append-only and chained", async () => {
      await rolledBack(async (tx) => {
        await auditRow(tx, 1, null);
        await fails(tx, (sp) => auditRow(sp, 3, "1".repeat(64)));
        await fails(tx, (sp) => auditRow(sp, 2, "f".repeat(64)));
        await auditRow(tx, 2, "1".repeat(64));
        await fails(tx, (sp) => sp`update public.audit_logs set action = 'x'`);
        await fails(tx, (sp) => sp`delete from public.audit_logs`);
        await fails(tx, (sp) => sp`truncate public.audit_logs`);
        const [row] = await tx`
          select bool_and(db_txid = pg_current_xact_id()) as own from public.audit_logs`;
        expect(row!.own).toBe(true);
      });
    });
  });
});
