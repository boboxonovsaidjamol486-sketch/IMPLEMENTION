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
- README status note: **verified current**. `README.md` already links both supplementary documents and states that all 16 controlled documents remain Drafts; no README edit is required for this item.
- The inventory remains OPEN: full semantic traceability, privacy/security source redistribution, canonical link normalization, document approval and package-level validation remain outstanding.

**Controlled document set:** 14 canonical TDOC Drafts + 2 supplementary Drafts = 16 documents. None of these Drafts grants implementation authorization.


## 27. Privacy and security source redistribution map — first-pass requirement routing

The two preserved source drafts are cross-cutting specifications. They must not be treated as wholly replaced by TDOC-10. The table below records the intended canonical ownership for every major source section. It is a requirement-routing map, **not yet proof of complete semantic incorporation**. Each destination must be checked against the source clauses before the source is retired or marked superseded.

### 27.1 Former privacy/data-management source

Source: `docs/TECHNICAL_DOCUMENTATION/10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md` (preserved at audited blob SHA `d5d14011271df2a3b02c43a4a260959d70421ad6`).

| Source section | Requirement area | Canonical destination(s) | Verification status / gap |
|---|---|---|---|
| §1–2 | Scope, approved baseline and ownership boundaries | TDOC-01/02/03/04/05/06/07/08/09/10/11/12/13/14 | Routing baseline recorded; detailed clause-level verification pending. |
| §3 | Privacy by Design, prohibited practices, governance roles | TDOC-01/03/10/11/13 | Ensure least-privilege role duties and no sale/secondary use are explicitly represented in canonical policy/acceptance clauses. |
| §4 | PUBLIC/INTERNAL/CONFIDENTIAL/RESTRICTED classification | TDOC-01/02/10/11 | TDOC-10 defines storage classification; verify database field-level classification and export inheritance in TDOC-02/10. |
| §5 | Processing registry and data-flow mapping | TDOC-01/10/11/14 | A maintained processing inventory/register is still required; no claim that a complete processing registry currently exists. |
| §6 | User privacy settings, public contributions and transparency | TDOC-03/04/05/07/11/12 | Exact field-by-field privacy defaults and public contribution treatment remain unresolved. |
| §7 | Minors, age assurance, jurisdiction and launch gate | TDOC-01/03/11/13 | External qualified legal review remains a launch blocker; no minimum age or parental-consent rule may be invented. |
| §8 | Consent categories, consent records, withdrawal and policy acceptance | TDOC-03/11/12/13 | **Semantic coverage gap:** detailed consent state, policy-version acceptance, withdrawal propagation and cookie/analytics controls require explicit clauses/ownership confirmation. |
| §9 | User data export | TDOC-03/10/11/12/13/14 | Authorization, private artifact storage and export API are routed; exact export categories, expiry and retention remain open. |
| §10 | Supported user-data import | TDOC-03/04/05/10/12/13 | Import scope, ownership, duplicate handling and excluded privileged/security data need final API/domain acceptance mapping. |
| §11 | Account deletion and exact 30-day cancellation period | TDOC-02/03/10/14 | Canonical owner is TDOC-03 for account status/deletion authorization; TDOC-10 for storage/privacy execution; TDOC-14 for backup restore reconciliation. Former source's TDOC-04 reference is historical numbering and must not be copied literally. |
| §12 | Retention schedule and lifecycle controls | TDOC-02/03/04/05/06/07/08/09/10/11/14 | **Major semantic coverage gap:** one approved data-category retention matrix with purpose, trigger, duration, exception, deletion/anonymization method and owner has not yet been established. |
| §13 | Anonymization, pseudonymization and shared-data integrity | TDOC-03/04/05/07/10/14 | Exact treatment by shared-content category and re-identification review remain open; avoid one generic anonymization rule. |
| §14 | Backups, caches, search indexes, storage and deletion reconciliation | TDOC-08/10/14 | TDOC-14 covers restore; TDOC-10 storage objects; TDOC-08 search projections. Verify deletion tombstones and cache/search rebuild behavior end-to-end. |
| §15 | Third-party processor registry, DPAs and international transfers | TDOC-01/06/09/10/11/14 | **Semantic coverage gap:** provider register, region/subprocessor, DPA, transfer mechanism and provider-exit evidence require an explicit operational owner and record. Legal review remains external. |
| §16 | Security controls for personal data and administrative exports | TDOC-01/02/03/10/11/13/14 | Security controls are distributed; verify field-level classification, least privilege and export audit across all domains. |
| §17 | Privacy incidents and data breaches | TDOC-01/11/13/14 | Verify incident workflow includes privacy breach assessment, evidence handling, processor coordination and legal-notification review. |
| §18 | Logical data responsibilities and audit stream | TDOC-02/03/10/11 | TDOC-02 owns physical schema and one global audit stream; avoid duplicate audit authorities. |
| §19 | API and workflow requirements | TDOC-03/10/12 | Export/import/deletion/privacy-setting API ownership is routed; exact endpoint contracts remain pending. |
| §20 | Failure handling and edge cases | TDOC-03/06/09/10/12/14 | Verify retry, race, provider failure and deletion/restore edge cases in domain acceptance criteria. |
| §21 | Privacy/retention observability | TDOC-01/11/13/14 | Define measurable retention/deletion backlog, failed erasure and provider confirmation metrics without exposing unnecessary personal data. |
| §22 | Privacy testing and acceptance | TDOC-13 plus relevant domain TDOCs | Clause-level test traceability pending. |
| §23–25 | PRIV-01–PRIV-20 open issues, reconciliation checklist and sources | Assigned to the relevant destinations above | Every PRIV issue must retain an owner/status and must not disappear during consolidation. |

### 27.2 Former security/threat-model source

Source: `docs/TECHNICAL_DOCUMENTATION/11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md` (preserved at audited blob SHA `41d76ad0f71b699dc4d418dd2600dc25807a04ce`).

| Source section | Requirement area | Canonical destination(s) | Verification status / gap |
|---|---|---|---|
| §1–2 | Scope, security principles, threat coverage and severity | TDOC-01/13/14 | Threat taxonomy and severity model need explicit clause-level alignment with release blockers. |
| §3 | Security layers, trust boundaries and data flows | TDOC-01/10/12/14 | TDOC-01 provides architecture baseline; verify Cloudflare/origin and provider boundaries against actual deployment. |
| §4–5 | Protected assets, security objectives and threat-model methodology | TDOC-01/10/13/14 | **Semantic coverage gap:** maintain a concrete threat/risk register with asset, threat, likelihood/impact, controls, residual risk and owner. |
| §6 | Identity/authentication, MFA, recovery, OAuth and sensitive actions | TDOC-03 | TDOC-03 is canonical owner; preserve provider capability and numeric defaults as open until tested. |
| §7 | Session/device security and revocation | TDOC-03 | Provider-supported session enumeration/revocation remains open. |
| §8 | RBAC, authorization decision sequence and object-level access | TDOC-03 | Canonical owner; ensure no competing role/permission model in other TDOCs. |
| §9 | PostgreSQL RLS policy principles and tests | TDOC-02/03/13 | SQL/policy matrix remains a G2 implementation dependency. |
| §10 | API/app security, input validation, rate limits, SSRF and file/import security | TDOC-01/10/12/13 | Verify SSRF controls and outbound URL-fetch policy are explicitly represented in API/security tests. |
| §11 | Browser security, safe rendering, CSP, headers and client secret boundary | TDOC-01/12/13/14 | **Semantic coverage gap:** exact CSP/security-header directives and browser-session configuration remain implementation decisions requiring tested configuration. |
| §12 | Cloudflare edge, origin protection, environment and deployment security | TDOC-01/14 | Exact product/plan capability, origin restriction and trusted proxy configuration remain open. |
| §13 | Secret inventory, storage, rotation and encryption | TDOC-01/10/14 | **Semantic coverage gap:** approved secret inventory/owner/rotation procedure and key-management design are not yet operational. |
| §14 | Payment/email webhook verification and provider failure | TDOC-06/09/12/13 | Verify provider-specific signature/replay tests after provider selection; no provider is production-selected. |
| §15 | Outbox, workers, leases, retries, DLQ and recovery security | TDOC-02/09/12/13/14 | Shared queue architecture is documented; exact worker trust/payload validation and replay tests need final traceability. |
| §16 | Security events, logs, audit, monitoring and Owner incidents | TDOC-02/03/11/13/14 | One global append-only audit stream remains authoritative; domain views are projections, not duplicate logs. |
| §17 | Incident response, evidence, communications and post-incident review | TDOC-01/11/13/14 | **Semantic coverage gap:** incident severity/response ownership, evidence chain and legal-notification assessment require operational runbook approval. |
| §18 | Software supply-chain, repository and CI/CD security | TDOC-13/14 and CLAUDE_PROJECT_RULES | Verify dependency/secret scanning, workflow least privilege and protected-branch controls in actual repository settings. |
| §19 | Security testing, severity, vulnerability disclosure | TDOC-13 | Test strategy drafted; scanner selection, security contact and independent assessment scope remain open. |
| §20–21 | Security configuration, operations, metrics and Owner oversight | TDOC-01/11/14 | Verify metrics, access permissions, alert routing and configuration-change audit in the Owner dashboard spec. |
| §22–25 | SEC-01–SEC-18 open decisions, reconciliation and acceptance | Assigned to the relevant destinations above | Every SEC issue must retain an owner/status and be traced to a test or operational control. |

