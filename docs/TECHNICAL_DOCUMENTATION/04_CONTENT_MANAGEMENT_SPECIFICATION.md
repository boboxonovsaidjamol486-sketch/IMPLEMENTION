# TDOC-04 — Content Management Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-04  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** Editorial lifecycle, review, approval, publication and content administration  
**Authority:** CR-037 approved PRD baseline; PRD Sections 04, 05, 06, 10 and 11; TDOC-02, TDOC-03 and TDOC-05; OD-02, OD-07 and OD-08.

---

## 1. Purpose and scope

This specification defines the editorial and content-management lifecycle after a content identity and immutable draft version have been created. It consolidates the editorial/workflow requirements from the former working TDOC-06 and the workflow-related portions of the former working TDOC-05.

It owns:
- editorial states and permitted transitions;
- LAB Original and Community submission workflows;
- review queues, assignment, decision records and separation of duties;
- approval and publication authority;
- scheduled publication, unpublishing, archival, correction and rollback workflows;
- community improvement proposals and accepted-contribution merge;
- quality-label governance and editorial qualification of Unexpected Connections;
- workflow audit events and downstream event contracts;
- content-management acceptance criteria and unresolved editorial policies.

It does not own the stable content identity, typed content payloads, immutable version structure, graph relationships or source/provenance schema; those are defined in TDOC-05. Physical tables, keys, constraints and RLS implementation belong to TDOC-02 and TDOC-03 respectively.

This is a product-domain specification, not implementation authorization. It does not create migrations, application code, production data changes or deployments.

## 2. Authority, terminology and source reconciliation

### 2.1 Governing sources

- PRD Section 04: CONTENT-003 and CONTENT-006 through CONTENT-010.
- PRD Section 05: CONNECTION-002, CONNECTION-003, CONNECTION-006 and CONNECTION-012.
- PRD Section 06: moderation/report/appeal boundaries; detailed case and sanction lifecycle belongs to TDOC-07.
- PRD Section 10: Owner content operations, review, scheduling, corrections, archive and bulk-operation controls.
- PRD Section 11: security, privacy, copyright, audit and content-safety requirements.
- CR-006: editorial and moderation workflows remain independent.
- CR-017: immutable published versions and meaningful revision history.
- CR-037: approved PRD baseline and canonical technical-specification inventory.
- OD-02: three canonical content types and independent origin.
- OD-07: phase-gated documentation approval.
- OD-08: M1 Foundation scope.

CR-037 is the governing baseline where source headings retain stale Draft/Pending labels. PRD Section 05's file header says “Pending Final Product Owner Approval”; the approved-baseline decision is governed by CR-037 and the M1 decision register, not by silently changing that source file.

### 2.2 Canonical terminology

- **Content identity:** stable item ID, defined by TDOC-05.
- **Content version:** immutable authored snapshot, defined by TDOC-05.
- **Editorial state:** review and publication workflow state, owned here.
- **Moderation state:** reports, sanctions, appeals and safety holds, owned by TDOC-07.
- **Visibility:** public/private/hidden eligibility derived from editorial, moderation, account and access rules; it is not a substitute for any of those state machines.
- **Origin:** `LAB_ORIGINAL` or `COMMUNITY`, owned by TDOC-05.
- **Quality label:** a transparent classification, not a workflow state or scientific guarantee.
- **Unexpected Connections:** curated grouping of qualifying `CONNECTION` items, never a fourth content type.

The PRD's concise sequence Draft → Review → Revision → Approved → Published is represented by the detailed canonical workflow below.

## 3. Workflow dimensions and invariants

The following dimensions must remain independent:
1. content type (`TOPIC`, `CONNECTION`, `WHAT_IF`);
2. origin (`LAB_ORIGINAL`, `COMMUNITY`);
3. immutable version and lineage;
4. editorial workflow state;
5. moderation case/action state;
6. visibility and publication pointer;
7. quality label and evidence classification;
8. Discover grouping membership;
9. account status, role and permission;
10. subscription tier and entitlement.

A report does not prove a claim false. Editorial approval does not mean a moderation hold is cleared. Moderation action does not rewrite editorial approval. A published pointer always identifies one exact immutable version. A draft edit never changes the currently published snapshot.

