# TDOC-05 — Content Model & Versioning Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-05  
**Version:** Working Draft 0.1  
**Status:** SOURCE DRAFT — NOT AUTHORITATIVE. Kept for history; use canonical TDOC-04 and 05.  
**Workstream:** AR-04 — Content Model, Provenance & Immutable Versioning  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; PRD Sections 04, 05, 08 and 12; TDOC-02; TDOC-03; Owner Decisions OD-01–OD-08

---

## 1. Purpose

This document defines the logical content architecture for WHAT IF LAB:
- the common content identity;
- the three canonical content types and independent origin dimension;
- Topic, Connection and What If structured content;
- content provenance, authorship and source attribution;
- immutable version history, publication snapshots and corrections;
- typed relationships between content;
- the Unexpected Connections discovery grouping;
- editorial/community labels and quality/evidence distinctions;
- permissions, validation, integrity and acceptance requirements.

This is a product-domain specification for later implementation phases. It does not create database migrations, content APIs, editorial screens, search indexes or production data. M1 remains the Foundation phase under OD-08.

## 2. Governing requirements and decisions

### 2.1 PRD Section 04 — Discover & Content System
- The Discover experience combines LAB Originals, Unexpected Connections, What If Scenarios and Community Creations.
- Topic content has a consistent structure: title, short description, main content, why it matters, key takeaways, related topics, sources, category/tags, author and publication status.
- Official LAB Originals require editorial review, fact-checking, reliable sources and human approval.
- The initial Topic Library target is approximately 200–300 manually curated Topics.
- Editorial workflow: Draft → Review → Revision → Approved → Published.
- Content labels include Verified Original, Community Creation and Community Featured; Community Featured is not scientific verification.
- Meaningful revisions, publication history, corrections and archival must be preserved.
- AI must not automatically publish content during the initial implementation.

### 2.2 PRD Section 05 — Connections & What If
- A Connection relates at least two distinct concepts/Topics and explains the relationship.
- Connections distinguish factual relationships, analogies and hypotheses.
- Evidence levels are assigned editorially, not by counting sources.
- Source metadata includes source name, author/organization, URL, publication date where available, and the claim supported.
- Connection revisions must support history and rollback.
- What If scenarios contain a question, initial conditions, assumptions, possible outcomes, explanations, limitations/uncertainties, real-world connections, sources and further questions.
- Facts, evidence-based inference, hypotheses and speculation must remain distinguishable.
- Only authorized editors merge accepted community improvements into published content.

### 2.3 PRD Section 08 and 12
Discovery and search operate across Topics, Connections, What If Scenarios and community content. The initial recommendation system is non-AI. PostgreSQL is the initial relational/knowledge-graph foundation; a separate graph database is not required for MVP.

### 2.4 Owner Decision OD-02 — canonical content dimensions

The persisted content model uses exactly three content types:

- `TOPIC`
- `CONNECTION`
- `WHAT_IF`

Content origin is a separate dimension:

- `LAB_ORIGINAL`
- `COMMUNITY`

The UI may present four primary discovery groupings:
- LAB Originals;
- Unexpected Connections;
- What If;
- Community Creations.

These are not four database content types. LAB Originals and Community Creations are derived from origin. Unexpected Connections is a qualifying/flagged CONNECTION grouping. What If is the `WHAT_IF` type.

### 2.5 Other architecture decisions
- CR-024: unified content model with immutable version history.
- CR-025: PostgreSQL-based Knowledge Graph initially; no Neo4j requirement.
- CR-027: Collections link to common content identity.
- CR-017: meaningful version history/correction requirements as referenced by the schema baseline.
- OD-08: this specification is later product-domain work and does not expand M1 implementation scope.

## 3. Core domain model

### 3.1 Common content identity

Every content item has one stable `content_id` regardless of type or version. The identity is used by:
- content detail URLs;
- Collections and saved items;
- cross-content relationships;
- authorship/provenance;
- reports and moderation references;
- search and recommendation projections;
- analytics events.