### 27.3 Canonical ownership corrections

The source drafts use their historical identifiers in places where those numbers no longer match the canonical subject inventory. Apply these corrections when performing clause-level reconciliation:

- Former privacy source TDOC-10 is not canonical TDOC-10; canonical TDOC-10 is Storage & Media Security.
- Former security source TDOC-11 is not canonical TDOC-11; canonical TDOC-11 is Admin & Team Dashboard.
- The account deletion state machine belongs to canonical TDOC-03, not canonical TDOC-04.
- General privacy governance is distributed by data domain; no single canonical TDOC currently claims ownership of every privacy clause.
- Security threat model and cross-cutting security controls are distributed among TDOC-01/02/03/10/12/13/14; no single storage or dashboard document replaces that source.

### 27.4 Required follow-up before source retirement

1. Create a clause-level source-to-destination matrix that references exact source headings/paragraphs and exact canonical sections.
2. Verify each source clause is fully represented, partially represented or intentionally excluded with an approved reason.
3. Add missing canonical clauses for the semantic gaps identified above, without changing PRD/CR-037.
4. Link every PRIV-01–PRIV-20 and SEC-01–SEC-18 item to its canonical owner, status and required evidence.
5. Re-run semantic review and acceptance mapping.
6. Only after Owner review may either source draft be marked superseded or archived. Do not delete or rename them as part of this workstream.

## 28. Canonical inventory structural verification

A read-only GitHub tree and file scan was performed on `docs/ar-01-schema-union`.

- All 14 canonical paths TDOC-01 through TDOC-14 were present.
- Both supplementary paths `docs/DESIGN_SYSTEM.md` and `docs/CLAUDE_PROJECT_RULES.md` were present.
- Each canonical TDOC heading matched its canonical ID and subject.
- The scanned canonical documents were marked Draft / not approved for implementation.
- TDOC-01 through TDOC-14 references were syntactically recognized across the canonical set; no reference to an out-of-range TDOC ID was found in the scan.
- The canonical TDOC documents contained no Markdown hyperlink targets in the scanned files, so this scan does not establish that inline path references are valid.
- This was a structural inventory/reference scan only. It is not a semantic requirement audit, executable link check, security review, test run or approval.

**Current status:** 14/14 canonical TDOC Drafts and 2/2 supplementary Drafts exist. Full semantic verification and source retirement remain OPEN.

## 29. Focused privacy/security clause-level audit

A focused clause-level audit was completed and committed as:

- `docs/TECHNICAL_READINESS/M1_PRIVACY_SECURITY_CLAUSE_TRACEABILITY_AUDIT.md`
- Audit commit: `7e6e7d2dd65f9ed20efd6745216e1380ef4f4526`
- Verified audit blob SHA: `5971d38c15992cd68da0245674b62a1fefde055f`

The audit re-fetched both preserved historical source drafts and the relevant canonical TDOC destinations from `docs/ar-01-schema-union`. It records exact source sections, canonical destination sections, status, evidence/gaps and follow-up for the previously identified high-risk areas:

- Privacy consent purposes, consent record schema, withdrawal propagation and policy versioning.
- Category-level retention matrix, Discovery History lifecycle and automated retention evidence.
- Processor registry, international transfer assessment and provider exit.
- Security risk-register operation and risk acceptance.
- Browser security headers and tested deployment configuration.
- Secret inventory, ownership, rotation and revocation.
- Incident severity/response ownership, evidence handling and legal-notification review.

**Focused audit conclusion:** the previously recorded semantic-gap warnings are substantiated. Related principles exist across canonical drafts, but the inspected destinations do not yet provide complete operational contracts for the listed areas. The audit assigns explicit follow-up gap IDs PRIV-G01–PRIV-G05 and SEC-G01–SEC-G06. It does not assign numeric retention periods, legal bases, age thresholds, incident deadlines, risk scores or named personnel.

This audit is intentionally limited; it does not complete PRIV-01–PRIV-20 / SEC-01–SEC-18 issue-by-issue mapping, does not establish full semantic coverage and does not authorize source retirement. Both historical source drafts remain preserved. All canonical documents remain Draft/not approved for implementation. No production code, migrations, provider integrations or infrastructure were changed.

## 30. Consent and retention contract amendments

Following the focused privacy/security audit, two canonical Drafts were amended on this branch:

- TDOC-02 — Database Schema Specification: added §13 proposed logical consent/policy-acknowledgement model and §14 cross-domain retention-register contract. Verified blob SHA: `4e12cc24e5e01ec9ad01b4d0b960980405d53202`.
- TDOC-03 — Authentication & Authorization Specification: added §19.4 consent and policy-acceptance contract, including withdrawal, downstream idempotent suppression/update tasks, staff restrictions and cross-document responsibilities. Verified blob SHA: `0c7ecabe782ac059345deb580df22cb6909a3617`.

The audit artifact `M1_PRIVACY_SECURITY_CLAUSE_TRACEABILITY_AUDIT.md` was updated to reflect these amendments (verified blob SHA at the time of this register update: `fe0547ecee83b0d1213ed4077f1e01d958a712b9`). Consent evidence and withdrawal remain PARTIAL, not CLOSED: physical schema, final purpose catalogue, legal/jurisdiction rules, processor-specific contracts, retention approval and executable acceptance evidence remain open.

TDOC-02 §14 clarifies the privacy ownership boundary:
- Domain TDOCs define the data they create and consume.
- A consolidated cross-domain privacy governance artifact must maintain the retention register; its accountable owner and canonical location must be confirmed before G2.
- TDOC-10 specifies storage-object enforcement.
- TDOC-14 specifies backup/restore reconciliation.
- TDOC-03 specifies account-state and user-request authorization.

No numeric retention period, legal basis, jurisdiction-specific age rule, or processor propagation deadline was selected. These changes are documentation-only; they do not authorize implementation, migration or production processing.

## 31. Consolidated privacy processing and retention register created

Created and re-fetched the working governance artifact:

- Path: `docs/TECHNICAL_READINESS/PRIVACY_DATA_RETENTION_REGISTER.md`
- Verified blob SHA: `c976ea99f14f6d955cc295092c37dd3ee464a391`
- 132 lines; Draft 0.1.

The register establishes:
- required metadata for each processing activity and retention entry;
- an initial 11-category processing inventory derived from the preserved privacy source;
- explicit fields for purpose, data category/classification, canonical owner, systems, processors/regions, legal basis, consent, retention trigger/duration, legal holds, disposition, propagation, verification and accountability;
- cross-system deletion/restore reconciliation requirements;
- an approval/evidence workflow and ten open governance decisions (PDR-01–PDR-10).

All initial rows remain OPEN. No retention duration, lawful basis, age rule, transfer mechanism or provider capability was invented. PDR-01 (accountable owner and canonical location) is explicitly OPEN and must be resolved before G2. The register is a readiness governance artifact, not a new canonical TDOC and not an implementation authorization.

The register does not replace the 14 canonical TDOCs or the two supplementary documents. The canonical inventory remains 14 TDOC Drafts + 2 supplementary Drafts; this is an additional readiness artifact.

## 32. Security risk and incident readiness artifact

Created and verified:

- Path: `docs/TECHNICAL_READINESS/SECURITY_RISK_AND_INCIDENT_READINESS_REGISTER.md`
- Verified blob SHA: `a33cf44b1f4739a8787798b96cc2b64dc94f88b1`
- Draft 0.1; 152 lines.

The artifact contains a source-aligned risk record template, eight initial risk-assessment work items, a security incident record contract, evidence-handling register, response checklist and ten open operational decisions. All work items remain OPEN; no risk scores or named responders were invented.

The privacy/security audit was updated after the canonical amendments and this artifact:
- Audit path: `docs/TECHNICAL_READINESS/M1_PRIVACY_SECURITY_CLAUSE_TRACEABILITY_AUDIT.md`
- Verified blob SHA: `9f5218a48f5b6e794a2443eadeafc55dff755735`

TDOC-01 §13.4, TDOC-11 §16.3 and TDOC-14 §13.4 now align the platform security lifecycle, dashboard projection and operational response/evidence requirements. These remain Drafts. Severity response targets, on-call coverage, restricted evidence-store design, chain-of-custody verification, processor communication workflow and legal-notification authority remain OPEN. No incident system or production control was deployed.

## 33. Security configuration register and canonical control updates

Created and verified:

- Path: `docs/TECHNICAL_READINESS/SECURITY_CONFIGURATION_REGISTER.md`
- Verified blob SHA: `68c9dd60d06039a1e521af5152ce8ca199d9a3f0`
- Draft 0.1; 109 lines.

It defines a metadata-only secret inventory, the minimum secret classes to inventory, a browser security-header validation matrix, required staging evidence and nine open configuration decisions. It must never contain secret values.

