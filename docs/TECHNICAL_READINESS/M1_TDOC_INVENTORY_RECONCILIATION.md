# M1 TDOC Inventory and Numbering Reconciliation

**Project:** WHAT IF LAB  
**Document:** Working reconciliation register (no TDOC number assigned)  
**Version:** 0.1  
**Status:** DRAFT — evidence-based working proposal; not an implementation approval  
**Branch:** `docs/ar-01-schema-union`  
**Baseline commit reviewed:** `01960077690e4381bc46fcd1fca742a8cd71ac6d`  
**Prepared:** 2026-12-20

---

## 1. Purpose

This register reconciles the older TDOC numbering plan in TR-003 with the technical documents currently present on the M1 working branch and the Owner's accepted OD-04 scope (14 canonical TDOCs plus `DESIGN_SYSTEM` and `CLAUDE_PROJECT_RULES` as supplementary documents).

It is intended to prevent duplicate document IDs, incorrect filenames, accidental loss of requirements, and premature creation of additional TDOCs.

This register does **not** approve any technical specification for implementation and does not authorize changes to `main`.

## 2. Evidence and authority

### 2.1 Repository evidence

The following facts were verified against the working branch tree at baseline commit `01960077690e4381bc46fcd1fca742a8cd71ac6d`:

- `docs/TECHNICAL_DOCUMENTATION/` contains TDOC-style files numbered 02 through 11.
- The existing files 02 and 03 align broadly with TR-003's intended database and authentication subjects.
- Existing files 04 through 11 do not consistently match the subjects assigned to those numbers in TR-003.
- No files named `DESIGN_SYSTEM` or `CLAUDE_PROJECT_RULES` were found in the inspected repository tree.
- No M1 Preparation Decision Register file was found in the inspected repository tree. The Owner's OD-01–OD-08 decisions are therefore known from the decision discussion but are not yet represented by a checked-in decision register.

### 2.2 Source-document status

- **TR-003** is marked `OPEN — OWNER REVIEW REQUIRED`. Its inventory was based on the earlier `main` snapshot and described a migration plan, not a completed migration. Its numbering is useful evidence but must not be treated as an automatically approved current inventory.
- **TR-004** defines the documentation-integrity audit method; it does not approve a TDOC inventory.
- **TR-005** defines the audit execution checklist; its audit workstreams are not evidence that the audit has been completed.
- **CR-037** records the approved PRD baseline and states that technical documentation is the next phase, before coding. It is not a replacement for the detailed TDOC inventory.
- The Owner accepted OD-04 as 14 canonical TDOCs plus two supplementary documents. That scope decision does not, by itself, resolve the mismatch between the older TR-003 numbering and the files subsequently drafted on this branch.


### 2.3 PRD Section 12 package-list discrepancy

PRD Section 12 contains a separate “Final Documentation Package” list of ten named files: PRD, SYSTEM_ARCHITECTURE, DATABASE_SCHEMA, API_SPECIFICATION, DESIGN_SYSTEM, SECURITY_AND_PRIVACY, BILLING_AND_REFUNDS, TESTING_STRATEGY, IMPLEMENTATION_ROADMAP and CLAUDE_PROJECT_RULES. This is not the same inventory as CR-037's 14 technical specifications. Several items overlap or aggregate multiple canonical TDOC subjects (for example, SECURITY_AND_PRIVACY and SYSTEM_ARCHITECTURE), while some canonical TDOC subjects are not individually named in the ten-item list.

The current working interpretation is:

- CR-037's explicit 14-item technical-specification list is the canonical subject inventory for TDOC-01–TDOC-14.
- OD-04 fixes the controlled count at 14 canonical TDOCs plus DESIGN_SYSTEM and CLAUDE_PROJECT_RULES as supplementary documents.
- PRD Section 12's ten-item list remains a high-level package checklist. It must be reconciled by cross-reference, not treated as an alternative numbering system. In particular, SECURITY_AND_PRIVACY requirements must be traced across the relevant canonical TDOCs; IMPLEMENTATION_ROADMAP must be represented in the readiness/implementation planning records rather than silently substituted for a missing TDOC.

This is a documentation consistency finding. The underlying PRD text has not been edited in this reconciliation.

## 3. Finding

**Finding ID:** M1-TDOC-001  
**Severity:** HIGH — blocks reliable document numbering and complete-package verification  
**Status:** OPEN — reconciliation proposal prepared

The working branch currently uses TDOC numbers 04–11 for subject areas that differ from the corresponding TDOC-04–TDOC-11 subjects in TR-003. PRD Section 12 also contains a separate ten-item package checklist that must be cross-referenced to, but not confused with, the 14-item canonical TDOC inventory. Continuing to create TDOC-12 onward without reconciling these inventories would institutionalize competing document systems.

No existing file should be renamed, deleted, or silently reclassified until its content has been mapped and preserved.

## 4. Recommended 14-document canonical inventory

The following retains the 14 subject slots from TR-003 as the provisional canonical structure, while mapping the current working drafts into those slots by subject rather than by their present filename number.