## 4. Canonical editorial state machine

### 4.1 States

The canonical editorial states are:
- `DRAFT`: editable, unpublished work in progress.
- `SUBMITTED`: a specific immutable version has been submitted for review.
- `UNDER_REVIEW`: a reviewer has claimed or started review of the submitted version.
- `REVISION_REQUIRED`: review found changes required before approval; feedback is recorded.
- `APPROVED`: the exact reviewed version passed required editorial checks; not yet public.
- `PUBLISHED`: an authorized publication operation made the exact approved version public, subject to independent visibility/moderation checks.
- `ARCHIVED`: retired from normal discovery while identity, version and audit history are retained.

The state applies to a workflow/content-version context. The physical representation and whether current editorial state is held on identity, version, or event projection are TDOC-02 decisions. Do not overload a single field to represent editorial state, moderation state and visibility.

### 4.2 Allowed transitions

| From | To | Actor / guard |
|---|---|---|
| New | `DRAFT` | Authorized creator/editor creates content identity and first version atomically. |
| `DRAFT` | `SUBMITTED` | Creator/editor submits a validated immutable version; required fields and source metadata present. |
| `REVISION_REQUIRED` | `DRAFT` | Authorized author/editor starts a revision based on the reviewed version; creates a new version. |
| `DRAFT` | `SUBMITTED` | Revised version is submitted as a new immutable snapshot. |
| `SUBMITTED` | `UNDER_REVIEW` | Authorized reviewer claims/starts review; assignment is not itself approval authority. |
| `UNDER_REVIEW` | `REVISION_REQUIRED` | Reviewer records actionable findings and required changes. |
| `UNDER_REVIEW` | `APPROVED` | Authorized approver accepts the exact reviewed version; author self-approval prohibited. |
| `APPROVED` | `PUBLISHED` | Actor has explicit publish permission; all publication preconditions pass. |
| `PUBLISHED` | `ARCHIVED` | Authorized actor archives with reason; publication/visibility projections are updated. |
| `ARCHIVED` | `DRAFT` | Authorized reopen creates a new draft version or workflow cycle; prior history remains. |
| `PUBLISHED` | `DRAFT` | Correction/unpublish workflow creates a new draft version; prior published version remains intact. |

No direct `DRAFT → PUBLISHED`, `SUBMITTED → PUBLISHED`, or `REVISION_REQUIRED → PUBLISHED` path is permitted. Rejection semantics for ordinary submissions are not silently invented: current normalized model returns work to `REVISION_REQUIRED`; there is no terminal rejected state (E-05).

### 4.3 Transition invariants

- Every transition is server-authorized, validated and audited.
- A transition references the exact content identity and version ID/hash.
- Submitted and reviewed snapshots are immutable.
- A reviewer decision cannot be applied to a different or subsequently modified version.
- Resubmission after revision creates a new version.
- Changes after approval invalidate approval for the changed version; the new version requires review.
- The creator cannot approve their own submitted version, except under the recorded Owner exception in §7.
- Assignment to a review queue does not grant approval or publication permission.
- Invalid or stale transitions fail closed.
- Duplicate requests are idempotent or return an already-completed result without duplicate side effects.

## 5. LAB Original workflow

LAB Originals are official content created or commissioned by WHAT IF LAB. They require human editorial review, fact-checking, reliable sources, clear attribution and an authorized approval decision.

### 5.1 Roles and responsibilities

- **Creator/author:** prepares the draft and responds to revision requests.
- **Content Editor:** prepares and edits content, manages source/provenance material and submits for review within assigned permissions.
- **Reviewer:** evaluates the exact submitted version and records findings.
- **Approver:** grants approval only with explicit permission and no author conflict.
- **Publisher:** publishes an approved exact version with explicit permission.
- **Owner:** retains final publication authority unless a specific publishing permission is explicitly delegated. Owner overrides require reason and audit.

Actual grants are defined by TDOC-03. This document does not create a parallel role system.

### 5.2 Required editorial checklist

