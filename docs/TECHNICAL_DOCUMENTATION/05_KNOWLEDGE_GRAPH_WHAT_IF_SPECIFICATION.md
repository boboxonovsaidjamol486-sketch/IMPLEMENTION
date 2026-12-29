# TDOC-05 — Knowledge Graph & What If Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-05  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** Unified content identity, typed content, provenance, immutable versions, graph relationships and What If scenario structure  
**Authority:** CR-037 approved PRD baseline; PRD Sections 04, 05, 08 and 12; TDOC-02, TDOC-03 and TDOC-04; OD-02, OD-07 and OD-08.

---

## 1. Purpose and scope

This specification defines the shared content model and knowledge-domain structures used by Topics, Connections and What If scenarios. It consolidates the identity, type/origin, typed payload, provenance, immutable version and graph requirements from the former working TDOC-05.

It owns:
- stable shared content identity and canonical content dimensions;
- the three typed content structures and their version-scoped payloads;
- immutable version lineage and content-integrity requirements;
- source/provenance and contributor attribution;
- typed relationships and PostgreSQL-first Knowledge Graph semantics;
- Unexpected Connections qualification representation requirements;
- What If outcomes, branches, assumptions and uncertainty semantics;
- taxonomy/classification boundaries;
- domain integrity, security requirements, acceptance criteria and open design choices.

Editorial workflow transitions, review assignment, approval, publication, scheduling, correction decisions and archive operations are owned by TDOC-04. Physical schema is owned by TDOC-02; authorization semantics by TDOC-03; moderation cases/actions by TDOC-07; search/ranking by TDOC-08.

This is a later-phase product-domain specification. It does not authorize migrations, API implementation, UI development or production changes.

## 2. Governing requirements and Owner decisions

### 2.1 PRD Section 04 — Discover & Content System

- Discover combines LAB Originals, Unexpected Connections, What If Scenarios and Community Creations.
- Topic structure includes title, short description, main content, why it matters, key takeaways, related Topics, sources, category/tags, author and publication information.
- Official LAB Originals require editorial review, fact-checking, reliable sources and human approval.
- Initial launch target: approximately 200–300 manually curated Topics.
- Meaningful revisions, publication history, corrections and archival are preserved by TDOC-04/05.
- Labels include Verified Original, Community Creation and Community Featured; Community Featured is not scientific verification.
- Initial recommendation system is non-AI; AI must not automatically publish content.

### 2.2 PRD Section 05 — Connections & What If

PRD-05 defines:
- Topics as individual concepts/discoveries;
- Connections as meaningful relationships among two or more concepts;
- What If as structured hypothetical explorations;
- evidence classification, source metadata and uncertainty;
- Knowledge Graph relationships and lightweight Knowledge Map;
- community improvements, branching outcomes, related content and cross-type discovery.

PRD-05's file header retains Pending Final Product Owner Approval. CR-037 and the Owner decision register govern the approved baseline for this work. Product requirements not settled by the approved baseline remain explicitly open.

### 2.3 Canonical OD-02 model

Exactly three persisted content types:
- `TOPIC`
- `CONNECTION`
- `WHAT_IF`

Origin is a separate dimension:
- `LAB_ORIGINAL`
- `COMMUNITY`

Four user-facing Discover groupings do not mean four persisted types:
- LAB Originals: derived from origin;
- Unexpected Connections: curated grouping of qualifying `CONNECTION`;
- What If: type `WHAT_IF`;
- Community Creations: derived from origin.

Do not add `UNEXPECTED_CONNECTION` as a content type. Do not encode origin as type.

### 2.4 Architecture decisions

- CR-024: unified content model and immutable version history.
- CR-025: PostgreSQL-based Knowledge Graph initially; no Neo4j requirement for MVP.
- CR-027: Collections reference common content identity.
- OD-06: no numeric performance budget is approved here; baseline measurement precedes Owner-approved navigation budgets.
- OD-08: M1 is Foundation only; this content-domain work does not expand M1 implementation scope.

## 3. Shared content identity and canonical dimensions

### 3.1 Stable identity

Every content item has one stable `content_id` regardless of type or version. It is referenced by:
- public content URL;
- Collections/saved items;
- typed cross-content relationships;
- creator/contributor attribution;
- reports and moderation references;
- search/recommendation projections;
- analytics and sharing records.