| Canonical ID | Canonical subject | Current branch evidence | Recommended disposition |
|---|---|---|---|
| TDOC-01 | Technical Architecture | Canonical Draft created at `01_TECHNICAL_ARCHITECTURE_SPECIFICATION.md` from PRD Section 12 TECH-001–TECH-020 and CR-021–CR-036 | Retain canonical architecture Draft; stack/domain boundaries, modular-monolith rules, integration/security principles and M1 gates documented. Provider topology and implementation details remain open. |
| TDOC-02 | Database Schema | Current TDOC-02 | Retain as TDOC-02; reconcile naming and schema decisions before approval. |
| TDOC-03 | Authentication & Authorization | Current TDOC-03 plus current TDOC-04 Account Lifecycle | Consolidate account lifecycle flows into the canonical authentication specification; preserve source history. |
| TDOC-04 | Content Management | Canonical Draft created at `04_CONTENT_MANAGEMENT_SPECIFICATION.md` from current TDOC-06 plus workflow portions of current TDOC-05 | Retain canonical Draft; semantic verification and cross-reference normalization pending. Preserve both source drafts. |
| TDOC-05 | Knowledge Graph & What If | Canonical Draft created at `05_KNOWLEDGE_GRAPH_WHAT_IF_SPECIFICATION.md` from current TDOC-05 | Retain canonical Draft; semantic verification and cross-reference normalization pending. Preserve current source draft. |
| TDOC-06 | Billing & Entitlements | Canonical Draft created at `06_BILLING_ENTITLEMENT_SPECIFICATION.md` from PRD Section 09 BILL-001–BILL-015 and CR-003/007/009/014/015/028/033 | Retain billing/entitlement Draft; manual renewal, separate payment/refund/entitlement states and exact-time refund calculation are specified. Provider/legal/accounting decisions remain open. |
| TDOC-07 | Community Moderation | Canonical Draft created at `07_COMMUNITY_MODERATION_SPECIFICATION.md` from current TDOC-07 and current TDOC-08 | Retain canonical Draft with distinct interaction, reporting, case/action/restriction and appeal domains; semantic verification and link normalization pending. Preserve both sources. |
| TDOC-08 | Search & Recommendations | Canonical Draft created at `08_SEARCH_RECOMMENDATIONS_SPECIFICATION.md` from PRD Section 08 and cross-document contracts | Retain canonical Draft; search/recommendation coverage authored; notification requirements routed to TDOC-09; semantic verification pending. |
| TDOC-09 | Notifications & Background Jobs | Canonical Draft created at `09_NOTIFICATIONS_BACKGROUND_JOBS_SPECIFICATION.md` from current notification source plus CR-030/CR-035 contracts | Retain canonical Draft; notification delivery and shared background-job requirements consolidated; source preserved. |
| TDOC-10 | Storage & Media Security | Canonical Draft created at `10_STORAGE_MEDIA_SECURITY_SPECIFICATION.md`; current privacy and security drafts used as scoped inputs | Retain storage/media-specific Draft; broader privacy/security requirements are explicitly routed to other canonical TDOCs. Both source drafts remain preserved pending full traceability. |
| TDOC-11 | Admin & Team Dashboard | Canonical Draft created at `11_ADMIN_TEAM_DASHBOARD_SPECIFICATION.md` from PRD Section 10 OWN-001–OWN-018 | Retain canonical Draft; all 18 Owner Control Center requirements have destinations; domain logic remains owned by canonical module TDOCs. |
| TDOC-12 | API & Integration | Canonical Draft created at `12_API_INTEGRATION_SPECIFICATION.md` from PRD Section 12 TECH-004/006/007 and cross-domain contracts | Retain API conventions and integration Draft; exact endpoint inventory, error catalog, idempotency/rate-limit settings and provider-specific contracts remain open. |
| TDOC-13 | Testing & Acceptance | Canonical Draft created at `13_TESTING_ACCEPTANCE_SPECIFICATION.md` from PRD Section 12 TECH-016/017/020 and PRD Section 11 security requirements | Retain testing/acceptance Draft; test levels, security/RLS, performance, accessibility, CI, evidence and G1/G2/G3 gates documented. Tooling thresholds and execution evidence remain open. |
| TDOC-14 | Deployment, Backup & Recovery | Canonical Draft created at `14_DEPLOYMENT_BACKUP_RECOVERY_SPECIFICATION.md` from PRD Section 12 TECH-018/019/020, PRD Section 11 and CR-036 | Retain deployment/recovery Draft; environment separation, CI/CD, migrations, backups, restore, RPO/RTO targets and recovery reconciliation documented. Provider capabilities and operational execution remain open. |

### Important preservation rule

The current privacy and security drafts contain cross-cutting requirements. They must **not** be discarded merely because the provisional canonical list has no separately named Privacy TDOC or Security TDOC. Their requirements must be traced into the appropriate canonical specifications, and any requirement that cannot be placed without loss must remain an explicit open finding until resolved.

## 5. Current-to-canonical crosswalk

| Current filename / working number | Subject | Proposed canonical destination | Action |
|---|---|---|---|
| `02_DATABASE_SCHEMA_SPECIFICATION.md` | Database | TDOC-02 | Retain; later normalize title and cross-references. |
| `03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` | Authentication/authorization | TDOC-03 | Retain as core; merge relevant account lifecycle material. |
| `04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` | Account lifecycle | TDOC-03 | Merge by content; do not retain a competing canonical TDOC-04 number. |
| `05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md` | Content identity/versioning/relationships | TDOC-05 | Retain as core; move editorial lifecycle details to TDOC-04 where appropriate. |
| `06_CONTENT_LIFECYCLE_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md` | Content lifecycle/editorial workflow | TDOC-04 | Retain as source; normalize to canonical TDOC-04. |
| `07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md` | Moderation/appeals | TDOC-07 | Retain as core; integrate community interaction requirements. |
| `08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md` | Community interaction | TDOC-07 | Merge by content into TDOC-07, maintaining a distinct interaction subsection. |
| `09_NOTIFICATION_SYSTEM_SPECIFICATION.md` | Notifications/jobs | TDOC-09 | Retain as core. |
| `10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md` | Privacy/data lifecycle | Cross-cutting inputs to TDOC-03, TDOC-07, TDOC-10 and TDOC-14 | Preserve as source until requirement-level traceability confirms full incorporation. |
| `11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md` | Security architecture/threat model | Cross-cutting inputs to TDOC-01, TDOC-03, TDOC-07, TDOC-10, TDOC-12, TDOC-13 and TDOC-14 | Preserve as source until requirement-level traceability confirms full incorporation. |

## 6. Supplementary documents

The Owner's OD-04 scope identifies exactly two supplementary documents:

1. `DESIGN_SYSTEM` — created as `docs/DESIGN_SYSTEM.md`, Working Draft 0.1; visual tokens, typography, components, interaction and accessibility standards.
2. `CLAUDE_PROJECT_RULES` — created as `docs/CLAUDE_PROJECT_RULES.md`, Working Draft 0.1; project-specific operating constraints and engineering workflow rules for Claude.

These are supplementary and do not consume TDOC-01–TDOC-14 identifiers. Both files were absent at the baseline snapshot and have now been authored as separate controlled Drafts on the working branch. Neither is approved for implementation as of this update.

## 7. Required consistency actions

Before the documentation package can be considered complete:

1. Add the M1 Preparation Decision Register to the repository, recording OD-01 through OD-08 and their evidence/authority.
2. Record this provisional crosswalk in the controlled decision register or formally supersede it with the Owner-approved inventory.
3. Reconcile the OD-07 phase-gated documentation decision with CR-037's complete-documentation-package-before-implementation statement. Preserve the accepted phase-gating intent, but record the exact interpretation and approval trail before G2.
4. Perform requirement-level merging of current TDOC-04/06 and TDOC-07/08; preserve every requirement and source reference.
5. Trace every privacy and security requirement from current TDOC-10 and TDOC-11 into the canonical documents. Do not close the source drafts until traceability is evidenced.
6. Create the missing canonical documents only after the mapping is stable.
7. Update README and all internal links after canonical paths are established.
8. Re-run TR-005 workstreams AW-01 through AW-06 against the resulting repository tree.

## 8. Guardrails

- All current technical specifications remain DRAFT unless their own approval record says otherwise.
- This reconciliation does not authorize migrations, schema changes, application code, production configuration, or deployment.
- Do not rename or delete the current source drafts during this reconciliation stage.
- Do not create TDOC-12 merely because the current branch already contains a file numbered TDOC-11.
- Do not modify `main`, open a pull request, or merge this branch as part of this register.

## 9. Completion criteria

This reconciliation can be closed when:

- The 14 canonical TDOC IDs each have one unambiguous subject and path.
- The two supplementary documents are separately identified.
- Every current draft is mapped to a canonical destination or explicitly retained as a controlled source/annex.
- No requirement is lost during consolidation.
- The OD-01–OD-08 decision register is checked in and linked.
- CR-037 / OD-07 sequencing is explicitly reconciled.
- All internal references resolve on the working branch.

**Current result:** Inventory conflict identified and mapped provisionally. Reconciliation remains OPEN; no existing TDOC file has been renamed or deleted.

## 10. Cross-reference audit of current TDOC drafts

A read-only scan was performed against the ten current technical-documentation files on this branch. The following results are confirmed:

