# IP-008 — Development Handoff Package

**Project:** WHAT IF LAB  
**Document ID:** IP-008  
**Version:** Working Draft 0.6  
**Status:** HANDOFF PACKAGE PREPARED — DOCUMENTATION/READINESS TASK ONLY; M1 IMPLEMENTATION NOT AUTHORIZED  
**Target recipient:** Claude development agent  
**Repository:** `boboxonovsaidjamol486-sketch/IMPLEMENTION`  
**Working branch at package preparation:** `docs/ar-01-schema-union`  
**Authority:** CR-037; OD-01–OD-08; IP-001–IP-007; canonical TDOC-01–14; DESIGN_SYSTEM; CLAUDE_PROJECT_RULES

---

## 1. Purpose and handoff status

This package is the controlled entry point for assigning a development task to Claude. It consolidates the approved scope, source precedence, dependencies, responsibilities, GitHub workflow, quality gates and execution boundaries.

**This draft is not itself an instruction to begin coding.** The final Owner Review must verify this package and explicitly state:
- the exact workstream/task being handed off;
- the target branch and starting commit;
- the applicable stage-gate authorization;
- permitted actions and deliverables.

If G2 has not been explicitly passed for M1, Claude may perform only the authorized planning, documentation review and readiness work. It must not begin M1 implementation. Later-phase implementation requires its relevant TDOCs to be approved under OD-07.

## 2. Authoritative source precedence

Claude must apply the following precedence:

1. Explicit, recorded Owner decisions and approved change records.
2. CR-037 approved PRD baseline and its approved clarifications.
3. Approved PRD requirements and consistency decisions.
4. Owner Decision Register OD-01–OD-08.
5. Approved canonical TDOCs for the relevant implementation phase.
6. DESIGN_SYSTEM and CLAUDE_PROJECT_RULES.
7. IP-001–IP-008 planning documents.
8. Technical readiness, gap, risk and traceability registers.
9. Preserved historical source drafts, used for traceability and not as authority where superseded by an approved canonical document.
10. Chat messages and informal notes only where explicitly confirmed as Owner decisions and recorded in the project decision system.

If sources conflict, stop the affected work, identify the conflict and request/record Owner resolution. Do not silently choose a convenient interpretation.

## 3. Product and architecture invariants

- WHAT IF LAB is an English-first, international, multidisciplinary discovery and community platform.
- Discover is the primary product entry point with editorial/Lab-original prominence and a balanced mix.
- Initial curated content target: approximately 200–300 manually prepared entries; human editorial authority remains in control.
- Stored content types: `TOPIC`, `CONNECTION`, `WHAT_IF`; origin is separate: `LAB_ORIGINAL`, `COMMUNITY`.
- Unexpected Connections is a qualifying CONNECTION grouping, not a fourth stored content type.
- Canonical account status and role/permission semantics belong to TDOC-03.
- Initial architecture is a modular monolith with PostgreSQL-first relationships.
- No user-uploaded avatar images, stickers or general community media uploads in the initial scope.
- Basic/Pro billing must not auto-renew; each purchase is user-initiated.
- Warm ochre/mustard and white/cream design direction; typography per OD-05: Playfair Display headings, Roboto UI, Roboto Slab accent.
- Security, privacy, accessibility, auditability and moderation are baseline requirements.

## 4. M1 boundary and stage-gate control

M1 Foundation includes only:
1. Architecture.
2. Database.
3. Authentication.
4. Security.
5. Design System.

Gate rules:
- G1: Design Start evidence and review.
- G2: M1 specifications approved, testable acceptance criteria, consistent DB/auth/security contracts, environment and synthetic-data plan, CI checks and external dependencies validated, explicit Owner authorization.
- G3: mandatory tests, RLS/auth verification, security review, performance/accessibility and recovery evidence as applicable, defect disposition, measured navigation baseline and Owner-approved budgets, explicit Owner acceptance.

A document's existence, a GitHub commit or a chat instruction does not pass a gate.

## 5. Required inputs before a task begins

The handoff record must pin exact versions/commit SHAs for:
- CR-037 and applicable PRD requirements;
- relevant approved TDOCs;
- relevant Owner decisions;
- applicable IP planning documents;
- current branch and starting commit;
- test/environment instructions and allowed provider sandbox references.

Do not rely on moving branch names alone where reproducibility requires an immutable commit SHA.

## 6. Allowed and prohibited actions