Identity is not recreated for each edit. A meaningful edit creates a new immutable version under the same identity.

### 3.2 Independent dimensions

| Dimension | Values / purpose | Owner |
|---|---|---|
| `content_type` | `TOPIC`, `CONNECTION`, `WHAT_IF` | TDOC-05 |
| `content_origin` | `LAB_ORIGINAL`, `COMMUNITY` | TDOC-05 |
| version | immutable authored snapshot and lineage | TDOC-05 |
| editorial state | draft/review/approval/publication lifecycle | TDOC-04 |
| moderation state | report, case, sanction and appeal context | TDOC-07 |
| visibility | public/private/hidden eligibility | Derived from domain states and policy |
| quality label | provenance/recognition classification | TDOC-04 governance |
| evidence classification | factual/analogy/hypothesis or scenario knowledge class | TDOC-05 |
| discovery grouping | curated/derived presentation membership | TDOC-04/08 |
| account status and permission | actor eligibility and authority | TDOC-03 |
| subscription entitlement | plan features/quotas only | TDOC-06 |

Content type, origin, workflow, moderation, visibility, quality, evidence, role and subscription must never be collapsed into one status field.

### 3.3 Identity lifecycle invariants

- One content identity is created for a new Topic, Connection or What If.
- `content_type` is stable after creation; conversion requires an explicit audited conversion/migration workflow.
- `content_origin` is assigned at creation and cannot be changed by a creator. Exceptional correction requires Owner-authorized audited action.
- `created_by` identifies original creator/submitter; editors and contributors are separately attributed.
- A published-version pointer must reference a valid immutable version belonging to the same identity.
- Identity existence alone does not imply public readability.
- Archive/unpublish/hide does not erase identity or version history.
- Deletion/anonymization follows TDOC-10 and applicable legal requirements.

## 4. Logical entity responsibilities

TDOC-02 owns exact tables, columns, keys, constraints, indexes, FK behavior and RLS. This section is a logical inventory, not DDL.

| Logical entity | Responsibility |
|---|---|
| `contents` | stable identity, type, origin, creator and version/lifecycle pointers |
| `content_versions` | immutable authored snapshots, version number, lineage and integrity hash |
| `topic_version_details` | Topic-specific fields for one version |
| `connection_version_details` | Connection-specific fields for one version |
| `what_if_version_details` | What If-specific fields for one version |
| `scenario_outcomes` | version-scoped outcome and branch nodes |
| `content_sources` | source/provenance records linked to a version and supported claim |
| `content_version_contributors` | version-scoped author/editor/contributor attribution |
| `content_relationships` | typed cross-content relationships |
| taxonomy entities | controlled categories, subcategories and tags |
| discovery-group membership | curated Unexpected Connections and other grouping eligibility |
| editorial workflow entities | owned by TDOC-04 |
| moderation entities | owned by TDOC-07 |

No schema is approved by listing a logical entity here. TDOC-02 must reconcile the final physical design.

## 5. Immutable content versions and provenance

### 5.1 Version contract

A version logically includes:
- unique version ID;
- parent content identity;
- monotonically increasing version number per content;
- version kind (draft/revision/correction/rollback-derived; exact catalog requires approval);
- canonical version payload and type-specific child data;
- change summary where supplied;
- creator and creation timestamp;
- base/prior version reference;
- content hash over canonical payload and version-owned child data.

A version's authored payload, version number, creator and creation timestamp are immutable after creation. Review/publication state belongs in separate workflow events or controlled metadata, not by mutating authored content.

### 5.2 Version rules

- Every meaningful edit creates a new version.
- Submitted/reviewed snapshots remain immutable.
- Published content resolves to the exact `published_version_id`.
- Draft updates cannot alter the public snapshot.
- Corrections create new versions and retain previous published versions.
- Rollback creates a new version derived from an earlier one; it never rewrites history.
- Version deletion is not an ordinary editing operation. Legal deletion/anonymization follows TDOC-10.
- Version-number allocation is concurrency-safe per content identity.
- Version hash provides integrity evidence but does not replace access control, backups or append-only audit.
- Canonical serialization/hash algorithm remains an implementation design decision.

### 5.3 Logical version structure