1. The current draft headings identify themselves as TDOC-02 through TDOC-11. Those IDs are not safe canonical identifiers for every file because the subject assignments for current TDOC-04, TDOC-06, TDOC-08, TDOC-10 and TDOC-11 conflict with the provisional canonical inventory in Section 4.
2. Current TDOC-02 contains references to TDOC-12, TDOC-13 and TDOC-14, but those canonical files do not yet exist in the branch.
3. Current TDOC-03 and TDOC-04 cross-reference each other as authentication/account-lifecycle specifications. Under the provisional canonical mapping, both belong within TDOC-03 and should be consolidated.
4. Current TDOC-05 and TDOC-06 cross-reference each other for content model, versioning and editorial workflow. Under the provisional mapping, these concerns split between TDOC-05 (knowledge graph/What If/content identity) and TDOC-04 (content management/editorial lifecycle).
5. Current TDOC-07 and TDOC-08 cross-reference each other for moderation and community interaction. Under the provisional mapping, both belong within TDOC-07, with distinct interaction and enforcement subsections.
6. Current TDOC-10 and TDOC-11 cross-reference each other for privacy and security. Neither current number matches the canonical TDOC-10 Storage & Media Security or TDOC-11 Admin & Team Dashboard subjects. Their requirements must be redistributed and traced before these source drafts can be retired.
7. The cross-reference scan found many numeric TDOC references, but the current IDs cannot be globally rewritten safely until consolidation is complete. A blind find/replace would misdirect references and could hide requirements.

### Required remediation order

1. Complete requirement-level merge maps for current 03/04, 05/06, and 07/08.
2. Create canonical TDOC-01, TDOC-04, TDOC-06, TDOC-08, TDOC-10, TDOC-11, TDOC-12, TDOC-13 and TDOC-14 from approved source requirements, not placeholders.
3. Preserve current TDOC-10 Privacy and TDOC-11 Security content in controlled source/annex form until each requirement is traced to a canonical destination.
4. Normalize all document IDs, filenames, titles and internal references in one coordinated pass.
5. Run a link/reference check and a requirement traceability check after normalization.

**Audit limitation:** This was a structural/reference scan, not a full semantic review of every requirement. It does not certify that all requirements are complete, consistent, legally valid, secure or implementation-ready.


## 11. Requirement-level merge map progress

The first requirement-level merge map has been created and verified:

- [M1 TDOC-03 Authentication & Account Lifecycle Merge Map](M1_TDOC03_AUTH_ACCOUNT_LIFECYCLE_MERGE_MAP.md)
- Covers current TDOC-03 and current TDOC-04, PRD AUTH-001–AUTH-010, ROLE-001–ROLE-012, relevant PRD Section 11 requirements, TDOC-02 contracts, ownership boundaries, open issues and merge execution sequence.
- Both source drafts remain unchanged and are still DRAFT.
- The merge map is itself DRAFT and does not authorize implementation or canonical file renaming.

### Updated remediation status

1. **03/04 Authentication + Account Lifecycle:** requirement-level mapping completed; canonical consolidation still pending.
2. **05/06 Content Model + Editorial Workflow:** merge map not yet started.
3. **07/08 Community Moderation + Community Interaction:** merge map not yet started.
4. Missing canonical TDOCs and supplementary documents remain to be authored from approved source requirements.
5. Canonical ID/path normalization, full traceability, link checks and TR-005 audit remain pending.

The inventory reconciliation remains OPEN. No source draft has been renamed or deleted; `main` remains untouched.


## 12. Second requirement-level merge map progress

The second requirement-level merge map has been created and verified:

- [M1 TDOC-04 / TDOC-05 Content Model, Knowledge Graph & Editorial Workflow Merge Map](M1_TDOC04_TDOC05_CONTENT_GRAPH_EDITORIAL_MERGE_MAP.md)
- Maps current TDOC-05 (Content Model & Versioning) and current TDOC-06 (Content Lifecycle & Editorial Workflow) into the two canonical subjects: TDOC-04 Content Management and TDOC-05 Knowledge Graph & What If.
- Includes section-by-section dispositions for both source drafts, PRD Section 04 CONTENT-001–012 traceability, PRD Section 05 CONNECTION requirement-group routing, cross-document ownership, mandatory invariants and 23 open issues.
- Both source drafts remain unchanged; no canonical file was renamed or created by this mapping step.
- The merge map is a draft planning artifact and does not authorize implementation.

### Updated remediation status

1. **Current TDOC-03 + current TDOC-04 → canonical TDOC-03 Authentication & Authorization:** canonical Draft 0.2 created at `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md`; both source drafts remain preserved; semantic verification and package-level cross-reference normalization remain pending.
2. **Current TDOC-05 + current TDOC-06 → canonical TDOC-04 Content Management and canonical TDOC-05 Knowledge Graph & What If:** requirement-level mapping completed; canonical drafting pending.
3. **Current TDOC-07 + current TDOC-08 → canonical TDOC-07 Community Moderation:** merge map not yet started.
4. Missing canonical TDOCs and supplementary documents remain to be authored from approved source requirements.
5. Canonical ID/path normalization, full requirement traceability, internal-link checks and TR-005 audit remain pending.

The inventory reconciliation remains OPEN. Source drafts remain preserved. `main` remains untouched.


## 13. Third requirement-level merge map progress

The third requirement-level merge map has been created and verified:

- [M1 TDOC-07 Community Interaction, Moderation & Appeals Merge Map](M1_TDOC07_COMMUNITY_INTERACTION_MODERATION_MERGE_MAP.md)
- Maps current TDOC-07 (Community Moderation & Appeals) and current TDOC-08 (Community Interaction & Discussion) into canonical TDOC-07 — Community Moderation, with separate interaction, moderation, appeals and shared safety domains.
- Explicitly confirms current TDOC-08 is not canonical TDOC-08. The canonical TDOC-08 remains Search & Recommendations and must be created separately.
- Includes section-by-section source dispositions, PRD COMM-001–COMM-015 traceability, 26 mandatory invariants and 24 open issues.
- Both source drafts remain unchanged; the map does not authorize implementation.

### Updated remediation status

1. **Current TDOC-03 + current TDOC-04 → canonical TDOC-03 Authentication & Authorization:** requirement-level mapping completed; canonical consolidation pending.
2. **Current TDOC-05 + current TDOC-06 → canonical TDOC-04 Content Management and canonical TDOC-05 Knowledge Graph & What If:** requirement-level mapping completed; canonical drafting pending.
3. **Current TDOC-07 + current TDOC-08 → canonical TDOC-07 Community Moderation:** requirement-level mapping completed; canonical drafting pending.
4. **Canonical TDOC-08 Search & Recommendations:** separate source analysis and drafting still required; current interaction draft is not a substitute.
5. Missing canonical TDOCs and supplementary documents remain to be authored from approved source requirements.
6. Canonical ID/path normalization, full requirement traceability, internal-link checks and TR-005 audit remain pending.

The inventory reconciliation remains OPEN. All current source drafts remain preserved. `main` remains untouched.


## 14. Canonical TDOC-03 draft created

The canonical TDOC-03 Authentication & Authorization document has now been created on the working branch:

- **Canonical path:** `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md`
- **Version/status:** Working Draft 0.2 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `617bab7af9c12ea141624d0057e78930f70fdae0`
- **Creation commit:** `27697185da24ea5aed63a2bc3b3265163eb43ebd`
- **Verified size:** 55,802 characters; 946 lines.
- **Source inputs:** current authentication/authorization draft, account lifecycle/authentication flows draft, TDOC-03 merge map, OD decision register and CR-037.
- **Source preservation:** both source drafts remain unchanged; no source file was renamed or deleted.

The canonical Draft consolidates the six-role catalog, permission identifiers and role defaults, authorization evaluation and deny-overrides, Owner protection, temporary grants, server-side/RLS principles, audit controls, all eight OD-03 account statuses and source transitions, registration/verification, Google OAuth, password recovery, MFA, sessions, security events/notifications, deletion confirmation and exact 30-day cancellation deadline, failure handling, acceptance criteria and traceability.

Open provider/security/legal details remain explicitly unresolved, including verification challenge numeric limits, Supabase session capabilities, MFA freshness/recovery, restricted/deletion-state action matrix, OAuth edge cases, final permission seeding, RLS helper context and retention/legal-hold policy. This draft does not authorize implementation.

### Updated remediation status

1. **Canonical TDOC-03 Authentication & Authorization:** Draft 0.2 created and re-fetched successfully; source preservation verified; semantic and cross-document verification pending.
2. **Canonical TDOC-04 Content Management and TDOC-05 Knowledge Graph & What If:** merge map completed; canonical drafting pending.
3. **Canonical TDOC-07 Community Moderation:** merge map completed; canonical drafting pending.
4. **Canonical TDOC-08 Search & Recommendations:** separate source analysis and drafting still required.
5. Remaining canonical TDOCs and supplementary documents remain to be authored from approved source requirements.
6. Canonical ID/path normalization, full package-level requirement traceability, internal-link checks and TR-005 audit remain pending.

The reconciliation register remains OPEN. The working branch remains separate from `main`; no pull request, merge, schema migration, application implementation or production deployment has been performed.


## 15. Canonical TDOC-04 and TDOC-05 drafts created

Following the second requirement-level merge map, both canonical documents have been created on `docs/ar-01-schema-union` and re-fetched successfully.

### Canonical TDOC-04 — Content Management
- **Path:** `docs/TECHNICAL_DOCUMENTATION/04_CONTENT_MANAGEMENT_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `11d5f50d8a0c1e0b48611ffe96e44de52eb10317`
- **Size:** 26,393 characters; 439 lines.
- **Source inputs:** current content lifecycle/editorial workflow draft, workflow-related sections of current content model/versioning draft, PRD Sections 04/05/06/10/11, merge map, TDOC-03 and TDOC-05 ownership contracts.
- **Coverage:** editorial state machine, LAB Original and Community workflows, review/assignment/separation of duties, approval/publication/scheduling, unpublish/archive/correction/rollback, community improvement merge, quality labels, Unexpected Connections curation, moderation boundary, audit/outbox/projections, acceptance criteria and 13 open issues.

### Canonical TDOC-05 — Knowledge Graph & What If
- **Path:** `docs/TECHNICAL_DOCUMENTATION/05_KNOWLEDGE_GRAPH_WHAT_IF_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `616f3cba67024cd422793381de70bdfdea28c793`
- **Size:** 27,341 characters; 531 lines.
- **Source inputs:** current content model/versioning draft, PRD Sections 04/05/08/12, merge map, TDOC-02/03/04 ownership contracts and OD-02/06/07/08.
- **Coverage:** three canonical content types and independent origin, stable identity, immutable versioning, Topic/Connection/What If structures, provenance, scenario outcomes/branching, PostgreSQL-first graph, typed relationships, Unexpected Connections grouping, taxonomy/classification boundaries, security/integrity, acceptance criteria and 12 open issues.

### Preservation and verification

- Both canonical files were fetched again after creation; their returned blob SHAs and sizes match the created content.
- Former source files `05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md` and `06_CONTENT_LIFECYCLE_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md` were re-fetched and retain their previously audited blob SHAs; neither was modified or deleted.
- No global TDOC renumbering or blind find/replace was performed.
- No schema migration, application code, production configuration or deployment was performed.
- `main` remains untouched; no pull request or merge was opened.

### Current canonical drafting status

1. **TDOC-03 Authentication & Authorization:** Draft 0.2 created; source preservation verified.
2. **TDOC-04 Content Management:** Draft 0.1 created; source preservation verified.
3. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created; source preservation verified.
4. **TDOC-07 Community Moderation:** merge map complete; canonical drafting remains next.
5. **TDOC-08 Search & Recommendations:** separate canonical document still required.
6. TDOC-01, TDOC-06, TDOC-10 through TDOC-14 and the two supplementary documents remain to be authored/reconciled from their approved sources.

The three canonical documents remain DRAFT. The inventory reconciliation remains OPEN until all 14 canonical subjects, supplementary documents, requirement traceability and internal links have been verified.


## 16. Canonical TDOC-07 Community Moderation draft created

The canonical TDOC-07 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `7389ad7b812a3edfc229d8b84dc5330de5a38250`
- **Size:** 44,978 characters; 803 lines.
- **Source inputs:** current moderation/appeals draft, current interaction/discussion draft, the TDOC-07 merge map, PRD Section 06, canonical TDOC-03 and relevant cross-document authorities.

### Coverage

The canonical draft preserves and integrates:
- content-centered discussions, comments/replies and the three-level MVP thread-depth interpretation;
- safe comment body rendering, preview, edit/delete/tombstone, sorting and pagination requirements;
- exactly three reactions and one-active-reaction-per-user/target integrity;
- mentions, blocking/unblocking and proposed block effects with unresolved UX decisions retained;
- visibility and write-eligibility evaluation;
- report targets/categories, five report statuses, confidentiality and duplicate-report handling;
- case creation/triage/evidence/decision records, with proposed case statuses still explicitly unapproved;
- warning/restriction progression guidance, capability restrictions, OD-03 SUSPENDED/BANNED account transitions, hide/remove/restore;
- six appeal statuses, independent review, permanent-ban Owner review and no automatic stay;
- Moderation Center views/metrics, Owner/Moderator boundaries, abuse/automation controls;
- privacy/minor/legal review dependencies, audit, notification/outbox contracts, logical data/API/concurrency requirements;
- COMM-001–COMM-015 routing, acceptance criteria and 26 open issues.

COMM-009 reputation/recognition and COMM-011 events/challenges are explicitly routed to their correct future feature owners; they have not been silently dropped or folded into moderation.

### Preservation and verification

- Canonical TDOC-07 was fetched after creation; the returned blob SHA and size match the created content.
- Current source `07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md` remains at audited SHA `3948264f0701f52ea216f843a37e09b63c2fe82c`.
- Current source `08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md` remains at audited SHA `7e8ecc6e44fabd3e881924a23b614d98599bfa4d`.
- Neither source was renamed or deleted.
- No global ID rewrite, schema migration, application code, production configuration or deployment was performed.
- `main` remains untouched; no PR or merge was opened.

### Current canonical drafting status

