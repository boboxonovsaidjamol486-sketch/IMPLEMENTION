# M1 Preparation — Owner Decision Register

**Project:** WHAT IF LAB  
**Document:** M1 Preparation Owner Decision Register  
**Version:** 1.1  
**Status:** OWNER DECISIONS RECORDED — implementation remains gated  
**Branch:** `docs/ar-01-schema-union`  
**Decision record date:** 2026-12-22  
**Decision authority:** Product Owner

---

## 1. Purpose

This register records the eight foundational Owner decisions (OD-01–OD-08) and the five subsequent M1 readiness decisions (D1–D5) made during M1 preparation. It is the repository record of those decisions and must be used alongside the PRD, CR-037, TR-003 and the TDOC inventory reconciliation.

The decisions below record the Owner's selected options. They do not imply that technical specifications are implementation-approved or that external legal, payment-provider, infrastructure or security validations are complete.

## 2. Decision summary

| Decision | Selected option | Decision | Status |
|---|---|---|---|
| OD-01 | A | CR-037 governs the approved PRD baseline despite stale Draft/Pending headers; update those headers to cite CR-037. | OWNER-APPROVED |
| OD-02 | C | Use three stored content types and keep origin separate; Unexpected Connections is a qualifying CONNECTION grouping. | OWNER-APPROVED |
| OD-03 | A | Use one canonical account-status enum; restoration is an audited transition, not a persisted status. | OWNER-APPROVED |
| OD-04 | A | 14 canonical TDOCs plus DESIGN_SYSTEM and CLAUDE_PROJECT_RULES as supplementary documents. | OWNER-APPROVED |
| OD-05 | C | Playfair Display headings, Roboto UI, Roboto Slab accent. | OWNER-APPROVED |
| OD-06 | C | Measure navigation performance baseline first; Owner approves evidence-based budgets before G3 acceptance. | OWNER-APPROVED |
| OD-07 | B | Use phase-gated documentation approvals; M1 specifications before G2, remaining TDOCs before their respective implementation phases. | OWNER-APPROVED |
| OD-08 | A | M1 is Foundation only: Architecture, Database, Authentication, Security and Design System, with G1/G2/G3 gates. | OWNER-APPROVED |

## 3. Detailed decisions

### OD-01 — PRD baseline authority

**Selected:** A

CR-037 is the controlling approved PRD baseline. Older section headers that still say Draft or Pending must be corrected to reference the CR-037 approval record. The correction is editorial/status alignment and must not silently change approved requirements.

### OD-02 — Content type and origin model

**Selected:** C

The database stores exactly three content types:

- `TOPIC`
- `CONNECTION`
- `WHAT_IF`

Content origin is a separate attribute:

- `LAB_ORIGINAL`
- `COMMUNITY`

“Unexpected Connections” is a discovery/UI grouping, not a fourth stored content type. A qualifying item is represented as a `CONNECTION` with the appropriate qualification/flag.

### OD-03 — Canonical account status

**Selected:** A

Use one `account_status` enum:

- `ACTIVE`
- `PENDING_VERIFICATION`
- `RESTRICTED`
- `SUSPENDED`
- `BANNED`
- `DELETION_REQUESTED`
- `DELETION_SCHEDULED`
- `DELETED_ANONYMIZED`

Restoration is recorded as an audited state transition and is not a separate persisted status value.

### OD-04 — Controlled technical-document set

**Selected:** A

The controlled technical-document set contains:

- 14 canonical TDOCs.
- `DESIGN_SYSTEM` as a supplementary controlled document.
- `CLAUDE_PROJECT_RULES` as a supplementary controlled document.

The two supplementary documents do not consume TDOC-01 through TDOC-14 identifiers.

**Inventory caveat:** This decision approves the count and supplementary-document treatment. It does not, by itself, resolve the filename/subject mismatch between the older TR-003 inventory and the TDOC drafts subsequently created on the M1 branch. The working crosswalk is maintained in `M1_TDOC_INVENTORY_RECONCILIATION.md` and remains open until the canonical subject-to-ID mapping is closed.

### OD-05 — Typography

**Selected:** C

- Headings: Playfair Display.
- Primary UI: Roboto.
- Accent/editorial use: Roboto Slab.

Implementation must use the Design System as the controlled source for actual tokens, weights, sizes, fallback stacks and component usage.

### OD-06 — Navigation performance budgets

**Selected:** C

First establish and measure the navigation performance baseline. The Owner will approve evidence-based navigation budgets before G3 acceptance. No numeric navigation budget is approved by this decision record.

### OD-07 — Documentation approval sequencing

**Selected:** B

Use phase-gated documentation:

- M1-relevant specifications must be reviewed and approved before G2 / Development-Implementation Start.
- Remaining TDOCs must be reviewed and approved before the implementation phase that depends on them.
- A later-phase document does not need to block unrelated M1 Foundation work where its requirements are not in the M1 implementation scope.

