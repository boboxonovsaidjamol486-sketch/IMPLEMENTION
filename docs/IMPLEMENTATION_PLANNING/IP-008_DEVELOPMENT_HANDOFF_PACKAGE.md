# IP-008 — Development Handoff Package

**Project:** WHAT IF LAB  
**Document ID:** IP-008  
**Version:** Working Draft 0.4  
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

**END — IP-008 WORKING DRAFT 0.4 — DOCUMENTATION/READINESS TASK PREPARED; M1 IMPLEMENTATION NOT AUTHORIZED**