1. **TDOC-03 Authentication & Authorization:** Draft 0.2 created; source preservation verified.
2. **TDOC-04 Content Management:** Draft 0.1 created; source preservation verified.
3. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created; source preservation verified.
4. **TDOC-07 Community Moderation:** Draft 0.1 created; both source drafts preserved.
5. **TDOC-08 Search & Recommendations:** separate canonical document still required; current interaction source was incorporated into TDOC-07 and is not a substitute.
6. TDOC-01, TDOC-06, TDOC-10 through TDOC-14 and the two supplementary documents remain to be authored/reconciled from approved sources.

The inventory reconciliation remains OPEN. All four canonical drafts remain unapproved. The next canonical subject to author is TDOC-08 Search & Recommendations, based on its own PRD/source requirements.


## 17. Canonical TDOC-08 Search & Recommendations draft created

The canonical TDOC-08 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/08_SEARCH_RECOMMENDATIONS_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `7327744f4ab89b3dce4df36d0933aafbc991e7d1`
- **Size:** 29,261 characters; 568 lines.
- **Source inputs:** PRD Section 08 (08.001–08.015), CR-037, TDOC-02/03/04/05/06/07 and OD-02/06/07/08.

### Coverage

- Global search across Topics, Connections, What If, public Collections, public creator profiles and taxonomy.
- PostgreSQL Full-Text Search MVP; no dedicated search cluster or semantic/AI search assumed.
- Advanced filters, sorting, suggestions, typo tolerance, history and privacy.
- Search relevance, quality/freshness/credibility signals, fair exposure and no Pro ranking advantage.
- Explainable non-AI recommendations and configurable 60/25/15 starting diversity allocation.
- Recommendation feedback, personalization settings, reset and Continue Exploring.
- Private Discovery History, Basic 30-day / Pro full-history entitlement behavior.
- Personal Interest Nodes and private-by-default Personal Interest Graph.
- Weekly Discovery editorial-selection boundary.
- Search projection, visibility, security, performance, acceptance criteria and 16 open issues.

PRD-08 Notification Center, email notifications, preferences, templates, weekly delivery and queue mechanics are explicitly routed to canonical TDOC-09, preserving one notification owner instead of duplicating its system in TDOC-08.

### Preservation and verification

- Canonical TDOC-08 was fetched after creation; the returned blob SHA and size match the created content.
- Current interaction source `08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md` remains at audited SHA `7e8ecc6e44fabd3e881924a23b614d98599bfa4d`; it remains a preserved source for canonical TDOC-07 and was not renamed/deleted.
- No global ID rewrite, schema migration, application code, production configuration or deployment was performed.
- `main` remains untouched; no pull request or merge was opened.

### Current canonical drafting status

1. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
2. **TDOC-04 Content Management:** Draft 0.1 created.
3. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
4. **TDOC-07 Community Moderation:** Draft 0.1 created; current interaction source merged by subject.
5. **TDOC-08 Search & Recommendations:** Draft 0.1 created from PRD Section 08.
6. **TDOC-01, TDOC-06, TDOC-09, TDOC-10 through TDOC-14 and the two supplementary documents remain to be authored/reconciled from their approved sources.**

The inventory reconciliation remains OPEN. Five canonical TDOC drafts are now present (03, 04, 05, 07 and 08); all remain unapproved. Next recommended subject: TDOC-09 Notifications & Background Jobs, using the existing notification source draft and CR-030/CR-035 architecture contracts.


## 18. Canonical TDOC-09 Notifications & Background Jobs draft created

The canonical TDOC-09 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/09_NOTIFICATIONS_BACKGROUND_JOBS_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `1d9b333173656c01e8845e3970aae83dccfd5b7e`
- **Size:** 43,032 characters; 833 lines.
- **Source input:** current `09_NOTIFICATION_SYSTEM_SPECIFICATION.md`, PRD Section 08 requirements 08.008–08.013, CR-019/030/031/033/035 and cross-document contracts.

### Coverage

- Notification Center, six categories, priority classes and unread/read/delete/clear behavior.
- Email event families, verified-recipient rules and delivery statuses.
- Independent In-App/Email preferences, frequency options and Quiet Hours.
- Daily/weekly digests and Weekly Discovery delivery boundaries.
- Template catalog, allowlisted variables, safe rendering, versioning and Owner controls.
- Shared Transactional Outbox and PostgreSQL background jobs.
- Worker leases, job attempts, idempotency, bounded exponential retry and DLQ.
- Provider-neutral email adapter, webhook verification, bounce/suppression handling.
- Privacy, RLS/server authorization, audit, Owner analytics, failure/recovery, capacity and acceptance criteria.
- 18 open implementation decisions remain explicit; no numeric retry/throughput/retention settings were invented.

### Preservation and verification

- Canonical TDOC-09 was fetched after creation; the returned blob SHA and size match the created content.
- Former source `09_NOTIFICATION_SYSTEM_SPECIFICATION.md` remains at audited SHA `f3f8c8d1c9088f4a4ff0ad695a9f4bf952edbb6a`; it was not renamed or deleted.
- No schema migration, provider setup, worker deployment, application code, production configuration or global ID rewrite was performed.
- `main` remains untouched; no pull request or merge was opened.

### Current canonical drafting status

1. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
2. **TDOC-04 Content Management:** Draft 0.1 created.
3. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
4. **TDOC-07 Community Moderation:** Draft 0.1 created.
5. **TDOC-08 Search & Recommendations:** Draft 0.1 created.
6. **TDOC-09 Notifications & Background Jobs:** Draft 0.1 created.
7. TDOC-01, TDOC-06, TDOC-10 through TDOC-14 and the two supplementary documents remain to be authored/reconciled from their approved sources.

Six canonical TDOC drafts are now present (03, 04, 05, 07, 08 and 09); all remain unapproved. Next recommended subject: TDOC-10 Storage & Media Security, using the preserved privacy and security source drafts as traceable inputs.


## 19. Canonical TDOC-10 Storage & Media Security draft created

The canonical TDOC-10 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/10_STORAGE_MEDIA_SECURITY_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `51c7d84c070eb927ab212c8c90bf702c4a1a8abf`
- **Size:** 34,117 characters; 570 lines.
- **Source inputs:** PRD Sections 04/05/11/12, CR-032/036, the preserved privacy/data-management draft, the preserved security/threat-model draft and canonical cross-document contracts.

### Coverage

- Supabase Storage/object storage with database metadata as the ownership/classification authority.
- PUBLIC, INTERNAL, CONFIDENTIAL and RESTRICTED object classifications.
- Logical storage areas, public/private access rules, signed URLs and CDN/cache behavior.
- MVP restriction against user-uploaded images/media; admin-managed hand-drawn science avatar library.
- Authorized content-media ingestion, server-side type/size/structure validation, scanning, safe transformations and metadata stripping.
- Object keys/versioning, integrity metadata and immutable content-version references.
- Private export/import artifacts and restricted moderation evidence.
- Storage deletion propagation, legal holds, retention ownership and backup reconciliation.
- Encryption/secrets/provider requirements, monitoring, incident handling, logical schema/API contracts and acceptance criteria.
- Explicit routing of broader privacy/security requirements to their canonical owners rather than claiming they are all absorbed into TDOC-10.

