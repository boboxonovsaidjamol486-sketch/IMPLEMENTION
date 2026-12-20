# M1 TDOC-04 / TDOC-05 Content Model, Knowledge Graph & Editorial Workflow Merge Map

**Project:** WHAT IF LAB  
**Artifact ID:** M1-TDOC04-05-MERGE-MAP  
**Status:** DRAFT — RECONCILIATION ARTIFACT; NOT APPROVED FOR IMPLEMENTATION  
**Branch:** `docs/ar-01-schema-union`  
**Canonical targets:**  
- TDOC-04 — Content Management Specification  
- TDOC-05 — Knowledge Graph & What If Specification  

**Sources:** Current TDOC-05 Content Model & Versioning; current TDOC-06 Content Lifecycle & Editorial Workflow; PRD Sections 04, 05, 06, 10 and 11; TDOC-02 and TDOC-03; CR-037; OD-02, OD-07 and OD-08.

---

## 1. Purpose and reconciliation outcome

The current TDOC-05 and TDOC-06 drafts overlap, but they do not represent a simple one-file-to-one-file rename.

The canonical subject inventory requires:
- **TDOC-04 — Content Management:** content-management lifecycle, editorial workflow, review, approval, publication, scheduling, correction, archive, community contribution merge, quality-label governance, workflow audit and downstream events.
- **TDOC-05 — Knowledge Graph & What If:** shared content identity/type/origin model, immutable content-version and provenance model, Topic/Connection/What If typed structures, Knowledge Graph and typed relationships, Unexpected Connections qualification, scenario outcomes/branching and cross-content graph semantics.

This division preserves the earlier provisional mapping while making ownership explicit:
- The generic identity/version/provenance contract remains in canonical TDOC-05 because the content graph and all typed content depend on it.
- Editorial decision and publication state machines belong in canonical TDOC-04.
- TDOC-04 references canonical identity/version IDs and never redefines the content schema.
- TDOC-05 describes content structures and immutable snapshots but does not duplicate editorial state-transition logic.

Both existing source drafts remain unchanged. This map is additive and does not authorize implementation, migrations, file renames, deletion of source drafts, or publication.

## 2. Source inventory and verified revisions

| Source | Current path | Audited blob SHA | Canonical disposition |
|---|---|---|---|
| Current TDOC-05 | `docs/TECHNICAL_DOCUMENTATION/05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md` | `a75dc36d1babd2b89f3b5c52ba20702e7e9e007b` | Split across canonical TDOC-05 (identity, versioning, typed structures, provenance, graph) and TDOC-04 (workflow-specific semantics and acceptance). |
| Current TDOC-06 | `docs/TECHNICAL_DOCUMENTATION/06_CONTENT_LIFECYCLE_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md` | `9d0500920aa6a5b5c8dc5cced64587e574462626` | Primary source for canonical TDOC-04. Cross-reference canonical TDOC-05 for content identity/version structure and canonical TDOC-07 for moderation state machines. |
| PRD Section 04 | `docs/PRD/04_DISCOVER_AND_CONTENT_SYSTEM.md` | `28899e6d45806047bf2743542420f17729d34827` | Product authority for content types/groupings, Topic structure, editorial quality, Discover, initial Topic Library, workflow, labels, revisions and AI boundaries. |
| PRD Section 05 | `docs/PRD/SECTION 05 — CONNECTIONS & WHAT IF.md` | `0b1eeb1ff58bc5b4abd879443925fefe9f5a0749` | Product authority for Connection/What If structures, evidence, Knowledge Graph, collaborative improvements, scenario outcomes, discovery and sharing. |
| PRD Section 06 | `docs/PRD/SECTION 06 — COMMUNITY & MODERATION.md` | `506944c8ca37d04d0bdad27c9e9302bd3e76c277` | Source for moderation/report/appeal boundaries; detailed moderation lifecycle belongs in canonical TDOC-07. |
| PRD Section 10 | `docs/PRD/SECTION 10 — OWNER CONTROL CENTER & ANALYTICS.md` | `979f1116546f15077ed57de7b981e5964ea789ee` | Source for Owner publication authority, review operations, scheduling, corrections, archive and bulk-operation controls. |
| PRD Section 11 | `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` | `cb7d469b8e6bbb2e13415972275dc583ae5d2b71` | Cross-cutting source; canonical TDOC-04/05 retain only content workflow, content integrity, safe rendering, access-control and audit requirements they own. |
| TDOC-02 | `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` | `edfa4cab2de30398d7791d12cab0e30df6d71a2d` | Physical/logical schema inventory and M1 boundary; canonical TDOC-02 owns final relational definitions. |
| TDOC-03 | `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` | `0e68fd59b21563655094f47ca9ae3bccf6a805b2` | Authoritative roles, permissions, authorization evaluation, RLS and sensitive-action policy. |

## 3. Canonical ownership contract