A content item has one canonical `content_type` and one canonical `content_origin`. Neither may be inferred from the title, category, creator role, subscription tier or UI location.

### 3.2 Canonical dimensions

| Dimension | Allowed values / meaning | Notes |
|---|---|---|
| `content_type` | `TOPIC`, `CONNECTION`, `WHAT_IF` | Exactly three persisted content types. |
| `content_origin` | `LAB_ORIGINAL`, `COMMUNITY` | Independent from type. |
| Quality label | Independent controlled classification | Preserve CR-037 meaning; final enum/value catalog is a separate controlled decision. |
| Editorial/publication state | Workflow state | Must be defined by the content workflow specification; not interchangeable with type or origin. |
| Moderation state | Safety/enforcement state | Separate from editorial approval and publication. |
| Version state | Draft/review/published/superseded etc. | Exact state machine to be finalized before implementation. |
| Discovery grouping | Derived/curated presentation membership | Not a canonical content type. |

Do not add values such as `LAB_ORIGINAL` or `COMMUNITY_CREATION` to `content_type`. Do not add `UNEXPECTED_CONNECTION` as a fourth content type.

### 3.3 Content identity lifecycle

The common content identity persists across edits and versions. It may be unpublished, archived or hidden according to separately specified workflows, but it is not recreated for each edit.

- Creating a new Topic/Connection/What If creates one content identity.
- Editing creates a new immutable version under the same identity.
- Publishing selects a specific version as the published version.
- Corrections create a new version and retain the previously published version in history.
- Archiving changes discoverability/lifecycle state; it does not erase version history.
- Deletion/anonymization follows retention and legal requirements and must not silently rewrite historical authorship or audit evidence.

## 4. Proposed relational architecture

This section defines a logical model, not executable SQL. Exact columns, constraints, FK delete behavior, indexes and RLS policies are subject to TDOC-02 and later implementation design.

### 4.1 Entity inventory

| Entity | Responsibility |
|---|---|
| `contents` | Stable common identity, type, origin, owner/creator references and lifecycle pointers. |
| `content_versions` | Immutable version records and versioned content snapshot. |
| `topic_version_details` | Topic-specific fields associated with a specific version. |
| `connection_version_details` | Connection-specific fields associated with a specific version. |
| `what_if_version_details` | What If-specific fields associated with a specific version. |
| `scenario_outcomes` | Version-scoped structured outcomes/branches for What If content. |
| `content_sources` | Source/provenance records associated with a content version and, where practical, a specific claim. |
| `content_version_contributors` | Version-scoped author/editor/contributor attribution. |
| `content_relationships` | Typed relationships between stable content identities. |
| `content_categories` / `content_tags` and junctions | Taxonomy and discoverability metadata. |
| `content_review_events` | Editorial review decisions and feedback history, or an equivalent append-only workflow event stream. |
| `content_publication_events` | Publication/unpublication/correction history, or an equivalent append-only workflow event stream. |
| `content_discovery_flags` or Connection-specific qualification | Curated Discover grouping metadata, including Unexpected Connections eligibility. |

These entities are later product-domain schema. They are not approved for Phase-1 migrations.

### 4.2 `contents` — stable identity

Proposed logical fields:

| Field | Logical type | Purpose / constraints |
|---|---|---|
| `id` | UUID | Stable PK for the content item. |
| `content_type` | enum | Exactly TOPIC, CONNECTION or WHAT_IF. |
| `content_origin` | enum | LAB_ORIGINAL or COMMUNITY. |
| `created_by` | UUID nullable | Original creator identity; null only where system/legacy migration requires a documented actor representation. |
| `current_version_id` | UUID nullable | Pointer to current working version, if one exists. |
| `published_version_id` | UUID nullable | Pointer to the version currently served publicly. |
| `lifecycle_state` | controlled state | Separate content lifecycle; exact values require workflow specification. |
| `moderation_state` | controlled state or relation | Separate safety state; exact values require moderation specification. |
| `created_at` | timestamptz | Immutable creation instant. |
| `updated_at` | timestamptz | Last identity-level metadata change. |
| `archived_at` | timestamptz nullable | Archive timestamp where applicable. |

