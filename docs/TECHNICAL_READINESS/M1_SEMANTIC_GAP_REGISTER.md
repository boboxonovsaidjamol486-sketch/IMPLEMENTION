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

## Task 03 — findings from reading seven documents end to end

These supersede earlier entries where they differ.

### Corrections to earlier findings
- **GAP-01 narrowed.** TDOC-02 §14 carries the retention and processing register contract, TDOC-13 §9.5 and TDOC-14 §11.7 cover deletion propagation. Still unassigned: account import with preview, validation and duplicate handling (PRD 11.007).
- **GAP-02 narrowed.** Disclosure channel: TDOC-13 §9.3. Incident records and lifecycle: TDOC-01 §13.4, TDOC-14 §13.4. SAST and DAST: TDOC-13 §9.1. Still open: definition of the four data classes and provider review detail.
- **Implementation items** are measured against pre-G2 code, which TDOC-13 §20 treats as reference only. They are requirements for the rebuild.

### New findings
| ID | Finding | Location | State |
|---|---|---|---|
| F-01 | The RLS matrices listed 12 tables; `privileged_factor_approvals` was missing | TDOC-03 A.3; TDOC-02 §16.5 | Fixed |
| F-02 | TDOC-03, the behaviour authority, did not mention factor approval | TDOC-03 §8; TDOC-02 §17, §18.6 | Fixed with a summary (§8.3) |
| F-03 | Definition of Done stopped at M1-AC-10, leaving out AC-11 (D2) | TDOC-13 §20.3 | Fixed |
| F-04 | Draft footers contradicted the approved-baseline headers | TDOC-01, 13, 14; DESIGN_SYSTEM | Dated note added |
| F-05 | IBM Plex Mono (D5) missing from two typography statements | DESIGN_SYSTEM §14; CLAUDE_PROJECT_RULES §6 | Fixed |
| F-06 | Audit chain described as unapproved and also approved | TDOC-02 §15.3, §9 O-03 | Dated note added |
| F-07 | Security notifications: TDOC-02 §15.4 says they are emitted through the outbox; TDOC-03 A.6 puts delivery in later scope; TDOC-03 §17 lists required triggers. No code writes to `outbox_events` | Same | Open: M1 scope of emission is ambiguous |
| F-08 | M1 jobs are to run through a protected scheduled route; the only routes are `me` and `health` | TDOC-01 ARC01-04; `src/app/api/v1/` | Open, rebuild |
| F-09 | Required security checks differ: §19.2 does not name the secret scan TEST13-03 requires, or the SAST and DAST of §9.1 | TDOC-13 §9.1, §17, §19.2 | Open |
| F-10 | `style-src 'unsafe-inline'` has no recorded exception, and TDOC-14 §19.3 does not mention it | TDOC-13 §9.5; `src/proxy.ts:12` | Open |
| F-11 | A Staging environment may need a paid Vercel plan, while ARC01-07 records three environments as closed | TDOC-14 §18.1; TDOC-01 ARC01-07 | Open, plan not verified |
| F-12 | Registered-only paths must reject anonymous sign-ins if enabled; the recorded `profiles` policies have no such check, and `config.toml` does not set the option | TDOC-03 A.3; TDOC-02 §18.4 | Verify on hosted project |
| F-13 | `bootstrap_owner` does not check for an existing DENY override on the target | `20261224000003_mfa_approval.sql` | Open, see CON-02 |

### Conflicts
**CON-01, open for the Owner.** Additional observation: A.8 is a priority table, and priority 1 already denies when a scope "cannot be evaluated", so priority 6 ("unresolvable scope: ignore as a grant") appears never to be reached for that case. A.1 also denies. My earlier description left this out. The evidence points to deny; please confirm, after which priority 6 should cover expired and revoked overrides only.

**CON-02, awaiting Owner confirmation.** Supporting evidence: TDOC-03 §13.3; A.1 (Owner-protection row); the trigger `protect_owner_override` (`20261223000003_security.sql:68-78`) rejects a DENY on a current Owner. Against treating it as settled: A.8 priority 2 has no exception. Edge case: F-13. TDOC-02 §18.6 also says DENY overrides always apply in the context function, while `policy.ts:60` ignores them for the Owner.