Proposed logical attributes:
- `id`, `content_id`, `version_number`, `version_kind`;
- `version_payload` (validated JSONB or normalized version-owned fields; unresolved);
- `change_summary`;
- `created_by`, `created_at`;
- `based_on_version_id`;
- `content_hash`.

The final design must guarantee atomic consistency between shared fields, typed extension rows, sources, contributors and relationship changes. Do not maintain two independently editable copies of the same field.

### 5.4 Sources and claim provenance

Each source record is linked to the content version it supports and, where feasible, to a specific claim or section.

Logical source attributes:
- source name;
- author/organization;
- URL;
- publication date where available;
- accessed date where applicable;
- claim supported;
- source type/classification only if approved;
- creator and creation timestamp.

Rules:
- A source record does not automatically mean the source is credible.
- Reviewers assess relevance, credibility, date and claim support.
- Fabricated references are prohibited.
- Citation correction creates a new version or an audited correction event; published citation history is never silently rewritten.
- URLs are validated and rendered safely.
- Server-side link fetching, if introduced, requires SSRF protection and separate design.
- Reused sources must preserve independent claim/source associations per version.

### 5.5 Authorship and contributors

Keep distinct:
- content origin;
- original creator/submitter;
- version author/editor/contributor;
- editorial reviewer/approver;
- accepted community contributor.

Proposed contributor attributes include version ID, user ID, controlled contribution role, optional summary and credit timestamp. Editorial approval never overwrites original authorship. Accepted contributions retain attribution where appropriate. Private review notes, moderation notes and restricted staff identity data are not exposed publicly.

## 6. Topic content structure

Every Topic version supports:
1. title;
2. short description;
3. main content;
4. why it matters;
5. key takeaways;
6. related Topics;
7. sources;
8. category and tags;
9. author/contributor attribution;
10. publication/review information through TDOC-04 workflow references.

Content must be understandable, structured, relevant, accurate where factual claims are made, appropriately sourced and free from misleading presentation. Optional diagrams, illustrations and examples may be included where useful.

Shared title/description fields must have one source of truth in the canonical version snapshot or normalized version columns. Topic-specific details belong to the exact version. The initial Topic Library target is approximately 200–300 manually curated Topics; this is a content-supply target, not a technical capacity guarantee.

## 7. Connection content structure

### 7.1 Required structure

A Connection represents a meaningful relationship between at least two distinct concepts or Topics. Each version supports:
- title;
- first and second concept, with future support for more than two;
- detailed explanation of the relationship;
- why it matters;
- real-world examples;
- classification;
- evidence level;
- sources and claim support;
- related Connections;
- categories/tags.

### 7.2 Classification and evidence

Connection classification:
- `FACTUAL_CONNECTION`;
- `ANALOGY`;
- `HYPOTHESIS`.

Evidence level:
- `STRONG`;
- `MODERATE`;
- `LIMITED`;
- `NOT_APPLICABLE`.

Classification and evidence level are separate. Evidence levels are assigned by editorial assessment, not by counting sources. Hypotheses and analogies must never be presented as proven scientific facts. The precise mapping between PRD display labels and stored enum values must be confirmed by TDOC-02 before implementation.

### 7.3 Concept endpoints

A Connection must reference at least two distinct concepts. Endpoints reference knowledge nodes, one per Topic (C-03). The model must prevent self-links and duplicate endpoints and preserve endpoint membership as part of the relevant version when the displayed concepts can change between revisions.

## 8. What If scenario structure

### 8.1 Required scenario fields

Each What If version supports:
1. title;
2. main question;
3. initial conditions;
4. assumptions;
5. possible outcomes;
6. explanations/reasoning;
7. limitations and uncertainties;
8. real-world connections;
9. sources;
10. further questions.

Scenario categories may include scientific, technological, historical, social, philosophical, creative and multidisciplinary. Category is taxonomy, not content type.

### 8.2 Knowledge classification

Scenario reasoning must distinguish:
- established fact;
- evidence-based inference;
- hypothesis;
- speculation.

These classifications must not be conflated with category, complexity, editorial status or quality label. A scenario must state assumptions and uncertainty and must not overstate certainty or present illustrative calculations as validated simulations.

### 8.3 Outcomes and branches

A scenario may contain multiple outcomes (e.g. A/B/C). Each outcome includes a title, description and reasoning. A branching scenario may model a parent outcome and subsequent paths.

