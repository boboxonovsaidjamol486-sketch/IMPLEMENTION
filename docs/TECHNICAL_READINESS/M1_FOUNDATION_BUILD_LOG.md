# M1 Foundation build log

Authorization: G2 for M1 Foundation only, at commit `ad6352c` (register §22). Steps follow TDOC-13 §20.1. Written by Claude, which also wrote the code; not an independent review. This log is not G3 evidence, merge approval or production approval.

Branch: `m1-foundation/g2-fresh-build`.

## M1-SEQ-01 — clean Foundation branch

| Item | Record |
|---|---|
| Commits | `409860a` (authorization-record sync), `c95ed85` (code removed) |
| Result | Only documentation, `README.md` and `.gitignore` remained; `main` untouched (`1d077ad`) |

## M1-SEQ-02 — toolchain, configuration validation, CI skeleton

| Item | Record |
|---|---|
| Commits | `568d5a5` (first attempt), `870db20` (fix) |
| Toolchain | Node 22 (`.nvmrc`), `package-lock.json`, Next.js 16, TypeScript strict, ESLint, Prettier, Vitest, Playwright |
| Configuration | `src/lib/config/validate.ts` implements TDOC-14 §19.1 and fails closed; errors name variables, never values; no service-role key accepted; `BOOTSTRAP_DATABASE_URL` and `AUDIT_VERIFY_DATABASE_URL` are rejected on the web server; `NEXT_PUBLIC_` variables with secret-like names are rejected; the server does not start with invalid configuration (instrumentation hook) |
| Secrets | `scan:secrets` scans tracked files; `scan:bundles` scans `.next/static` for secret names and values and fails when nothing was scanned. CI creates throwaway keys and passwords at run time and masks them |
| CI | `.github/workflows/ci.yml`: jobs `checks` and `end-to-end` on pull requests and pushes to this branch |

**CI evidence (read from the GitHub API by Claude on 2026-12-30)**

| Run | Commit | Result |
|---|---|---|
| [52705075569](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52705075569) | `568d5a5` | `checks` failure (secret scan flagged synthetic test fixtures), `end-to-end` success |
| [52705203551](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52705203551) | `870db20` | `checks` success, `end-to-end` success |

Counts in run 52705203551, from its logs: 0 audit vulnerabilities; unit 24; integration 2; database 2; bundle scan 9 files; Playwright 3.

**Limitations**

- Database tests only prove connectivity and PostgreSQL 16 or newer. Schema, RLS and triggers start at M1-SEQ-04.
- The `end-to-end` job starts local Supabase with a minimal `supabase/config.toml` and no migrations. Audit logins do not exist yet, so the audit URL is only validated, never connected. Audit-chain verification joins at M1-SEQ-05.
- The HTTP security baseline (TDOC-14 §19.3: nonce CSP, headers) is not built in this step. It is not assigned to a named step in TDOC-13 §20.1; it is built with the first screens unless the Owner assigns it elsewhere.
- Local Supabase auth settings (15-character minimum, confirmation, templates) are added with M1-SEQ-07.
- Branch protection (M1-DEP-03) is not verified.
- The secret scan is a repository-owned pattern scan, not a third-party scanner; it is not exhaustive.
- Locally Playwright could not run because the sandbox browser build differs; the CI run is the evidence for browser tests.

## M1-SEQ-03 — preparation; hosted probe DEFERRED

Owner decision of 2026-12-30 (register §23): hosted Supabase compatibility testing is deferred. No hosted or production resource was created, connected to or changed. **Hosted compatibility has not passed.**

| Item | Record |
|---|---|
| Commits | `ceeef37` (probe and HTTP baseline), `4c4620c` (probe mail fix) |
| Local probe | `scripts/probe-local-supabase.mjs`, run as a step of the `end-to-end` job. It refuses any host except `127.0.0.1` and `localhost` |
| Local config | `supabase/config.toml`: 15-character minimum, email confirmation, TOTP |
| HTTP baseline | `src/proxy.ts`, `src/lib/security-headers.ts`: nonce CSP, nosniff, referrer policy, permissions policy; unit tests and 2 browser tests |

**CI evidence (read from the GitHub API by Claude on 2026-12-30)**

| Run | Commit | Result |
|---|---|---|
| [52727597721](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52727597721) | `ceeef37` | `end-to-end` failure: the probe looked for mail in the wrong catcher (Inbucket instead of Mailpit); `checks` success |
| [52728656635](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52728656635) | `4c4620c` | `checks` success, `end-to-end` success |

Run 52728656635 (from its logs): unit 27, integration 2, database 2, Playwright 5 passed; 0 audit vulnerabilities; bundle scan 9 files; local probe 17 passed, 0 failed, 1 observed.

**Local probe results (local stack, Supabase CLI 3.8.0, PostgreSQL 17.x)**