| Concern | Canonical owner | Boundary |
|---|---|---|
| Stable content identity and common content dimensions | TDOC-05 | One identity per content item; exactly three content types and independent origin. |
| Immutable version structure, version numbering, version hash and version lineage | TDOC-05 | Describes authored snapshots and version integrity, not editorial decisions. |
| Topic, Connection and What If typed payloads | TDOC-05 | Defines required structured fields and validation semantics. |
| Content source/provenance and contributor attribution | TDOC-05 | Version-scoped provenance and attribution model. |
| Knowledge nodes, edges, typed relationships and graph traversal semantics | TDOC-05 | PostgreSQL-first graph model; no separate graph database requirement for MVP. |
| Unexpected Connections qualification | TDOC-05 | Curated grouping of qualifying CONNECTION content, never a fourth content type. |
| What If outcomes, branching and scenario integrity | TDOC-05 | Version-scoped outcomes; no cross-version branch corruption. |
| Editorial states and transitions | TDOC-04 | DRAFT, SUBMITTED, UNDER_REVIEW, REVISION_REQUIRED, APPROVED, PUBLISHED, ARCHIVED. |
| LAB Original and Community editorial workflows | TDOC-04 | Human review, submission, approval and publication authority. |
| Review queue, reviewer assignment and separation of duties | TDOC-04 | Assignment is not approval permission; authors cannot approve own versions. |
| Scheduling, publish/unpublish, archive, correction and rollback workflow | TDOC-04 | Exact approved version and transactional publication. |
| Community improvement proposal and accepted merge workflow | TDOC-04 | Acceptance creates a new draft/version; does not mutate published content. |
| Quality-label assignment/revocation governance | TDOC-04 | Labels are not workflow states or evidence classifications. |
| Report, moderation case, sanction and appeal state machines | TDOC-07 | TDOC-04/05 only consume moderation holds/visibility decisions. |
| Roles, permissions, account status and RLS | TDOC-03 | Both TDOC-04/05 refer to permission codes; neither defines a competing RBAC system. |
| Physical tables, keys, constraints, indexes and FK behavior | TDOC-02 | TDOC-04/05 specify logical requirements only. |
| Notification delivery, outbox and retry mechanics | TDOC-09 | TDOC-04 emits workflow events; TDOC-09 owns delivery mechanics. |
| Search/Discover ranking and recommendation mechanics | TDOC-08 | TDOC-04/05 define authoritative source events and content eligibility. |
| API endpoints and request/response contracts | TDOC-12 | TDOC-04/05 define domain operations and invariants; TDOC-12 owns endpoint contracts. |
| Test strategy and release acceptance evidence | TDOC-13 | TDOC-04/05 supply domain acceptance scenarios. |

## 4. Current TDOC-05 section-by-section disposition