Rules:
- `id` is never reused.
- `content_type` is stable after creation. Type conversion is not an ordinary edit; if ever permitted, it requires an explicit migration/conversion workflow with audit and compatibility checks.
- `content_origin` is assigned at creation and is not silently changed. Any exceptional correction requires Owner-authorized audited action.
- `created_by` records original creator identity; editorial ownership and current editor are separate attribution concepts.
- A published pointer must reference a valid immutable version belonging to the same content identity.
- A content identity cannot be publicly readable merely because it exists; publication, visibility, moderation, account status and authorization must all permit access.

### 4.3 `content_versions` — immutable version records

Proposed logical fields:

| Field | Logical type | Purpose / constraints |
|---|---|---|
| `id` | UUID | PK for the version. |
| `content_id` | UUID | FK to `contents.id`. |
| `version_number` | integer | Monotonically increasing per content identity; unique with content_id. |
| `version_kind` | controlled value | Draft/revision/correction/rollback-derived version classification; final values need workflow approval. |
| `version_payload` | JSONB or normalized version-owned fields | Canonical snapshot of shared fields; schema validation required. |
| `change_summary` | text nullable | Human-readable description of meaningful changes. |
| `created_by` | UUID nullable | Actor who created this version. |
| `created_at` | timestamptz | Immutable creation instant. |
| `based_on_version_id` | UUID nullable | Prior version from which this revision was prepared. |
| `content_hash` | text | Digest of canonical version content and version-owned child data; algorithm/serialization to be specified. |
| `reviewed_at` | timestamptz nullable | Review event reference/time; does not itself imply approval. |
| `published_at` | timestamptz nullable | Publication event timestamp for this version, if published. |

Immutability requirements:
- A version's authored payload, version number, creator and creation timestamp are never overwritten after creation.
- Review and publication state transitions should be recorded as append-only events or separate controlled metadata; do not mutate the authored snapshot to represent review history.
- A meaningful edit creates a new version.
- A correction creates a new version and links to the previous published version.
- Published content is served from the exact `published_version_id`, not from mutable draft fields.
- Version deletion is prohibited as an ordinary editing operation. Any legally required deletion/anonymization must follow the retention specification and preserve required audit evidence.
- The hash is tamper-evidence support, not a replacement for database access controls, backups or audit logs.

**Implementation design choice still open:** versioned fields may be stored as a canonical validated JSONB snapshot with normalized relational child tables, or entirely in version-scoped normalized tables. The final design must guarantee atomic consistency between the version snapshot, typed extension rows, sources and contributors. Do not maintain two independently editable copies of the same field.

### 4.4 Type-specific version structures

All type-specific fields belong to a particular version, not to a mutable content identity row. This ensures an old published version can be reconstructed exactly.

#### Topic version

Required PRD fields:
- title;
- short description;
- main content;
- why it matters;
- key takeaways;
- related Topics;
- sources;
- category and tags;
- author attribution;
- publication/review information through workflow records.

Proposed `topic_version_details` fields:
- `content_version_id` (PK/FK);
- `main_content` (structured text/document payload);
- `why_it_matters`;
- `key_takeaways` (structured list or normalized child rows);
- any Topic-specific learning/complexity metadata approved by the product spec.

Shared title and short description should be stored once in the canonical version snapshot or in normalized version columns, not duplicated without a clear source of truth.

#### Connection version

A Connection must link at least two distinct concepts/Topics and explain a meaningful relationship.

Required/expected fields:
- title;
- first and second concepts (references to existing Topics or approved concept nodes);
- detailed explanation of the relationship;
- why it matters;
- real-world examples;
- classification: Factual Connection, Analogy or Hypothesis;
- evidence level: Strong, Moderate, Limited or Not Applicable;
- sources and claim support;
- related Connections;
- categories/tags.

