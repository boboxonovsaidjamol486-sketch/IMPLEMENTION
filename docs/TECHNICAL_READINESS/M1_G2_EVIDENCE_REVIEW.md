# M1 Foundation: G2 technical evidence review

**Date:** 2026-12-26
**Reviewed commit:** `b778dea` (`docs/ar-01-schema-union`)
**CI:** https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/51932679174 (successful)
**Conclusion:** there is not yet enough basis to grant G2. **G2 has not passed.**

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

## 2. Existing evidence (CI on `b778dea`)

| Suite | Result |
|---|---|
| Unit: policy 11, audit 6, forms 3 | 20 passed |
| Integration: MFA actions (Auth and audit mocked) | 16 passed |
| Database: governance 18, audit 38, schema/RLS 16 | 72 passed |
| Browser, local Supabase | 6 passed |
| Audit chain verification | 23 records verified |
| Dependency audit | 0 vulnerabilities |

| Area | Shown | Not shown |
|---|---|---|
| Database/RLS | RLS enabled on tables; a user sees only their own profile; other tables closed to anonymous and signed-in clients | Not checked on a hosted project; no full table × role matrix |
| Auth | Sign-up, email confirmation, sign-in, httpOnly cookies | Password reset and change, Google OAuth, rate-limit tests, session list |
| MFA | No Owner/Admin permissions without an approved authenticator; direct Auth API attempts; recovery | Recovery codes appear unavailable on hosted projects (supabase/auth#2979) |
| Audit | HMAC chain, tamper detection, change rolled back if it cannot be recorded | No managed key storage or external checkpoint |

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
2. Owner approves the CI list and protects the branches; the older TDOC-03 file is marked superseded.
3. Owner provides a staging Supabase project and email provider; hosted tests follow.
4. Owner decides on recovery codes and names an independent reviewer.
5. Evidence is updated, then the Owner decides on G2.