| Check | Result |
|---|---|
| Auth service health | pass |
| 14-character password refused (`weak_password`); 15 and 72 accepted | pass |
| 73-character password | observed: refused with `validation_failed` |
| Sign-up returns no session; sign-in before confirmation refused (`email_not_confirmed`) | pass |
| Confirmation email delivered to the local mail catcher; link confirms (303) | pass |
| Sign-in gives `aal1`; TOTP enrol and verify give `aal2` with `password` and `totp` in `amr` | pass |
| Admin login reads `auth.sessions`, `auth.mfa_factors`, `auth.mfa_amr_claims` | pass |

**What the local probe does not show**

- It ran as the local administrator login. The roles the application will use do not exist yet (M1-SEQ-04, 05), so their read access to the auth tables is untested even locally.
- It runs the CLI's bundled Auth server, whose version may differ from the hosted one.

**Unverified provider assumptions and external dependencies (all OPEN until the hosted run)**

| ID | Assumption or dependency | Local evidence | Hosted |
|---|---|---|---|
| A1 | Hosted Auth enforces a 15–72 character password and accepts it from the dashboard or API settings | Local only | Unverified |
| A2 | The hosted project allows reads of `auth.sessions`, `auth.mfa_factors`, `auth.mfa_amr_claims` for the roles the design uses | Admin login only | Unverified |
| A3 | Hosted tokens carry `aal` and `amr` as the local stack does | Local only | Unverified |
| A4 | TOTP enrolment and verification are enabled and behave the same | Local only | Unverified |
| A5 | MFA recovery codes are available to customer projects (`MFA_RECOVERY_CODES` stays `disabled`) | Not probed | Unverified; an earlier source read suggested they may not be |
| A6 | Hosted rate limits for sign-up, sign-in, email and token checks match the design | Not probed | Unverified |
| A7 | Custom email delivery works: the default hosted mail service only reaches project team members at a very low rate | Local catcher only | Unverified; needs M1-DEP-02 |
| A8 | Anonymous sign-ins stay disabled on the hosted project (TDOC-03) | Not probed | Unverified |
| A9 | Access tokens stay valid until expiry after sign-out; no session list in M1 (TD03-OPEN-05) | Not probed | Unverified |
| A10 | The custom database roles (`wil_audit_writer` and others) can log in through the hosted connection and pooler | Roles not built | Unverified |
| A11 | The hosted PostgreSQL major version and extensions match local 17 | Local only | Unverified |
| A12 | Confirmation and MFA notice templates and sender domain | Not built | Unverified; needs M1-DEP-02 |
| D1 | Separate non-production hosted project (M1-DEP-01) | — | Owner; deferred |
| D2 | Email provider and sender domain (M1-DEP-02) | — | Owner |
| D3 | Branch protection requiring `checks` and `end-to-end` (M1-DEP-03) | — | Owner; unverified |
| D4 | Independent security reviewer (M1-DEP-04) | — | Owner; before G3 |
| D5 | HMAC key custody, external checkpoint, alerting (M1-DEP-05) | — | Owner; before production |
| D6 | Privacy and legal review (M1-DEP-06) | — | Counsel; before real users |

**Risk of deferring.** SEQ-04 to SEQ-08 will be built on the local stack. If the hosted run disagrees with an assumption above, work built on it may need rework. A1–A4 and A10 are the likeliest to affect the schema and policies; they are tested locally in CI on every run.

**Limitations.** Deferral changes the SEQ-03 exit check (register §23). Branch protection is not verified.

## M1-SEQ-04 — database foundation

| Item | Record |
|---|---|
| Built from | TDOC-02 §18.2–18.5, TDOC-03 §§4.3, 11, 12. Tables generated from §18.3 and the seed from §§11–12; no old migration copied. The author had read the old code earlier, so this is not a clean-room build |
| Migrations | 4 files `supabase/migrations/20261230000001`–`0004` |
| Tests | `tests/db/schema.test.ts` reads the expected catalog from TDOC-02 and permissions from TDOC-03 |
| Local results (PostgreSQL 16, Supabase stub) | database 118 passed (116 schema, 2 connectivity); unit 27; integration 2; lint, typecheck, format, secret scan, audit passed |
| Test sensitivity | Four deliberate faults were each caught: missing revoke, extra transition, missing deletion-return trigger, extra Content Editor grant |
| CI | Run [52734284685](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52734284685) on `28ad246`: success, `checks` and `end-to-end` (read from the public run page; logs and counts not read). M1-AC-01 to 03 met |

**Limitations**

- Tests use a stub for `auth` and Supabase default grants. The migrations have not been applied to a real Supabase stack; the CI `end-to-end` job does that through `supabase start`, but runs no catalog tests against it.
- The `wil_*` roles’ audit grants are not exercised by a test until M1-SEQ-05.
- Choices and open findings: register §24.