Canonical updates:
- TDOC-01 §12.5: browser security-header baseline and Staging validation requirements; verified blob SHA `84e896a57869f5273043c6e97c852ca3c33a2e55`.
- TDOC-14 §8.3: secret inventory/lifecycle metadata contract; verified blob SHA `b5986efd801c221e2c658886567f6b582997087e`.

The clause-level audit was updated (verified blob SHA `f4f1510c9c283785aee51aa8f767ecb1a84c4865`). Browser header and secret lifecycle clauses remain PARTIAL: exact CSP/HSTS/cookie values, secret manager, rotation intervals, key ownership/recovery, break-glass procedure and staging/rotation evidence are still OPEN. No production secret, browser header or infrastructure configuration was changed.

## 34. Privacy/security acceptance test requirements

TDOC-13 §9.5 and §16 now explicitly require future-phase test coverage for consent choices/withdrawal, retention and legal holds, deletion/restore reconciliation, browser security headers/CSP/cookies, secret scanning/rotation, and restricted incident-evidence access/provenance.

- TDOC-13 verified blob SHA: `1744868dea63502aa597ffa3cfaf2c19da7ff5be`.
- Privacy/security audit updated to record this coverage; verified blob SHA: `77be8ce4ccb6afd04c474c61a8fc71d73d94cf84`.

These are acceptance requirements only. No tests, CI scans, browser configuration, provider integration, secret rotation or restore exercise has been run. Test-tool selection and exact configuration values remain OPEN. All affected TDOCs remain Draft/not approved for implementation.

## 35. Branch isolation check

A GitHub compare of `main` against `docs/ar-01-schema-union` was performed after the latest documentation updates.

- Compare status: `ahead`.
- Working branch ahead of `main`: 91 commits.
- Working branch behind `main`: 0 commits.
- The comparison reported 35 changed paths. No merge or pull request was performed by this workstream.
- All current edits remain on `docs/ar-01-schema-union`.

This confirms the working branch has not been merged into `main` as of this check. Re-run the comparison before any future PR/merge because branch state can change.

## 36. Critical/High security release-blocker consistency correction

A cross-document inconsistency was found and corrected against the preserved security source:

- TDOC-01 §13.4: Critical and High security issues block release; only evidence-based severity reclassification is possible, not waiver. Verified blob SHA: `a58819c05f140fda356a267a43f4b9f871d1dbd9`.
- TDOC-13 §9.3: Critical/High issues cannot be waived through risk acceptance; Medium/Low acceptance remains governed and cannot override legal/provider requirements. Verified blob SHA: `1685e9391c82ed03db1738572c106c509922c2a8`.
- Privacy/security audit updated with the correction; verified blob SHA: `eebfc600a263a24902acfa3ac8285fac52139062`.

This restores alignment with the preserved security source. It does not score or accept any risk. All affected documents remain Draft/not approved.

## 37. Processor and international-transfer register refinement

The Privacy Data Retention Register now includes §2.1, defining mandatory processor/subprocessor fields: legal entity/service, processing role, data categories/purposes, regions, subprocessor change notices, DPA/contract status, transfer safeguards, security assurance, incident cooperation, deletion/exit capability and review evidence.

- Register path: `docs/TECHNICAL_READINESS/PRIVACY_DATA_RETENTION_REGISTER.md`
- Verified blob SHA: `368daf4d70296d3c3b9a020e5f84c47945937900`
- Privacy/security audit updated to reflect the refined PRIV-14 route; verified blob SHA: `93b1d61be611466585d515a81f8a2aa46c6e5d4b`.

No provider, DPA, region, transfer safeguard or legal status was approved. Actual processor entries and legal reviews remain OPEN.

## 38. Privacy/security source issue-routing milestone

The focused audit now maps all source open-issue IDs to proposed canonical destination sections:

- PRIV-01–PRIV-20: 20/20 routed.
- SEC-01–SEC-18: 18/18 routed.
- Total: 38/38 routed; 0/38 closed.

The audit explicitly labels each as ROUTED — NOT VERIFIED. This is complete initial routing coverage only, not semantic closure, legal approval, test evidence or implementation. The historical privacy/security source drafts remain preserved and must not be retired until clause-level verification and Owner review.

Latest verified audit blob SHA: `252e70169789184553441e405562b7259e55ec7d`.

## 39. Canonical TDOC status re-verification

A fresh fetch of all 14 canonical TDOC paths on `docs/ar-01-schema-union` confirmed:

- 14/14 canonical files are present.
- 14/14 remain Draft / NOT APPROVED FOR IMPLEMENTATION.
- TDOC-02, TDOC-03, TDOC-01, TDOC-11, TDOC-14 and TDOC-13 include the amendments recorded above.
- No implementation authorization, production configuration, provider activation, migration or test execution was inferred from documentation edits.

This is a status/content re-fetch, not a full semantic acceptance audit or test run. The remaining clause-level verification and Owner approval are still required.


## 40. Privacy/security semantic verification — first pass

The clause-level audit now contains a first semantic verification pass for PRIV-01 through PRIV-03, beyond the earlier routing-only mapping.

- PRIV-01 (minimum age and age assurance by jurisdiction): **PARTIAL**. Canonical authentication and storage controls provide supporting principles, but the jurisdiction launch checklist, reviewed age rule, assurance decision, evidence contract and operational behavior are not consolidated/approved.
- PRIV-02 (parental/guardian consent): **PARTIAL**. General consent-event and policy-acknowledgement contracts exist, but guardian authority/relationship verification, evidence minimization, guardian withdrawal and jurisdiction-specific conditions remain unresolved.
- PRIV-03 (legal basis per processing activity): **PARTIAL**. The Privacy Processing & Data Retention Register defines the required fields and approval workflow, but its inventory is still a draft; legal-basis entries and jurisdictional approvals remain OPEN.

Audit evidence: `M1_PRIVACY_SECURITY_CLAUSE_TRACEABILITY_AUDIT.md` §18, current blob SHA `8231fd5594fc867d2533b3f173c16d1eff46318c`.

This pass does not close any issue. The historical privacy/security source drafts remain preserved. No legal basis, age threshold, guardian-consent rule, retention duration, provider or production control was invented or approved. All canonical TDOCs remain Draft/not approved for implementation.


## 41. Privacy retention semantic verification — PRIV-04 to PRIV-06

The privacy retention register now contains §3.1 category-level lifecycle profiles for:
- **PRIV-04 — Account/profile data:** field-specific purpose, classification, lifecycle trigger, deletion/anonymization, cross-system propagation, access and verification requirements.
- **PRIV-05 — Security logs/audit records:** separation of operational security logs from the append-only global audit stream; restricted access, scoped holds, integrity and expiry verification.
- **PRIV-06 — Billing/financial records:** transaction/refund/invoice data scope, RESTRICTED classification, post-account-deletion exception handling, provider propagation and reconciliation.

The clause-level audit §19 classifies all three **PARTIAL**. No numeric retention duration, legal basis, statutory accounting period, provider region or named reviewer was invented. The profiles remain OPEN and are not approved retention schedules.

Evidence:
- Audit §19 current blob SHA: `ab4a8a07c3db31f61944969b4a0961c94f640b05`.
- Privacy retention register current blob SHA: `ad0854994ae3a0775e706e5c39ee37191d7bcc7a` (after §3.1 addition).
- TDOC-02 §14, TDOC-03 §18, TDOC-06 §§7–8 and TDOC-14 §§9/11 remain the relevant canonical contracts; their current Draft status is unchanged.

The 30-day account-deletion cancellation period is explicitly not treated as a post-deletion data-retention duration. Historical source drafts remain preserved; no issue is closed and no production implementation is authorized.


## 42. Privacy retention semantic verification — PRIV-07 to PRIV-09

A third semantic verification pass compared the preserved privacy source issue definitions and clauses against the current canonical destination drafts.

- **PRIV-07 — Support ticket and moderation evidence retention: PARTIAL.** TDOC-07 defines minimum-necessary evidence, reporter confidentiality, audited access, appeal/case dependencies and scoped retention principles; TDOC-10 defines restricted evidence-object handling and deletion propagation; TDOC-11 defines private support-ticket workflow. Missing: approved support-vs-moderation data inventory, retention classes/durations, dispute/reopen windows, hold authority/review, legal basis, processor/region, accountable roles and expiry/deletion/restore evidence.
- **PRIV-08 — Analytics raw-event retention and anonymization threshold: PARTIAL.** Consent and analytics concepts, dashboard metrics and general privacy controls exist. Missing: complete event/property inventory, essential-vs-optional catalogue, jurisdiction-specific cookie/analytics decisions, aggregation/anonymization threshold, raw/derived retention durations, provider/region, legal-basis approvals and executable propagation/expiry evidence.
- **PRIV-09 — Public contribution treatment after account deletion: PARTIAL.** TDOC-03 account deletion, TDOC-04 content lifecycle, TDOC-05 immutable provenance/contribution credit, TDOC-07 community dependencies and TDOC-10 storage deletion provide related contracts. Missing: approved per-content-type disposition/attribution matrix, reconciliation of contribution credit with anonymization, tombstone/identity-linkage design, shared-object dependency rules, downstream cleanup evidence and legal/licensing review.

