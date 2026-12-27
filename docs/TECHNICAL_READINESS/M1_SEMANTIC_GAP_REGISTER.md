# M1 semantic gap register

**Task:** WIF-M1-SEMANTIC-RECONCILIATION-01\
**Date:** 2026-12-27\
**Base commit:** `6265d1a44ecde3f7d6384cbdc98e60a0103a97a6`\
**Author:** Claude, which also wrote earlier code and documents. Not an independent review. G2 is **NOT PASSED**.

## Lost or weakened in consolidation

| ID | Finding | Evidence | Severity |
|---|---|---|---|
| GAP-01 | PRD 11.005 (processing registry) and 11.007 (retention per category, import preview and duplicates, deletion at processors and backups) have no home in the 14 TDOCs or 2 supplementary documents | The privacy draft is marked SOURCE DRAFT, NOT AUTHORITATIVE; canonical TDOC-10 covers storage and routes the registry to a privacy register and export, import and retention work to TDOC-03/12/14. The register holds an inventory and category profiles. A text search did not find the import preview and duplicate rules in TDOC-03, 12 or 14 | Medium |
| GAP-02 | Data classes, incident module, disclosure channel and provider review rest wholly or partly on a supplementary security reference that is not one of the 14 TDOCs or 2 supplementary documents (OD-04) | Header of the 11_SECURITY file | Medium |

## Conflicts

| ID | Conflict | Sections | State |
|---|---|---|---|
| CON-01 | An override with an unresolvable scope: A.1 denies the affected request; A.8 row 1 denies ambiguous input, while A.8 row 6 ignores it as a grant and lets another valid ALLOW apply | TDOC-03 A.1, A.8 | **Unresolved. Critical to authorisation.** A.8 is Owner-approved, so it was not edited |
| CON-02 | §13.1 lists explicit DENY before Owner invariants, while §13.3 says an override must not lock the Owner out. The code ignores DENY for an MFA-verified Owner | TDOC-03 §13.1, §13.3; `src/domain/authorization/policy.ts` | Clarified in §13.1 (COR-02) |

## Implementation gaps, verified against the files (task 02)

| ID | State | Evidence |
|---|---|---|
| IMP-01 | Confirmed in part | `src/app/auth/actions.ts` has sign-up, sign-in, confirm and sign-out only (lines 10-51); the route files under `src/app` include no OAuth callback, password reset, session list or export route. `profile.export_self` exists only as a permission (`permissions.ts:13`, `policy.ts:46`). Global sign-out runs only after MFA recovery (`src/app/mfa/actions.ts:119`). Security emails partly exist: MFA factor added or removed (`supabase/config.toml:25-33`) |
| IMP-02 | Confirmed | `supabase/config.toml:14` and `src/lib/forms.ts:9` require 10; TDOC-03 A.9 item 13 requires 15 |
| IMP-03 | **Withdrawn: the earlier finding was wrong** | `src/proxy.ts:9-20` and `:46` set a nonce CSP with `frame-ancestors 'none'`; `tests/e2e/public.spec.ts:3-10` checks it. The earlier search was case-sensitive |
| IMP-04 | Reported, not verifiable from the repository | Owner reports the branch is unprotected |
| IMP-05 | Confirmed for the workflow | `.github/workflows/ci.yml:26` runs a dependency audit and `:69-74` checks client bundles; no repository secret scan, SAST or DAST step. GitHub repository scanning settings are not visible from the files |
| IMP-06 | New, low | `src/proxy.ts:12` allows `style-src 'unsafe-inline'`; TDOC-13 expects a documented exception for broad unsafe directives, and none was located |

HSTS is deliberately deferred (`next.config.ts:13`).

## Conflict detail (task 02)

**CON-01, open, Owner decision.** A.1 row: a missing, malformed or unevaluable scope means "DENY for the affected request". A.8 priority 1 also denies ambiguous input. A.8 priority 6: an override with an unresolvable scope is ignored as a grant, denying only if no other ALLOW applies. Consequence under priority 6: a broken DENY scope could be skipped while another ALLOW applies, so access is granted that the DENY meant to block. Recommendation: any applicable override with an unevaluable scope denies; reword priority 6 to cover expired and revoked overrides only. Not reachable in current code: `user_permission_overrides` has no scope column (`20261223000001_foundation_schema.sql:65-75`).

**CON-02, awaiting Owner confirmation.** A.8 priority 2 says any matching explicit DENY denies. §13.3 says an ordinary override must not lock the Owner out, and `policy.ts:60` ignores DENY for an MFA-verified Owner. Consequence: the Owner cannot be restricted by override, which protects against lockout but means a DENY on the Owner has no effect. Task 01 added a clarification to §13.1 that follows §13.3. Recommendation: keep it and add the same exception to A.8 priority 2. If you reject it, the §13.1 note must be removed.

## Exact sources for GAP-01 and GAP-02

| Gap | Source clause | Canonical coverage today | Suggested existing home | Implementation / tests |
|---|---|---|---|---|
| GAP-01 | PRD 11.005, 11.007 | TDOC-10 routes it elsewhere; register holds part | Privacy section in TDOC-10 | None / none |
| GAP-02 | PRD 11.004 classes | Supplementary reference; TDOC-03 §13.5 mentions classification | TDOC-01 | None / none |
| GAP-02 | PRD 11.011 incident module | Supplementary reference | TDOC-11 | None / none |
| GAP-02 | PRD 11.012 provider review | Supplementary reference, privacy draft | TDOC-14 | None / none |
| GAP-02 | PRD 11.016 disclosure | Supplementary reference | TDOC-13 | None / none |
| GAP-03 | PRD 01 §4.1 category list | Not found in the 16 documents by search | TDOC-04 | Phase 2 |

## Cannot yet be verified

Hosted Supabase behaviour, email delivery, backups and restore, independent security review, legal and privacy items.