### Allowed only when within the explicit task authorization

- Inspect repository files and report findings.
- Draft or update documentation on the authorized working branch.
- Implement only approved requirements after the relevant gate is passed.
- Add tests and non-production fixtures.
- Run approved local/CI/Staging checks.
- Create a pull request for review when requested by the Owner.
- Report exact files changed, commits, tests, limitations and open decisions.

### Prohibited unless separately authorized

- Editing CR-037 or approved PRD baseline.
- Changing `main`, force-pushing shared branches, merging or releasing.
- Starting implementation before explicit G2.
- Changing production data, schema, secrets, provider settings, DNS, infrastructure or deployments.
- Enabling payment processing or real-user billing.
- Using production personal data in development/test environments without approved controls.
- Inventing Owner decisions, legal conclusions, provider entitlements, staffing assignments or test results.
- Closing security/privacy findings without required evidence.
- Treating draft documents as approved specifications.
- Exposing secrets, credentials, tokens or private user data in prompts, logs or commits.

## 7. Execution protocol

For each assigned task Claude must:

1. Read this handoff package and CLAUDE_PROJECT_RULES.
2. Verify repository, branch and starting commit.
3. Fetch relevant authoritative source documents and current statuses.
4. Confirm the task is within approved scope and gate authorization.
5. Identify dependencies, risks and acceptance criteria before editing.
6. Make the smallest coherent change on the authorized branch.
7. Run applicable validation and record exact commands/results.
8. Re-fetch changed files and verify remote content.
9. Update traceability/readiness records where required.
10. Report completion, evidence, unresolved items and any actions not performed.

If an instruction conflicts with a higher-authority source or exceeds authorization, stop that portion and escalate.

## 8. Required task handoff record

Every actual development assignment must append or link a task-specific record containing:

- Task ID and title.
- Owner-authorized scope and non-goals.
- Target milestone/phase and gate status.
- Repository, branch and starting commit SHA.
- Exact source documents and versions.
- Required output files/code areas.
- Acceptance criteria and test evidence.
- Allowed tools/environments.
- Prohibited actions and escalation triggers.
- Reviewer and Owner acceptance path.

This package is reusable governance; it does not itself identify a specific code task.

## 9. Final Owner Review checklist

- [ ] IP-001–IP-007 reviewed and accepted or returned with comments.
- [ ] Scope, dependency order, roadmap and release plan agree.
- [ ] Responsibility assignments are accurate; unassigned roles remain explicit.
- [ ] GitHub workflow is approved and does not imply settings already configured.
- [ ] Definition of Done and gate criteria are testable.
- [ ] Canonical TDOC inventory and source traceability are reconciled.
- [ ] Applicable TDOCs are approved for the exact implementation phase.
- [ ] G1/G2/G3 status is verified from evidence; no gate is inferred.
- [ ] Repository, branch and starting commit are freshly verified.
- [ ] Actual first development task and permitted actions are stated.
- [ ] No unresolved Critical/High security blocker is hidden or waived.
- [ ] Owner explicitly authorizes the handoff and records the decision.

## 10. Handoff decision record

**Current status:** NOT HANDED OFF.

Required final record:
- Owner decision: OPEN.
- Handoff recipient: Claude development agent.
- Assigned task: OPEN.
- Authorized phase/gate: OPEN.
- Repository/branch/commit pin: must be refreshed immediately before handoff.
- Review date and approval reference: OPEN.

Only after the checklist is reviewed and the Owner decision is recorded may this package be marked HANDED OFF.

## 11. Traceability

- IP-001: MVP scope and exclusions.
- IP-002: dependencies and implementation order.
- IP-003: roadmap.
- IP-004: release plan.
- IP-005: roles and responsibilities.
- IP-006: GitHub Projects/Issues workflow.
- IP-007: Definition of Done and quality gates.
- CLAUDE_PROJECT_RULES: operational instructions and safety boundaries.
- TDOC-13/14: testing, deployment and recovery.
- OD-07/OD-08: phase-gated approval and M1 Foundation scope.

## 12. Preliminary cross-document review — 2026-12-21

A documentation-level pre-review was performed against the current Owner Decision Register, CR-037 and TR-003. The following consistency corrections were applied to the planning set:

1. Feedback and Support was explicitly represented in the MVP capability map because CR-037 lists it in the MVP scope. Its detailed workflow, permissions and operational ownership remain subject to the relevant specification and Owner review.
2. Search delivery was clarified as staged: M2 provides the basic search slice required for core discovery; M4 completes the broader global search and filter capability.
3. Feedback/Support operational ownership is explicitly unassigned in IP-005 rather than assumed.

### Additional consistency corrections recorded

4. The Security Configuration Register numbering was normalized: its original Sections 1–5 are preserved, SEC-01–SEC-18 occupy Sections 6–23, and the consolidated disposition is Section 24. Audit and reconciliation references were updated.
5. The privacy/security audit now records semantic inspection of all 38 tracked issue IDs (PRIV-01–PRIV-20 and SEC-01–SEC-18). All remain PARTIAL/OPEN; this does not claim exhaustive paragraph-by-paragraph source reconciliation or implementation closure.
6. TDOC-02 structure was corrected, its sections 1–14 verified in order, and its working version advanced to 0.2.

### Remaining pre-handoff blockers

- The 14 canonical TDOC IDs, subjects and current paths are present and structurally verified. All 38 tracked privacy/security issue IDs have received semantic inspection, but every issue remains PARTIAL/OPEN; broader paragraph-by-paragraph source-clause reconciliation and requirement closure remain open in the reconciliation register.
- The current canonical TDOCs remain Draft / not approved for implementation.
- G1/G2/G3 passage has not been established by this documentation review.
- The first task-specific Claude assignment, scope, freshly pinned starting commit and authorized phase have not been recorded.
- Final Owner review and explicit handoff decision remain required.
- No repository setting, CI workflow, GitHub Project, environment, production service or provider capability was validated by this document review.

This review is a consistency pre-check, not Owner approval, technical verification, legal review, implementation authorization or handoff.


## 13. Task-specific Claude handoff — WIF-M1-READINESS-01

**Task status:** PREPARED FOR OWNER-INITIATED TRANSFER  
**Task title:** Close M1 documentation readiness and prepare the G2 evidence pack  
**Authorized work type:** Repository inspection, documentation reconciliation, consistency correction and readiness evidence only.  
**Implementation authorization:** NOT GRANTED. G2 remains NOT PASSED.

### 13.1 Repository pin

- Repository: `boboxonovsaidjamol486-sketch/IMPLEMENTION`
- Working branch: `docs/ar-01-schema-union`
- Starting commit: The exact branch HEAD SHA supplied with this handoff instruction by the Owner. Claude must verify that it matches before editing.
- Base branch: `main` — read-only; do not merge or modify.

### 13.2 Assigned scope

Claude must complete only the following work:

1. Close the canonical TDOC-01–TDOC-14 ID/subject/filename crosswalk against CR-037, TR-003 and the preserved source drafts. Preserve every historical source file.
2. Verify that `DESIGN_SYSTEM.md` and `CLAUDE_PROJECT_RULES.md` are present, correctly referenced and consistent with OD-01–OD-08.
3. Complete the remaining M1-relevant source-clause reconciliation for Architecture, Database, Authentication, Security and Design System. Record each clause as FULL, PARTIAL, GAP or NOT_APPLICABLE with destination, evidence and unresolved dependency.
4. Review the M1-relevant TDOCs for cross-document consistency, testable acceptance criteria, database/RLS/auth/security contract alignment and unresolved decisions.
5. Prepare a concise G2 evidence checklist that separates:
   - satisfied by repository evidence;
   - requires Owner decision/approval;
   - requires external provider, legal/privacy or operational evidence;
   - requires later implementation/testing.
6. Update IP-008 and the relevant readiness registers with exact file paths, versions, commit SHAs and verification results.

### 13.3 Explicit non-goals and prohibitions

- Do not write, modify or generate application code, SQL migrations, schema changes, RLS policies or production configuration.
- Do not claim G1, G2 or G3 has passed.
- Do not approve TDOCs on the Owner's behalf or close Owner-only decisions.
- Do not invent legal, provider, staffing, security or test evidence.
- Do not edit CR-037 or the approved PRD baseline.
- Do not modify `main`, create a PR, merge, release, deploy, activate providers or change secrets/settings.
- Do not delete, rename or retire historical source drafts.

### 13.4 Acceptance criteria

The task is complete when:

- The 14 canonical TDOC paths and subjects have one unambiguous, evidence-backed crosswalk.
- M1 source clauses have a complete clause-level disposition; any PARTIAL/GAP is explicitly listed with owner/dependency and does not disappear into a summary.
- M1 documents agree on architecture, data model, identity/account lifecycle, authorization/RLS, security controls, design tokens and gate criteria.
- The G2 evidence pack clearly distinguishes verified facts from items that still require Owner approval or external evidence.
- Every modified file is re-fetched from the remote branch and its SHA recorded.
- A concise report identifies exactly what is ready, what remains blocked, and the next Owner decision—without starting implementation.

### 13.5 Handoff boundary

This task is a real, bounded documentation/readiness assignment. It is not an M1 coding assignment. After this task is accepted, the Owner may review the evidence and separately decide whether to authorize G2 and issue an implementation task.

## 14. WIF-M1-READINESS-01 results — 2026-12-22

- Start commit reviewed: `ddee3583a0092e5d0dd254647ec95f590048dc1e`.
- Owner decision register: D1–D5 were already recorded in `M1_PREPARATION_DECISION_REGISTER.md`; all five were verified as OWNER-APPROVED. No duplicate decision entries were created.
- Requirement-level reconciliation created at `docs/TECHNICAL_READINESS/M1_SOURCE_CLAUSE_RECONCILIATION.md`: 67 requirement IDs; refined disposition totals FULL 30, PARTIAL 30, GAP 0, NOT_APPLICABLE 7. S-basis rows and paragraph-level coverage limitations remain explicit.
- Legal policy tracking register created at `docs/TECHNICAL_READINESS/LEGAL_POLICY_READINESS_REGISTER.md`; legal wording, jurisdiction and legal approval remain OPEN.
- TDOC-03 advanced to Working Draft 0.3; D1 and D2 were applied, and role-change email notification was made mandatory under ROLE-007.
- TDOC-02 advanced to Working Draft 0.3; audit prior/result value fields and proposed outbox/job idempotency keys were added. Uniqueness scope remains OPEN.
- DESIGN_SYSTEM advanced to Working Draft 0.2; D5, Sepia reading mode and adjustable text size were incorporated.
- TDOC-07 advanced to Working Draft 0.2; copyright notice/takedown/counter-notice workflow boundary added at §13.5 under D3. Legal parameters remain OPEN.
- TDOC-13 advanced to Working Draft 0.2; D4's non-security exception boundary was recorded. Critical/High security issues remain non-waivable.
- CLAUDE_PROJECT_RULES advanced to Working Draft 0.2; approved PRD requirements now rank above unapproved draft TDOCs, and the MFA rule aligns with D1.
- Inventory reconciliation register updated with this pass and verified file blob references.
- Remote verification: every file listed below was re-fetched from `docs/ar-01-schema-union` and its content/blob SHA checked.

| File | Verified blob SHA |
|---|---|
| `docs/TECHNICAL_READINESS/M1_PREPARATION_DECISION_REGISTER.md` | `68a7b15bea8d2c5907340990cbc040e175e574a6` |
| `docs/TECHNICAL_READINESS/M1_SOURCE_CLAUSE_RECONCILIATION.md` | `f76da6dc8fc1f03d24e346b3a3838097af9838ae` |
| `docs/TECHNICAL_READINESS/LEGAL_POLICY_READINESS_REGISTER.md` | `96f50fbddefc27ed3e3945702de0ac7da5fcaaee` |
| `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` | `b8a7d624341e7bab1a3082444266a3e449947917` |
| `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md` | `135bb059a52a7c4a42e27e8a04d1e3b5d173d7a6` |
| `docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_SPECIFICATION.md` | `dcdc741dabaea16662ba2b36714beb6821449d5e` |
| `docs/TECHNICAL_DOCUMENTATION/13_TESTING_ACCEPTANCE_SPECIFICATION.md` | `b5d3d50f779f9339b4a015a4639bfc7e02439a83` |
| `docs/DESIGN_SYSTEM.md` | `c2a4c7702061ecc0b6dccbdcc9a0545b939e77b5` |
| `docs/CLAUDE_PROJECT_RULES.md` | `30aa91217573ad3444bad24412974f4ea4e7f1d4` |
| `docs/TECHNICAL_READINESS/M1_TDOC_INVENTORY_RECONCILIATION.md` | `0faf78064c047c93b5942b70c14cd53408685512` |

### 14.1 Remaining work and gate status

