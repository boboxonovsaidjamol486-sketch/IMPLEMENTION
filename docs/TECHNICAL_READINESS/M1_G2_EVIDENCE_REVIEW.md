# M1 Foundation: G2 technical evidence review

**Update 2026-12-29:** the Owner authorized G2 for M1 Foundation at commit `ad6352c` (package §7, register §22). CI run 52521117583 on that commit: `checks` and `end-to-end` success. Every "NOT PASSED" and "Not given" below is the state on its stated date. Open items remain open as listed in package §6.

## Current evidence update — 2026-12-27 (WIF-M1-READINESS-14)

This update replaces the commit and CI references in §0 below, which stays as written. G2 remains **NOT PASSED**.

| Item | State | Basis |
|---|---|---|
| Commit | `7632ff7aed6082e03c028cd998a2f3e21ff5430f` | Checked in a Git bundle of `docs/ar-01-schema-union`; the remote was not reachable |
| [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` | SUCCESS | Reported by the Owner; not verified by Claude |
| [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `end-to-end` | SUCCESS | Reported by the Owner; not verified by Claude |
| Test counts, audit chain length, PostgreSQL version | **Not verified** | Logs not retrieved; tests not run locally (no network). Counts from earlier runs are not carried over |
| Code change since `6d1c320` | None outside `docs/` | `git diff 6d1c320 7632ff7` |

Each of these stays open:

| Item | State |
|---|---|
| Hosted Supabase verification | Not done |
| Independent security review | Not done |
| GitHub branch protection | Not verified |
| External legal and privacy review | Outstanding |
| Semantic source-to-canonical reconciliation | Remaining |
| Package-wide consistency audit | Remaining |
| Explicit Owner G2 authorization | Not given |

## 0. Current evidence review — 2026-12-27 (WIF-M1-READINESS-13)

**Result: G2 is NOT PASSED and not currently authorized.** Written by Claude, which also wrote the code; not an independent review. Sections after this one are history.

| Category | State | Evidence |
|---|---|---|
| Repository evidence | Verified | Branch at `6d1c320`; `main` at `1d077ad`; 14 canonical and 2 supplementary documents present; documentation checks in `M1_DOCUMENTATION_CONSISTENCY_CHECK.md` |
| CI evidence, run result | Verified | [Run 52102858289](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52102858289) on `6d1c320`: success, jobs `checks` and `end-to-end` |
| CI evidence, counts | Unit 32, integration 16, database 78 and 0 audit vulnerabilities reproduced locally. E2E 6, audit chain 23 records and PostgreSQL 17.12 are as reported by the Owner from the run logs | Logs need a sign-in |
| Branch protection | Not verified | Owner reports rulesets return an empty list and the protection endpoint was inaccessible; neither enabled nor disabled is claimed |
| Provider evidence | Unavailable | Hosted Supabase untested; no email, payment or edge account checked |
| Legal and privacy review | Outstanding | Retention, age, consent, contributions, policy texts |
| Security review | Outstanding | Independent review required before G3 |
| Owner authorization | Required | `M1_G2_AUTHORIZATION_PACKAGE.md` §6 |

| IP-007 G2 criterion | State |
|---|---|
| M1 specifications reviewed and approved | Not met: approved 2026-12-27, amended afterwards |
| Acceptance criteria testable | Met in documentation (TDOC-13 §20.2) |
| Database, RLS, authentication and security contracts consistent | Partial: textual checks only; full semantic audit remaining |
| Test environment and synthetic-data strategy | Documented; hosted environments not provisioned |
| Mandatory CI checks agreed | Set documented and two jobs pass; approval is part of §6; secret scan not yet in CI |
| Critical security test coverage planned | Partial: gaps in §3 below |
| External dependencies affecting M1 validated | Not met: needs hosted test or explicit acceptance |
| Explicit Owner G2 authorization | Not given |

**Date:** 2026-12-27 (first version 2026-12-26)
**Reviewed code:** `75ffee2` (`docs/ar-01-schema-union`)
**CI:** https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52088144366 (successful)
**Outcome, 2026-12-27:** the Owner authorized G2 with the exceptions in `M1_G2_AUTHORIZATION_PACKAGE.md`. The text below is the review as it stood before that decision.
**Conclusion at review time:** there is not yet enough basis to grant G2. **G2 has not passed.**

This review was done by Claude, which also wrote the code. It does not replace an independent security review.

## 1. G2 criteria (IP-007)

| # | Criterion | State | Evidence and what is missing |
|---|---|---|---|
| 1 | M1 specifications reviewed and approved | **Not met** | TDOC-01, 02, 03, 11, 13, 14 and DESIGN_SYSTEM are still "DRAFT — NOT APPROVED". Only some sections are approved (for example TDOC-02 §13). |
| 2 | Acceptance criteria testable | Partial | TDOC-03 and TDOC-13 have checklists. See `M1_REQUIREMENT_TEST_TRACEABILITY.md` for TDOC-03 §21 only. |
| 3 | Database, RLS, Auth and security contracts consistent | Partial | The code is tested but the contracts are drafts. TDOC-03 has two files: canonical 0.4 and an older 0.1 not marked superseded. |
| 4 | Test environment and synthetic-data strategy | Partial | CI uses synthetic accounts. The strategy is in the TDOC-13 draft. |
| 5 | Mandatory CI checks agreed | Partial | CI runs, but the list is not approved. Neither `main` nor the working branch is protected, so CI is not enforced. |
| 6 | Critical security test coverage planned | Partial | See the gaps in section 3. |
| 7 | External dependencies affecting M1 validated | **Not met** | Hosted Supabase is untested. See section 4. |
| 8 | Explicit Owner G2 authorization recorded | **Not recorded** | Follows 1–7. |

## 2. Existing evidence (CI on `75ffee2`)

| Suite | Result |
|---|---|
| Unit: policy 11, audit 6, forms 3 | 20 passed |
| Integration: MFA actions (Auth and audit mocked) | 16 passed |
| Database: governance 18, audit 38, schema/RLS 22 | 78 passed |
| Browser, local Supabase | 6 passed |
| Audit chain verification | 23 records verified |
| Dependency audit | 0 vulnerabilities |

| Area | Shown | Not shown |
|---|---|---|
| Database/RLS | RLS enabled on tables; a user sees only their own profile; other tables closed to anonymous and signed-in clients | Not checked on a hosted project; no full table × role matrix |
| Auth | Sign-up, email confirmation, sign-in, httpOnly cookies | Password reset and change, Google OAuth, rate-limit tests, session list |
| MFA | No Owner/Admin permissions without an approved authenticator; direct Auth API attempts; recovery | Recovery codes appear unavailable on hosted projects (supabase/auth#2979) |
| Audit | HMAC chain, tamper detection, change rolled back if it cannot be recorded | No managed key storage or external checkpoint |

### 2.1 Cross-checks run on 2026-12-27

One-off script against the code, the seed migration and TDOC-03. It is not part of CI.

| Check | Result |
|---|---|
| §11 catalogue against the code list (which a database test keeps equal to the seed) | 57 and 57, identical |
| §25.1 crosswalk against §11 | No unknown code, no unmapped permission |
| §12.2 default grants against the seed | Identical: Moderator 8, Content Editor 6, Registered User 13, Guest 3. No Admin grants; Owner receives all by query |
| A.2 account states through `authorize()`, using an Owner with verified MFA | Active 57 allowed. Pending, suspended, banned: 3 public reads. Restricted and both deletion states: those 3 plus own-data export. Anonymized: none |

Differences found. None is reachable today, because the features behind these permissions do not exist:

1. §25.1 requires MFA or re-authentication for restricting, suspending and restoring accounts. `users.restrict`, `users.suspend`, `users.restore` and `moderation.restrict_user` are not marked sensitive in the code.
2. §25.1 requires re-authentication for own-data export and deletion. `authorize()` does not require it.
3. §25.1 requires an editorial scope for `content.create_lab`, `sources.manage` and `topic_library.manage`. The code does not check one.
4. Row-level security lets pending, restricted, suspended, banned and deletion-state accounts read their own profile row. A.2 limits this data; whether the own profile row is allowed should be stated.
5. The cancel-deletion, support and appeal routes that A.2 allows are not built.

Update, 2026-12-27: the Owner approved fixing differences 1–3, and they are now enforced in `authorize()` with unit tests. The features that would supply re-authentication and scope do not exist yet, so callers have still to be written. Differences 4 and 5 are open. Section 2 counts and the reviewed commit above predate this change.

Not checked: operations in the other feature TDOCs against §25 (required by §25.4), and A.2 against a hosted project.

## 3. Security gaps

1. A stolen session that has passed MFA can add or remove factors directly through Supabase. A new factor grants no staff permissions but can lock the owner of the account out.
2. Someone who knows the password can enroll the first factor on an account that has none.
3. A compromised web server that observes a live Owner session could use it.
4. The code reads Supabase's internal `auth` tables. A Supabase upgrade could break this.
5. Security alerts are log lines that nothing monitors.
6. Rate limiting and brute-force protection are untested.
7. CI has no repository secret scanning or static analysis (SAST); only the browser bundle is scanned.
8. There is no Owner succession, and no TOTP replay protection was found in Supabase Auth.

## 4. External dependencies

| Item | What is needed, from whom | Before G2? |
|---|---|---|
| Hosted Supabase test | Owner: a separate staging project (not production). Then migrations, read access to `auth` tables, MFA flows, notification email and rate limits are checked | Yes (criterion 7) |
| Recovery codes | Owner decision: stay without them in M1 or wait for Supabase support. Recommended: without them; the recovery procedure is documented | Yes, decision |
| Independent security review | Owner: a reviewer who did not write the code. Scope: section 3 and the migrations | Recommended; required at G3 |
| Email delivery (SMTP) | Owner: choose a provider | Yes, for the staging test |
| HMAC key storage, checkpoints, monitoring | Owner: provider and procedure | No; before production |
| Legal and privacy registers | Drafts; Owner and counsel | Owner to say which affect M1 |

## 5. Sequencing note

IP-002 (rule 4) and OD-07 say implementation does not begin before G2. In practice M1 code has already been written on the Owner's instructions (decision register §10, §12, §13). Recommended: the G2 decision should state that this code was written before G2 on the Owner's instruction and reviewed within G2.

## 6. Path to G2

1. Owner reviews the seven draft documents and approves them or returns comments.
2. Owner approves the CI list and protects the branches (both still unprotected on 2026-12-27); the older TDOC-03 file is marked superseded.
3. Owner provides a staging Supabase project and email provider; hosted tests follow. Alternatively the Owner explicitly accepts them as open dependencies (TDOC-03 §23). Running the hosted test first is recommended.
4. Owner decides on recovery codes and names an independent reviewer.
5. Owner accepts the items left open in decision register §15.2 and decides on the differences in 2.1.
6. Owner decides on G2.