Proposed `connection_version_details` fields:
- `content_version_id` (PK/FK);
- `explanation`;
- `why_it_matters`;
- `connection_classification` (controlled enum);
- `evidence_level` (controlled enum);
- optional structured examples payload or child table.

Connection endpoint membership should be version-scoped if the exact concepts shown can change between revisions. The final design must prevent duplicate endpoints and enforce at least two distinct concepts. Whether the canonical endpoint model references Topic content IDs, knowledge-node IDs or both is an open dependency with the Knowledge Graph specification.

#### What If version

Required scenario fields:
- title;
- main question;
- initial conditions;
- assumptions;
- possible outcomes;
- explanations/reasoning;
- limitations and uncertainties;
- real-world connections;
- sources;
- further questions.

Proposed `what_if_version_details` fields:
- `content_version_id` (PK/FK);
- `main_question`;
- `initial_conditions`;
- `assumptions`;
- `limitations_and_uncertainties`;
- `further_questions`;
- optional structured real-world connection references.

Proposed `scenario_outcomes` fields:
- `id`;
- `content_version_id`;
- `outcome_key` or stable per-version identifier;
- `title`;
- `description`;
- `reasoning`;
- `parent_outcome_id` nullable for branching scenarios;
- `display_order`;
- `created_at`.

Outcome rows belong to a specific version. A new scenario version creates its own outcome set; it must not rewrite the outcomes of a prior published version. Branch references must remain within the same version and cycles must be prevented.

### 4.5 Content source and provenance model

Source attribution is part of the content version, not a mutable free-text citation detached from the claims it supports.

Proposed `content_sources` fields:
- `id`;
- `content_version_id`;
- `source_name`;
- `author_or_organization`;
- `url`;
- `publication_date` nullable;
- `accessed_at` nullable;
- `claim_supported`;
- `source_type` or source classification, if approved;
- `created_at`;
- `created_by` nullable.

Rules:
- Each source must be attached to the version it supports.
- Where feasible, a source must identify the specific factual claim or section it supports.
- A source record must not imply that the source is reliable merely because it exists.
- Editorial reviewers assess relevance, credibility, date, and claim support.
- Fabricated references are prohibited.
- Source corrections create an updated version or an audited correction event; never silently rewrite a published version's citation history.
- URLs must be validated and rendered safely. Server-side link fetching, if introduced, requires SSRF protections and a separate specification.
- A source may be reused across multiple content versions, but each version's claim-to-source association must remain independently traceable.

### 4.6 Authorship, contributors and provenance

Origin and authorship are distinct:
- `content_origin` says whether the item is LAB_ORIGINAL or COMMUNITY.
- `created_by` identifies the original creator/submitter.
- Version contributor records identify who drafted, edited, reviewed or contributed to a particular version.
- Editorial approval identifies an authorized reviewer/approver; it does not overwrite original authorship.
- Accepted community contributions retain attribution where appropriate.
- Community Featured is a visibility/recognition label, not a scientific verification claim.

Proposed `content_version_contributors` fields:
- `id`;
- `content_version_id`;
- `user_id`;
- `contribution_role` (controlled catalog);
- `contribution_summary` nullable;
- `credited_at`.

Do not expose internal moderation notes, private reviewer comments or restricted staff identity data on public content pages.

## 5. Unexpected Connections grouping

Unexpected Connections is a curated Discover/feed grouping of qualifying `CONNECTION` content. It is not a fourth content type and does not change the content's origin.

A qualifying Connection must:
- be of `content_type = CONNECTION`;
- have a meaningful relationship between distinct concepts;
- demonstrate an unusual or cross-disciplinary perspective where relevant;
- explain the connection rather than merely juxtaposing topics;
- pass the appropriate editorial/quality review for the label being displayed;
- remain consistent with factual/analogy/hypothesis classification and evidence disclosure.

Proposed representation:
- a Connection-specific editorial qualification flag, or
- a normalized `content_discovery_flags` / grouping-membership record with group code `UNEXPECTED_CONNECTIONS`.