- The 67 dispositions are requirement-ID-level, not paragraph-level; PRD Sections 01 and 04–10 have no paragraph-level pass in this pass.
- Requirement-ID dispositions for 11.010, 11.011, 11.015, 11.016, TECH-007, TECH-016, TECH-017, TECH-018 and TECH-019 were refined after reading the relevant source/destination text; the revised totals are reflected in the reconciliation file.
- Remaining S-basis items are provisional until destination text and source wording are read and reconciled. Selected rows were upgraded to R only after full-text inspection of the relevant PRD and destination sections.
- 11.013 is now PARTIAL, not GAP: the required policy set is tracked, but actual policy texts and qualified legal approvals remain OPEN. D3 establishes placement only.
- TDOC-01 and all M1-relevant sections of TDOC-10, TDOC-12 and TDOC-14 still require full review and Owner approval; TDOC-02, TDOC-03, TDOC-13 and DESIGN_SYSTEM remain Draft and unapproved.
- Phase-1 table subset (O-01), retention-register accountable owner, provider capabilities, jurisdiction/age/consent review, processor/region/DPA evidence and other external dependencies remain open.
- No application code, migrations, RLS policies, production configuration, PR, merge, release or deployment were performed.
- `main` was not modified.
- G1/G2/G3 are not claimed as passed. G2 remains NOT PASSED; M1 implementation remains NOT AUTHORIZED.

This is a verified documentation/readiness progress update, not task acceptance or an implementation handoff.


## 15. Owner-authorized execution record — WIF-M1-READINESS-02

**Recorded:** 2026-12-22  
**Owner authorization:** Explicitly granted in the project conversation. The Owner authorized proceeding with the already-approved decisions and directed that routine confirmation requests stop.  
**Task tracker:** https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/issues/1  
**Task status:** OPEN — PRE-G2 READINESS EXECUTION  
**Authorized executor:** ChatGPT-assisted repository operations; Claude is not connected as an executable agent in this session.  
**Repository:** `boboxonovsaidjamol486-sketch/IMPLEMENTION`  
**Branch:** `docs/ar-01-schema-union`  
**Starting commit verified:** `6e8d529414d2ee8d727b31a2dae152d72d6ae89e`  
**Base branch:** `main` — read-only.

### 15.1 Authorized work

Proceed without repeated Owner confirmation on documentation/readiness work already within M1 and consistent with OD-01–OD-08 and D1–D5. Consolidate the remaining G2 tasks in the existing canonical documents and this handoff package. Keep proposals, verified facts, Owner-only decisions and external dependencies distinctly labelled.

### 15.2 Explicit boundaries

- This authorization is for pre-G2 readiness only; it does not declare G2 passed.
- No application implementation, executable SQL/migrations, production settings, secrets, DNS, provider-account changes, deployment, merge or edits to `main` are authorized.
- Do not invent legal review, provider-account entitlements, operational ownership, CI execution or test evidence.
- Security/privacy/legal blockers remain open until supported by appropriate evidence; they cannot be waived by a general approval.

### 15.3 Completion rule

The task tracker must show each item either completed with a verified repository/evidence reference or blocked with its exact external dependency. Update this existing package and the existing reconciliation/registers only where necessary. G2 may be recorded PASSED only when every IP-007 G2 criterion has verifiable evidence; otherwise retain NOT PASSED and report only the remaining blockers.

**END — IP-008 WORKING DRAFT 0.6 — OWNER-AUTHORIZED PRE-G2 READINESS TASK ACTIVE; G2 NOT PASSED; M1 IMPLEMENTATION NOT AUTHORIZED**
## 16. WIF-M1-READINESS-02 — consolidated G2 result

**Recorded:** 2026-12-22  
**Task status:** PRE-G2 DOCUMENTATION WORK COMPLETED TO THE EXTENT POSSIBLE; G2 NOT PASSED.  
**M1 implementation authorization:** NOT GRANTED.

### 16.1 Evidence produced

- TDOC-03 Appendix A: conservative scoped-override decision table, account-state/action matrix, 12-table RLS/operation matrix, trusted PostgreSQL identity-context proposal, planned AZ/RLS tests and M1 auth/audit/security-event/notification/consent/deletion flow trace.
- TDOC-02 §15: all 12 foundation tables retained provisionally; consent and policy-acknowledgement entity boundary; provider-neutral audit tamper-evidence proposal.
- TDOC-13 §19: M1 security/authorization/RLS/audit/outbox/consent test register. Every case is PLANNED / NOT RUN.
- TDOC-14 §18: CI/environment/provider evidence register, including the Vercel environment model and account-verification boundaries.
- DESIGN_SYSTEM §16: semantic color candidates, calculated contrast pairs and provisional non-color token scales.
- M1_SOURCE_CLAUSE_RECONCILIATION §11: one consolidated disposition of completed work and remaining blockers.