| Current TDOC-05 section | Canonical destination | Action | Required preservation |
|---|---|---|---|
| §1 Purpose | TDOC-05 §§1–2; selected workflow scope to TDOC-04 | Split | Keep content identity, types, typed structures, provenance, versions, graph and grouping in TDOC-05. Move editorial workflow, publication operations and workflow acceptance into TDOC-04. |
| §2 Governing requirements and decisions | Both | Split | PRD-04 content structure/editorial requirements split by ownership; PRD-05 Connection/What If/graph requirements primarily TDOC-05; OD-02 and OD-08 retained in both as relevant. |
| §2.1 PRD Section 04 | Both | Split | Topic structure, type/origin/grouping, provenance, initial library and quality distinctions to TDOC-05; editorial review sequence, publishing, correction and AI publishing restriction to TDOC-04. Discover ranking/feed composition to TDOC-08. |
| §2.2 PRD Section 05 | TDOC-05 and TDOC-04 | Split | Connection and What If structures, evidence levels, source metadata and graph to TDOC-05; community improvement proposal review/acceptance/merge and publication workflow to TDOC-04. |
| §2.3 PRD Sections 08 and 12 | TDOC-05 / TDOC-08 / TDOC-01 | Cross-reference | PostgreSQL graph foundation and no Neo4j requirement remain TDOC-05; search/recommendation implementation is TDOC-08; system architecture is TDOC-01. |
| §2.4 OD-02 canonical dimensions | TDOC-05 | Retain | Exactly TOPIC, CONNECTION, WHAT_IF; origin LAB_ORIGINAL/COMMUNITY; Unexpected Connections is a qualifying CONNECTION grouping; four UI groupings are not four persisted types. |
| §2.5 Other architecture decisions | TDOC-05 with references | Retain/split | CR-024 immutable versions and CR-025 PostgreSQL graph remain TDOC-05; CR-027 Collections reference common content identity but Collections feature belongs to its relevant profile/community/search specs; CR-017 immutable published versions cross-referenced by TDOC-04. |
| §3 Core domain model | TDOC-05 | Retain | Stable content identity, independent type/origin dimensions and content identity lifecycle. |
| §3.1 Common content identity | TDOC-05 | Retain | Stable ID used by URLs, Collections, graph, authorship, reports, search and analytics; all references use common content identity. |
| §3.2 Canonical dimensions | TDOC-05, with state references to TDOC-04/07 | Retain and cross-reference | Keep content type, origin, quality label, editorial state, moderation state, version state and discovery grouping distinct. TDOC-04 owns editorial state machine; TDOC-07 owns moderation state machine. |
| §3.3 Content identity lifecycle | TDOC-05 | Retain | Identity survives edits, archive and version changes; corrections create versions; deletion/anonymization follows TDOC-10. |
| §4 Proposed relational architecture | TDOC-05 + TDOC-04; TDOC-02 owns schema | Split | Common identity, version structures, type extensions, source/provenance and relationships to TDOC-05. Review events, publication events, scheduling, proposal records and workflow entities to TDOC-04. All are logical proposals, not DDL. |
| §4.1 Entity inventory | Both | Split | Keep contents, content_versions, type-specific detail, sources, contributors, relationships, taxonomy and discovery flags in TDOC-05. Keep review events, publication events, review assignments, community improvement proposals and editorial workflow entities in TDOC-04. |
| §4.2 `contents` stable identity | TDOC-05 | Retain | Stable UUID, type, origin, creator, current/published version pointers, lifecycle/visibility/moderation separation, creation/update/archive semantics. Physical schema belongs to TDOC-02. |
| §4.3 `content_versions` immutable records | TDOC-05 | Retain | Version ID, parent content, monotonic version number, kind, snapshot, change summary, creator/time, base version, hash, immutable payload and no in-place edits. |
| §4.4 Topic version | TDOC-05 | Retain | Required Topic fields and version-scoped detail model; shared fields have one source of truth. |
| §4.4 Connection version | TDOC-05 | Retain | At least two distinct concepts, explanation, why it matters, examples, factual/analogy/hypothesis classification, evidence level, sources and related Connections. |
| §4.4 What If version | TDOC-05 | Retain and expand from PRD-05 | Question, initial conditions, assumptions, outcomes, reasoning, limitations, real-world links, sources and further questions; branching outcome rows remain version-scoped. |
| §4.5 Content source and provenance | TDOC-05 | Retain | Version-linked source name, author/organization, URL, publication/access date, claim supported; credibility is reviewed, not inferred; no fabricated sources. |
| §4.6 Authorship, contributors and provenance | TDOC-05 | Retain | Separate origin, original creator, version contributors, editors/reviewers and approval actor; preserve credit without exposing private moderation/reviewer notes. |
| §5 Unexpected Connections grouping | TDOC-05 | Retain | Qualifying CONNECTION grouping; no fourth content type, no origin mutation, no automatic AI assignment; one source of truth for qualification. |
| §6 Editorial, publication and moderation separation | TDOC-04 and TDOC-07; dimensions remain referenced in TDOC-05 | Split | TDOC-05 defines separate dimensions; TDOC-04 owns editorial/publication transitions; TDOC-07 owns moderation/report/appeal state. |
| §7 Version lifecycle and publication semantics | Both | Split | TDOC-05 owns immutable snapshot/version semantics, lineage and version reconstruction. TDOC-04 owns editorial transition, approval, publication pointer change, correction/rollback workflow and archive/unpublish action. |
| §7.1 Draft and revision | TDOC-05 + TDOC-04 | Split | Snapshot/version creation, immutability, concurrency and stale edit detection to TDOC-05; submission, review comments and revision-request transitions to TDOC-04. |
| §7.2 Approval and publication | TDOC-04 | Move | Exact approved version, publisher permission, audit, published pointer transaction and downstream event requirements. TDOC-05 only defines version pointer integrity. |
| §7.3 Corrections and rollback | Both | Split | New immutable version and lineage to TDOC-05; correction reason, approval, rollback authorization and visible notice workflow to TDOC-04. |
| §7.4 Archival and hiding | TDOC-04 / TDOC-07 / TDOC-10 | Split | Archive/unpublish editorial action to TDOC-04; moderation hide/restore to TDOC-07; retention/deletion to TDOC-10. TDOC-05 preserves immutable content history and identity semantics. |
| §8 Typed relationships and content graph | TDOC-05 | Retain | Relationship types, directionality, duplicate/self-link rules, version references, graph traversal privacy/visibility and PostgreSQL-first design. |
| §9 Taxonomy, tags and classification | TDOC-05 | Retain | Controlled categories/tags; Connection classification separate from evidence level; What If knowledge classification separate from category/complexity; quality labels separate from popularity. |
| §10 Permissions and security requirements | TDOC-03 plus domain-specific references in TDOC-04/05 | Cross-reference | Preserve public-read eligibility, creator draft ownership, origin protection, editor merge authority, private draft/review restrictions, server-side/RLS checks and no subscription privilege leakage. TDOC-03 owns permission semantics. |
| §11 Data integrity, concurrency and performance | Both / TDOC-02 / TDOC-09 / TDOC-08 | Split | Content/version atomicity, version numbering, hash, relationships and stale-edit detection to TDOC-05; review/publish/outbox concurrency to TDOC-04; physical indexes to TDOC-02; projections to TDOC-08/09. No numeric performance budget. |
| §12 Proposed acceptance criteria | Both | Split | Common identity, typed structures, provenance, version integrity and graph acceptance to TDOC-05; workflow, review, publication, correction, moderation separation and downstream events to TDOC-04. |
| §13 Open items before implementation | Both and relevant later TDOCs | Split | JSONB vs normalized payload, endpoint model, graph relationship versioning and taxonomy to TDOC-05/02; workflow states, permissions, moderation, quality labels and operational policies to TDOC-04/07/03/09. |
| §14 Phase boundary | Both | Retain with clarification | Both remain later product-domain specifications; neither expands M1 implementation scope under OD-08. |
| §15 Source references | Both | Split/update | Canonical TDOC-05 references graph/content model sources; TDOC-04 references editorial/workflow/Owner Control Center and moderation dependencies. Update internal TDOC references after canonical IDs are stable. |

## 5. Current TDOC-06 section-by-section disposition

Current TDOC-06 is the principal source for canonical TDOC-04. It should not be renumbered blindly: it contains several cross-domain concerns that need explicit ownership boundaries.