New governance profiles were added to:
- `docs/TECHNICAL_READINESS/PRIVACY_DATA_RETENTION_REGISTER.md` §3.2 — PRIV-DATA-005A (support/moderation), PRIV-DATA-010A (analytics), PRIV-DATA-004A (public/shared contributions). Verified blob SHA: `13682af909d111c03f9a4d09bb8d6cc8c573757b`; commit `8abadd1baac4593c3fa1b929febbde5dc8cebe5f`.
- `docs/TECHNICAL_READINESS/M1_PRIVACY_SECURITY_CLAUSE_TRACEABILITY_AUDIT.md` §20 — pass 3. Verified blob SHA: `7ac65fef2bc7ab6873556fbd08df5a072d71fe57`; commit `1c61ccab770431725810d87e596568c289853aab`.

Source and destination evidence re-fetched for this pass:
- Historical privacy source: `d5d14011271df2a3b02c43a4a260959d70421ad6`.
- TDOC-07: `7389ad7b812a3edfc229d8b84dc5330de5a38250`.
- TDOC-11: `f46eb6a07a55721c204de86426a5ef12ff8e128b`.
- TDOC-01: `a58819c05f140fda356a267a43f4b9f871d1dbd9`.
- TDOC-14: `b5986efd801c221e2c658886567f6b582997087e`.
- TDOC-03: `0c7ecabe782ac059345deb580df22cb6909a3617`.
- TDOC-04: `11d5f50d8a0c1e0b48611ffe96e44de52eb10317`.
- TDOC-05: `616f3cba67024cd422793381de70bdfdea28c793`.
- TDOC-10: `51c7d84c070eb927ab212c8c90bf702c4a1a8abf`.

**Pass 3 result:** 3 issues inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. The three profiles are draft governance contracts only. No numeric retention period, legal basis, provider/region, attribution policy or jurisdictional interpretation was invented. Historical source drafts remain preserved; all canonical TDOCs remain Draft/not approved for implementation. No tests, production changes, migrations, provider activation, PR or merge were performed.


## 43. Privacy semantic verification — PRIV-10 to PRIV-12

A fourth semantic verification pass compared the preserved privacy source clauses with the current canonical destination drafts.

- **PRIV-10 — Profile, Interest Node, Collection and activity privacy defaults: PARTIAL.** TDOC-03 field-level authorization, TDOC-04/05 publication and visibility separation, TDOC-07 moderation precedence, TDOC-08 private Discovery History/Personal Interest Graph rules, and TDOC-12 server authorization provide supporting controls. Missing: complete field/resource default matrix, minor-specific jurisdictional defaults, user-facing explanations, cross-surface projection/invalidation rules and executable tests.
- **PRIV-11 — Supported export format, categories and download expiry: PARTIAL.** TDOC-03 defines self-export permission; TDOC-10 defines private export artifacts and secure expiry behavior; TDOC-12 routes file/export API security; TDOC-11 defines administrative export scope. Missing: approved user data categories/field mapping, final machine-readable format/schema version, exact link/package expiry, size/concurrency limits, revocation, request prioritization, deletion race behavior and executed verification evidence.
- **PRIV-12 — Initial supported import categories and file formats: PARTIAL.** TDOC-10 defines private isolated temporary import artifacts, validation, safety checks, preview/confirmation and cleanup; TDOC-12 defines API validation; TDOC-04/05/07 own editorial/content/moderation boundaries. Missing: approved category and format catalogue, schema versions, size limits, duplicate/conflict policy, rights/ownership evidence, scanning/provider capability, API preview/error contract and executed tests for security-state/other-user-data/editorial bypass prevention.

The Privacy Data Retention Register §3.3 now contains:
- PRIV-DATA-002A — privacy controls and visibility defaults;
- PRIV-DATA-012A — export requests and temporary export packages;
- PRIV-DATA-013A — import requests and temporary import packages.

Verified register blob SHA: `b77c7176d8be8e14527c0b9ea2661a65ff098090`; commit `a20d94f93c9f516f6703e9127b154319a48ecd7d`.

The clause-level audit §21 records pass 4. Verified audit blob SHA: `012645585b4e61867efca441d6f9f053f0cd4d81`; commit `3af122b7136c4e8f508667b01af5bb9b98354890`.

Source/destination evidence re-fetched:
- Historical privacy source: `d5d14011271df2a3b02c43a4a260959d70421ad6`.
- TDOC-03: `0c7ecabe782ac059345deb580df22cb6909a3617`.
- TDOC-04: `11d5f50d8a0c1e0b48611ffe96e44de52eb10317`.
- TDOC-05: `616f3cba67024cd422793381de70bdfdea28c793`.
- TDOC-08: `7327744f4ab89b3dce4df36d0933aafbc991e7d1`.
- TDOC-10: `51c7d84c070eb927ab212c8c90bf702c4a1a8abf`.
- TDOC-12: `3a2a54844e911343f3112017ad061d4ca23f1f30`.
- TDOC-13: `1685e9391c82ed03db1738572c106c509922c2a8`.

**Pass 4 result:** 3 issues inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. No default visibility policy, legal interpretation, export/import format, expiry duration, provider or production implementation was invented. The historical source drafts remain preserved. No tests, migrations, provider activation, PR or merge were performed.


## 44. Privacy semantic verification — PRIV-13 to PRIV-15

A fifth semantic verification pass compared the preserved privacy source clauses with current canonical backup/recovery, storage, architecture and provider-domain requirements.

- **PRIV-13 — Backup retention, expiry, RPO/RTO and deletion reconciliation: PARTIAL.** TDOC-14 §§9–12 defines database/storage/configuration backup coverage, monitoring, PRD recovery targets (RPO 24 hours or better; RTO 8 hours or less), quarterly restore testing as an initial target and deletion/consent reconciliation. TDOC-10 §10 defines storage deletion and scoped holds. Missing: provider/plan capability validation, verified PITR, storage coverage/regions, approved backup expiry, encryption/key recovery, measured RPO/RTO and executed restore/tombstone evidence.
- **PRIV-14 — Provider list, regions, DPAs, subprocessors and transfer mechanisms: PARTIAL.** TDOC-01 defines provider boundaries; TDOC-06 and TDOC-09 leave payment/email provider selection open; TDOC-10 and TDOC-14 require provider-region, contract, deletion and capability review. Privacy Register §§2.1/3.4 define processor metadata and lifecycle. Missing: actual provider/legal entities, data categories, regions, subprocessors, DPA status, transfer safeguards, support-access locations, backup/deletion capabilities and legal/security approvals.
- **PRIV-15 — Legal-hold authority, scope, review and release: PARTIAL.** TDOC-10 §10.3 requires scoped, authorized, audited holds with review/release; TDOC-07 defines case/evidence/appeal preservation dependencies; TDOC-14 requires hold/deletion reconciliation during recovery. Privacy Register §3.4 adds a cross-domain lifecycle profile. Missing: reviewed legal grounds, authorized roles/thresholds, review intervals, emergency workflow, hold schema, deletion-request conflict handling, provider/backup capability, release authority and post-release deletion evidence.

The Privacy Data Retention Register §3.4 now contains:
- PRIV-DATA-014A — backups, expiry and deletion reconciliation;
- PRIV-DATA-015A — third-party processors, subprocessors and international transfers;
- PRIV-DATA-016A — legal holds and retention exceptions.

Verified register blob SHA: `dba9130ec8aa0265b80b39c59a14efd4eee8c02c`; commit `09edf16e14b28e2a454150ba77f65c96b9c81f7a`.

The clause-level audit §22 records pass 5. Verified audit blob SHA: `1a374a1a50fa3a0d552bc5d1dc07e9dd37a705da`; commit `7b294bfdc9b1e660ef184e32166f78827a236d6a`.

Source/destination evidence re-fetched:
- Historical privacy source: `d5d14011271df2a3b02c43a4a260959d70421ad6`.
- TDOC-14: `b5986efd801c221e2c658886567f6b582997087e`.
- TDOC-10: `51c7d84c070eb927ab212c8c90bf702c4a1a8abf`.
- TDOC-01: `a58819c05f140fda356a267a43f4b9f871d1dbd9`.
- TDOC-06: `45ebd7edbecf7f01b59878d3bd07033120b2ff3f`.
- TDOC-09: `1d9b333173656c01e8845e3970aae83dccfd5b7e`.

**Pass 5 result:** 3 issues inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. No retention period, provider/region, transfer mechanism, legal basis, hold authority or measured recovery result was invented. No provider activation, production configuration, restore test, PR or merge was performed.


## 45. Privacy semantic verification — PRIV-16 to PRIV-18

A sixth semantic verification pass compared the preserved privacy source clauses with the current canonical consent, authentication, search/personalization, support-dashboard and testing requirements.