The final schema must choose one source of truth. Do not encode the grouping as `content_type`, `content_origin`, a category name, or a fabricated quality label. The grouping can be removed without changing the underlying Connection identity or type.

A generic `CONNECTION` is not automatically an Unexpected Connection. Qualification requires editorial curation or an explicitly approved deterministic rule. The initial system must not rely on AI to assign this label.

## 6. Editorial, publication and moderation separation

These dimensions must remain independent:

1. **Content type** — what kind of content it is.
2. **Origin** — LAB_ORIGINAL or COMMUNITY.
3. **Version** — the exact authored snapshot.
4. **Editorial workflow** — whether a version is draft, under review, approved, published or otherwise in the editorial process.
5. **Moderation state** — whether content is subject to a safety/report action.
6. **Quality/evidence classification** — the assessed reliability/quality and the kind of claim.
7. **Discovery grouping** — where qualifying content may be surfaced.

The PRD gives high-level workflows. This document does not finalize all editorial/moderation state enums or transitions. Those must be defined in a dedicated workflow/state-machine specification before implementation. In particular:
- Editorial approval is not the same as publication.
- Publication is not the same as scientific verification.
- Community Featured does not mean scientifically verified.
- A report does not automatically mean a content item is false.
- A hidden item may remain preserved for review/audit.
- A correction must preserve the earlier version and identify what changed.

## 7. Version lifecycle and publication semantics

### 7.1 Draft and revision

- New content begins with a versioned draft.
- Autosave may create draft checkpoints, but checkpoint retention/compaction rules must be specified separately.
- A submitted version is immutable as a submitted snapshot. Requested changes produce a new draft version or a new revision snapshot.
- Review comments and decisions are separate events, linked to the relevant version.
- Multiple simultaneous editors must not silently overwrite one another; use optimistic concurrency/version checks or an explicit locking strategy.

### 7.2 Approval and publication

- Only users with the relevant server-side permissions may approve or publish.
- Publishing selects one exact version ID as the public version.
- The publication action, actor, timestamp and version ID are audited.
- The public detail page, search projection and Discover feed must resolve to the published version, subject to moderation and visibility controls.
- A draft update must never change the currently published version until an authorized publish action succeeds.

### 7.3 Corrections and rollback

- A significant correction creates a new version.
- The correction record should identify the prior version, reason, affected claims/sections and reviewer/approver.
- Rollback is implemented by creating a new version whose content is based on an earlier version; do not mutate or delete intervening versions.
- The published pointer may be moved to the newly created rollback version only through the authorized publication workflow.
- Users must not be misled about the version currently displayed; significant corrections may require a visible correction notice.

### 7.4 Archival and hiding

- Archive/unpublish/hide actions change visibility or lifecycle state, not the immutable version payload.
- The exact relationship between moderation hiding, editorial unpublishing and archival must be specified in the workflow document.
- Search indexes and cached pages must stop exposing content when the authoritative visibility check denies access.
- Retention and legal deletion are governed separately; archival is not deletion.

## 8. Typed relationships and content graph

The common content identity enables cross-type relationships without duplicating content records.

Potential relationship types from the PRD include:
- Related;
- Builds Upon;
- Contrasts With;
- Part Of;
- Extends.

Proposed `content_relationships` fields:
- `id`;
- `source_content_id`;
- `target_content_id`;
- `relationship_type`;
- `directionality` or explicit directed source/target semantics;
- `created_by`;
- `created_at`;
- `created_in_version_id` nullable;
- `is_active` or a versioned relationship history mechanism.

Rules:
- Self-links are prohibited unless a separately justified relation type is approved.
- Duplicate equivalent relationships must be prevented.
- Directionality must be explicit.
- A relationship involving a specific authored explanation should retain the version that introduced it.
- Deleting or archiving one content item must not cascade-delete unrelated content or required historical evidence.
- Public graph/search traversal must honor publication, account, moderation and privacy checks.
- PostgreSQL relations are sufficient for the initial system; a dedicated graph database is out of scope.