| Current TDOC-06 section | Canonical destination | Action | Required preservation |
|---|---|---|---|
| §1 Purpose and scope | TDOC-04 | Retain | Editorial submission/review/revision/approval/publication; LAB Original and Community workflows; reviewer assignment; scheduling; correction/archive; accepted community improvements; quality labels; workflow audit/events. |
| §2 Governing requirements and precedence | TDOC-04, with TDOC-05/07 references | Retain/split | PRD-04 editorial rules, PRD-05 contribution workflow, PRD-06 moderation separation, PRD-10 Owner authority and CR-006/017/024 retained. |
| §2.1 PRD Section 04 | TDOC-04 | Retain | Human review, fact-checking, reliable sources, Draft→Review→Revision→Approved→Published mapping, Owner final authority, attribution, correction and no AI auto-publication. |
| §2.2 PRD Section 05 | TDOC-04 + TDOC-05 | Split | Connection/What If quality and evidence structures to TDOC-05; detailed submission/review/acceptance/merge workflow to TDOC-04. |
| §2.3 PRD Section 06 | TDOC-07; TDOC-04 cross-reference | Split | Reports, moderation cases, sanctions and appeals belong to TDOC-07. Preserve editorial/moderation independence, temporary hide integration, human review and appeal behavior as workflow boundary rules. |
| §2.4 PRD Section 10 | TDOC-04 and TDOC-11 | Split | Review assignment, content corrections, publication scheduling, archive and content bulk operations to TDOC-04. Broader Owner Control Center/dashboard UI and team analytics to canonical TDOC-11. |
| §2.5 CR-037 and owner decisions | TDOC-04 | Retain | CR-006 workflow separation; CR-017 immutable published versions; CR-024 unified model; OD-02 and OD-08 boundaries. |
| §2.6 Workflow terminology reconciliation | TDOC-04 | Retain | Preserve the normalized editorial state model and mapping from PRD-04 concise terminology to detailed PRD-05 sequence. Do not introduce a direct publish bypass. |
| §3 Independent state dimensions | TDOC-04 | Retain | Keep type, origin, version, editorial status, moderation status, visibility, account status, quality label and discovery grouping independent. Cross-reference canonical definitions. |
| §4 Canonical editorial state model | TDOC-04 | Retain | DRAFT, SUBMITTED, UNDER_REVIEW, REVISION_REQUIRED, APPROVED, PUBLISHED, ARCHIVED and all transition guards. |
| §4.1 States | TDOC-04 | Retain | Preserve meanings and public visibility rules for every state. |
| §4.2 Allowed transitions | TDOC-04 | Retain | Preserve every transition, actor, guard, no direct publish path and no author self-approval. |
| §4.3 State invariants | TDOC-04 + TDOC-05 | Split | Workflow authorization, audit and idempotency to TDOC-04; immutable version snapshot and version hash semantics cross-reference TDOC-05. |
| §5 LAB Original workflow | TDOC-04 | Retain | Roles, human review, fact-checking, checklist, Owner authority, independent review and prohibition on AI auto-publish. |
| §5.1 Roles and responsibilities | TDOC-04 / TDOC-03 | Retain/cross-reference | Preserve creator, Content Editor, reviewer, approver, publisher and Owner responsibilities; TDOC-03 remains authoritative for actual permission grants. |
| §5.2 LAB Original review checklist | TDOC-04 with typed criteria from TDOC-05 | Retain | All factual/source/claim, hypothesis/analogy, clarity, originality, copyright, type/origin/label and rendering checks. Numeric score cannot override critical defect. |
| §5.3 LAB Original flow | TDOC-04 | Retain | Full sequence from draft through human review, revision, approval, Owner/authorized publication and downstream event. |
| §6 Community Creation workflow | TDOC-04 | Retain | Community origin disclosure, original author attribution, review and approval, no subscription-based review/ranking advantage. |
| §6.1 Origin and public identity | TDOC-04 + TDOC-05 | Split | Origin dimension and creator identity are canonical TDOC-05; workflow/public disclosure and no relabeling as LAB Original remain TDOC-04. |
| §6.2 Submission and review | TDOC-04 | Retain | Immutable submission snapshot, review, feedback, approval/publish permission and no Pro priority. |
| §6.3 Community Featured | TDOC-04 | Retain | Recognition label only; eligible published Community content; audited selection/revocation; not scientific verification. |
| §6.4 Community improvements | TDOC-04 + TDOC-05 | Split | Proposal state machine, accept/reject, review, merge, stale-base reconciliation and contributor credit workflow to TDOC-04; immutable new version and contributor record structure to TDOC-05. |
| §7 Review queue, assignment and separation of duties | TDOC-04 | Retain | Queue filters, reviewer assignment/reassignment, workload, due metadata only if policy defined; assignment does not grant approval. |
| §7.1 Review assignment | TDOC-04 | Retain | All queue capabilities and no invented SLA. |
| §7.2 Reviewer conflict controls | TDOC-04 | Retain | No self-approval, conflicts declared, independent review for high-impact LAB Originals, Owner-recorded exception where staffing limited, reviewer cannot alter submitted snapshot. |
| §7.3 Owner authority | TDOC-04 / TDOC-03 | Retain/cross-reference | Owner final publication authority, explicit delegation, reasoned audited override, no rewriting history. |
| §8 Publication, scheduling and visibility | TDOC-04 | Retain | Transactional publish, scheduled publish, unpublish, visibility separation and archive. |
| §8.1 Publication transaction | TDOC-04 | Retain | Identity/status/permission, exact approved version/hash, moderation/legal holds, concurrency recheck, atomic pointer update, audit and outbox. |
| §8.2 Scheduled publication | TDOC-04 + TDOC-09 | Split | Approved-version/UTC schedule, execution-time revalidation, cancellation/reschedule audit to TDOC-04; durable worker/retry mechanics to TDOC-09. |
| §8.3 Unpublishing and hiding | TDOC-04 + TDOC-07 | Split | Editorial unpublish and source/reason of visibility change to TDOC-04; moderation hide/restore authority and case linkage to TDOC-07. |
| §8.4 Archive | TDOC-04 | Retain | Archive reason/permission, preserve history/identity/relationships, remove from normal discovery, controlled reopening. |
| §9 Corrections and factual-error handling | TDOC-04 + TDOC-05 | Split | Correction finding, severity, workflow, review, approval, notices and report closure to TDOC-04; immutable new version and lineage to TDOC-05. |
| §9.1 Correction workflow | TDOC-04 | Retain | Preserve all nine logical steps, confidentiality and separation from moderation case resolution. |
| §9.2 Rollback | TDOC-04 + TDOC-05 | Split | Rollback authorization and review/publication workflow to TDOC-04; new version derived from earlier snapshot, never destructive overwrite, to TDOC-05. |
| §10 Editorial and moderation separation | TDOC-04 / TDOC-07 | Split | TDOC-04 defines editorial state and integration contract; TDOC-07 defines moderation lifecycle, reports, sanctions and appeals. |
| §10.1 Separate responsibilities | TDOC-04 | Retain | Preserve example of PUBLISHED editorial state coexisting with UNDER_REVIEW moderation case and HIDDEN visibility. |
| §10.2 Report handling | TDOC-07 | Cross-reference | Report states, target, reporter, assignment and resolution belong in TDOC-07; report never proves claim false or automatically changes editorial state. |
| §10.3 Moderation actions and appeals | TDOC-07 | Cross-reference | Warnings, restrictions, suspension, bans, appeal state and private notes belong in TDOC-07; appeal does not directly publish content. |
| §11 Quality labels and transparency | TDOC-04 + TDOC-05 | Split | Label governance/assignment/revocation and display rules to TDOC-04; typed evidence classification and origin/type distinctions to TDOC-05. |
| §12 Audit, notifications and downstream events | TDOC-04 / TDOC-09 / TDOC-08 | Split | Editorial event catalog and event payload requirements to TDOC-04; notification delivery/outbox/retry to TDOC-09; search/Discover projections and cache behavior to TDOC-08. |
| §12.1 Audited events | TDOC-04 | Retain | Preserve all created/version/submitted/review/approval/publication/correction/label/grouping/contribution/override/bulk event categories. |
| §12.2 Notifications | TDOC-09 | Cross-reference | TDOC-04 defines trigger events; TDOC-09 owns notification templates, preferences, delivery, idempotency and retries. |
| §12.3 Search, Discover and cache projections | TDOC-08 | Cross-reference | Only authoritative published/visible versions are indexed; events include publish, unpublish, archive, correction, hide/restore and label/grouping changes. |
| §13 Data model responsibilities | TDOC-04 + TDOC-05; TDOC-02 schema authority | Split | Workflow event/review/publication/proposal entities to TDOC-04; content identity/version/source/relationship entities to TDOC-05; physical schema to TDOC-02. |
| §14 Security and authorization | TDOC-03 + TDOC-04 | Retain/cross-reference | Preserve server-side transition checks, no client authority, no self-approval, explicit publish permission, moderation privacy, bulk confirmation, safe rendering and AI untrusted input. |
| §15 Failure, concurrency and recovery | TDOC-04 / TDOC-05 / TDOC-09 | Split | Editorial transition concurrency, review claim, approval hash, publish transaction and merge idempotency to TDOC-04; content version atomicity to TDOC-05; worker/retry and projection delivery to TDOC-09/08. |
| §16 Acceptance criteria | TDOC-04 | Retain and cross-reference | Preserve every editorial, LAB Original, Community, publication, archive, moderation-separation, audit and reliability acceptance criterion. |
| §17 Open items before implementation | TDOC-04 / TDOC-03 / TDOC-07 / TDOC-09 / TDOC-10 | Split | Keep E-01–E-13 visible with owner; role/permission mapping to TDOC-03; moderation to TDOC-07; notification mechanics to TDOC-09; retention to TDOC-10; no invented SLA or thresholds. |
| §18 Phase boundary and dependencies | TDOC-04 | Retain | Later-phase product domain; before implementation, TDOC-02/03/05/07/12/13 dependencies must be resolved. OD-08 keeps M1 Foundation only. |
| §19 Source references | TDOC-04 | Update | Keep PRD-04/05/06/10/11, CR-037, TDOC-02/03 and canonical TDOC-05 references; remove obsolete current-file references after canonical assembly. |