**CR-037 sequencing interpretation:** This decision is the Owner's explicit phase-gated interpretation of CR-037's statement that the complete documentation package must be prepared and reviewed before implementation instructions are issued. “Complete package” is interpreted as complete and approved for the relevant implementation phase, not as a requirement to approve every later-phase TDOC before any M1 Foundation implementation can begin. This does not waive G2, permit coding before G2, or permit implementation against unapproved M1 specifications.

### OD-08 — M1 scope and stage gates

**Selected:** A

M1 is Foundation only and covers:

1. Architecture.
2. Database.
3. Authentication.
4. Security.
5. Design System.

Stage gates:

- G1 — Design Start.
- G2 — Development / Implementation Start.
- G3 — Acceptance / Final Verification.

The detailed deliverables and evidence required at each gate must be defined in the relevant M1 specifications and readiness records. Approval of this scope does not mean any gate has already passed.

## 4. Decision integrity and implementation constraints

1. These decisions establish product/architecture direction; they do not approve the current TDOC drafts for implementation.
2. Every technical specification retains its own version and approval status.
3. Open implementation details must remain explicitly open until resolved with evidence.
4. The 14-document canonical inventory must be reconciled before creating further TDOC-numbered files or changing existing filenames.
5. No production schema, migration, application code, payment integration or deployment is authorized by this register.
6. The working branch remains separate from `main`; no merge or pull request is implied.

## 5. Related records

- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md`
- `docs/TECHNICAL_READINESS/TR-003_DOCUMENTATION_MIGRATION_GITHUB_ORGANIZATION_PLAN.md`
- `docs/TECHNICAL_READINESS/TR-004_DOCUMENTATION_INTEGRITY_AND_CROSS_REFERENCE_AUDIT.md`
- `docs/TECHNICAL_READINESS/TR-005_DOCUMENTATION_INTEGRITY_AUDIT_EXECUTION_CHECKLIST.md`
- `docs/TECHNICAL_READINESS/M1_TDOC_INVENTORY_RECONCILIATION.md`

## 6. Current status

| Item | Status |
|---|---|
| OD-01 through OD-08 decision capture | Recorded |
| Canonical 14-TDOC subject/filename mapping | Open — see reconciliation register |
| Supplementary document source/path verification | Open |
| M1 TDOC implementation approval | Not granted by this register |
| G1 | Not claimed as passed |
| G2 | Not claimed as passed |
| G3 | Not claimed as passed |

**END OF OWNER DECISION REGISTER**


## 7. M1 readiness decisions D1–D5 — 2026-12-22

The Product Owner approved the following five recommendations after reviewing the M1 Source-Clause Reconciliation. These decisions resolve the listed Owner questions only; they do not approve draft TDOCs, close external/legal dependencies, pass G2 or authorize M1 implementation.

| Decision | Owner-approved resolution | Status |
|---|---|---|
| D1 — Admin MFA | MFA is mandatory for every Admin, not only privileged Admins. | OWNER-APPROVED |
| D2 — Content Editor review permission | Content Editor does not receive `content.review` by default. The permission must be granted explicitly. | OWNER-APPROVED |
| D3 — Legal policies and copyright workflow | Legal policy requirements are tracked in a readiness register; the copyright takedown and counter-notice workflow belongs in TDOC-07. Legal substance and jurisdiction-specific wording still require appropriate legal review. | OWNER-APPROVED — placement decision only |
| D4 — Critical/high non-security bug exception | The Owner may approve a documented exception for a Critical or High bug only when it is not security-related. No exception may waive a security bug or security acceptance requirement. The exception, rationale, risk owner and acceptance must be recorded. | OWNER-APPROVED |
| D5 — Metadata/formula typeface | Retain IBM Plex Mono for monospace use in metadata and formulas, alongside OD-05 typography choices. It does not replace Playfair Display headings, Roboto UI or Roboto Slab accent/editorial use. | OWNER-APPROVED |

### Decision integrity

1. D1–D5 are explicit Owner decisions recorded on 2026-12-22.
2. D1–D5 do not change OD-01–OD-08.
3. D3 does not constitute legal advice, legal approval or completion of the policy text.
4. D4 is a narrow exception authority for non-security defects only; it does not permit release with unresolved security defects or bypass mandatory gate evidence.
5. G2 remains NOT PASSED. M1 implementation remains NOT AUTHORIZED.

**END OF M1 READINESS DECISIONS D1–D5**
## 8. O-01 — provisional Phase-1 schema recommendation

**Status:** SUPERSEDED BY OWNER APPROVAL — see §9. This historical section is retained for decision traceability and is no longer open.

The architect recommendation is to retain all 12 TDOC-02 §3 foundation entities provisionally:
profiles, roles, permissions, role_permissions, user_roles, user_permission_overrides, audit_logs, platform_settings, outbox_events, background_jobs, job_attempts and dead_letter_jobs.

Rationale: the first eight support identity, RBAC, audit and platform configuration; the final four provide the reliable-processing foundation associated with approved CR-030 and CR-035. This does not authorize later-phase notification delivery, billing or product workflows.

Consent-choice events and policy-acknowledgement records are separate logical models in TDOC-02 §13. Their physical table names and migration phase are not included in the 12-table recommendation and remain subject to privacy/legal review.

**Historical note:** this action was completed by the Owner approval recorded in §9. The approved logical scope does not authorize production migration execution.

**END — O-01 HISTORICAL PROPOSAL (SUPERSEDED BY §9)**


## 9. O-01 — Owner approval and standing execution authorization

**Recorded:** 2026-12-22  
**Status:** OWNER-APPROVED

The Product Owner's explicit instruction in the project conversation is to treat routine and recommended decisions within the already approved M1 Foundation scope as automatically approved, without repeatedly requesting confirmation for each minor item.

Accordingly, O-01 is resolved as follows:

- Retain all 12 TDOC-02 §3 foundation entities in the M1 Foundation schema scope: `profiles`, `roles`, `permissions`, `role_permissions`, `user_roles`, `user_permission_overrides`, `audit_logs`, `platform_settings`, `outbox_events`, `background_jobs`, `job_attempts`, and `dead_letter_jobs`.
- This is approval of the logical M1 schema scope, not authorization to execute a production migration.
- Consent-choice events and policy acknowledgements remain separate logical models; their physical schema and migration treatment must follow the privacy/legal review and the controlled TDOC-02 specification.
- The four reliable-processing foundation tables do not authorize later-phase notification delivery, billing or product workflows.

### Standing approval boundary

Within M1 Foundation, routine documentation decisions, conservative technical defaults, reconciliation edits and readiness evidence updates may proceed without repeated per-item approval. Record the decision and rationale in the existing controlled register.

This standing authorization does not authorize production deployment, spending, legal commitments, public publishing, deletion of real user data, merging to `main`, changes to production provider/account settings, or implementation outside the approved M1 scope. Those actions remain separately gated.

**O-01 is closed. G2 is not passed by this decision.**

**END — O-01 OWNER APPROVAL**


## 10. Owner instruction to begin implementation — 2026-12-23

**Recorded by:** Claude, from the Owner's message in the project conversation. The Owner may correct or withdraw this record.

The Owner instructed: "We are beginning actual development of WHAT IF LAB" and "Begin creating the real application in the repository", on branch `docs/ar-01-schema-union`, without modifying `main`.

This is treated as authorization to implement **M1 Foundation only** (OD-08), in local and CI environments. It does **not** record G2 as passed: the G2 evidence items remain as listed elsewhere. It does not authorize provider provisioning, production migrations or deployment.

### 10.1 Provisional implementation choices (need Owner review)

| Topic | Choice in code |
|---|---|
| Username | Optional until chosen; `^[a-z0-9_]{3,30}$`. |
| Display name | 1–50 characters. |
| Password | Minimum 10 characters. |
| Job, outbox and attempt status values | Listed in the foundation migration; TDOC-09/14 own the final values. |
| Limited account states | Public reads only; self-export also for restricted and deletion states. |
| Colors | DESIGN_SYSTEM §3.3 candidate palette, light theme only. |

### 10.2 Open gaps found during implementation

| Gap | Effect |
|---|---|
| Audit hash chain (TDOC-02 §15.3) is not approved. | No audit writer exists. TDOC-03 §4.2 requires audited transitions, so the automatic verification transition is **not yet audited**. Staff and role actions must not ship before this is closed. |
| `user_permission_overrides` has no scope column, but TDOC-03 refers to scoped grants. | Overrides are global; scope is checked per record by the caller. |
| Staff RLS policies (TDOC-02 §16.5) are not written. | Staff have no direct table access. |
| MFA enrolment screens are not built. | Owner and Admin staff permissions are denied without `aal2`. |


## 11. Audit chain approval — 2026-12-24

**Recorded by:** Claude, from the Owner's instruction "Proceed with the HMAC-SHA-256 hash-chain audit writer."

The TDOC-02 §15.3 design is approved for M1 implementation in local and CI environments. Still open: the
managed key service and custody roles, the independent checkpoint anchor, retention duration and security
review. No production deployment is authorized. The §10.2 audit-chain gap is closed for account activation;
limits are recorded in `M1_AUDIT_WRITER_IMPLEMENTATION.md`.

## 12. Owner implementation instruction: bootstrap, role assignment and MFA (2026-12-24)

The Owner instructed implementation of audited Owner bootstrap, audited role assignment and mandatory MFA screens on `docs/ar-01-schema-union`, without changing `main` or deploying. The implementation and its limitations are recorded in `M1_GOVERNANCE_MFA_IMPLEMENTATION.md`. This entry does not approve any open item and does not pass G2.

## 13. Owner instruction: MFA and governance security fixes (2026-12-24)

The Owner instructed fixes to privileged MFA enrollment, recovery-code audit consistency and database-level governance checks. Implemented as described in `M1_GOVERNANCE_MFA_IMPLEMENTATION.md`. It adds the table `privileged_factor_approvals`, which is outside the approved 12-table model and awaits Owner review. This entry does not approve any open item and does not pass G2.


## 14. O-02 — privileged factor approval entity (2026-12-26)

**Status:** OWNER-APPROVED

The Owner approved adding `privileged_factor_approvals` as the 13th logical M1 Foundation entity, in addition to the 12 entities approved under O-01.

Purpose: bind privileged Owner/Admin authorization to the exact verified TOTP factor independently approved for that account. Admin factors are approved by the Owner; initial/replacement Owner factors are approved through the trusted operator procedure. A new Admin assignment begins pending; revoking the Admin role revokes its active factor approval.

The entity is defined in TDOC-02 §13 and implemented in `supabase/migrations/20261224000003_mfa_approval.sql`. It stores factor-reference and approval metadata only; Supabase Auth remains the credential/session authority.

This approval changes the logical Foundation inventory from 12 to 13 entities. It does not approve unrelated scope changes, pass G2, authorize production migration execution, merge to `main`, or authorize deployment. Physical-schema review, Auth-internal-table compatibility review, RLS/security review and G2 evidence remain open.

**END — O-02 OWNER APPROVAL**

## 15. TDOC-03 open items — proposals awaiting Owner decision (2026-12-27)

**Status:** OWNER-APPROVED (2026-12-27). The Owner answered "ha daqvom et" (yes, continue) to two questions: approve these proposals, and permit a fix for 15.3. Recorded in TDOC-03 A.9. This does not pass G2 and does not authorize other code changes; in particular the 15-character password minimum (13) is not yet implemented.

### 15.1 Proposed to decide before G2

| TD03-OPEN | Subject | Proposal |
|---|---|---|
| 01 | Actions for restricted and deletion-state accounts | Adopt the Appendix A.2 matrix. Keep own-data export for `RESTRICTED`, `DELETION_REQUESTED` and `DELETION_SCHEDULED`, as the code does now; legal review to confirm. |
| 02 | Deletion requests from banned or suspended accounts | Allow the request; cancellation returns only to the previous state. See 15.3. |
| 04 | MFA freshness and recovery escalation | Require a TOTP claim no older than 2 minutes for all sensitive admin actions (database governance functions already do). Owner recovery only through the operator procedure. |
| 08 | Permission seed catalogue | Freeze the current seed for M1 after cross-checking it against TDOC-03 §25. |
| 09 | Admin delegation | In M1 only the Owner assigns roles and permissions. DENY precedence is already approved in Appendix A.8. |
| 12 | RLS and trusted identity context | Design is approved in Appendix A.8; hosted test and independent review remain. |
| 13 | Password policy | Raise the minimum from 10 (provisional) to 15 characters, following NIST SP 800-63B-4 for single-factor passwords; MFA is optional for ordinary users. |

### 15.2 Proposed to carry as open, explicitly accepted at G2

| TD03-OPEN | Subject | Proposal |
|---|---|---|
| 03 | Unverified-account cleanup | No automatic deletion until the retention policy is approved. |
| 05 | Session listing | Decide after hosted testing; promise no session list in M1. |
| 06 | Google OAuth | Enable only after separate design and tests. |
| 07 | Verification message expiry and limits | Verify on the staging project. |
| 10 | Public contributions and retention | Qualified legal review. |
| 11 | Email provider and retry policy | Select the provider before staging. |
| 14 | Age safeguards | Qualified legal review before launch. |

### 15.3 Gap found while preparing these proposals

`enforce_account_transition` (migration `20261223000003_security.sql`) checks only the old and new status of one update. It therefore accepts `BANNED → DELETION_REQUESTED → ACTIVE`, and the same path from `SUSPENDED`, which TDOC-03 §4.2 forbids. Found by reading the code; not reproduced by a test. No account-deletion feature exists and clients cannot write `account_status`.

Fix, permitted by the Owner on 2026-12-27: migration `20261227000001_deletion_return_state.sql`. The gap was then reproduced by tests in `tests/db/schema.test.ts` before the migration was applied.

## 16. G2 authorization for M1 Foundation — 2026-12-27

**Status:** OWNER-AUTHORIZED

The Owner's words, in reply to the question whether to grant G2 for M1 Foundation: "Albatta G2 ga ruxsat beraman" (certainly, I authorize G2). The question stated that this approves the seven documents for M1 scope, accepts the open items and their risks, including no hosted Supabase test and no independent security review, accepts the M1 code written before G2, and starts M1 Foundation development.

Terms: `M1_G2_AUTHORIZATION_PACKAGE.md`. Code reviewed: `10c187b`.

- The hosted Supabase test is the first development task, before further authentication work.
- Branch protection is not enabled. The Owner has not yet said whether to enable it or accept it as open.
- Not authorized: merge to `main`, production deployment, production migrations, work outside M1 Foundation.

## 17. Documentation completion first; fresh Development needs a new G2 — 2026-12-27

**Recorded by:** Claude, from the Owner's instruction in conversation. The Owner may correct or withdraw this record.

The Owner instructed: finish the M1 documentation; do not start new Development, merge into `main`, deploy or expand scope; then stop and wait for explicit G2 authorization. Development will then begin from zero with the finalized documentation as the single authoritative specification.

Effect: §16 stays as history, but it does not authorize further Development. New work waits for a new G2 authorization. Earlier product and technical decisions, including the 13 entities and §15, are unchanged.

## 18. Documentation completion dispositions — 2026-12-27

**Recorded by:** Claude. **Owner instruction:** finish all documentation; do not ask approval for routine technical or documentation decisions; use conservative defaults and document assumptions.

- Every open item in the 14 canonical TDOCs has a disposition in that document's open-items table: *Owner-approved*, *Default adopted*, *Verify at build* or *External*.
- *Default adopted* rows, and the interim rules on the other two kinds, were chosen under this delegation. The Owner did not approve them one by one and can change any of them.
- Product choices among them keep the approved scope. Billing stays in MVP scope but disabled until a provider is approved. These are the ones most worth checking: E-01, E-02 (only the Owner publishes), M07-01 (signed-in reporting), M07-12 (comment edits), BILL06-03 (USD only).
- The `11_SECURITY_…` draft is a supplementary M1 security reference, not canonical TDOC-11. This corrects the list in the G2 package §1.
- Legal, tax, provider and independent-review items remain unresolved. Nothing here is legal advice or test evidence.

## 19. Owner decisions on CON-01, CON-02 and security notifications — 2026-12-27

The Owner answered yes to the three recommendations put to them in chat. This is not a G2 authorization.

| ID | Decision |
|---|---|
| CON-01 | If a permission override's scope cannot be evaluated, the request is denied. |
| CON-02 | Owner protection stays: an ordinary DENY override does not block the Owner. |
| F-07 | M1 records essential security notification events in the outbox. Delivery comes later. |

## 20. Owner decisions restated for RECON-03 — 2026-12-29

**Recorded by:** Claude, from the Owner's task instruction WIF-M1-SEMANTIC-RECONCILIATION-03. Not a G2 authorization.

| ID | Decision | Relation to §19 |
|---|---|---|
| CON-01 | If permission or resource scope cannot be determined or validated, DENY. Never infer, broaden or substitute a scope. | Same, wider wording |
| CON-02 | An ordinary DENY cannot lock out a properly authenticated and independently approved Owner. No universal bypass; authentication, approved factor, session validation, audit and other safeguards stay. | Same, with conditions (TDOC-03 A.8.1) |
| F-07 | M1 security notifications are persisted through the outbox and delivered asynchronously, with retry and idempotency. Delivery failure does not reverse or block the security action. Auditability is kept. | **Supersedes** "delivery comes later" |

Note for the Owner: F-07 puts a worker and an email provider inside M1. Recording it is not an approval of any provider or a change to other scope.

Also in RECON-03: several earlier delegated defaults under §18 deferred or removed requirements that approved PRDs place in the MVP. Those rows were corrected or reopened. §18 did not authorize scope changes; any statement there that content comes before community or that features are deferred is build order only.

---

## 21. Owner decisions on MVP scope, report statuses and the Collection limit — 2026-12-29

**Recorded by:** Claude, from the Owner's task instruction. Not a G2 authorization.

1. Profiles and Collections, challenges and events, reputation and awards, creator analytics, and sharing and SEO all stay in MVP scope, mapped to existing TDOCs; no new canonical TDOC. Mapping chosen by Claude: TDOC-04 §19, TDOC-07 §23, TDOC-11 §24, TDOC-08 §21. Closes GAP-04. M1 scope is unchanged.
2. Report statuses are Submitted, Under Review, Action Taken, No Violation Found, Closed. Closes CON-03.
3. Basic users may create at most 2 Collections within any 3 consecutive calendar days, not a rolling 72-hour window. Closes GAP-05 as to the rate. GAP-05 also overlooked CR-001 (maximum 5), which is kept.

**Open questions for the Owner:** Q1–Q6 in `M1_SEMANTIC_GAP_REGISTER.md`.

## 22. G2 authorization for M1 Foundation — 2026-12-29

**Recorded by:** Claude, from the Owner's official development handoff of 2026-12-29. Sections 16 and 17 above stay as history.

The Owner's statement: "I approve section 6 of M1_G2_AUTHORIZATION_PACKAGE.md at commit ad6352ca8c6b956e4471b5fc559f154b5b30703b and authorize G2 for M1 Foundation."

- Approved commit `ad6352c`; CI run 52521117583 on that commit: `checks` and `end-to-end` success (read from the GitHub API on 2026-12-29).
- Effect: ends the hold recorded in §17. M1 Foundation is built from zero per TDOC-13 §20 on a dedicated branch. Existing code is reference only.
- Scope: the §6 list in `M1_G2_AUTHORIZATION_PACKAGE.md`. Not authorized: G3, merge into `main`, merging pull requests, deployment, production migrations, work outside M1, TDOC-04–11 and the rest of TDOC-12.
- The open items accepted in package §6 stay open. Hosted Supabase compatibility is the third sequence step (M1-SEQ-03); a blocker there that needs a product, security or infrastructure decision stops the work for Owner disposition.
- Later commits that record this authorization are record updates; the Owner approved only the SHA above.

## 23. Hosted Supabase probe deferred; HTTP security baseline placed — 2026-12-30

**Recorded by:** Claude, from the Owner's instruction of 2026-12-30. Owner's decision: hosted Supabase compatibility testing is deferred until the application is sufficiently implemented for meaningful end-to-end validation. No hosted project is to be requested now, and no hosted or production resource is created, connected to or changed.

**1. M1-DEP-01 is DEFERRED** (not passed, not waived). This departs from TDOC-14 §19.4 ("Before: first development task") and from the package §6 acceptance ("first task, M1-SEQ-03"); the Owner's decision supersedes both. Reason: a hosted probe run now could test only account creation and settings, not the real sign-up, MFA and governance flows that do not exist yet.

**Conditions to resume (proposed by Claude; the Owner may change them):**
- M1-SEQ-08 is finished and its flows pass in CI against the local stack.
- The Owner provides a separate non-production hosted Supabase project (M1-DEP-01) and, for delivery tests, the email provider (M1-DEP-02).
- The local probe (`npm run probe:local`) is extended to the real flows and run against the hosted project with synthetic accounts, and the results are recorded in `M1_FOUNDATION_BUILD_LOG.md`.
- Proposed deadline: complete, or explicitly accept as open, before the G3 request (M1-SEQ-10). Claude will not claim hosted compatibility without that run.

**2. SEQ-03 exit check, evaluated.** TDOC-13 §20.1 requires "results recorded; blockers decided by Owner". Local results are recorded (build log). Hosted results do not exist. The Owner's deferral is the disposition of the hosted part. The original exit check is therefore **not met**; it is met only as amended by this section. No local blocker was found.

**3. Local checks completed.** The probe runs on the local stack in CI (`end-to-end` job): password length, confirmation, sign-in, TOTP and `aal2`/`amr`, and reads of the three auth tables as the local admin login. Result in CI run 52728656635: 17 passed, 0 failed, 1 observed. This proves nothing about hosted Supabase.

**4. HTTP security baseline (TDOC-14 §19.3) placement.** It had no named step in TDOC-13 §20.1. Decision, within the approved §19.3 text: **the response headers and the nonce CSP belong to M1-SEQ-02 (TDOC-14 §19) and were completed as a carry-over on 2026-12-30** (`src/proxy.ts`; unit and browser tests). `HttpOnly` and `SameSite=Lax` auth cookies belong to M1-SEQ-07, where cookies are first set. HSTS waits for domain readiness and is not built. TDOC-14 §19.3 carries the same note. No new feature or scope is added.

**5.** Unverified provider assumptions are listed in `M1_FOUNDATION_BUILD_LOG.md` and stay open until the hosted run.

## 24. M1-SEQ-04 implementation choices — 2026-12-30

**Recorded by:** Claude while implementing under G2 (§22). These read existing specifications; none is an Owner approval. The Owner may change them.

| ID | Gap | Choice and source |
|---|---|---|
| S4-01 | §18.5 lists no rule for the status of a new profile; TDOC-03 §4.3 lists only “No account → PENDING_VERIFICATION” | Any other initial status is refused by the existing insert trigger |
| S4-02 | TDOC-03 §13.3 says the Owner cannot be suspended or locked out; TDOC-02 §18 names no mechanism | The transition trigger keeps the Owner `ACTIVE`, including refusing deletion requests until a succession procedure exists |
| S4-03 | §18.5 names `overrides_protect_owner` without its rule | It refuses an unrevoked DENY for the current Owner. Older DENY rows stay and are ignored by the policy (§19, M1-SEQ-06) |
| S4-04 | §18.6 says the profile takes a trimmed user display name but names no metadata key | `display_name` |
| S4-05 | §18.3 does not say who sets `db_txid` | The `audit_chain` trigger, so a writer cannot forge it |

Open findings, specification followed unchanged:

| ID | Finding | Close before |
|---|---|---|
| S4-06 | §18.4 gives `service_role` delete and truncate on history tables; the audit-required triggers do not cover delete. The application does not use that role | M1-SEQ-10 security review |
| S4-07 | The audit-required triggers accept any audit record from the same transaction, not one matching the change | M1-SEQ-05 design |
| S4-08 | Owner sign-off of foreign-key actions is still open (§18.3) | G3 |

## 25. M1-SEQ-05 implementation choices — 2026-12-30

**Recorded by:** Claude while implementing under G2 (§22). Not an Owner approval.

| ID | Gap | Choice |
|---|---|---|
| S5-01 | TDOC-12 §21.4 lists event names without shapes | One strict shape per event in `src/lib/audit/events.ts`; SEQ-07 and 08 may extend them by changing that file and its tests |
| S5-02 | RFC 8785 number handling after jsonb storage | Audit values allow safe integers only |
| S5-03 | TypeScript command-line scripts | Run directly by Node, so the minimum is 22.18; `zod` 4.6.7 added; `postgres` is now a runtime dependency |
| S4-07 | Closed | Migration `20261230000005`: the record must be successful, about the same account and, for roles, overrides and approvals, of a matching kind |

## 26. SEQ-05 exit verification — audit binding tightened (2026-12-30)

**Recorded by:** Claude. An engineering correction inside SEQ-05, not an Owner decision; the Owner can reverse it.

- Finding: at `c303c3a` a ban committed with an "account activated" record, an `ADMIN` grant with a record naming `MODERATOR`, and `service_role` could delete a `DENY` override with no record.
- Correction: migration `20261230000006` binds records to the changed values and forbids deleting or rewriting access history.
- Consequence: restrict, suspend, ban, reactivate and deletion changes are refused until audit events for them are defined. M1 has no interface operation that makes them (TDOC-12 §21). The phase that adds one must add its event.
- Consequence for SEQ-08: the role and override functions must record the same values they write, with millisecond expiry times.

## 27. SEQ-05 exit verification, second pass (2026-12-30)

**Recorded by:** Claude. Engineering corrections inside SEQ-05; the Owner can reverse them.

- At `b2ab412`: an activated profile could be deleted and recreated as pending with no record (which would reset a ban); who granted access, when and why could be rewritten; one record could cover two identical override rows.
- Correction: migration `20261230000007`. An activated profile cannot be deleted; only the revocation of a history row can be written, once; one live override of each kind.
- Correction to §26: millisecond expiry precision is not enforced and is not required. The record must equal the stored value exactly.

## 28. M1-SEQ-06 implementation choices — 2026-12-30

**Recorded by:** Claude while implementing under G2 (§22). None is an Owner approval. The Owner may change them.

| ID | Gap | Choice |
|---|---|---|
| S6-01 | TDOC-02 §18.6 uses “elevated” without defining it | A code is elevated when it is in none of the Moderator, Content Editor or Registered User baselines |
| S6-02 | TDOC-02 §18.6 omits Owner and Admin grants without trusted MFA; M1-AC-07 says they hold no staff permission | Without trusted MFA an Owner or Admin keeps only Registered User and public permissions, including when also holding another team role |
| S6-03 | `role_permissions` changes are not audited | A database grant counts only if the frozen M1 baseline (A.9 item 08) also has it: the database can narrow a role, not widen it |
| S6-04 | M1 has no record of what a restriction covers (A.2: unknown scope fails closed) | `RESTRICTED` keeps public reads, own export and own deletion request only |
| S6-05 | No permission code covers cancelling or confirming a deletion (§25.2) | Denied until the deletion workflow defines it |
| S6-06 | §14 does not say which codes are sensitive | `roles.assign`, `roles.modify`, `roles.revoke`, `permissions.grant`, `permissions.revoke`, `users.ban`, `settings.manage`, `billing.manage`, `refunds.manage`; bulk `users.export`, `users.delete`, `analytics.export` |

**Open, needs an Owner decision (S6-07).** TDOC-03 §12.2 and M1-AC-11 allow `content.review` and `content.publish` to a Content Editor through an explicit scoped grant. TDOC-02 §18.6 refuses an elevated `ALLOW` to a non-Admin, and A.8.1 says M1 overrides have no scope. Until decided, a Content Editor cannot be given either code (fail closed). Close before M1-SEQ-08, which builds `set_override`.

**Not covered by the policy.** Assigned editorial or moderation scope, visibility and content lifecycle (§13.5) must be enforced by the feature that owns the record.

## 29. M1-SEQ-07 implementation choices — 2026-12-30

**Recorded by:** Claude while implementing under G2 (§22). None is an Owner approval. The Owner may change them.

| ID | Gap | Choice |
|---|---|---|
| S7-01 | TDOC-12 §21 does not split its surface between SEQ-07 and 08 | SEQ-07 builds `signUp`, `confirmEmail`, `signIn`, `signOut`, `/sign-up`, `/sign-in`, `/auth/confirm`, a read-only `/account` and `activate_account()`. `GET /api/v1/me`, `my_authorization_context()`, `/mfa` and `/account/security` are SEQ-08 |
| S7-02 | TDOC-03 §5.1 does not say whether confirming signs the visitor in | It does not. The session made by the token check is ended and the visitor signs in |
| S7-03 | Activation can fail after the provider has used the token | The next successful sign-in runs `activate_account()` again. It activates only a pending account with a confirmed email |
| S7-04 | TDOC-03 A.2 allows a controlled resend; §21.3 has no action for it | Signing up again for an unconfirmed address makes the provider resend, at most once a minute. No new action |
| S7-05 | The provider's per-address resend limit would reveal an unconfirmed registration | `over_email_send_rate_limit` gives the normal “check your email” answer. A project-wide email limit therefore also gives it |
| S7-06 | No password maximum unit for multibyte text | Minimum 15 characters; maximum 72 bytes (the provider's hashing limit) |
| S7-08 | No list of supported test settings | The **local** stack allows 150 sign-up and sign-in requests per 5 minutes. Hosted limits are not changed and not tested |

**S7-07: registration before the address owner. Risk accepted and deferred by the Owner; unresolved (§30).** The text below is the record as raised. A second sign-up for an unconfirmed address re-sends the confirmation but keeps the first password (provider behaviour; `tests/e2e/auth.spec.ts`). Someone can register another person's address with a password they know; if that person then confirms, the first registrant can sign in. The confirmation page and email say to confirm only an account you just created, which does not remove the risk. Options: (a) ask for the password on `/auth/confirm` before confirming (changes §21.2); (b) build password reset, which TDOC-12 §21.6 excludes from M1, so the address owner can take the account back; (c) expire unconfirmed accounts (TD03-OPEN-03, and needs privileged deletion); (d) accept for M1. Recommended: (a). Close before real users.

**Not covered.** No sign-in security events are recorded: TDOC-12 §21.4 defines none (TDOC-03 §16.3 lists them). The application adds no rate limit of its own.

## 30. Owner decision on S7-07: pre-registration account takeover — 2026-12-30

**Recorded by:** Claude, from the Owner's instruction of 2026-12-30. The Owner chose “Option 3: Accept and defer the risk for now” (of the three choices put to the Owner in chat; it is option (d) in §29).

**Status: ACCEPTED FOR NOW, UNRESOLVED security risk. It is not fixed or closed.** This replaces “Close before real users” in §29 with the reassessment gates below.

**Risk.** Someone registers another person's email address first, with a password they know. A later sign-up by the address owner re-sends the confirmation but keeps the first password (provider behaviour).

**Impact.** If the address owner confirms, the account becomes `ACTIVE` with the first registrant's password. The first registrant can then sign in to an account bound to the victim's address and see or change whatever that account allows. The address owner cannot sign in with the password they chose, and M1 has no password reset to take the account back.

**Current mitigation and its limits.** The confirmation page and email say to confirm only an account you just created. This depends on the person reading and following it, and someone who has just tried to sign up will reasonably believe the account is theirs. It is a warning, not a control. Unconfirmed accounts do not expire (TD03-OPEN-03). The behaviour is shown by `tests/e2e/auth.spec.ts`, “a repeated unconfirmed sign-up keeps the first password”.

**Conditions set by the Owner**

1. The confirmation flow stays unchanged.
2. Password reset is not added to M1 by this decision.
3. **Mandatory reassessment before any real-user access.**
4. **Mandatory reassessment before G3 and before production approval.**
5. This is not approval to merge into `main`, to deploy, or to access production resources.

No implementation change is authorized by this decision.

## 31. S6-07 decided — 2026-12-30

**OWNER-APPROVED.** Closes the S6-07 question in §28.

> S6-07: In M1, `content.review` and `content.publish` are elevated permissions. Content Editor gets neither by default, and an account without the Admin role cannot receive them. The Owner may grant both, as individual global ALLOW overrides, to a designated Admin account with an approved MFA factor. Explicit DENY wins. The account may not review or publish its own work. This decision grants nothing to any account.

- Not included: `content.read_restricted`, `content.unpublish` or any other permission.
- To build: role assignment, factor approval, trusted-MFA and override functions (M1-SEQ-08).
- To enforce in the content workflow: no review or publication of the account's own work. `authorize()` does not check this.
- When removing the Admin role from such an account, revoke both overrides too.
- Any new Admin permission or Admin-only feature must be checked against this account.