Before approval, reviewers must assess:
1. factual accuracy and claim support;
2. source relevance, traceability, credibility and currency;
3. distinction among established facts, evidence-based inference, hypotheses and speculation;
4. originality and meaningful value;
5. clarity, structure and readability;
6. relevance and consistency with WHAT IF LAB scope;
7. type/origin correctness and complete required structure;
8. attribution, contributor credit and copyright compliance;
9. safe presentation and policy compliance;
10. labels and evidence disclosures that do not overstate certainty.

A source's presence or count does not itself establish credibility. Fabricated references are prohibited.

### 5.3 AI boundary

AI may assist drafting, duplicate detection, source-check preparation or editorial suggestions in future phases. AI output is untrusted input. Human review remains mandatory in the initial implementation. AI must not approve or publish automatically, invent sources, bypass provenance checks or override an editorial decision. AI-generated content is identifiable internally; the later flow is generation, duplicate check, source verification, Owner review, publication, with uncertainty stated (PRD-04 CONTENT-010).

## 6. Community submission and improvement workflows

### 6.1 Community-created content

Community submissions retain `content_origin = COMMUNITY` and must be visibly identified as user-generated. They follow the same core review and publication integrity rules where the product requires review. Community origin cannot be changed by the creator to impersonate LAB Original content.

The exact policy for whether all Community submissions require editorial approval, and whether a delegated editor may publish them, remains an Owner decision/open item. Default behavior is conservative: no direct public publication bypass; use explicit permissions and the approved review workflow.

### 6.2 Improvement proposals for existing content

A suggestion to improve a published Connection or What If is not a direct edit to the published snapshot.

Proposal lifecycle:
`SUBMITTED → UNDER_REVIEW → ACCEPTED / REJECTED`.

Each proposal includes:
- target content identity and published version reference;
- explanation of the suggested change;
- proposed content or structured delta;
- supporting sources;
- submitter and timestamp.

On acceptance:
1. record reviewer and decision;
2. create a new draft version based on the current published version;
3. apply the accepted contribution;
4. preserve original creator attribution;
5. credit accepted contributors as appropriate;
6. run the normal editorial review and approval process;
7. publish only through the authorized publication transaction.

Acceptance does not mutate published content. Stale proposals must be reconciled against the latest published version before merge. Rejected proposals remain in history subject to TDOC-10 retention policy.

## 7. Review queue, assignment and separation of duties

The editorial queue should support:
- pending review list;
- filters by type, origin and category;
- submission time/age;
- reviewer assignment and reassignment;
- workload visibility;
- priority/due-date metadata only where an approved operational policy defines it;
- exact version and source preview;
- review history and conflict indicators.

Assignment does not grant approval. A reviewer cannot modify the submitted snapshot. A reviewer with a conflict of interest must recuse. High-impact LAB Original publication should receive independent review from its author. Where staffing makes separation impractical, the Owner may record an explicit exception and rationale; it must not be an invisible bypass.

Review assignment SLA, priority and escalation rules are not approved here.

## 8. Approval and publication

### 8.1 Approval

Approval binds to:
- content identity;
- exact version ID and content hash;
- reviewer/approver identity;
- decision and timestamp;
- checklist result and reason/notes under appropriate access controls.

Approval does not make content public. An edit creates a new version and requires review again.

### 8.2 Publication transaction

Publishing must:
1. authenticate actor and load current account status;
2. verify explicit publish permission and scope under TDOC-03;
3. verify editorial state is `APPROVED`;
4. verify exact version belongs to the content identity and immutable hash matches;
5. re-check no active moderation hold, legal restriction or visibility block prevents publication;
6. re-check approval remains valid and content has not changed;
7. atomically update the published-version pointer and publication metadata;
8. append audit/workflow event;
9. enqueue idempotent outbox events for search, Discover, notifications and cache invalidation.

Any failed precondition rejects the operation without partial publication.

### 8.3 Scheduled publication

Only approved versions may be scheduled. A schedule references an exact approved version and target UTC timestamp. At execution, the worker rechecks approval, permissions, moderation state, visibility, legal restrictions and version hash. A scheduled item is not public before successful publication. Cancellation/rescheduling is authorized and audited. Missed/failed schedules are retried idempotently and surfaced operationally. UTC is authoritative; local time is presentation.