## 6. Product requirement traceability

### 6.1 PRD Section 04 — Discover & Content System

| Requirement / subject | Canonical owner | Required coverage |
|---|---|---|
| CONTENT-001 Content Types & Classification | TDOC-05 | Three persisted types, separate origin, four UI groupings, LAB Originals, Unexpected Connections, What If and Community Creations distinctions. |
| CONTENT-002 Standard Topic Structure | TDOC-05 | Title, short description, main content, why it matters, key takeaways, related Topics, sources, category/tags, author and publication metadata reference. |
| CONTENT-003 Quality Standards & Editorial Review | TDOC-04 + TDOC-05 | Editorial review/checklist and human approval in TDOC-04; evidence, source and content-structure criteria in TDOC-05. |
| CONTENT-004 Discover Feed & Content Navigation | TDOC-08; TDOC-05 supplies grouping metadata | Main sections and eligibility inputs; no duplicate feed ranking specification in TDOC-04/05. |
| CONTENT-005 Recommendation & Ranking System | TDOC-08 | Recommendation inputs, ranking, fairness and future expansion; TDOC-05 supplies structured content signals only. |
| CONTENT-006 Topic Library & Initial Content Supply | TDOC-04 + TDOC-05 + TDOC-11 | Initial 200–300 manually curated Topics and metadata structure in TDOC-05; editorial curation workflow in TDOC-04; Owner tooling in TDOC-11. |
| CONTENT-007 Editorial Workflow & Publishing | TDOC-04 | Draft/review/revision/approval/publish, permissions, community review and publication authority. |
| CONTENT-008 Content Labels & Transparency | TDOC-04 + TDOC-05 | Label assignment/display and non-equivalence to verification in TDOC-04; type/origin/evidence distinctions in TDOC-05. |
| CONTENT-009 Revision History & Corrections | TDOC-04 + TDOC-05 | Immutable version structure in TDOC-05; correction/review/rollback/publication workflow in TDOC-04. |
| CONTENT-010 Future AI-Assisted Content Workflow | TDOC-04 + TDOC-05 | AI cannot auto-publish; suggestions treated as untrusted; future AI assistance cannot replace human source verification. |
| CONTENT-011 Supported Content Formats | TDOC-05 + TDOC-10 | Typed content payload/format requirements in TDOC-05; media/storage security and safe processing in TDOC-10. |
| CONTENT-012 Related Content & Knowledge Expansion | TDOC-05 + TDOC-08 | Typed relationships and graph semantics in TDOC-05; user-facing discovery navigation/recommendations in TDOC-08. |