### 16.2 Items that are not approvals or completed verification

- The 12-table Phase-1 subset remains provisional; O-01 requires explicit Owner approval.
- Scoped DENY/ALLOW precedence and the expanded account-state matrix are recommendations pending Owner review.
- The cryptographic audit design is a proposal; no key service, signing key, independent anchor or rotation process has been configured.
- Design tokens remain proposed; rendered component/theme checks and manual accessibility review have not been run.
- CI requirements are defined, but actual GitHub Actions workflows and required branch-protection checks have not been verified.
- Development/Staging resources, synthetic accounts and provider sandboxes have not been inspected.
- Supabase, Vercel and Cloudflare public documentation has been checked; actual account plans, settings, regions, secrets, DNS, origin protection, backup entitlements and DPAs remain unverified.
- Legal/privacy review, age/jurisdiction rules, consent purposes/legal bases, policy texts, retention durations and processor agreements remain external blockers.
- No test execution, implementation, SQL migration, deployment, merge or main-branch change is claimed.

### 16.3 G2 gate result

IP-007 §8 requires approved M1 specifications, consistent DB/RLS/Auth/security contracts, testable acceptance criteria, defined test environment and synthetic data, agreed mandatory CI checks, planned critical security coverage, validated external dependencies and explicit Owner G2 authorization.

Documentation and proposed contracts have advanced, but several required approvals and operational/provider/legal evidence items remain open. Therefore:

**G2: NOT PASSED.**  
**M1 implementation: NOT AUTHORIZED.**  
**Next step:** close the Owner decisions and external evidence listed in M1_SOURCE_CLAUSE_RECONCILIATION §11, then perform a fresh IP-007 gate review. Do not begin coding based solely on this documentation update.

**END — IP-008 WIF-M1-READINESS-02 RESULT**


## 17. Owner standing authorization and current decision closure — 2026-12-22

The Product Owner has explicitly directed that routine and recommended decisions within the already approved M1 Foundation scope be treated as automatically approved, without repeated per-item confirmation.

The following are now recorded as Owner-approved M1 specification decisions:
- O-01: all 12 TDOC-02 §3 foundation entities are included in the M1 logical schema scope (M1 Preparation Decision Register §9).
- TDOC-03 Appendix A.8: conservative deny-first scoped permission override precedence.
- TDOC-03 Appendix A.8: trusted Supabase Auth identity-context architecture baseline.
- Account-state defaults: follow canonical TDOC-04 and apply cumulative restrictions conservatively; legal/privacy edge cases remain subject to qualified review.

Older progress entries in this package that describe O-01 or the TDOC-03 matrices as awaiting Owner approval are historical snapshots and are superseded by the later decision records above.

The standing authorization does not permit production deployment, spending, legal commitments, public publishing, real-user data deletion, merging to `main`, production provider/account setting changes, or implementation outside the approved M1 scope without the applicable separate authorization.

**Gate result remains unchanged:** G2 NOT PASSED; M1 implementation NOT AUTHORIZED. Operational CI, branch protection, test execution, provider/account configuration, external legal/privacy review, and formal review of the complete M1 specification package remain to be evidenced before handoff/implementation start.

**END — OWNER AUTHORIZATION UPDATE**

## 18. WIF-M1-READINESS-04/05 — handoff status refresh

**Recorded:** 2026-12-22  
**Verified working branch:** `docs/ar-01-schema-union`

This section supersedes earlier progress snapshots in this package wherever they describe O-01, scoped-override precedence, the account-state baseline or the feature permission crosswalk as awaiting routine Owner approval.

### 18.1 Owner-approved M1 specification decisions