Logical outcome attributes:
- stable outcome ID/key within a version;
- content version ID;
- title and description;
- reasoning;
- parent outcome reference (nullable for root);
- display order.

Rules:
- Outcomes belong to one specific content version.
- New scenario version creates a new outcome set; prior published branches remain reconstructable.
- Parent/child references must stay within the same version.
- Cycles are prohibited.
- Outcome comparison may cover causes, differences, consequences, limitations and supporting evidence.
- Consequence chains must not imply scientific certainty beyond the stated assumptions.
- Interactive simulation beyond lightweight structured branches is future scope unless separately approved.

### 8.4 User contributions

Users may suggest alternative outcomes, explanations, supporting sources or improvements. Such contributions are proposals, not direct mutation of published scenario versions. Editorial acceptance and merge are governed by TDOC-04; community discussions/moderation by TDOC-07.

## 9. Knowledge Graph and typed relationships

### 9.1 MVP architecture

Use PostgreSQL relational entities and relationship tables as the initial graph foundation. A separate graph database such as Neo4j is not required for MVP. A full global interactive Knowledge Graph is future expansion.

### 9.2 Relationship types

PRD-05 identifies:
- `RELATED`;
- `BUILDS_UPON`;
- `CONTRASTS_WITH`;
- `PART_OF`;
- `EXTENDS`.

The model must support typed and explicitly directional relationships. Exact reciprocal/symmetric behavior by relation type requires a controlled catalog and remains an implementation decision.

### 9.3 Cross-content relationship coverage

Support relationships including:
- Topic → Related Topic;
- Topic → Connection;
- Topic → What If;
- Connection → Related Connection;
- Connection → What If;
- What If → Supporting Connection;
- What If → Related Topic.

A shared identity allows cross-type references without duplicating content records. A relationship may carry provenance/creator/time and, where relevant, the version that introduced it.

### 9.4 Integrity and traversal

- Self-links are prohibited unless a separately justified relation type is approved.
- Duplicate equivalent relationships are prevented.
- Directionality is explicit.
- Historical relationship context is preserved where it affects an immutable version.
- Archiving one item must not cascade-delete unrelated content or required history.
- Public graph traversal honors publication, visibility, moderation, account and privacy checks.
- Search and graph projections are derived, not authoritative.
- PostgreSQL indexes and query patterns are defined in TDOC-02 after baseline measurement.
- No numeric navigation/performance budget is approved now (OD-06).

### 9.5 Lightweight Knowledge Map

PRD-05 MVP supports a lightweight 2D map:
- nodes represent Topics and Connections;
- edges represent relationships;
- users can open nodes;
- basic filters, zoom and pan are supported.

What If may be discoverable through related content even if not rendered as a node in the initial map. Exact node coverage and graph visualization scope must be reconciled with the MVP roadmap before implementation. Full global graph, advanced paths and advanced interactive graph remain future expansion.

## 10. Unexpected Connections grouping

Unexpected Connections is a curated Discover grouping of qualifying `CONNECTION` content. It:
- does not create a fourth content type;
- does not change origin;
- does not automatically apply to every Connection;
- requires meaningful explanation of a relationship between distinct concepts;
- should favor unusual or cross-disciplinary perspectives where relevant;
- requires appropriate editorial/quality review and transparent evidence/classification;
- must not be assigned automatically by AI in the initial system.

The final schema must choose one source of truth: a Connection qualification attribute or normalized discovery-group membership (e.g. group code `UNEXPECTED_CONNECTIONS`). It must be removable without changing underlying identity/type/origin. Default: a flag on the Connection, set by editors (C-05).

## 11. Taxonomy, labels and classification

Categories and tags support browse/search/filter/recommendation; they are not content types.

- Categories use an Owner/editor-governed controlled taxonomy.
- Tags may be more flexible but require normalization, duplicate handling and abuse controls.
- Historical version display must not silently change because a taxonomy label is renamed; use versioned taxonomy or snapshot semantics where needed.
- Connection classification differs from evidence level.
- What If knowledge classification differs from category and complexity.
- Quality labels differ from evidence, editorial state and popularity.
- Subscription status must not affect content quality ranking or editorial classification.

Taxonomy hierarchy, slug rules, localization, exact quality-label catalog and historical taxonomy semantics remain open.