### 6.2 PRD Section 05 — Connections & What If

| PRD requirement group | Canonical owner | Required coverage |
|---|---|---|
| CONNECTION-001 Connection Creation | TDOC-05 | Required structure, at least two distinct concepts, relationship explanation, classification and validation. |
| CONNECTION-002 Connection Discovery Engine | TDOC-05 + TDOC-08 | Curated/Unexpected Connections eligibility and relationship semantics in TDOC-05; feed/search/filter/discovery mechanics in TDOC-08. |
| CONNECTION-003 Evidence, Credibility & Quality | TDOC-05 + TDOC-04 | Evidence levels, source metadata, claim-source linkage and classification in TDOC-05; editorial review checklist and decisions in TDOC-04. |
| CONNECTION-004 Connection Creation Studio | TDOC-05 + TDOC-11 | Typed fields and validation in TDOC-05; Owner/editor/admin UI and operational tools in TDOC-11 or relevant UX spec. |
| CONNECTION-005 Connection Network & Knowledge Graph | TDOC-05 | Relationship types, graph structure, paths, traversal, version consistency and PostgreSQL-first MVP. |
| CONNECTION-006 Collaborative Connections & Community Contributions | TDOC-04 + TDOC-05 | Suggestion proposal/review/accept/reject/merge workflow and attribution decision in TDOC-04; version and contributor data structure in TDOC-05. |
| CONNECTION-007 Exploration & Learning Journeys | TDOC-08 | Exploration modes, filters, complexity, history and personal learning map; graph relationship data supplied by TDOC-05. |
| CONNECTION-008 Challenges & Discovery Events | Later product/engagement spec; TDOC-05 provides content references | Do not inflate core graph/content schema with challenge operations. |
| CONNECTION-009 / 009A Reputation, Quality Scoring, Awards | Later recognition/community spec; TDOC-04 owns only editorial quality-label boundaries | Popularity/reputation/awards are not evidence levels or editorial approval. |
| CONNECTION-010 What If Scenario Creation & Exploration | TDOC-05 | Required scenario structure, initial conditions, assumptions, outcomes, limitations, sources and intellectual integrity. |
| CONNECTION-011 Interactive Scenarios & Outcome Exploration | TDOC-05 + TDOC-08 | Version-scoped branching outcome model in TDOC-05; interactive exploration UX/history in TDOC-08 or later feature spec. |
| OWNER-REWARD-001 Owner Offers & Rewards | Billing/Owner feature specifications | Not part of content model/editorial state machine; content references only if a future requirement explicitly needs them. |
| CONNECTION-012 What If Quality, Review & Publishing | TDOC-05 + TDOC-04 | Knowledge classification, evidence/source requirements and scenario structure in TDOC-05; review, publication, revision history and labels in TDOC-04. |
| CONNECTION-013 What If Community & Collaborative Exploration | TDOC-04 + TDOC-07 | Content contribution workflow in TDOC-04; moderation/community rules and sanctions in TDOC-07. |
| CONNECTION-014 What If Discovery, Collections & Personalization | TDOC-08 + profile/collection specs | Content metadata and relationships in TDOC-05; discovery, Collections and personalization behavior owned elsewhere. |
| CONNECTION-015 Creator Recognition & Awards | Later recognition/community spec | Preserve as explicit out-of-scope dependency; do not mix award state with content quality or editorial state. |
| CONNECTION-016 Unified Connections & What If Ecosystem | TDOC-05 + TDOC-08 | Shared identity, type-specific data, graph relationships and cross-content links in TDOC-05; unified search/discovery/recommendation in TDOC-08. |
| CONNECTION-017 Creator Analytics | TDOC-11 / analytics specification | Content identity/version/event references only; analytics calculations and dashboards are not owned by TDOC-05. |
| CONNECTION-018 Sharing, Embeds & External Discovery | TDOC-05 + TDOC-08 + TDOC-12 | Stable public content identity and published version semantics; share/SEO/embeds/API contracts belong in their own TDOCs. |
| CONNECTION-019 Accessibility & Reading Modes | Design System / UX specs | Preserve structured content semantics and rendering constraints; accessibility system belongs to DESIGN_SYSTEM and UX acceptance. |
| CONNECTION-020 Final Integration & Acceptance | TDOC-13 | TDOC-04/05 contribute domain acceptance tests; global release readiness belongs to TDOC-13. |