Cancellation, retry escalation and failed-schedule operator UX remain open for the Owner Control Center/API design.

### 8.4 Unpublishing and visibility

Unpublishing is an editorial visibility action, not a moderation sanction. It requires permission and reason, preserves the previous published version, and invalidates public projections. Moderation may independently hide content pending investigation; editorial unpublish must not clear a moderation hold. The source and reason for each visibility restriction must remain distinguishable.

## 9. Archive, correction and rollback

### 9.1 Archive

Archiving retires content from normal discovery but preserves identity, versions, authorship, provenance and required audit records. It is not physical deletion. Archive requires permission and reason. Archived content is excluded from normal Discover/search. Authorized staff may inspect it. Reopening requires authorized action and an appropriate new review/publication cycle. Collections and relationship integrity must not be broken.

### 9.2 Correction

When a credible error is identified:
1. record the finding/report;
2. assess severity and affected claims;
3. if materially misleading or harmful, use the appropriate authorized moderation/visibility hold;
4. create a correction draft as a new immutable version;
5. record affected claims/sections, reason, evidence and responsible editor;
6. run review and approval;
7. publish through the standard transaction;
8. preserve prior version and show a correction notice when significant;
9. resolve any associated moderation case independently.

Correction notices must not expose reporter identity or confidential investigation details.

### 9.3 Rollback

Rollback creates a new version based on an earlier version and follows review/publication. It never mutates or deletes historical versions. Record the source version and reason.

## 10. Quality labels and Unexpected Connections curation

The CR-037 labels are:
- `VERIFIED_ORIGINAL`: official LAB content that completed required editorial review;
- `COMMUNITY_CREATION`: user-generated content;
- `COMMUNITY_FEATURED`: selected Community content receiving additional visibility; it does not imply scientific verification.

Labels are not editorial states, evidence levels, popularity scores or subscription benefits. They must be permission-controlled, audited and displayed consistently in Discover, content pages, profiles and search. Assignment/revocation rubric remains open where CR-037 does not settle the precise authority.

Unexpected Connections qualification is a curation decision on eligible `CONNECTION` content. Qualification requires a meaningful relationship between distinct concepts, explanation beyond juxtaposition, appropriate editorial review and transparent factual/analogy/hypothesis and evidence disclosure. It is not a fourth type, origin, category substitute or automatic AI label. Assignment/removal is audited. The physical representation is owned by TDOC-05/02.

## 11. Moderation boundary

Moderation answers whether content or behavior violates community rules or requires safety restriction; editorial review answers whether a version is accurate, clear and publishable.

The same item may be editorially `PUBLISHED`, linked to a moderation case `UNDER_REVIEW`, and visibility `HIDDEN_PENDING_REVIEW`. These are not contradictory.

Report states are owned by TDOC-07 §10 (`SUBMITTED`, `UNDER_REVIEW`, `ACTION_TAKEN`, `NO_VIOLATION_FOUND`, `CLOSED`, from PRD-06). PRD-10 OWN-005 uses different words; that source conflict is CON-03 in the gap register. A report does not automatically change editorial state, prove a claim false or trigger a sanction. It may trigger a temporary visibility action only under TDOC-07 authorization. Sanctions, appeals and account restrictions belong to TDOC-07/03. Appeal acceptance may reverse a moderation action but does not automatically approve or publish content.

## 12. Audit, notifications and downstream projections

### 12.1 Audited events

Append-only audit/workflow events cover:
- content creation and origin assignment;
- version creation, submission and resubmission;
- reviewer assignment/reassignment and review start/completion;
- revision request, approval and rejection;
- publication and scheduled publication;
- unpublish, archive, reopen, correction and rollback;
- quality-label and Unexpected Connections curation changes;
- community improvement submission, acceptance, rejection and merge;
- report-linked visibility action;
- Owner override and bulk operation.

Each event should include actor, action, target identity/version, timestamp, reason/result and correlation ID. Private review notes and personal data are access-restricted and minimized.

### 12.2 Notifications and outbox

Notifications may be generated for submission receipt, reviewer assignment, revision request, approval/rejection, publication, accepted/rejected improvement, significant correction and moderation/appeal outcomes under TDOC-07. TDOC-09 owns delivery, retries, dead-letter handling and idempotency. Notification failure must not roll back a committed editorial decision.

