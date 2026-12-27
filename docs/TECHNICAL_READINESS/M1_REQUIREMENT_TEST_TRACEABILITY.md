# M1: requirement-to-test traceability and mandatory CI checks (PROPOSED)

Source: TDOC-03 §21. Tests are those at `6d1c320`, passing in CI run 52102858289. This record does not pass G2.

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**. Test files are unchanged since `6d1c320`.

**53 requirements:** 21 proven, 18 partial, 14 missing. Assessed against the pre-G2 code; not an independent review. "Proven" means a test passes on that code, not hosted verification.

## 21.1 Identity and authentication

| Requirement | State | Evidence or gap |
|---|---|---|
| Auth identity separate from application profile | Proven | schema: shows users only their own profile; keeps an unverified account pending |
| No app-owned password, OTP or token storage | Partial | By design; audit: rejects unknown actions and extra fields. No complete test |
| Registration creates PENDING_VERIFICATION | Proven | schema: keeps an unverified account pending with no role |
| No ordinary use before verification | Partial | schema: activates on verification. Sign-in of an unverified account is untested |
| Verification link single-use and time-limited | Missing | Done by Supabase; no test of ours |
| Invalid, expired or reused links fail safely | Missing | No test |
| Registration and resend rate-limited | Missing | Untested; there is no resend flow |
| Responses do not reveal whether an account exists | Missing | Intended in code; no test |
| Branded email | Partial | Local template; hosted not configured |
| Provider-managed sessions | Proven | e2e: sign up, confirm, sign out, sign in (httpOnly cookie) |
| Google OAuth | Missing | Not built |
| Single-use, time-limited password reset | Missing | Not in committed code |
| Notification on password, email or MFA change | Partial | MFA added/removed covered in local e2e; password and email not |

## 21.2 MFA and sessions

| Requirement | State | Evidence or gap |
|---|---|---|
| MFA mandatory for Owner and every Admin | Proven | policy, governance db, governance e2e |
| MFA recommended for Moderator and Editor | Partial | Optional; the UI shows no recommendation |
| MFA optional for ordinary users | Proven | integration: only privileged accounts are barred from turning it off |
| Recovery codes single-use, never stored in plaintext | Partial | Local e2e; appears unavailable on hosted |
| MFA reset/disable needs strong verification and audit | Partial | Integration tests. Direct Supabase API bypasses this |
| Session listing, where the provider supports it | Missing | Not built; capability unverified |
| End one session and sign out everywhere | Missing | No user flow |
| Tokens never shown in UI or logs | Partial | httpOnly cookies tested; no log test |
| Revoked sessions cannot perform protected operations | Partial | Staff permissions check the live session; no general test |

## 21.3 Account lifecycle

| Requirement | State | Evidence or gap |
|---|---|---|
| Exactly eight statuses | Proven | schema enum; rejects undocumented status transitions |
| RESTORED is an event, not a status | Proven | schema enum |
| Every transition authorized and audited | Partial | audit: refuses a status change with no record. Admin transition flows not built |
| Invalid transitions fail closed | Proven | schema: rejects undocumented status transitions |
| Deletion rule for banned/suspended accounts approved before G2 | Proven | Owner-approved (TD03-OPEN-02, TDOC-03 A.9); database rule tested in schema tests. The request flow is not built |
| Deletion needs explicit confirmation | Missing | Deletion flow not built |
| 30-day deadline by server timestamp | Missing | Only field consistency is tested |
| Cancellation only before the deadline | Missing | Not built |
| Deletion jobs idempotent | Partial | schema: job idempotency keys unique. No worker |
| A failed step never marks the account deleted | Missing | Not built |

## 21.4 Roles and authorization

| Requirement | State | Evidence or gap |
|---|---|---|
| Six roles with default grants | Proven | schema: seeds the documented default grants |
| Stable permission identifiers | Proven | schema: matches the permission list in code |
| Admin gets no implicit finance or Owner access | Proven | seed test: Admin has no grants |
| Moderator cannot access Finance or Billing | Partial | Only grant counts are tested |
| Content Editor cannot manage roles or publish by default | Partial | Only grant counts are tested |
| Only the Owner assigns and revokes roles | Proven | governance db; policy |
| No self-elevation | Proven | governance db; policy |
| Multiple roles combine correctly | Partial | No dedicated test |
| DENY overrides grants | Proven | policy; governance db |
| Owner protection | Proven | schema; governance db |
| Expiry enforced even without a worker | Proven | schema: stops an expired or revoked grant at once |
| Revocation applies on the next request | Proven | schema; governance db |
| Status, ownership and visibility checked apart from roles | Partial | Status and ownership tested; content visibility does not exist yet |
| Sensitive actions need verification and a reason | Proven | policy; governance db |

## 21.5 Enforcement, audit and release

| Requirement | State | Evidence or gap |
|---|---|---|
| Server authorization and RLS tested without the UI | Proven | tests/db |
| Allow, deny, conflict, expiry, concurrency and bypass cases | Proven | policy, governance db, audit db |
| Grants, changes, expiry and revocation audited | Partial | Passive expiry writes no record |
| Account and security events sanitized and append-only | Partial | Append-only tested; not all §16.3 events are recorded |
| No secrets in logs or audit | Partial | Strict event schema; no log test |
| Privacy, age and jurisdiction issues resolved before launch | Missing | Needs qualified legal review |
| M1 implementation does not begin before G2 | Missing | Code was written on Owner instruction; record this in the G2 decision |

## Added 2026-12-27 (not part of the TDOC-03 §21 count)

| Requirement | State | Evidence or gap |
|---|---|---|
| Minimum password length 15 (TDOC-03 A.9) | Missing | Documented and approved; code and local configuration enforce 10 |
| 13 Foundation entities (register §14) | Proven | Migrations create 13 tables; database tests pass |
| Repository secret scan in CI (TEST13-03) | Missing | Only a browser-bundle check runs |

## Mandatory CI checks

Run today: `checks` (dependency audit, format, lint, typecheck, unit, integration, database/RLS) and `end-to-end` (build, bundle secret check, browser tests, audit chain verification). Run 52102858289 on `6d1c320`: success.

Branch protection: not verified. Not in CI: repository secret scan, static security analysis, automated accessibility checks.

The canonical TDOC-03 superseded the two older files on 2026-12-27.