- **PRIV-16 — Consent categories and cookie/analytics behavior by jurisdiction: PARTIAL.** TDOC-02 §13 defines the logical purpose catalogue and append-only choice events; TDOC-03 §19.4 defines withdrawal propagation; TDOC-08 protects private history/interests and permits personalization-source controls; TDOC-11 defines analytics presentation. Missing: approved purpose/legal-basis catalogue, launch-jurisdiction matrix, actual cookie/SDK/pixel inventory, providers/regions, lifetimes, consent UI, re-prompt policy and jurisdiction-reviewed tests.
- **PRIV-17 — Data protection request support channel and operational ownership: PARTIAL.** TDOC-11 §§11.1–11.2 defines ordinary private support tickets and assignments; TDOC-03 defines identity and deletion authorization; TDOC-02 requires responsible operational-role metadata; TDOC-13 requires support and cross-user isolation tests. Missing: dedicated privacy request intake, verified public contact channel, designated privacy owner/deputies, representative verification, rights-by-jurisdiction catalogue, response deadlines/extensions, appeal route and domain response contracts.
- **PRIV-18 — Exact anonymization method for each retained shared-data category: PARTIAL.** TDOC-03 defines terminal account deletion; TDOC-04/05 define content lifecycle and provenance; TDOC-07 owns community dependencies; TDOC-08 protects search/history/interests; TDOC-10/14 define object and restore propagation. Missing: approved per-category transformations for profiles, authored content, comments, reactions, Collections, history/interests, analytics, support/moderation, billing, audit and aggregates; field-level data map; linkage-key design; re-identification threshold; method/legal approval and executed validation evidence.

The Privacy Data Retention Register §3.5 now contains:
- PRIV-DATA-017A — consent categories, cookie and analytics behavior;
- PRIV-DATA-018A — data-protection request intake and operational ownership;
- PRIV-DATA-019A — data-category-specific anonymization and re-identification assessment.

Verified register blob SHA: `6ef24e6bf23f1c459f394537eea60d2dc9e2982e`; commit `4b2b983ab5871b024f9bcfd86cc5433141b3c9a0`.

The clause-level audit §23 records pass 6. Verified audit blob SHA: `5ffa81f78aea3b33d9e2248d46153c3af45399b8`; commit `158fd09ae9164445b7cd243bae174ef22b1efc4a`.

Source/destination evidence re-fetched:
- Historical privacy source: `d5d14011271df2a3b02c43a4a260959d70421ad6`.
- TDOC-02: `4e12cc24e5e01ec9ad01b4d0b960980405d53202`.
- TDOC-03: `0c7ecabe782ac059345deb580df22cb6909a3617`.
- TDOC-08: `7327744f4ab89b3dce4df36d0933aafbc991e7d1`.
- TDOC-11: `f46eb6a07a55721c204de86426a5ef12ff8e128b`.
- TDOC-13: `1685e9391c82ed03db1738572c106c509922c2a8`.

**Pass 6 result:** 3 issues inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. No jurisdictional legal conclusion, contact address, accountable role appointment, response SLA, anonymization technique or re-identification threshold was invented. Historical source drafts remain preserved. No production configuration, consent interface, support channel, migration, PR or merge was performed.


## 46. Privacy semantic verification — PRIV-19 to PRIV-20

A seventh semantic verification pass compared the preserved privacy source clauses with current account lifecycle, retention, API concurrency and testing contracts.

- **PRIV-19 — Export/deletion race behavior and request prioritization: PARTIAL.** TDOC-03 §18 defines secure deletion confirmation, exact 30-day UTC deadline, strict cancellation boundary, idempotent scheduling/cancellation and completion only after required processing. TDOC-10 §9.1 defines private export artifact handling. TDOC-12 §§10.1–10.3 requires idempotency for export and deletion operations. TDOC-13 defines cross-user isolation, API concurrency and export/deletion/restore tests. Missing: complete per-account arbitration matrix, snapshot consistency, serialization/locking, queued/running/ready package outcomes, revocation, user notifications, legal-hold interaction, provider race behavior and executed race-test evidence.
- **PRIV-20 — Retention policy versioning and approval roles: PARTIAL.** TDOC-02 §14 requires policy version, approval/effective dates, next review and responsible role, and leaves consolidated register ownership open. TDOC-03 governs role/permission authority; TDOC-12 governs API/job idempotency; TDOC-13 governs evidence. Missing: approved PDR-01 owner/location, named domain/legal/privacy/security/finance/operational reviewers, legal authority, permission codes, approval quorum, effective-date/emergency rules, review cadence, evidence repository, formal policy lifecycle and runtime tests preventing execution from draft policies.

The Privacy Data Retention Register §3.6 now contains:
- PRIV-DATA-020A — export/deletion race arbitration and request prioritization;
- PRIV-DATA-021A — retention policy versioning, approval authority and change control.

Verified register blob SHA: `096eecfa5f872fefaea540c06ff07ac7306835ec`; commit `6f56b573bfd99c3ad217e7ae9b8432c697163382`.

The clause-level audit §24 records pass 7. Verified audit blob SHA: `cbca532f3278f70ccc904882ebc5c68101f36f2b`; commit `cb8d75c3886f33743b4c75ba7773028a6366c606`.

Source/destination evidence re-fetched:
- Historical privacy source: `d5d14011271df2a3b02c43a4a260959d70421ad6`.
- TDOC-02: `4e12cc24e5e01ec9ad01b4d0b960980405d53202`.
- TDOC-03: `0c7ecabe782ac059345deb580df22cb6909a3617`.
- TDOC-10: `51c7d84c070eb927ab212c8c90bf702c4a1a8abf`.
- TDOC-12: `3a2a54844e911343f3112017ad061d4ca23f1f30`.
- TDOC-13: `1685e9391c82ed03db1738572c106c509922c2a8`.

**Pass 7 result:** 2 issues inspected; 0 FULL; 2 PARTIAL; 0 GAP; 0 CLOSED. All PRIV-01–PRIV-20 have now received a semantic review pass; none is marked CLOSED. The 20 issues are still PARTIAL and require decisions, legal/provider evidence, operational ownership or executable tests. Historical source drafts remain preserved. No production configuration, migration, PR or merge was performed.


## 47. Security semantic verification — SEC-01 to SEC-03

The first security semantic verification pass compared preserved security-source requirements with canonical architecture, deployment, authentication, API and testing drafts.

- **SEC-01 — Cloudflare edge products/features and plan availability: PARTIAL.** TDOC-01 §§3–4 assigns Cloudflare DNS/CDN/edge security and requires actual topology/provider verification; TDOC-14 §§3.4/5 requires origin/proxy verification and prohibits assuming origin protection is deployed. Security Configuration Register §6 now records required capability checks and current public-documentation references. Missing: actual account/zone plan and add-ons, entitlements/quotas, logging/alert retention, support tier, origin configuration and Staging evidence.
- **SEC-02 — Numeric endpoint rate limits, bursts and lockout policy: PARTIAL.** TDOC-01/03 define security boundaries; TDOC-12 §11 requires layered edge/application limits and leaves numeric values open for threat/load validation; TDOC-13 requires auth/API/abuse tests. Security Configuration Register §7 now defines endpoint classes, dimensions, false-positive constraints and required evidence. Missing: numeric per-route limits, burst/lockout values, shared-network recovery policy, escalation, monitoring thresholds and executed abuse/load tests.
- **SEC-03 — MFA freshness/re-authentication windows: PARTIAL.** TDOC-03 §§8/14 defines role-based MFA and sensitive-action re-authentication but leaves risk-based freshness open; TDOC-13 requires MFA/recovery/privileged-action tests. Security Configuration Register §8 now defines action classes and verification requirements. Missing: approved action-to-risk matrix, exact freshness windows, accepted factors/fallback, provider metadata, re-challenge and recovery rules, owner and test evidence.

Security Configuration Register §6–8 now contains edge capability/plan verification, endpoint abuse/rate-limit matrix and MFA freshness/step-up policy profiles.

Verified Security Configuration Register blob SHA: `f99ea76eeaccd5e2493af3d2c8863c571dd13019`; commit `bce45c68ce21a8429ba764f06dd233d5e3b94692`.

The clause-level audit §25 records security pass 1. Verified audit blob SHA: `ebf83d71dbd15a140738ae553ad3645ad7329b19`; commit `3f769e7212698231b601868447e87dbf631cb7cb`.

Cloudflare public feature documentation checked on 2026-12-21:
- WAF overview: `https://developers.cloudflare.com/waf/`
- Turnstile plans: `https://developers.cloudflare.com/turnstile/plans/`
- Application Services plan comparison: `https://www.cloudflare.com/plans/application-services/`
- Rate-limiting rules: `https://developers.cloudflare.com/waf/rate-limiting-rules/`

The public documentation is a planning reference only; it does not prove the project's account entitlement or deployed configuration. No Cloudflare plan, numeric rate limit, lockout duration, MFA freshness window or production control was approved.

**Pass 1 result:** 3 security issues inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. No production configuration, migration, PR or merge was performed.


## 48. Security semantic verification — SEC-04 to SEC-18