### Preservation and verification

- Canonical TDOC-10 was fetched after creation; returned blob SHA and size match.
- Former privacy source `10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md` remains at audited SHA `d5d14011271df2a3b02c43a4a260959d70421ad6`.
- Former security source `11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md` remains at audited SHA `41d76ad0f71b699dc4d418dd2600dc25807a04ce`.
- Neither source was renamed or deleted. Their full requirement-level redistribution audit remains open; the new document's routing matrix is a first-pass ownership map, not a claim that all source requirements have been semantically verified.
- No storage bucket, policy, migration, scanner, production secret, provider contract or infrastructure was configured.
- `main` remains untouched; no pull request or merge was opened.

### Current canonical drafting status

1. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
2. **TDOC-04 Content Management:** Draft 0.1 created.
3. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
4. **TDOC-07 Community Moderation:** Draft 0.1 created.
5. **TDOC-08 Search & Recommendations:** Draft 0.1 created.
6. **TDOC-09 Notifications & Background Jobs:** Draft 0.1 created.
7. **TDOC-10 Storage & Media Security:** Draft 0.1 created; privacy/security source redistribution remains pending.
8. **TDOC-01, TDOC-06, TDOC-11 through TDOC-14 and the two supplementary documents remain to be authored/reconciled.**

Seven canonical TDOC drafts are now present (03, 04, 05, 07, 08, 09 and 10); all remain unapproved. Next recommended subjects: TDOC-11 Admin & Team Dashboard and TDOC-01 Technical Architecture. The full privacy/security source redistribution audit must continue alongside those documents.


## 20. Canonical TDOC-11 Admin & Team Dashboard draft created

The canonical TDOC-11 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/11_ADMIN_TEAM_DASHBOARD_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `6bcbe680b43d35fa99357725517c3a5540a43d77`
- **Size:** 37,554 characters; 809 lines.
- **Source input:** PRD Section 10 (OWN-001–OWN-018), PRD Section 03 role boundaries, CR-037, TDOC-02/03/04/05/06/07/08/09/10 and OD-07/08.

### Coverage

- Modular Owner Control Center shell and permission-aware navigation/global search.
- Owner business overview, platform/content/Community metrics and activity timeline.
- User directory and administrative account operations via canonical TDOC-03.
- Content Studio and editorial workflow integration via TDOC-04/05.
- Community & Moderation Center integration via TDOC-07.
- Role-specific Owner, Moderator and Content Editor dashboards.
- Finance/Billing oversight, offers, gifts, rewards and campaigns via TDOC-06.
- Connections/What If/Discover curation.
- Feedback/support tickets and team assignment.
- Platform settings, feature flags and configuration safety.
- Analytics/report builder/export center.
- Notification/email management via TDOC-09.
- Team directory, tasks, workloads and exact UTC task timestamps.
- System health, incident and backup/recovery views.
- Global audit/compliance center and personal workspace customization.
- All 18 OWN requirements traced to sections, with 18 open UI/governance decisions retained.

The document defines administrative interfaces and domain integrations; it does not duplicate billing, moderation, notification, account or content state machines.

### Verification and preservation

- Canonical TDOC-11 was fetched after creation; returned blob SHA and size match.
- PRD Section 10 and canonical role/permission contracts were used as sources.
- No PRD source or existing technical source was modified.
- No dashboard code, schema migration, API, permissions, analytics pipeline or production deployment was created.
- `main` remains untouched; no pull request or merge was opened.

### Current canonical drafting status

1. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
2. **TDOC-04 Content Management:** Draft 0.1 created.
3. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
4. **TDOC-07 Community Moderation:** Draft 0.1 created.
5. **TDOC-08 Search & Recommendations:** Draft 0.1 created.
6. **TDOC-09 Notifications & Background Jobs:** Draft 0.1 created.
7. **TDOC-10 Storage & Media Security:** Draft 0.1 created; broader privacy/security source redistribution remains open.
8. **TDOC-11 Admin & Team Dashboard:** Draft 0.1 created.
9. **TDOC-01, TDOC-06, TDOC-12, TDOC-13, TDOC-14 and the two supplementary documents remain to be authored/reconciled.**

Eight canonical TDOC drafts are now present (03, 04, 05, 07, 08, 09, 10 and 11); all remain unapproved. Next recommended subject: TDOC-01 Technical Architecture, then TDOC-06 Billing & Entitlements, TDOC-12 API & Integration, TDOC-13 Testing & Acceptance and TDOC-14 Deployment/Backup/Recovery. Privacy/security source redistribution remains an active traceability workstream.


## 21. Canonical TDOC-01 Technical Architecture draft created

The canonical TDOC-01 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/01_TECHNICAL_ARCHITECTURE_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `66752c3f480e17d6b822d9609661564cf37cf29e`
- **Creation commit:** `2df6dacc519950fe7f129541ac35234fa2916a65`
- **Size:** 37,680 characters; 663 lines.
- **Source input:** PRD Section 12 TECH-001–TECH-020, PRD Section 11, CR-021–CR-036, CR-037, TDOC-02/03 and OD-07/OD-08.

### Coverage

- Modular Monolith architecture; no initial microservices, Kubernetes, Kafka, Elasticsearch or Neo4j.
- Approved Next.js/React/TypeScript/Tailwind, Supabase PostgreSQL/Auth/Storage, Vercel, Cloudflare, GitHub/GitHub Actions, Vitest, Playwright and Zod baseline.
- System topology, trust boundaries, application layers and domain module ownership.
- Single-source-of-truth rules and identity/profile separation.
- Server-side authorization, RLS defense-in-depth and client trust boundaries.
- REST API architecture and integration principles.
- Transactional Outbox, PostgreSQL job queue, leases, retries/backoff and DLQ.
- Payment/email provider adapter boundaries and external verification requirements.
- Cache/privacy boundaries, security, observability, audit and incident principles.
- Environment separation, CI/CD, performance and capacity validation.
- M1 Foundation scope, G1/G2/G3 gate evidence and explicit non-authorization for implementation.
- 16 architecture/provider/operational open decisions and traceability for all 20 TECH requirements.

### Verification and preservation

- Canonical TDOC-01 was fetched after creation; returned blob SHA and size match.
- PRD Section 12, PRD Section 11, CR-037, TDOC-02/03 and the Owner Decision Register were read as source inputs.
- The PRD's Vercel hosting + Cloudflare DNS/CDN baseline is retained; exact origin topology and provider capabilities remain open for verification.
- Payment provider remains a candidate decision, not silently finalized by this architecture Draft.
- No code, schema migration, infrastructure configuration, provider activation, production secret or deployment was created.
- `main` remains untouched; no pull request or merge was opened.

### Updated canonical drafting status

1. **TDOC-01 Technical Architecture:** Draft 0.1 created.
2. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
3. **TDOC-04 Content Management:** Draft 0.1 created.
4. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
5. **TDOC-07 Community Moderation:** Draft 0.1 created.
6. **TDOC-08 Search & Recommendations:** Draft 0.1 created.
7. **TDOC-09 Notifications & Background Jobs:** Draft 0.1 created.
8. **TDOC-10 Storage & Media Security:** Draft 0.1 created.
9. **TDOC-11 Admin & Team Dashboard:** Draft 0.1 created.
10. TDOC-06, TDOC-12, TDOC-13, TDOC-14 and the two supplementary documents remain to be authored/reconciled.