Whether relationships are globally current or version-scoped must be resolved before the physical schema is approved. The design must not produce a graph that contradicts an older published version's displayed content.

## 9. Taxonomy, tags and classification

Categories and tags support browsing, search, filtering and recommendations; they are not content types.

Requirements:
- Categories should use a controlled, Owner/editor-governed taxonomy.
- Tags may be more flexible but require normalization, duplicate handling and abuse controls.
- Taxonomy changes must not silently rewrite immutable content snapshots where the displayed version depends on historical classification.
- A content version should preserve the category/tag assignment used for that version or reference an explicitly versioned taxonomy.
- Category and tag visibility must respect content visibility.
- Connection classification (Factual Connection, Analogy, Hypothesis) is distinct from evidence level.
- What If knowledge classification (Established Fact, Evidence-based Inference, Hypothesis, Speculation) is distinct from scenario category and complexity.
- Quality labels remain independent of popularity, subscription tier and creator status.

Exact taxonomy hierarchy, slug rules, multilingual taxonomy and quality-label catalog remain open dependencies.

## 10. Permissions and security requirements

Authorization is governed by TDOC-03 and must be enforced server-side and through applicable RLS.

At minimum:
- Public users may read only publicly published, visible content.
- Community creators may create and edit their own drafts within account/permission/quota rules.
- Users cannot change `content_origin` to impersonate LAB Originals.
- Community users cannot publish directly into LAB Originals.
- Editorial review, approval, publication, unpublication and archival require their respective permissions.
- Only authorized editors may merge accepted community improvements into published content.
- Source metadata and content versions inherit the relevant content access restrictions.
- Internal review notes, moderation records and unpublished drafts are not public.
- Permission revocation takes effect on subsequent protected operations.
- Sensitive editorial actions are audited.
- Subscription status never grants editorial privileges or ranking advantage.

RLS policy details, API authorization checks and test cases are specified in TDOC-03 / the later security implementation plan.

## 11. Data integrity, concurrency and performance

- Content creation and first-version creation must be atomic.
- Version number allocation must be concurrency-safe per content identity.
- Updating `published_version_id` must verify the version belongs to that content and has passed required gates.
- Version payload, typed details, sources, contributors and relationship changes must be committed atomically.
- A failed transaction must not leave a published pointer to a missing/incomplete version.
- Optimistic concurrency must detect stale draft edits.
- Source and relationship records must use explicit foreign keys and appropriate uniqueness constraints.
- Indexes should support content identity lookup, type/origin filtering, published content queries, creator lookup, version history, source lookup and relationship traversal.
- Pagination is required for large lists and version history.
- Search and recommendation projections are derived data; the canonical database remains authoritative.
- Cache invalidation must follow publish, unpublish, moderation hide, correction and archive events.
- No numeric performance budget is approved here; OD-06 requires baseline measurement before navigation budgets are approved.

## 12. Proposed acceptance criteria

### Common content identity
- [ ] Exactly three canonical content types are enforced.
- [ ] Origin is stored independently from type.
- [ ] Unexpected Connections is not a content type.
- [ ] One stable content identity persists across revisions.
- [ ] Invalid type/origin combinations are rejected by database constraints and server validation.

### Structured content
- [ ] Topic includes all required PRD fields.
- [ ] Connection links at least two distinct concepts and includes relationship explanation, classification and evidence level.
- [ ] What If includes initial conditions, assumptions, outcomes, reasoning, uncertainty and sources.
- [ ] Type-specific detail cannot be attached to a content item of the wrong type.
- [ ] Structured child records are version-scoped and consistent.

### Provenance and authorship
- [ ] Origin, original creator, version contributors and editorial approver are separate concepts.
- [ ] Every source is linked to the content version it supports.
- [ ] Claim/source relationships are traceable where feasible.
- [ ] Community Featured is not represented as scientific verification.
- [ ] Internal moderation/review notes are not exposed publicly.