- The M1 logical schema scope includes all 12 TDOC-02 §3 foundation entities (Decision Register §9). This does not authorize production migration execution.
- TDOC-03 Appendix A.8 is the accepted M1 baseline for deny-first scoped override precedence, conservative account-state behavior and trusted Supabase Auth identity context.
- The standing Owner instruction automatically approves routine/recommended decisions within the approved M1 Foundation scope. It does not waive technical evidence or the G2 gate.
- TDOC-03 §25 now contains the feature-to-permission crosswalk. Existing catalog identifiers are mapped to content, editorial, community/moderation, account lifecycle, role governance, settings, audit, analytics, finance/billing, integrations and background-job operations. Unmapped operations fail closed; future-phase missing permission identifiers are explicitly listed.
- The canonical 14 TDOC paths and nine preserved source drafts are enumerated in M1_TDOC_INVENTORY_RECONCILIATION.md §59. Historical source drafts remain preserved.

### 18.2 Verified repository controls

At the inspected repository revision:
- no `.github/` workflow directory exists;
- GitHub Actions returned zero workflow runs;
- the inspected candidate commit had zero check runs and zero status contexts;
- repository rulesets returned empty;
- `main` returned `protected=false`, with required status checks disabled/empty.

This is direct evidence that GitHub Actions CI and main-branch required-check protection are not configured/evidenced in the inspected repository. It does not exclude external CI. No workflow or repository setting was changed.

### 18.3 Current G2 blockers

1. Complete M1 specification QA, semantic source-clause traceability and internal-link normalization; document-by-document acceptance evidence is not complete.
2. Translate the authorization crosswalk into reviewed seed data, RLS policies and positive/negative tests in a controlled environment. No SQL or runtime test is claimed.
3. Establish and verify development/test environment, synthetic accounts/data and the agreed CI checks.
4. Verify actual Supabase, Vercel and Cloudflare project settings, account capabilities, secrets handling, backup/restore configuration and security boundaries through authorized account evidence.
5. Complete qualified legal/privacy review and assign operational owners for unresolved retention/security responsibilities.
6. Complete design component/theme and accessibility review with actual rendered evidence.
7. Re-run IP-007 §8 and record the formal G2 gate result.

**Current result:** G2 NOT PASSED. M1 implementation NOT AUTHORIZED. No production migration, application implementation, provider configuration, deployment, merge or `main` change is authorized by this document update.

**END — WIF-M1-READINESS-04/05 HANDOFF STATUS**

## 19. WIF-M1-READINESS-06 — targeted document integrity verification

The targeted M1 documentation audit is recorded in M1_SOURCE_CLAUSE_RECONCILIATION.md §15.

Verified corrections:
- TDOC-02 Working Draft 0.4: O-01 is CLOSED / OWNER-APPROVED for the 12-table logical M1 scope; no physical migration is authorized.
- TDOC-03 Working Draft 0.4: M1 authorization decision tables are Appendix A.1–A.8; canonical feature-to-permission crosswalk remains §25; the duplicate Section 23 numbering and premature END markers are corrected.
- TDOC-13 Working Draft 0.3: M1 planned security test register is §19, not §17; all cases remain NOT RUN.
- TDOC-14 Working Draft 0.2: environment/CI/provider evidence register is §18, not §15.
- Corrected cross-references are recorded in this handoff package, M1 reconciliation and TDOC-14.
- Permission identifier comparison: all identifiers in TDOC-03 §11 are represented in §25; no unknown permission identifier is used. This is catalog coverage only, not proof of seed/RLS/runtime enforcement.

The audit is targeted and does not close the broader source-clause semantic audit, external provider/legal evidence, test execution, CI setup or design accessibility verification.

**G2 remains NOT PASSED. M1 implementation remains NOT AUTHORIZED.** No code, SQL, migration, workflow, provider configuration, deployment, merge or `main` change was made.

**END — WIF-M1-READINESS-06 HANDOFF UPDATE**

### 19.1 Additional artifact checks

- TDOC-02 §9/§10 now consistently record O-01 as closed for logical scope; physical schema and migration remain gated.
- DESIGN_SYSTEM has one final END marker after its M1 addendum.
- CLAUDE_PROJECT_RULES metadata and final END marker both identify Working Draft 0.2.
- TDOC-01 / CLAUDE_PROJECT_RULES provider baselines and DESIGN_SYSTEM typography were spot-checked for consistency with the recorded Owner decisions.

These are documentation checks only, not provider-account verification or rendered accessibility evidence. The current repository tree is documentation-only: root entries are README.md and `docs`; no package manifest/lockfile, application source, test/E2E directory or repository-local workflow exists. Therefore, meaningful application build/test CI cannot be configured until the application scaffold and real commands are present. A documentation-only workflow would not satisfy TDOC-13's full M1 CI requirement.