The preserved security source and current canonical destinations were semantically inspected for the remaining 15 security issues. The work is recorded in:
- Security Configuration Register §9–23 — control contracts, required evidence and unresolved decisions for SEC-04–SEC-18.
- M1 Privacy & Security Clause-Level Traceability Audit §§26–28 — issue-by-issue semantic findings and gaps.

### Verified artifacts

- **Security Configuration Register:** `docs/TECHNICAL_READINESS/SECURITY_CONFIGURATION_REGISTER.md`
  - Verified blob SHA: `239b8995809180b8a0250e9e0630cca9214f541a`
  - 400 lines; contains SEC-04–SEC-18 profiles in §§7–21.
  - Commit: `ecffd1b1e60fc5da612f9699f4daacea7d1640b7`
- **Privacy & Security Clause-Level Traceability Audit:** `docs/TECHNICAL_READINESS/M1_PRIVACY_SECURITY_CLAUSE_TRACEABILITY_AUDIT.md`
  - Verified blob SHA: `00fbb231b7a07ca5c6f37eb31a2167f22ad5d023`
  - 458 lines; semantic passes 2–4 in §§26–28 and consolidated status in §29.
  - Commit: `f432075bc0e711deb34c26adf8d0c9916b6aa697`
- **Preserved security source:** `docs/TECHNICAL_DOCUMENTATION/11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md`
  - Source blob SHA inspected: `41d76ad0f71b699dc4d418dd2600dc25807a04ce`
  - Source remains unchanged and preserved.

### Issue disposition

- SEC-04 — RLS policy matrix and SQL: PARTIAL.
- SEC-05 — central authorization and trusted DB context: PARTIAL.
- SEC-06 — CSP/browser security headers: PARTIAL.
- SEC-07 — secret manager/key ownership/rotation: PARTIAL.
- SEC-08 — audit integrity/hash/serialization: PARTIAL.
- SEC-09 — security monitoring provider/signals/retention: PARTIAL.
- SEC-10 — incident response targets/on-call: PARTIAL.
- SEC-11 — SAST/DAST/scanner and CI enforcement: PARTIAL.
- SEC-12 — dependency cadence and exception workflow: PARTIAL.
- SEC-13 — production origin restriction/edge topology: PARTIAL.
- SEC-14 — provider webhook verification/replay controls: PARTIAL.
- SEC-15 — storage malware/content scanning: PARTIAL.
- SEC-16 — security contact/vulnerability disclosure: PARTIAL.
- SEC-17 — review cadence/independent assessment: PARTIAL.
- SEC-18 — security dashboard permissions/incident schema: PARTIAL.

**Cumulative security result:** SEC-01–SEC-18, 18/18 semantically inspected; 0 FULL, 18 PARTIAL, 0 GAP, 0 CLOSED. The control contracts and evidence gaps are now explicit. PARTIAL is not implementation, production verification, provider approval or release acceptance.

### Remaining dependencies

Final schema and permission catalog; actual provider plans/capabilities; exact configuration values; environment-specific Staging tests; tool/provider selection; named accountable roles and staffing; legal review; independent assessment; and Owner approval remain open. No executable RLS SQL, authorization middleware, CSP/header deployment, secret-manager configuration, audit cryptographic implementation, monitoring integration, incident rota, scanning tool, origin restriction, webhook code, public contact channel or dashboard schema was created.

### Scope and branch safety

- Historical privacy/security source drafts remain preserved.
- Canonical documents remain Draft / NOT APPROVED FOR IMPLEMENTATION.
- No PRD or CR-037 source was edited.
- `main` was not changed; no PR or merge was opened.
- No production configuration, migration, provider activation, deployment or live security test was performed.


## 49. Implementation planning inventory and Claude handoff readiness

The eight planned implementation documents in TR-003 §4.3 were created on the working branch and re-fetched from GitHub. All eight are Working Draft 0.1 and require final Owner review.

| ID | Canonical path | Verified blob SHA | Status |
|---|---|---|---|
| IP-001 | `docs/IMPLEMENTATION_PLANNING/IP-001_MVP_SCOPE_FEATURE_BREAKDOWN.md` | `66419a31891f470cf204ed49e6b4d9b7edd78978` | Draft — Owner review required |
| IP-002 | `docs/IMPLEMENTATION_PLANNING/IP-002_DEPENDENCY_MAP_IMPLEMENTATION_ORDER.md` | `b0e62232fdabab5db0698d269f2c90768d670d03` | Draft — Owner review required |
| IP-003 | `docs/IMPLEMENTATION_PLANNING/IP-003_IMPLEMENTATION_ROADMAP.md` | `31e2cfa49e2f321ffa5a670ecab1c207c4b86617` | Draft — Owner review required |
| IP-004 | `docs/IMPLEMENTATION_PLANNING/IP-004_RELEASE_PLAN.md` | `9ae4fe8bc9734d40dab082e738f2b3a94dc0c0f2` | Draft — Owner review required |
| IP-005 | `docs/IMPLEMENTATION_PLANNING/IP-005_TEAM_RESPONSIBILITIES_OWNERSHIP.md` | `a6d2d9f78e959111806cbf2c4f349003d9136153` | Draft — Owner review required |
| IP-006 | `docs/IMPLEMENTATION_PLANNING/IP-006_GITHUB_PROJECTS_ISSUES_STRUCTURE.md` | `5bf992ec890111902db886d9cd3c486ac3f09177` | Draft — Owner review required |
| IP-007 | `docs/IMPLEMENTATION_PLANNING/IP-007_DEFINITION_OF_DONE_QUALITY_GATES.md` | `8ac2f384e8f2ba8d2812bfb3931bb9e677a8dc8a` | Draft — Owner review required |
| IP-008 | `docs/IMPLEMENTATION_PLANNING/IP-008_DEVELOPMENT_HANDOFF_PACKAGE.md` | `245f107966dfcc68fec73ccb03f64ac2b8056e61` | Draft — NOT HANDED OFF |

### Handoff disposition

- Documentation package count: 8/8 created and re-fetched.
- Final Owner Review: OPEN.
- Actual task assignment to Claude: OPEN.
- Repository/branch/starting commit pin for the task: must be refreshed immediately before handoff.
- Applicable implementation gate: must be verified for the assigned task. M1 implementation remains prohibited until explicit Owner G2 authorization; later-phase work requires approval of its dependent TDOCs under OD-07.
- No PR, merge, production configuration, migration, deployment or code implementation was performed by this planning update.

The README now links all eight IP documents. Their creation does not mean they are approved, that a stage gate passed, or that a development handoff occurred.


## 50. Implementation planning pre-handoff consistency review

A cross-document pre-review was performed against the current Owner Decision Register (OD-01–OD-08), CR-037 and TR-003. This review is limited to planning-document consistency; it is not Owner approval, technical validation or implementation acceptance.

### Corrections recorded

1. **MVP Feedback and Support coverage:** CR-037 §5 explicitly includes Feedback and Support in the MVP. IP-001 now includes a dedicated capability row; IP-003/IP-004 include its operational workflow; IP-005 records support ownership as OPEN rather than assigning it by assumption.
2. **Search phase boundary:** IP-003 now distinguishes the basic search slice needed for M2 core discovery from the broader global search/filter completion in M4.
3. **Handoff governance:** IP-008 now records the pre-review, outstanding blockers and explicit NOT HANDED OFF status.

### Current verified IP artifact versions

| ID | Verified blob SHA | Version / status |
|---|---|---|
| IP-001 | `34cb3652b2b645c556b391c47b1c0cfc944cced6` | Draft 0.2 — Owner review required |
| IP-002 | `b0e62232fdabab5db0698d269f2c90768d670d03` | Draft 0.1 — Owner review required |
| IP-003 | `162b5d40a48181fdcac8d529ae2b0c77fb64a92a` | Draft 0.2 — Owner review required |
| IP-004 | `277b6b1c406b8b633e16cb93d5bc18380226bd18` | Draft 0.2 — Owner review required |
| IP-005 | `0aa3b10f3984796edb18e22005f7371c904f97a5` | Draft 0.2 — Owner review required |
| IP-006 | `5bf992ec890111902db886d9cd3c486ac3f09177` | Draft 0.1 — Owner review required |
| IP-007 | `8ac2f384e8f2ba8d2812bfb3931bb9e677a8dc8a` | Draft 0.1 — Owner review required |
| IP-008 | `85341a47949195e050c6fd0223dcd8bc645057fc` | Draft 0.2 — Final Owner review required; NOT HANDED OFF |

### Remaining handoff blockers

- Canonical TDOC subject/filename crosswalk remains open; see the earlier reconciliation sections.
- M1-relevant TDOCs are not yet Owner-approved for implementation.
- G1/G2/G3 have not been evidenced as passed by this review.
- The task-specific handoff record still lacks an Owner-authorized task, exact scope, starting commit and permitted phase.
- Support ownership, technical lead, independent reviewer, legal/privacy reviewer, finance reviewer, release operator and security incident coverage remain open where not otherwise assigned.
- Final Owner review and explicit handoff decision remain required.

### Scope safeguards