### 12.3 Search, Discover and cache

Only authoritative published and visible versions may appear in public search and Discover. Publish, unpublish, archive, correction, moderation hide/restore and label/grouping changes emit idempotent events. Search/cache projections are derived and rebuildable from canonical records. Projection failure must not change canonical editorial state.

## 13. Logical data requirements

TDOC-02 owns physical schema. The logical model must support:
- per-version editorial workflow events and decisions;
- review assignments/findings;
- approval records referencing exact version IDs/hashes;
- publication records and scheduled publication;
- unpublish/archive/correction/rollback records;
- community improvement proposals and contributor attribution;
- quality labels and grouping membership;
- separate moderation reports/cases/actions/appeals;
- append-only audit and outbox events.

Do not store all independent concepts in one overloaded status column. Review records reference immutable versions rather than duplicating authored snapshots.

## 14. Security, authorization and reliability

- All transitions are server-side.
- Every protected action checks identity, account status, role, explicit permission, scope, resource ownership and RLS.
- UI visibility is not a security boundary.
- Authors cannot approve their own version, except under the recorded Owner exception in §7.
- Content Editor cannot publish unless explicit publish permission exists.
- Moderators cannot alter editorial approval or publish solely by moderation role.
- Content Editors cannot read private moderation notes without explicit purpose-bound authorization.
- Bulk operations require preview, explicit confirmation, permission checks and per-item audit outcomes.
- Service-role credentials remain server-side.
- Untrusted text is validated and safely rendered.
- AI suggestions cannot approve/publish or bypass source checks.
- Submission creates immutable snapshot and queue event atomically.
- Review claims prevent conflicting decisions.
- Approval binds to exact hash.
- Publication uses transaction plus outbox.
- Retries and repeated requests are idempotent.
- Concurrent edits use optimistic version checks.
- Moderation holds cannot be cleared by normal publish.
- Failures produce sanitized logs and correlation IDs.

## 15. Acceptance criteria

### Editorial lifecycle
- [ ] Canonical states and transitions are enforced server-side.
- [ ] PRD-04 concise and PRD-05 detailed workflows map to one state model.
- [ ] Submitted versions are immutable.
- [ ] Revision requests contain actionable feedback.
- [ ] Resubmission creates a new version.
- [ ] Approval references exact reviewed version/hash.
- [ ] Post-approval changes require new review.
- [ ] Authors cannot approve their own versions; the only exception is the recorded Owner exception in §7.
- [ ] No direct publish bypass exists.

### LAB Originals and community
- [ ] LAB Originals receive human review and source/fact/copyright checks.
- [ ] Owner retains final publication authority unless explicit publish permission is delegated.
- [ ] Content Editor cannot publish by default.
- [ ] Community origin remains visible and cannot be forged.
- [ ] Accepted improvements create a new version and preserve credit.
- [ ] AI cannot automatically approve or publish.

### Publication, archive and moderation
- [ ] Only approved exact versions can be published.
- [ ] Scheduled publication rechecks all preconditions.
- [ ] Publication pointer updates atomically.
- [ ] Unpublish/archive preserve history.
- [ ] Archived content is excluded from normal discovery.
- [ ] Corrections and rollback create new versions.
- [ ] Reports do not automatically change editorial state.
- [ ] Moderation holds cannot be bypassed by editorial publish.

### Audit and reliability
- [ ] Sensitive decisions and overrides are audited.
- [ ] Duplicate requests do not duplicate decisions/events.
- [ ] Concurrent review/edit operations cannot silently overwrite changes.
- [ ] RLS and server authorization are independently tested.
- [ ] Failure/retry tests cover publication, schedules, outbox and projections.