## M1-SEQ-05 — audit writer and verifier

| Item | Record |
|---|---|
| Built from | TDOC-02 §15.3 (approved, register §11), TDOC-12 §21.4 |
| Code | `src/lib/audit/` (canonical JSON, events, signing, writer, verifier), `scripts/audit-verify.ts`, `scripts/audit-smoke.ts`, migration `20261230000005_audit_match.sql` |
| Local results (PostgreSQL 16, Supabase stub) | unit 38, integration 2, database 136 passed; lint, typecheck, format, build, audit, secret and bundle scans passed; smoke and verify scripts run with the writer and verifier logins, and tampering was reported |
| Test sensitivity | Caught: verifier skipping signatures, no writer lock, no matching-record migration, writer not writing |
| CI | **Not run yet.** `end-to-end` now writes and verifies a chain on the local Supabase stack. M1-AC-04 is not met until CI passes |

**Limitations**

- Removal of the newest records is detected only against a checkpoint kept elsewhere; no such store or schedule exists.
- Keys are environment variables; a managed key service and custody roles are not chosen (M1-DEP-05).
- The database checks that a matching record exists, not that its values are accurate. A compromised application server could sign false records.
- Status changes other than activation have no event yet; the database accepts any successful record about that account. Later phases add the events.
- No route writes audit records yet (`src/lib/audit/server.ts` is used from SEQ-07).
- Not independently security-reviewed.

### SEQ-05 exit verification (2026-12-30)

| Check | Result |
|---|---|
| Literal M1-AC-04 at `c303c3a` | Met locally: update, delete, truncate refused; tampering detected; unwritable record rolls back |
| Audit binding at `c303c3a` | **Failed**: see register §26 |
| Correction | Migration `20261230000006`, `tests/db/audit-binding.test.ts`; `audit-verify` now stops if `--checkpoint` has no file |
| Local results (Node 22, PostgreSQL 16, Supabase stub) | unit 39, integration 2, database 144 passed; lint, typecheck, format, build, secret and bundle scans, `npm audit` passed; the 8 new database tests fail without the migration |
| Local Supabase stack | Not run locally (no Docker); the CI `end-to-end` job does it |
| CI for the correction | Not run: not pushed |

**Still open:** `role_permissions`, `platform_settings`, profile creation and sign-in events are not audited; removal of the newest records needs an external checkpoint; no independent review. M1-AC-04 is accepted only after CI passes on the pushed correction.

### SEQ-05 exit verification, second pass (2026-12-30)

**CI for `b2ab41245f21803b3b6166d67965a336a4a057a8`:** run [52737149030](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52737149030). Job `checks` (163220990816): success, all steps. Job `end-to-end` (163220991416): success, all steps. Read from the GitHub jobs API; step logs need a sign-in, so CI test counts are **not verified**.

| M1-AC-04 part | At `b2ab412` | Evidence |
|---|---|---|
| Update, delete, truncate of audit records fail | PASS | `tests/db/audit.test.ts`, `schema.test.ts`, in `checks` |
| A tampered record is detected | PASS | `tests/db/audit.test.ts` |
| An audited change rolls back if its record cannot be written | PASS | `tests/db/audit.test.ts` |

The wider binding rule (register §26) **failed** at `b2ab412`; see register §27. Correction: commit `592af6b8856a5a119c1b656f5f9b024c179ead12`.

Local results for that commit (Node 22, PostgreSQL 16, Supabase stub): unit 39, integration 2, database 147, stack 4 (dry run against the stub) passed; lint, typecheck, format, build, scans, `npm audit` passed. The 3 new database tests fail without migration `…0007`. **Not yet run:** CI, including the new `test:stack` step on the real local Supabase stack. No container runtime was available locally.

**CI for `4169068f76e456946b58ab259a1ef5324f161906`:** run [52739414322](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52739414322): success, `checks` and `end-to-end` (read from the public run page; logs and test counts not read). `test:stack` is part of a step in `end-to-end`, so its success is inferred from the job result. This supersedes "Not yet run" above.

**Added after that run:** real-stack tests for access history, concurrent duplicate overrides and rollback when the database refuses a record. Local dry run on the Supabase stub only; **not yet run on the real stack**.

**CI for `c1e13f99c1da52cb63b8c6dcf79b9c566822cfee`:** run [52739989967](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52739989967): success, `checks` and `end-to-end` (public run page; logs not read). This supersedes “not yet run on the real stack” above.

## M1-SEQ-06 — authorization policy