- CR-037 and the PRD source files were not modified.
- `main` was not modified; no PR or merge was created.
- No code implementation, migration, provider activation, production configuration, deployment or live security test was performed.
- All eight IP documents remain drafts. No stage gate is passed by this review.

**Pre-review disposition:** consistency corrections applied; handoff readiness remains BLOCKED pending the items above and explicit Owner decision.


## 51. Canonical TDOC path cross-check and TR-003 filename correction

The current canonical technical-documentation directory was re-fetched on the working branch. All 14 expected canonical files are present, and each file's opening metadata identifies the matching TDOC ID and canonical subject. All remain Draft / not approved for implementation.

The TR-003 inventory contained one filename typo: TDOC-08 was listed as `08_SEARCH_RECOMMENDATION_SPECIFICATION.md`, while the actual canonical file is `08_SEARCH_RECOMMENDATIONS_SPECIFICATION.md`. The TR-003 entry was corrected to the plural canonical filename.

This closes the narrow **current canonical ID/subject/path inventory check**. The issue-level semantic audit is now complete for all 38 tracked source issues (PRIV-01–PRIV-20 and SEC-01–SEC-18), but every issue remains PARTIAL. Broader paragraph-by-paragraph source-clause reconciliation, requirement closure, cross-reference normalization and Owner approval remain open.

### Current evidence

- TR-003 corrected file: `docs/TECHNICAL_READINESS/TR-003_DOCUMENTATION_MIGRATION_GITHUB_ORGANIZATION_PLAN.md`
- Current TR-003 blob SHA: `378ca0d82761d46d10a6f316977fda5e0b856e7b`
- IP-008 updated handoff package: `docs/IMPLEMENTATION_PLANNING/IP-008_DEVELOPMENT_HANDOFF_PACKAGE.md`
- Current IP-008 blob SHA: `85341a47949195e050c6fd0223dcd8bc645057fc`

### Disposition

- Canonical TDOC ID/subject/path presence: VERIFIED.
- TDOC draft approval: NOT GRANTED.
- Tracked issue-level semantic verification: 38/38 inspected; 0 FULL, 38 PARTIAL, 0 CLOSED. Broader source-clause reconciliation remains OPEN.
- M1 G2 authorization: NOT GRANTED.
- Development handoff: NOT COMPLETED.

## 52. Privacy/security issue-level semantic audit completion and handoff evidence refresh

The current clause-level audit was re-fetched from the working branch and its consolidated findings were checked against the preserved source drafts and canonical destination drafts.

### Issue-level semantic disposition

- Privacy: PRIV-01–PRIV-20, **20/20 semantically inspected**; 0 FULL, 20 PARTIAL, 0 GAP, 0 CLOSED.
- Security: SEC-01–SEC-18, **18/18 semantically inspected**; 0 FULL, 18 PARTIAL, 0 GAP, 0 CLOSED.
- Combined: **38/38 tracked issues semantically inspected**; 0 FULL, 38 PARTIAL, 0 GAP, 0 CLOSED.

The current audit records privacy passes in §§18–24 and security passes in §§25–29. Security Configuration Register §6–23 contains the control/evidence profiles for SEC-01–SEC-18. The audit's current verified blob SHA is `00fbb231b7a07ca5c6f37eb31a2167f22ad5d023`; the preserved historical security source remains `41d76ad0f71b699dc4d418dd2600dc25807a04ce`.

**Interpretation:** issue-level semantic inspection is complete, but requirement closure is not. PARTIAL means a canonical requirement or governance profile exists while one or more approvals, operational decisions, provider evidence, named ownership, implementation details or executable verification artifacts remain outstanding. No issue is closed, and neither historical source draft may be retired.

### Handoff artifact revision refresh

- IP-008 current fetched blob SHA: `85341a47949195e050c6fd0223dcd8bc645057fc` (Working Draft 0.2; NOT HANDED OFF).
- TR-003 current fetched blob SHA: `10cbd5a09373391d2395f353cfe0e106d1428023`.
- Reconciliation §50/§51 IP-008 references were refreshed to the current fetched blob SHA.

### Remaining work

1. Complete broader paragraph-by-paragraph source-clause disposition beyond the 38 tracked issue IDs; preserve exclusions with explicit reasons.
2. Reconcile remaining cross-document links and ownership references.
3. Resolve genuine governance/provider/legal/operational dependencies through their proper approval paths.
4. Complete final Owner review, confirm applicable stage-gate evidence, and record a task-specific Claude assignment only after explicit authorization.

### Scope and safeguards

Historical source drafts remain preserved. Canonical TDOCs and planning artifacts remain Draft/not approved for implementation. No PRD/CR-037 source was edited; `main` was not changed; no PR/merge, implementation, migration, provider activation, production configuration, deployment or live security test was performed.

**Disposition:** tracked privacy/security issue-level semantic audit COMPLETE; all 38 issues remain PARTIAL/OPEN. Broader source-clause reconciliation and development handoff remain OPEN.

## 53. TDOC-02 document structure and Markdown integrity correction

A structural review of the current TDOC-02 draft identified a section-ordering and formatting defect:

- Sections 13 and 14 (consent/policy-acceptance and cross-domain retention contracts) appeared before Section 12 (Phase-1 logical data dictionary).
- The draft's END marker appeared before Section 12, making the document appear to terminate before its final data-dictionary section.
- Five entity-list entries had unclosed inline-code delimiters: `appeals`, `collection_items`, `search_events`, `notification_preferences` and `team_tasks`.

The document was corrected without changing the substantive requirements:
1. Restored numerical top-level order: Sections 1–14.
2. Moved Sections 13 and 14 after Section 12.
3. Moved the END marker to the actual end of the document.
4. Closed the five malformed inline-code spans.

### Verification

- File: `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md`
- Verified current blob SHA: `a68824c38b96d413cd49dcf668b76bf7f3bdd887`
- Commit: `1a285f9a7b528d178a7fe54d6bd3b53a67690a9a`
- Re-fetch confirmed Sections 1–14 are in order, the END marker is last, and no malformed entity-list code spans remain.

This is a documentation-structure correction only. TDOC-02 remains Draft / NOT APPROVED FOR IMPLEMENTATION. No schema SQL, migration, RLS policy, production database or runtime behavior was changed.

## 54. Security Configuration Register numbering, scope and cross-reference correction

A structural audit found that the Security Configuration Register had two competing numbering sequences: its original Sections 1–5 and the appended SEC-01–SEC-18 profiles, which restarted at Section 4. Its original END marker also appeared before the appended profiles. The document metadata described only the original secret/header scope despite the expanded security-control content.

### Corrections

- Preserved the original Sections 1–5.
- Renumbered SEC-01–SEC-18 profiles consecutively as Sections 6–23.
- Renumbered the consolidated SEC-04–SEC-18 disposition as Section 24.
- Moved the END marker to the actual end of the register.
- Updated the register scope description and advanced its working-draft version to 0.2.
- Updated cross-references in the Privacy/Security Traceability Audit and this reconciliation register to match the new section numbers.

### Current verified artifacts

- Security Configuration Register: `docs/TECHNICAL_READINESS/SECURITY_CONFIGURATION_REGISTER.md`
  - Current fetched blob SHA: `66aef7fe1049d60bd8ca5e76d2294dc957275ee9`
  - Update commit: `758d2dd33f9f707e2033b7623ee113fc13d715c9`
- Privacy/Security Traceability Audit:
  - Current fetched blob SHA: `00fbb231b7a07ca5c6f37eb31a2167f22ad5d023`
  - Update commit: `d9a0f99480dd29a3ea2c53148549ea607d58d357`

The numbering correction does not change any SEC issue disposition: SEC-01–SEC-18 remain PARTIAL/OPEN. No secret value, security configuration, provider, production control, migration or runtime code was added or activated. The register remains Draft / NOT APPROVED.

**Disposition:** structural numbering and cross-reference correction recorded; implementation and evidence dependencies remain open.

## 55. Current audit metadata and TDOC-02 version verification

The audit metadata was aligned with its actual completed issue-level scope, and the TDOC-02 working version was advanced to reflect its structural correction.

### Verified revisions

- Privacy/Security Traceability Audit:
  - Current blob SHA: `00fbb231b7a07ca5c6f37eb31a2167f22ad5d023`
  - Audit date: 2026-12-21.
  - Scope now explicitly states that all 38 tracked issue IDs were semantically inspected and remain PARTIAL/OPEN; exhaustive paragraph-by-paragraph source reconciliation remains OPEN.
- TDOC-02 Database Schema:
  - Current blob SHA: `a68824c38b96d413cd49dcf668b76bf7f3bdd887`
  - Version: Working Draft 0.2.
  - Status: DRAFT — NOT APPROVED.
  - Sections 1–14 remain sequential; the END marker remains at the end.
- Security Configuration Register:
  - Current blob SHA: `66aef7fe1049d60bd8ca5e76d2294dc957275ee9`
  - Sections 1–24 remain sequential; SEC-01–SEC-18 are mapped to Sections 6–23 and the END marker is last.