## 12. Permissions, privacy and safe rendering

TDOC-03 owns permission semantics and authorization evaluation. At minimum:
- public users read only publicly published and visible content;
- community creators may create/edit own drafts within account, permission and quota rules;
- clients cannot forge content origin, creator, ownership, type or trusted status;
- community creators cannot impersonate LAB Original;
- review/private draft/source material inherits appropriate access restrictions;
- internal review notes and moderation records are not public;
- accepted contribution merge is restricted to authorized editors;
- permission revocation affects subsequent protected operations;
- subscription status never grants editorial privilege or ranking advantage;
- all writes and graph traversal enforce server-side authorization and applicable RLS.

Untrusted user text, links, formulas, diagrams and metadata must be validated and safely rendered. User-supplied markup cannot execute script. File/media upload security is owned by TDOC-10. Public embeds and sharing are limited to public content and are governed by the relevant integration/API specs.

## 13. Integrity, concurrency and derived projections

- Content identity and first version are created atomically.
- Version number allocation is concurrency-safe.
- Published pointer must reference a valid version belonging to the same content identity.
- Version payload, typed details, sources, contributors and version-owned relationship changes commit atomically.
- Failed transactions cannot leave incomplete version or publication references.
- Optimistic concurrency detects stale edits.
- Explicit foreign keys and uniqueness constraints protect source/relationship integrity.
- Pagination is required for large content and version histories.
- Search, recommendation and graph projections are derived and rebuildable.
- Publish, unpublish, archive, correction, moderation hide/restore and grouping changes trigger idempotent projection/cache events through TDOC-04/09.
- Projection failure does not mutate canonical content state.
- Numeric performance budgets are not approved; follow OD-06 baseline-first process.

## 14. Acceptance criteria

### Shared identity and dimensions
- [ ] Exactly three persisted content types are enforced.
- [ ] Origin is independent and restricted to LAB_ORIGINAL/COMMUNITY.
- [ ] Unexpected Connections is a grouping, not a type.
- [ ] One stable content identity persists across versions.
- [ ] Type/origin/creator cannot be forged through client input.
- [ ] Editorial, moderation, visibility, evidence and quality dimensions remain independent.

### Typed content
- [ ] Topic supports all required PRD fields.
- [ ] Connection references at least two distinct concepts and includes explanation, classification, evidence and sources.
- [ ] What If supports question, conditions, assumptions, outcomes, reasoning, uncertainty, real-world links, sources and further questions.
- [ ] Type-specific details cannot attach to the wrong content type.
- [ ] Scenario outcomes and branches are version-scoped and cycle-safe.

### Provenance and versioning
- [ ] Sources are linked to the version and claims they support where feasible.
- [ ] Original author, version contributors and approver remain distinct.
- [ ] Meaningful edits create new immutable versions.
- [ ] Published versions cannot be overwritten.
- [ ] Version hash and lineage are verifiable.
- [ ] Rollback creates a new version.
- [ ] Community contribution credit is retained.
- [ ] Private review/moderation notes are not exposed.

### Graph and discovery
- [ ] Typed/directional relationships are supported.
- [ ] Self/duplicate links are prevented according to relation catalog.
- [ ] Cross-type navigation is supported.
- [ ] Graph traversal enforces visibility and access.
- [ ] PostgreSQL is sufficient for initial graph storage.
- [ ] Unexpected Connections qualification is curated and auditable.
- [ ] Public projections are derived and rebuildable.

### Security and reliability
- [ ] RLS and server authorization are independently tested.
- [ ] Version creation and publication are transactionally safe.
- [ ] Concurrent edits cannot silently overwrite changes.
- [ ] Derived projection failures do not corrupt canonical records.