## 16. Open issues

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| E-01 | Final role-to-permission mapping for review, approval, publish, archive and schedule. | Default adopted | Only the Owner publishes, unpublishes, schedules and archives. Review needs an explicit content.review grant. | — | Closed |
| E-02 | Whether Community submissions may be published by delegated editors or require Owner publication. | Default adopted | Only the Owner publishes Community submissions. | — | Closed |
| E-03 | Detailed review checklist templates by type. | Corrected (RECON-03) | The §5.2 checklist applies to every content type; type-specific additions are written with the type. | — | Closed |
| E-04 | Review SLA, priority and escalation. | Default adopted | No promised review time; queue is oldest first, with safety and legal reports ahead. | — | Closed |
| E-05 | Terminal rejection vs return-for-revision. | Default adopted | REVISION_REQUIRED is the only rejection outcome; withdrawn work is archived. | — | Closed |
| E-06 | Scheduled publication cancellation/retry escalation. | Default adopted | The Owner may cancel before publication time; a failed scheduled publication is not retried into public view without checking state, and alerts the Owner. | — | Closed |
| E-07 | Temporary hiding thresholds and authorized roles. | Default adopted | No automatic hiding by count; a Moderator may hide with a reason and audit event. | — | Closed |
| E-08 | Moderation case and appeal state machines. | Default adopted | States as defined in TDOC-07. | — | Closed |
| E-09 | Exact quality-label assignment/revocation authority and rubric. | Default adopted | Only the Owner assigns or removes quality labels. | — | Closed |
| E-10 | Correction notice threshold and display duration. | Default adopted | Every material correction shows a dated notice that stays on the content. | — | Closed |
| E-11 | Retention of rejected drafts, review notes and reports. | External | Retained with restricted access; no automatic purge. | Qualified legal reviewer (engaged by Owner) | Retention period approved |
| E-12 | Bulk operation transaction size and partial-failure UX. | Default adopted | Bulk operations take at most 50 items and report each result. | — | Closed |
| E-13 | Conflict-of-interest exception process. | Default adopted | Nobody reviews their own submission; the Owner is the exception only when no other reviewer exists, with an audit note. | — | Closed |

## 17. Dependencies and phase boundary

TDOC-04 is a later-phase product-domain specification and does not expand M1 implementation scope. Before content/editorial G2:
- TDOC-02 defines workflow/version/review/publication entities;
- TDOC-03 defines exact permission and RLS rules;
- TDOC-05 remains canonical identity/version model;
- TDOC-07 defines moderation/report/case/sanction/appeal states;
- TDOC-09 defines event delivery/retry;
- TDOC-12 defines API contracts;
- TDOC-13 defines tests and acceptance evidence.

Under OD-07, this later-phase specification must be approved before its dependent implementation phase. It is not M1 implementation authorization.

## 18. Source references and consolidation traceability

- PRD-04: CONTENT-003, CONTENT-006–CONTENT-010.
- PRD-05: CONNECTION-002, CONNECTION-003, CONNECTION-006, CONNECTION-012 and related What If review/contribution requirements.
- PRD-06: moderation separation and reporting boundaries.
- PRD-10: Owner content operations, scheduling, corrections, archive and bulk controls.
- PRD-11: security, privacy, copyright and audit.
- CR-006, CR-017, CR-037; OD-02, OD-07, OD-08.
- Former source: `06_CONTENT_LIFECYCLE_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md`.
- Former source: workflow-related sections of `05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md`.
- Merge map: `M1_TDOC04_TDOC05_CONTENT_GRAPH_EDITORIAL_MERGE_MAP.md`.

**Source preservation:** both former source drafts remain unchanged. This canonical file is a new Draft. Global ID normalization and package-level link audit remain pending.

---

**END — TDOC-04 WORKING DRAFT 0.1**

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

Still without a canonical home: see the gap register, GAP-04.

---

## 19. Profiles and Collections

Canonical home for PRD-07 (register §21). Identity, credentials and account status stay in TDOC-03. All of this section is MVP scope (register §21) and outside M1 (OD-08). Data shapes are logical; table names, columns and endpoints are designed before the owning phase. An operation without a permission code in TDOC-03 is denied.

### 19.1 Profiles (PROF-001 to PROF-006)