- IP-008 Development Handoff Package:
  - Current blob SHA: `85341a47949195e050c6fd0223dcd8bc645057fc`
  - Status remains DRAFT — FINAL OWNER REVIEW REQUIRED; NOT YET HANDED OFF.

No implementation authorization or stage-gate approval is implied by these metadata/version corrections.

## 56. IP-008 handoff package consistency refresh

The current IP-008 draft was re-reviewed after the Security Configuration Register and TDOC-02 corrections.

### Corrections

- Reordered the final sections so Section 11 (Traceability) precedes Section 12 (Preliminary cross-document review).
- Advanced IP-008 to Working Draft 0.3.
- Added the Security Configuration Register section-renumbering correction and its cross-reference impact.
- Recorded the 38/38 tracked privacy/security issue-level semantic inspections, while explicitly preserving their PARTIAL/OPEN status and the broader source-paragraph reconciliation gap.
- Recorded the TDOC-02 structure correction and Working Draft 0.2 status.
- Kept the task-specific Claude assignment, starting commit pin, gate authorization and final Owner handoff decision OPEN.

### Verification

- IP-008 current blob SHA: `93d879b8b46e2acc1f7450edc1a513553c2c3fee`
- Section order: 11 before 12.
- END marker: last document element.
- Status remains DRAFT — FINAL OWNER REVIEW REQUIRED; NOT YET HANDED OFF.

This update improves handoff accuracy but does not itself authorize Claude to begin implementation or claim that handoff has occurred.


## 58. WIF-M1-READINESS-01 source reconciliation and D1–D5 application

The requirement-ID-level reconciliation is recorded in M1_SOURCE_CLAUSE_RECONCILIATION.md. It provides the working TDOC-01–TDOC-14 subject/path/source crosswalk, 67 requirement dispositions (FULL 30, PARTIAL 30, GAP 0, NOT_APPLICABLE 7 after full-text review of selected rows), D1–D5 resolutions and a G2 evidence checklist.

### Owner decision verification

D1–D5 were already present in M1_PREPARATION_DECISION_REGISTER.md when this pass began; they were verified in the remote branch and were not re-recorded as new decisions. This avoids duplicate decision entries.

### Consistency updates applied

- TDOC-03 advanced to Working Draft 0.3: MFA applies to every Admin under D1; content.review is removed from Content Editor default grants under D2; role-change email notification is mandatory under ROLE-007.
- TDOC-02 advanced to Working Draft 0.3: audit-log prior/result value fields were added with allowlist restrictions; proposed idempotency keys were added to outbox/job field lists, with uniqueness scope still open.
- DESIGN_SYSTEM advanced to Working Draft 0.2: IBM Plex Mono is retained for monospace metadata/formulas under D5; Sepia reading mode and adjustable text size are represented.
- TDOC-13 advanced to Working Draft 0.2: D4's narrow Owner exception for Critical/High non-security defects is documented; security findings remain non-waivable.
- TDOC-07 advanced to Working Draft 0.2: copyright notice, takedown and counter-notice workflow boundary is assigned to §13.5 under D3; legal parameters remain open.
- LEGAL_POLICY_READINESS_REGISTER.md was created as a tracking register only; it is not legal advice or policy approval.
- CLAUDE_PROJECT_RULES.md advanced to Working Draft 0.2: approved PRD requirements now rank above unapproved draft TDOCs; MFA rule aligns with D1.

### Verification snapshot

| File | Verified blob SHA |
|---|---|
| docs/TECHNICAL_READINESS/M1_PREPARATION_DECISION_REGISTER.md | 68a7b15bea8d2c5907340990cbc040e175e574a6 |
| docs/TECHNICAL_READINESS/M1_SOURCE_CLAUSE_RECONCILIATION.md | f76da6dc8fc1f03d24e346b3a3838097af9838ae |
| docs/TECHNICAL_READINESS/LEGAL_POLICY_READINESS_REGISTER.md | 96f50fbddefc27ed3e3945702de0ac7da5fcaaee |
| docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md | b8a7d624341e7bab1a3082444266a3e449947917 |
| docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md | 135bb059a52a7c4a42e27e8a04d1e3b5d173d7a6 |
| docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_SPECIFICATION.md | dcdc741dabaea16662ba2b36714beb6821449d5e |
| docs/TECHNICAL_DOCUMENTATION/13_TESTING_ACCEPTANCE_SPECIFICATION.md | b5d3d50f779f9339b4a015a4639bfc7e02439a83 |
| docs/DESIGN_SYSTEM.md | c2a4c7702061ecc0b6dccbdcc9a0545b939e77b5 |
| docs/CLAUDE_PROJECT_RULES.md | 30aa91217573ad3444bad24412974f4ea4e7f1d4 |

### Remaining limitations

- The crosswalk and dispositions remain DRAFT pending Owner review.
- S-basis rows are not closed; source and destination text must be read and reconciled.
- 11.013 is now PARTIAL rather than GAP: the required policy set is tracked, but policy texts and legal approvals remain OPEN.
- No legal/provider/operational evidence is fabricated or inferred.
- G2 remains NOT PASSED; M1 implementation remains NOT AUTHORIZED.

## 59. WIF-M1-READINESS-05 — current canonical inventory snapshot

**Verified:** 2026-12-22  
**Tree commit inspected:** `548b4350cc12a194b1eb9f404accbd3449b721c1`  
**Repository tree:** 68 entries; TDOC directory: 23 Markdown files.

The current tree contains one identifiable canonical path for each of the 14 approved TDOC subjects, plus nine preserved source drafts whose numeric prefixes overlap the canonical IDs. The duplicate numeric prefixes are therefore not additional canonical TDOCs. They are retained source history and must not be used as canonical references.

### 59.1 Canonical 14 — exact paths

| Canonical ID | Canonical path |
|---|---|
| TDOC-01 | `01_TECHNICAL_ARCHITECTURE_SPECIFICATION.md` |
| TDOC-02 | `02_DATABASE_SCHEMA_SPECIFICATION.md` |
| TDOC-03 | `03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md` |
| TDOC-04 | `04_CONTENT_MANAGEMENT_SPECIFICATION.md` |
| TDOC-05 | `05_KNOWLEDGE_GRAPH_WHAT_IF_SPECIFICATION.md` |
| TDOC-06 | `06_BILLING_ENTITLEMENT_SPECIFICATION.md` |
| TDOC-07 | `07_COMMUNITY_MODERATION_SPECIFICATION.md` |
| TDOC-08 | `08_SEARCH_RECOMMENDATIONS_SPECIFICATION.md` |
| TDOC-09 | `09_NOTIFICATIONS_BACKGROUND_JOBS_SPECIFICATION.md` |
| TDOC-10 | `10_STORAGE_MEDIA_SECURITY_SPECIFICATION.md` |
| TDOC-11 | `11_ADMIN_TEAM_DASHBOARD_SPECIFICATION.md` |
| TDOC-12 | `12_API_INTEGRATION_SPECIFICATION.md` |
| TDOC-13 | `13_TESTING_ACCEPTANCE_SPECIFICATION.md` |
| TDOC-14 | `14_DEPLOYMENT_BACKUP_RECOVERY_SPECIFICATION.md` |

Supplementary files remain `docs/DESIGN_SYSTEM.md` and `docs/CLAUDE_PROJECT_RULES.md`; they do not consume TDOC IDs.

### 59.2 Nine preserved source drafts

The following files remain preserved and are not canonical TDOC IDs:

- `03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md`
- `04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md`
- `05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md`
- `06_CONTENT_LIFECYCLE_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md`
- `07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md`
- `08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md`
- `09_NOTIFICATION_SYSTEM_SPECIFICATION.md`
- `10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md`
- `11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md`

### 59.3 Inventory disposition

- **Structural inventory:** the 14 canonical paths and two supplementary files are present in the inspected tree.
- **Source preservation:** all nine historical/source drafts remain present; none was renamed or deleted.
- **Numbering rule:** internal links, handoff instructions and new references must use the canonical path in §59.1. A source draft's filename prefix does not make it canonical.
- **Remaining work:** requirement-level source-to-canonical traceability, internal-link normalization, semantic consistency and complete package QA remain open. The presence of all 14 files is not proof that every source requirement has been fully merged or approved.
- **Gate:** this structural inventory snapshot does not pass G2 or authorize implementation.

**Disposition:** canonical path inventory structurally reconciled; semantic reconciliation and final documentation integrity audit remain OPEN.

**END — WIF-M1-READINESS-05 INVENTORY SNAPSHOT**

## 66. Current status — 2026-12-27 (WIF-M1-READINESS-13)

Earlier sections are point-in-time records.

| Item | Status |
|---|---|
| Structural inventory: 14 canonical TDOCs and 2 supplementary documents | Complete |
| Source preservation: 9 source drafts present, none renamed or deleted | Verified. Later edits to them are status lines, plus earlier M1 edits recorded in Git history |
| Semantic source-to-canonical reconciliation (requirement by requirement) | Remaining work |
| Package-wide semantic consistency audit | Remaining work |

This inventory audit is **not** complete.


## Current evidence update — 2026-12-27 (WIF-M1-READINESS-14)

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**.