### Immutable versioning
- [ ] Every meaningful edit creates a new version.
- [ ] Published versions cannot be silently overwritten.
- [ ] Each published pointer references a valid version belonging to the same content.
- [ ] Version history can be reconstructed.
- [ ] Rollback creates a new version rather than mutating an old one.
- [ ] Corrections retain prior published versions and record a reason.
- [ ] Concurrent edits cannot silently overwrite newer changes.

### Workflow and discovery
- [ ] Editorial approval and publication are distinct.
- [ ] Moderation and editorial status are independent.
- [ ] Only authorized roles can approve/publish.
- [ ] Unexpected Connections qualification is controlled and auditable.
- [ ] Community and LAB-origin content display transparent labels.
- [ ] Archive/hide/unpublish invalidates public search/cache projections appropriately.

### Security and reliability
- [ ] RLS and server-side authorization are tested.
- [ ] Type/origin/owner fields cannot be forged through client input.
- [ ] Audit records capture sensitive content actions.
- [ ] Content creation/version publication are transactionally safe.
- [ ] Idempotent event handling prevents duplicate publication effects.

## 13. Open items before implementation

| ID | Open item | Required resolution |
|---|---|---|
| C-01 | Final physical design for shared version payload versus fully normalized version-owned fields. | TDOC-02 schema review; choose one canonical representation. |
| C-02 | Exact editorial/version/publication state enums and transitions. | Dedicated content workflow/state-machine specification. |
| C-03 | Exact moderation visibility interaction with published versions. | Community & Moderation workflow specification. |
| C-04 | Final quality-label catalog referenced by CR-037. | Reconcile CR-037 and PRD label language without conflating quality and verification. |
| C-05 | Source reliability/verification rubric and claim-level source linking. | Editorial quality specification. |
| C-06 | Topic/Connection endpoint references: Topic IDs versus Knowledge Node IDs. | Knowledge Graph specification. |
| C-07 | Whether relationships are current-state or version-scoped. | Relational/graph consistency design. |
| C-08 | Unexpected Connections qualification storage: Connection flag or normalized discovery-group membership. | Discover/feed schema decision. |
| C-09 | Category/tag taxonomy, normalization and multilingual behavior. | Taxonomy specification. |
| C-10 | Autosave checkpoints and concurrent editing strategy. | Content Studio/API design. |
| C-11 | Community contribution merge and contributor attribution rules. | Community contribution workflow. |
| C-12 | Retention/anonymization behavior for versions, authorship, sources and public contributions. | TDOC-04, TDOC-10 and legal review. |

No unresolved item is silently treated as an approved implementation decision.

## 14. Phase boundary

TDOC-05 defines a later-phase content-domain design. It does not change the M1 Foundation scope.

Before G2 for content implementation:
- TDOC-02 must incorporate the approved content/version entity model and exact field-level constraints.
- TDOC-03 must map the final content permissions and RLS rules.
- The content workflow/state-machine specification must define editorial, publication, correction and moderation transitions.
- API and UI specifications must use the same canonical type/origin/version contracts.
- Tests must verify immutable published snapshots and cross-user isolation.

No content-domain migrations or production changes are authorized by this draft.

## 15. Source references

- `docs/PRD/04_DISCOVER_AND_CONTENT_SYSTEM.md` — CONTENT-001 through CONTENT-012.
- `docs/PRD/SECTION 05 — CONNECTIONS & WHAT IF.md` — CONNECTION-001 through CONNECTION-014.
- `docs/PRD/SECTION 08 — SEARCH, RECOMMENDATIONS & NOTIFICATIONS.md`.
- `docs/PRD/SECTION 12 — TECHNICAL ARCHITECTURE & ACCEPTANCE CRITERIA.md` — TECH-005, TECH-013 and TECH-020.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — CR-017, CR-024, CR-025 and CR-027.
- TDOC-02 — Database Schema Specification.
- TDOC-03 — Authentication & Authorization Specification.
- Owner Decision OD-02 = C; OD-08 = A.

---

**END — TDOC-05 WORKING DRAFT 0.1**