### 6.3 Cross-cutting PRD Section 06, 10 and 11

- PRD Section 06: editorial workflow must not absorb moderation case, sanction or appeal state machines. Canonical TDOC-07 owns those state machines. A moderation hold can affect visibility without rewriting editorial approval.
- PRD Section 10: content review, scheduling, correction, archive and content-specific bulk operations belong to TDOC-04. Owner Control Center UI, team administration, finance/analytics and global operations belong to canonical TDOC-11.
- PRD Section 11: retain safe rendering, content integrity, access-control, audit, source-link and privacy requirements only to the extent they are content-domain requirements. General security architecture, data retention, storage/media, incident response and legal compliance remain with their canonical owners.

## 7. Mandatory invariants to preserve

1. **OD-02 content model:** exactly `TOPIC`, `CONNECTION`, `WHAT_IF`; independent origin `LAB_ORIGINAL` / `COMMUNITY`; no fourth `UNEXPECTED_CONNECTION` content type.
2. **Four UI groupings are not four persisted types:** Lab Originals and Community Creations derive from origin; What If derives from type; Unexpected Connections is curated qualifying CONNECTION content.
3. **Identity/version separation:** one stable content identity persists across revisions; each meaningful edit creates a new immutable version.
4. **Published snapshot integrity:** public reads resolve to the exact published version; a draft edit never silently changes public content.
5. **Typed structures:** Topic, Connection and What If fields remain type-appropriate and version-scoped.
6. **Connection integrity:** at least two distinct endpoints; relationship classification (fact/analogy/hypothesis) is separate from evidence level.
7. **What If integrity:** facts, evidence-based inference, hypothesis and speculation remain distinguishable; scenario outcomes/branches belong to a specific version and cannot create cross-version cycles.
8. **Provenance:** source records identify source metadata and claims supported; no fabricated references; editorial approval does not overwrite original authorship.
9. **Unexpected Connections:** requires curation or approved deterministic qualification; AI does not automatically assign it at initial launch.
10. **Editorial state machine:** retain DRAFT → SUBMITTED → UNDER_REVIEW → REVISION_REQUIRED → DRAFT/resubmission → UNDER_REVIEW → APPROVED → PUBLISHED → ARCHIVED semantics and guards.
11. **No direct publish bypass:** no DRAFT/SUBMITTED/UNDER_REVIEW/REVISION_REQUIRED version can go straight to PUBLISHED.
12. **Human editorial review:** LAB Originals require human review/fact-checking; AI cannot automatically approve or publish.
13. **Owner authority:** Owner retains final publication authority unless explicit publish permission is delegated; no role label alone grants publishing.
14. **Separation of duties:** author cannot approve own version; reviewer assignment is not approval permission; exceptions are explicit, reasoned and audited.
15. **Community origin/attribution:** community content cannot be silently relabelled as LAB Original; accepted contributions retain original author and contributor credit.
16. **Community improvement:** accepted proposal does not directly mutate published content; it creates a new draft/version based on current published version and enters normal review.
17. **Independent state dimensions:** editorial, moderation, visibility, account status, version, type, origin, quality and discovery grouping are not collapsed into one status.
18. **Moderation independence:** reports do not prove content false; editorial publication cannot clear a moderation hold; appeals do not automatically publish.
19. **Correction and rollback:** correction/rollback creates a new immutable version; no destructive overwrite or history erasure.
20. **Archive is not deletion:** archival preserves identity, versions, sources and audit evidence; retention/deletion is TDOC-10.
21. **Transactional publication:** verify actor, status, permission, exact approved version/hash and moderation/legal holds; atomically update pointer and append audit/outbox event.
22. **Idempotency and concurrency:** submission, approval, publication, merge and scheduled publication must resist duplicate or stale requests.
23. **Search/Discover projections:** only authoritative published and visible content may be public; projection failure does not roll back canonical publication.
24. **No subscription privilege leakage:** Basic/Pro status does not grant editorial permission, change review standard or create ranking advantage.
25. **M1 boundary:** all of this is product-domain design for later phases. OD-08 keeps M1 as Foundation only; no content/editorial implementation is authorized by this map.

## 8. Open issues and ownership