## Owner decisions — 2026-12-27 (register §19)

- **CON-01 resolved:** deny. TDOC-03 A.8 priority 6 amended.
- **CON-02 resolved:** Owner protection kept. A.8 priority 2 amended.
- **F-07 resolved (documentation):** M1 records outbox events; delivery later. No code writes them yet (rebuild).
- **F-13:** the rebuild must ensure an earlier DENY has no effect on the Owner; `my_authorization_context()` currently applies it.
- **GAP-02 note:** decision register §18 names the `11_SECURITY` draft a supplementary M1 security reference.

## RECON-03 — 2026-12-29 (base `9f152cb`)

### Resolved by correction
| ID | Finding | Resolution |
|---|---|---|
| F-14 | Delegated defaults contradicted PRDs: flat categories (C-06), no labels (C-07), two version kinds (C-02), no typo tolerance (S08-03), no quality signals (S08-05), no custom layouts (ADM-01), no audit export (ADM-15), no time recording (ADM-13) | Rows corrected |
| F-15 | M07-03 case states differed from TDOC-07 §11.1 | §11.1 states kept |
| F-16 | BILL06-08 used a “suspended” entitlement state that §4.3 lacks; BILL06-06 rounding differed from PRD-09 | Corrected |
| F-17 | TDOC-12 asked for upper-case error codes; M1 uses lower snake case | Corrected |
| F-18 | Recorded notification delivery as later scope | Superseded by register §20 |

### Open
| ID | Finding | Why open |
|---|---|---|
| CON-03 | Report lifecycle: PRD-06 `Submitted … Closed`; PRD-10 `New → Under Review → Action Required → Resolved`. Docs follow PRD-06 because TDOC-07 owns report states (TDOC-07 merge map) | Two approved sources disagree; Owner to confirm |
| GAP-04 | No canonical TDOC owns: profiles and Collections (PRD-07), challenges and events, reputation and awards, creator analytics, sharing/embeds/SEO | Which TDOC owns them, or whether MVP scope changes, is a high-impact Owner decision |
| GAP-05 | Basic Collection limit: PRD-07 says PRD-09 defines it; PRD-09 gives no number | Product decision |
| GAP-06 | 72-hour creation quota, Connection Studio, gift transitions, billing status mapping are listed but not designed | Later-phase design |
| F-19 | Several PRD headers read “Pending Final Approval” (05, 06, 07, 08, 09, 10); treated as approved under CR-037 and OD-01 | Source files not edited |
| F-20 | TDOC-12 API12-14 sets 30-day log retention while retention periods are otherwise undecided | Legal review |
| F-21 | Database function applies DENY to the Owner; application policy does not | Code change in rebuild (M1-AC-12) |

---

## RECON-04 — 2026-12-29 (base `43d2cab`)

Closed: GAP-04, CON-03 (register §21). GAP-05 corrected: CR-001 already set a maximum of 5.

New findings, corrected: F-22 M07-26 excluded events from the build and several TDOC-07 lines routed them to a specification that did not exist. F-23 Owner Security Incidents module (PRD 11.011) missing from TDOC-11. F-24 Discover sections and item actions incomplete (CONTENT-004). F-25 BILL-010/012 details missing from TDOC-06.

| ID | Open question for the Owner |
|---|---|
| Q1 | Which time zone defines a calendar day for the Collection limit? (no approved source) |
| Q2 | Do both Basic limits apply: 2 per 3 days and CR-001's total of 5? (documented as both) |
| Q3 | Do deleted, imported, copied and template-created Collections count towards the limits? |
| Q4 | Is the mapping of creator analytics to TDOC-11 acceptable? |
| Q5 | May a report ever go from Submitted to Closed without review (duplicate or withdrawn)? (documented as no) |
| Q6 | PRD 11.011 and OWN-015 give different incident status lists; keep them as two separate records? (documented as two) |

Also open from earlier rows: **Q7** the Most Relevant comment ranking formula (M07-15); **Q8** attachment types and limits for the Owner Inbox (ADM-07; required by PRD-10). Waiting on legal review: S08-08, S08-15. Waiting on specification work: ADM-03.