| Item | Record |
|---|---|
| Built from | TDOC-03 §§11–13, 25, A.1, A.2, A.8; register §28. The earlier implementation was not copied; one rule in its SQL was consulted for “elevated” (S6-01) |
| Code | `src/lib/authorization/catalog.ts`, `policy.ts` |
| Tests | `tests/unit/authorization.test.ts` (M1-AC-05, 11, 12), `tests/stack/authorization-stack.test.ts` (seed against baselines) |
| Local results (Node 22, PostgreSQL 16, Supabase stub) | unit 93, integration 2, database 147, stack 13 (dry run) passed; lint, typecheck, format, build, secret and bundle scans, `npm audit` passed |
| Test sensitivity | Nine deliberate faults; eight caught at first, the ninth after a test was added |
| CI | Run [52741813694](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52741813694) on `6d2c834`: success, `checks` and `end-to-end` (public run page; logs and test counts not read). M1-AC-05, 11 and 12 pass |

**Limitations**

- Nothing calls the policy yet. The context loader (`my_authorization_context()`) arrives with M1-SEQ-07 and 08 (TDOC-02 §18), and so do protected operations, their audit records and tests that call them.
- The policy trusts the context it is given. The loader must take identity, MFA state and code time from the database and the verified session, on every request.
- Open: S6-07 (register §28). Not independently security-reviewed.

## M1-SEQ-07 — sign-up, email verification and sign-in

| Item | Record |
|---|---|
| Built from | TDOC-12 §21.2–21.3, TDOC-03 §§5, A.2, A.9, TDOC-02 §18.6, TDOC-14 §19.3; register §23, §29. Started from `14ac8d9` (run 52742408926 success) |
| Commits | `c5cbc47` (feature), `e1f28e2` (sign-out removes cookies even if the provider fails) |
| Code | `src/lib/auth/`, `src/app/auth-actions.ts`, pages `/sign-up`, `/sign-in`, `/auth/confirm`, `/account`, `src/components/`, `src/app/globals.css`, `src/proxy.ts` (session refresh) |
| Database | Migration `20261230000008_activation.sql`: `activate_account()`, executable by `wil_audit_writer` only |
| Settings | Local only: confirmation template, one-hour link, one resend a minute, 150 sign-up/sign-in requests per 5 minutes |
| Dependencies | `@supabase/supabase-js`, `@supabase/ssr`, four self-hosted `@fontsource` packages |
| Tests | `tests/unit/auth.test.ts` (14), `tests/db/activation.test.ts` (4), `tests/e2e/auth.spec.ts` (11) |
| CI | Run [52746289350](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52746289350) on `e1f28e2`: `checks` and `end-to-end` success. Earlier run [52745508265](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52745508265) on `c5cbc47`: both success |

**Counts from the job logs of run 52746289350:** unit 107, integration 2, database 151 (plain PostgreSQL 17 with the Supabase stub). On the local Supabase stack: probe 17 passed, 0 failed, 1 observed; Playwright 16 passed; stack 13 passed; audit chain 13 records verified. 0 audit vulnerabilities; secret scan 158 files; bundle scan 43 files.

**Local environment.** Container registries were blocked, so no Supabase stack ran locally. Browser tests were debugged against a hand-written stand-in for Auth and REST; those runs are not evidence.

| M1-AC-06 part | Result | Evidence (end-to-end job) |
|---|---|---|
| Sign-up, confirmation and sign-in pass end to end | PASS | `auth.spec.ts` “sign-up, confirmation, sign-in and sign-out” |
| Responses do not reveal registration | PASS for response content | Same message for known and new address, and for wrong password, unknown address and unconfirmed email. Response **timing** is not measured |
| 14 characters refused, 15 accepted | PASS | `auth.spec.ts`, `auth.test.ts`; provider also checked by the probe |

**Limitations and risks**

- **S7-07, accepted for now by the Owner on 2026-12-30, unresolved (register §30):** pre-registration account takeover. Someone can register another person's address first; if the owner confirms, the first password works, and M1 has no reset to take the account back. The only mitigation is a warning on the page and in the email. **Reassess before real-user access and before G3 or production approval.** The confirmation flow is unchanged. Not an approval to merge, deploy or access production.
- All Auth calls come from the application server, so the provider's per-address-of-origin limits are shared by all visitors. The application has no rate limit of its own (thresholds are open, TDOC-12 §11).
- A new address takes longer to answer than a registered one (hashing, mail).
- No sign-in security events and no new-device detection (no event defined in TDOC-12 §21.4; TDOC-03 §5.4 steps 6–7).
- No password reset or change (not in M1). MFA screens are SEQ-08: an account with a verified factor cannot see `/account`.
- The sign-out failure path is unit-tested only.
- Age and consent rules at registration are not built (TD03-OPEN-14, external).
- Accessibility (M1-AC-09) is not assessed; that is SEQ-09.
- Hosted Supabase is untested (register §23). The confirmation template, expiry and rate limits must be set on a hosted project separately.
- Not independently security-reviewed.