| ID | Open issue | Owner / resolution path |
|---|---|---|
| M45-01 | Final physical choice: validated JSONB snapshot vs normalized version-scoped tables, or a rigorously defined hybrid. | TDOC-02 + TDOC-05; require one source of truth and atomic consistency. |
| M45-02 | Canonical relationship endpoint model: Topic content IDs, knowledge-node IDs or both. | TDOC-05; align with Knowledge Graph and Connection model. |
| M45-03 | Whether relationships are globally current or version-scoped; ensure historical published versions reconstruct consistently. | TDOC-05 + TDOC-02. |
| M45-04 | Exact editorial state representation: per-version state, append-only events or a combination. | TDOC-04 + TDOC-02; no overloaded status column. |
| M45-05 | Exact permission mapping for submit/review/approve/publish/unpublish/archive/schedule/merge. | TDOC-03 + Owner governance; conservative Owner authority by default. |
| M45-06 | Whether Community content may be published by delegated Content Editor or always requires Owner publication. | Owner policy decision recorded in TDOC-04; no implicit delegation. |
| M45-07 | Detailed Topic/Connection/What If review checklists and minimum source standards. | Editorial policy; TDOC-04/05. |
| M45-08 | Review queue SLA, priority and escalation. | Operational policy; do not invent deadlines. |
| M45-09 | Rejection terminal state vs revision-required semantics. | Reconcile PRD-04/05; current normalized flow uses REVISION_REQUIRED unless Owner-approved change. |
| M45-10 | Scheduled publication cancellation, missed schedule and failure behavior. | TDOC-04 + TDOC-09; UTC is authoritative. |
| M45-11 | Temporary hiding thresholds and exact authority. | TDOC-07; editorial publication cannot override a moderation hold. |
| M45-12 | Quality label assignment/revocation authority and rubric. | TDOC-04; preserve CR-037 label meanings. |
| M45-13 | Correction notice threshold and display duration. | Editorial policy; do not invent values. |
| M45-14 | Retention of rejected drafts, review notes, contribution proposals and source records. | TDOC-10 + legal review. |
| M45-15 | Bulk operation transaction size, partial failure and confirmation UX. | TDOC-04 + TDOC-12 + TDOC-11. |
| M45-16 | Conflict-of-interest exception process where reviewer staffing is limited. | Owner governance; explicit reasoned exception only. |
| M45-17 | Taxonomy hierarchy, tag normalization, slug rules and multilingual taxonomy. | TDOC-05 + search specification. |
| M45-18 | Exact evidence-level and knowledge-classification catalogs and definitions. | TDOC-05; align with PRD-05 and editorial rubric. |
| M45-19 | Unexpected Connections qualification rule and source of truth. | TDOC-05; initial curation remains human/editorial. |
| M45-20 | What If branch graph constraints and outcome comparison semantics. | TDOC-05; version-scoped outcomes and cycle prevention. |
| M45-21 | AI-assisted authoring/review guardrails for later phases. | TDOC-04/05 + security review; no autonomous publication. |
| M45-22 | Search, cache and Discover projection consistency/refresh policy. | TDOC-08/09; no unapproved numeric performance budgets. |
| M45-23 | Accessibility, embed, SEO and share requirements. | DESIGN_SYSTEM, TDOC-08 and TDOC-12. |

## 9. Consolidation sequence

1. Keep current TDOC-05 and TDOC-06 unchanged as source drafts.
2. Draft canonical TDOC-05 from the identity, type/origin, immutable version, typed Topic/Connection/What If, provenance, graph, taxonomy and Unexpected Connections material mapped in §4.
3. Draft canonical TDOC-04 from the editorial state model, LAB Original/Community workflows, review queue, separation of duties, publication/scheduling, correction/archive, community improvement merge, quality-label governance, audit and event triggers mapped in §5.
4. Replace duplicated schema proposals with cross-references to TDOC-02; do not create competing physical schema definitions.
5. Replace duplicated role/permission statements with references to TDOC-03 while retaining domain-specific permission requirements.
6. Move moderation state machines and report/appeal detail to canonical TDOC-07; preserve the editorial integration boundary.
7. Move delivery/retry mechanics to TDOC-09 and search/Discover ranking/projections to TDOC-08; retain only domain event contracts in TDOC-04/05.
8. Trace every CONTENT-001–012 requirement and all relevant CONNECTION-001–020 groups to canonical owners.
9. Run source-to-target requirement coverage, state-machine consistency and internal-reference checks.
10. Only after both canonical drafts and the full package crosswalk are verified should IDs/paths be normalized. Do not rename/delete current sources before traceability is complete.

## 10. Completion criteria for this merge

- Every current TDOC-05 and TDOC-06 section has an explicit disposition in §§4–5.
- Every PRD Section 04 CONTENT-001–012 requirement has an owner and destination.
- Every in-scope PRD Section 05 CONNECTION requirement group has an owner and destination; out-of-scope engagement/award/analytics functions are explicitly routed rather than silently dropped.
- The 25 invariants in §7 are preserved in the canonical drafts.
- TDOC-02 physical schema ownership and TDOC-03 authorization ownership are respected.
- Editorial/moderation/visibility/version/account/quality dimensions remain separate.
- All unresolved policy/technical questions are recorded in §8.
- The canonical drafts remain DRAFT until their phase-specific approval.
- No M1 implementation authorization is implied.

**END — M1 TDOC-04 / TDOC-05 CONTENT MODEL, KNOWLEDGE GRAPH & EDITORIAL WORKFLOW MERGE MAP**