## 15. Open issues before implementation

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| C-01 | JSONB snapshot vs fully normalized version-owned fields. | Default adopted | Normalized version-owned fields; no parallel JSONB source of truth. | — | Closed |
| C-02 | Final version-kind catalog and canonical serialization/hash algorithm. | Corrected (RECON-03) | Version kinds: draft, revision, correction, rollback-derived (§5.1, TDOC-04 §9). Submitted and published versions are immutable; SHA-256 over canonical serialization. | — | Closed |
| C-03 | Connection endpoints reference Topic IDs, Knowledge Node IDs or both. | Default adopted | Connection endpoints reference knowledge nodes; each Topic has one node (matches `connection_nodes` in TDOC-02 §4). | — | Closed |
| C-04 | Whether relationships are current-state or version-scoped. | Default adopted | Relationships are version-scoped. | — | Closed |
| C-05 | Unexpected Connections flag vs normalized grouping membership. | Default adopted | A flag on the Connection, set by editors. | — | Closed |
| C-06 | Category/tag taxonomy, hierarchy, normalization and localization. | Corrected (RECON-03) | Categories have subcategories (PRD-01 §4.1, PRD-04 CONTENT-006, PRD-05 CONNECTION-016); tags are normalized lowercase. English only in MVP. | — | Closed |
| C-07 | Exact quality-label catalog and assignment authority. | Corrected (RECON-03) | The labels are those of TDOC-04 §10 (CR-037): VERIFIED_ORIGINAL, COMMUNITY_CREATION, COMMUNITY_FEATURED. Only the Owner assigns them (E-09). | — | Closed |
| C-08 | Source credibility rubric and claim-level provenance requirements. | Default adopted | Every factual claim set lists at least one source with title, locator and access date. | — | Closed |
| C-09 | Autosave checkpoint retention and concurrent editing strategy. | Default adopted | Autosave overwrites the current draft; a stale version number is rejected, never merged silently. | — | Closed |
| C-10 | Exact MVP Knowledge Map node coverage and path traversal limits. | Verify at build | Map shows direct neighbours only, at most 30 nodes. | Development agent | Performance test on seeded data |
| C-11 | Retention/anonymization of versions, authorship, sources and public contributions. | External | Published content stays with authorship anonymized on account deletion, pending advice. | Qualified legal reviewer (engaged by Owner) | Written decision on contributions |
| C-12 | Additional-than-two Connection endpoints and typed concept model. | Default adopted | Two endpoints in the MVP; the link table allows more later. | — | Closed |

## 16. Dependencies and phase boundary

TDOC-05 is a later-phase product-domain specification and does not expand M1 Foundation scope. Before implementation G2 for this domain:
- TDOC-02 incorporates the approved content/version/typed-payload/relationship schema;
- TDOC-03 maps content permissions and RLS;
- TDOC-04 defines editorial transitions and publication semantics;
- TDOC-07 defines moderation visibility interactions;
- TDOC-08 defines search/Discover projection contracts;
- TDOC-09 defines event/outbox delivery;
- TDOC-10 defines media security and retention;
- TDOC-12 defines API contracts;
- TDOC-13 defines verification evidence.

Under OD-07, later-phase specifications must be approved before their dependent implementation phase. This draft is not implementation authorization.

## 17. Source references and consolidation traceability

- PRD-04: CONTENT-001 through CONTENT-012.
- PRD-05: CONNECTION-001 through CONNECTION-020, including Connection creation/discovery/evidence, What If structure/branching, unified ecosystem, sharing, accessibility and integration requirements.
- PRD-08: search/recommendation dependencies.
- PRD-12: architecture and acceptance dependencies.
- CR-017, CR-024, CR-025, CR-027 and CR-037.
- OD-02, OD-06, OD-07 and OD-08.
- Former source: `05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md`.
- Workflow-related material moved to canonical TDOC-04.
- Merge map: `M1_TDOC04_TDOC05_CONTENT_GRAPH_EDITORIAL_MERGE_MAP.md`.

**Source preservation:** former TDOC-05 and TDOC-06 remain unchanged. This is a new canonical Draft. Global ID/path normalization and package-level traceability audit remain pending.

---

**END — TDOC-05 WORKING DRAFT 0.1**

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

PRD-05 requirements not yet designed here (MVP unless PRD says otherwise): Connection Studio with its three creation methods, preview, autosave and duplicate detection (CONNECTION-004); exploration modes, filters, complexity levels, history and learning journeys (007); quality scoring and dispute of quality decisions (009); creator analytics (017); sharing, embeds and SEO (018). Multi-step Connection paths (005) are reached by following relationships; a path query is not specified.

---

## Related features (register §21)

Challenges and awards for Connections and What If: TDOC-07 §23. Creator analytics: TDOC-11 §24. Sharing, embeds and SEO: TDOC-08 §21. Collections: TDOC-04 §19.