Nine canonical TDOC drafts are now present (01, 03, 04, 05, 07, 08, 09, 10 and 11); all remain unapproved. Next recommended subject: TDOC-06 Billing & Entitlements. Privacy/security source redistribution, canonical cross-reference normalization, full semantic traceability and package-level verification remain open.


## 22. Canonical TDOC-06 Billing & Entitlements draft created

The canonical TDOC-06 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/06_BILLING_ENTITLEMENT_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `45ebd7edbecf7f01b59878d3bd07033120b2ff3f`
- **Creation commit:** `df3f35a8bdb42309829526cfeb7cfc8398c6da6c`
- **Size:** 31,293 characters; 633 lines.
- **Source input:** PRD Section 09 BILL-001–BILL-015, PRD Sections 10/11/12, CR-003/007/009/014/015/028/033 and CR-037.

### Coverage

- Basic and Pro plans; $4.99/month proposed Pro price and calendar-month duration.
- Explicit manual purchases only; no automatic renewal, recurring charges or automatic payment retries.
- Central entitlement engine with distinct Paid Pro, Gift Pro and Award Pro sources.
- Separate Payment, Refund and Entitlement state machines.
- Provider-independent payment adapter and candidate-only provider shortlist.
- Server-side payment verification, signed webhook validation, idempotency and reconciliation.
- Exact-time proportional refund formula using UTC timestamps and elapsed/remaining seconds.
- User-facing refund calculation breakdown and decimal-safe money arithmetic.
- Discounts, no-stacking default, Owner gifts, acceptance and entitlement scheduling.
- Expiration reminders, exact expiry enforcement and Basic downgrade behavior.
- Payment history, receipts/invoices, security, audit, analytics and Owner reporting.
- 15 explicit provider/legal/accounting/product open decisions and traceability for BILL-001–BILL-015.

### Verification and preservation

- Canonical TDOC-06 was fetched after creation; returned blob SHA and size match.
- PRD Section 09, CR-037 and the architecture/database/auth contracts were used as sources.
- Paddle, Dodo Payments and FastSpring remain candidates only; no provider selection or onboarding is implied.
- No payment provider, checkout, webhook, entitlement migration, refund operation or production credential was configured.
- `main` remains untouched; no pull request or merge was opened.

### Updated canonical drafting status

1. **TDOC-01 Technical Architecture:** Draft 0.1 created.
2. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
3. **TDOC-04 Content Management:** Draft 0.1 created.
4. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
5. **TDOC-06 Billing & Entitlements:** Draft 0.1 created.
6. **TDOC-07 Community Moderation:** Draft 0.1 created.
7. **TDOC-08 Search & Recommendations:** Draft 0.1 created.
8. **TDOC-09 Notifications & Background Jobs:** Draft 0.1 created.
9. **TDOC-10 Storage & Media Security:** Draft 0.1 created.
10. **TDOC-11 Admin & Team Dashboard:** Draft 0.1 created.
11. TDOC-12, TDOC-13, TDOC-14 and the two supplementary documents remain to be authored/reconciled.

Ten canonical TDOC drafts are now present (01, 03, 04, 05, 06, 07, 08, 09, 10 and 11); all remain unapproved. Next recommended subjects: TDOC-12 API & Integration, TDOC-13 Testing & Acceptance, TDOC-14 Deployment/Backup/Recovery, then the two supplementary documents. Privacy/security source redistribution, canonical cross-reference normalization, full semantic traceability and package-level verification remain open.


## 23. Canonical TDOC-12 API & Integration draft created

The canonical TDOC-12 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/12_API_INTEGRATION_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `3a2a54844e911343f3112017ad061d4ca23f1f30`
- **Creation commit:** `ec49b56490a7e2851d888a5af4c1473657b8a262`
- **Size:** 23,847 characters; 517 lines.
- **Source input:** PRD Section 12 TECH-004/006/007/010/011/015/018, PRD Sections 09/11, CR-015/019/030/035/037 and canonical domain TDOCs.

### Coverage

- Next.js Route Handlers and REST-style JSON API under /api/v1/.
- Request processing pipeline, runtime validation and trusted actor derivation.
- Supabase Auth, account status, RBAC, resource scope and RLS integration.
- Standard success/error envelopes and HTTP status mapping.
- Pagination, filtering, sorting and bounded result sets.
- Idempotency, concurrency, UTC timestamps and event ordering.
- Rate limiting, request-size controls and abuse protections.
- Signed webhook verification, replay protection, deduplication and reconciliation.
- Provider-neutral payment/email adapter contracts.
- Secure storage/export API boundaries.
- API security, observability, compatibility and failure handling.
- 14 explicit open decisions; full endpoint inventory is deferred to stable domain contracts.

### Verification and preservation

- Canonical TDOC-12 was fetched after creation; returned blob SHA and size match.
- PRD Section 12, PRD Section 11, PRD Section 09, CR-037 and canonical domain contracts were used as source inputs.
- Illustrative PRD endpoints remain examples; no unapproved endpoint inventory was invented.
- No API route, webhook, rate limit, secret, deployment configuration or production integration was created.
- `main` remains untouched; no pull request or merge was opened.

### Updated canonical drafting status

1. **TDOC-01 Technical Architecture:** Draft 0.1 created.
2. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
3. **TDOC-04 Content Management:** Draft 0.1 created.
4. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
5. **TDOC-06 Billing & Entitlements:** Draft 0.1 created.
6. **TDOC-07 Community Moderation:** Draft 0.1 created.
7. **TDOC-08 Search & Recommendations:** Draft 0.1 created.
8. **TDOC-09 Notifications & Background Jobs:** Draft 0.1 created.
9. **TDOC-10 Storage & Media Security:** Draft 0.1 created.
10. **TDOC-11 Admin & Team Dashboard:** Draft 0.1 created.
11. **TDOC-12 API & Integration:** Draft 0.1 created.
12. TDOC-13, TDOC-14 and the two supplementary documents remain to be authored/reconciled.

Eleven canonical TDOC drafts are now present (01, 03–12); all remain unapproved. Next recommended subjects: TDOC-13 Testing & Acceptance and TDOC-14 Deployment/Backup/Recovery. Privacy/security source redistribution, canonical cross-reference normalization, full semantic traceability and package-level verification remain open.


## 24. Canonical TDOC-13 Testing & Acceptance draft created

The canonical TDOC-13 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/13_TESTING_ACCEPTANCE_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `ec1ea297f9e33aeacb4e446486cef1c668f28aa3`
- **Creation commit:** `e39fe7fc0477cc348dae3d9539f862f9699e1257`
- **Size:** 27,635 characters; 659 lines.
- **Source input:** PRD Section 12 TECH-016/017/020, PRD Section 11 security requirements, CR-037, OD-06/07/08 and canonical TDOC contracts.

### Coverage