- Fields: unique username, display name, platform avatar, bio, Areas of Curiosity, join date, unique public URL.
- Tabs: Overview, Creations, Collections, Contributions, Achievements. One featured creation and several featured Collections may be chosen.
- Public by default with per-field visibility controls; guests may view. Email, credentials, sessions, private Collections, moderation and billing data are never public or in SEO metadata. Visibility is enforced on the server and by RLS.
- Username: availability check, database uniqueness, format and reserved-name rules, previous-URL redirect where appropriate. PRD-07 *recommends* one change per 30 days.
- Avatars: admin library in seven categories, 40–60 at launch, no uploads; extra Pro avatars give no ranking or privilege.
- Areas of Curiosity: eight main categories of PRD-07 PROF-006; levels Primary, Secondary, Exploring; visibility is user-controlled; no sensitive attributes are inferred.

### 19.2 Collections (COLL-001, 004, 005, 006, 008)

- Hold Topics, Connections and What If scenarios by common content identity (CR-027). Name, description, cover illustration, public or private, categories, timestamps, item count.
- Create, edit, reorder, change visibility, delete; search, filter and sort within one; the same item may be in several Collections but not twice in one; unavailable items degrade safely.
- Folders and bulk move, copy, remove and categorise are MVP. Folders change neither ownership nor visibility. Health checks find deleted references, duplicates, empty Collections and broken links.
- Templates: about 8–12 official templates at launch, available to Basic users; users may save personal templates; the Owner creates, edits, features and archives official ones.
- Activity history is owner-only. Full version restore is deferred.
- Export JSON and PDF (CSV later). JSON import validates, previews, identifies duplicates, asks for confirmation, never overwrites silently and keeps attribution. This is separate from account data export.

### 19.3 Sharing and discovery of Collections (COLL-002, 003)

Public Collections have a unique URL and are readable by guests. Private ones are never reachable by URL, search, embed or index. Share links use unpredictable tokens and stop working immediately when revoked. Explore offers Featured, Popular, Recently Created, Editor's Picks and Unexpected Collections; saving or copying never changes the original; ranking never depends on popularity alone or on Pro. Collaborative editing is deferred. Sharing metadata and indexing rules are in TDOC-08 §21.

### 19.4 Basic creation limit (register §21)

- A Basic user may create at most **2 Collections within any 3 consecutive calendar days**: a new one is allowed only if fewer than 2 were created on the current calendar day and the two days before it.
- This is calendar-day based, **not** a rolling 72-hour window. The 72-hour quotas for Topics, Connections and What If are separate and unchanged.
- CR-001 also limits Basic to at most 5 Collections; Pro is unlimited. Both limits apply to Basic (open question Q2).
- Enforce on the server in the same transaction as the insert, safe under concurrent and repeated requests; clients cannot insert directly; a failed creation counts for nothing. The entitlement comes from the server-side entitlement engine.
- **Open (Q1): the time zone that defines a calendar day is not specified by any approved source.** CR-033 (UTC storage) does not decide it. The limit must not be implemented until the Owner decides.
- **Open (Q3):** whether deleted, imported, copied and template-created Collections count.

### 19.5 Acceptance criteria

- [ ] Private data never appears publicly, through URLs, search or metadata.
- [ ] A third creation inside three consecutive calendar days is refused, including under concurrent requests; boundary tests use the approved time zone.
- [ ] A sixth Basic Collection is refused; Pro is unaffected; existing Collections survive Pro expiry.
- [ ] Export and import round-trip without overwriting; revoked share links stop at once.

---

## 20. Initial category system (PRD 01 §4.1)

Categories and subcategories are Owner-managed. Initial list:

| Category | Subcategories |
|---|---|
| Science & Nature | Physics, Biology, Astronomy, Chemistry, Ecology |
| Technology & Engineering | Artificial Intelligence, Programming, Robotics, Engineering, Emerging Technologies |
| Design & Creativity | Architecture, Industrial Design, Game Design, Visual Design, Creative Thinking |
| History & Society | History, Philosophy, Culture, Economics, Society |
| Human & Mind | Psychology, Neuroscience, Learning, Human Behavior |
| Mathematics | — |
| Arts & Culture | — |
| Everyday World | Daily Life, Environment, Social Phenomena, Everyday Science |

These eight categories are also the Areas of Curiosity of §19.1. The Collection discovery categories of PRD-07 COLL-003 (Science, Technology, Design, History, Mathematics, Arts, Psychology, Multidisciplinary) are a different, approved list and are not merged with this one.