- Unit, integration, E2E and acceptance testing.
- Vitest, Playwright, TypeScript, ESLint, Prettier and GitHub Actions CI baseline.
- Synthetic test data, environment separation and test evidence.
- Authentication, all six roles, authorization, RLS and cross-user isolation.
- Domain logic for content, moderation, search, notifications, storage and billing/refunds.
- API, webhook, idempotency, concurrency and provider integration tests.
- SAST, DAST, dependency/security testing, severity and release blockers.
- Performance, load, resilience and failure-injection testing.
- WCAG 2.2 AA, responsive, internationalization and SEO checks.
- G1/G2/G3 and production release acceptance evidence.
- 13 explicit test-tooling, measurement and governance decisions.

### Verification and preservation

- Canonical TDOC-13 was fetched after creation; returned blob SHA and size match.
- PRD Section 12, PRD Section 11, CR-037 and the Owner Decision Register were used as sources.
- No test suite, CI workflow, security scan, load test, acceptance run or production release was executed.
- `main` remains untouched; no pull request or merge was opened.

### Updated canonical drafting status

1. **TDOC-01 Technical Architecture:** Draft 0.1 created.
2. **TDOC-03 Authentication & Authorization:** Draft 0.2 created.
3. **TDOC-04 Content Management:** Draft 0.1 created.
4. **TDOC-05 Knowledge Graph & What If:** Draft 0.1 created.
5. **TDOC-06 Billing & Entitlements:** Draft 0.1 created.
6. **TDOC-07 Community Moderation:** Draft 0.1 created.
7. **TDOC-08 Search & Recommendations:** Draft 0.1 created.
8. **TDOC-09 Notifications & Background Jobs:** Draft 0.1 created.
9. **TDOC-10 Storage & Media Security:** Draft 0.1 created.
10. **TDOC-11 Admin & Team Dashboard:** Draft 0.1 created.
11. **TDOC-12 API & Integration:** Draft 0.1 created.
12. **TDOC-13 Testing & Acceptance:** Draft 0.1 created.
13. TDOC-14 and the two supplementary documents remain to be authored/reconciled.

Twelve canonical TDOC drafts are now present (01, 03–13); all remain unapproved. Next subject: TDOC-14 Deployment, Backup & Recovery. Privacy/security source redistribution, canonical cross-reference normalization, full semantic traceability and package-level verification remain open.


## 25. Canonical TDOC-14 Deployment, Backup & Recovery draft created

The canonical TDOC-14 has been created on `docs/ar-01-schema-union` and re-fetched successfully.

- **Path:** `docs/TECHNICAL_DOCUMENTATION/14_DEPLOYMENT_BACKUP_RECOVERY_SPECIFICATION.md`
- **Status:** Working Draft 0.1 — DRAFT, NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `d42dcdff05d0b8ebe0ac13444ebe0403aded7477`
- **Creation commit:** `5c479444c3a5b4197fedb3d545a733dca3ebe1bd`
- **Size:** 27,485 characters; 612 lines.
- **Source input:** PRD Section 12 TECH-018/019/020, PRD Section 11 SECURITY-008/010/011/018, CR-013/021/030/031/035/036 and CR-037.

### Coverage

- Development, Staging and Production separation.
- GitHub branch/PR workflow and GitHub Actions CI/CD.
- Vercel, Supabase and Cloudflare deployment responsibilities.
- Reviewed migrations, pre/post-deployment checks and release records.
- Secret/configuration handling and emergency change controls.
- Daily database backup target, PITR only if supported, storage/configuration backups.
- Backup monitoring and quarterly restore-test target.
- Initial RPO 24 hours or better and RTO 8 hours or less, explicitly marked as targets requiring provider validation and restore evidence.
- Disaster recovery lifecycle and database/storage/provider/Outbox/job/deletion-state reconciliation.
- Incident, maintenance and recovery security controls.
- 16 explicit provider, operational and governance decisions.

### Verification and preservation

- Canonical TDOC-14 was fetched after creation; returned blob SHA and size match.
- PRD Section 12, PRD Section 11, CR-037 and the relevant architecture/security contracts were used as source inputs.
- No backup job, restore procedure, deployment pipeline, production environment, secret rotation or infrastructure setting was configured or executed.
- `main` remains untouched; no pull request or merge was opened.

### Canonical TDOC drafting inventory

All 14 canonical technical specification documents now exist as Drafts on the working branch:

01. Technical Architecture
02. Database Schema
03. Authentication & Authorization
04. Content Management
05. Knowledge Graph & What If
06. Billing & Entitlements
07. Community Moderation
08. Search & Recommendations
09. Notifications & Background Jobs
10. Storage & Media Security
11. Admin & Team Dashboard
12. API & Integration
13. Testing & Acceptance
14. Deployment, Backup & Recovery

**All 14 remain Drafts and none is approved for implementation by this inventory update.** The two supplementary documents — DESIGN_SYSTEM and CLAUDE_PROJECT_RULES — remain to be created/reconciled.

Next work should focus on requirement-level redistribution of the preserved privacy/security source drafts, cross-reference normalization, full semantic requirement traceability, supplementary document creation and package-wide validation. No PRD/CR-037 source baseline has been rewritten.


## 26. Supplementary documents created

Both supplementary documents required by OD-04 now exist on `docs/ar-01-schema-union` and were re-fetched successfully.

### DESIGN_SYSTEM

- **Path:** `docs/DESIGN_SYSTEM.md`
- **Status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `e418e58f31db4c110951aef8ae1d4fd486614f9c`
- **Size:** 17,869 characters; 398 lines.
- **Coverage:** warm ochre/mustard and white/cream brand direction; OD-05 typography (Playfair Display, Roboto, Roboto Slab); semantic color roles; typography/spacing/layout tokens; components; content/illustration rules; accessibility WCAG 2.2 AA target; responsive, interaction, light/dark theme and design governance.
- Exact color values, type scale, spacing/radius/breakpoint tokens and final component inventory remain open; no unsupported values were invented.

### CLAUDE_PROJECT_RULES

- **Path:** `docs/CLAUDE_PROJECT_RULES.md`
- **Status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.
- **Verified blob SHA:** `c170d3e6aef520d2a1609eeb74c69e09af62e1c5`
- **Size:** 16,961 characters; 347 lines.
- **Coverage:** Owner authority and source precedence; approved architecture/product invariants; M1/G1/G2/G3 implementation gates; Git/branch/file safety; database/auth/API/security/billing rules; design/testing rules; AI-assisted workflow; evidence/reporting; prohibited production/destructive actions.
- The rules distinguish created vs approved, drafted vs implemented, merged vs deployed, and planned vs executed tests/recovery.

### Verification and repository status

- Both supplementary files were fetched after creation; SHA and size were verified.
- All 14 canonical TDOC paths now exist as Drafts, plus both supplementary documents.
- All writes remain on `docs/ar-01-schema-union`.
- `main` remains untouched; no pull request, merge, code implementation or deployment was performed.
- The README still needs its supplementary-document status note updated to reflect these new files.
- The inventory remains OPEN: full semantic traceability, privacy/security source redistribution, canonical link normalization, document approval and package-level validation remain outstanding.

**Controlled document set:** 14 canonical TDOC Drafts + 2 supplementary Drafts = 16 documents. None of these Drafts grants implementation authorization.
