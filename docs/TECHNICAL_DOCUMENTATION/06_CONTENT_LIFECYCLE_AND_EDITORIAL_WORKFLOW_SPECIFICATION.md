# TDOC-06 — Content Lifecycle & Editorial Workflow Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-06  
**Version:** Working Draft 0.1  
**Status:** SOURCE DRAFT — NOT AUTHORITATIVE. Kept for history; use canonical TDOC-04.  
**Workstream:** AR-05 — Content Lifecycle, Editorial Review & Publishing  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; PRD Sections 04, 05, 06, 10 and 11; TDOC-02; TDOC-03; TDOC-04; TDOC-05; Owner Decisions OD-01–OD-08

---

## 1. Purpose and scope

This document defines the operational lifecycle for content after a content identity and draft version exist:
- editorial submission, review, revision, approval and publication;
- LAB Original and Community Creation workflows;
- reviewer assignment, review decisions and separation of duties;
- publication scheduling, unpublishing, correction and archival;
- community improvement proposals and merging accepted contributions;
- quality labels and transparency;
- content reports and moderation interaction boundaries;
- audit, notifications, concurrency, failure handling and acceptance tests.

The specification separates editorial workflow, version lifecycle, moderation status, visibility and account status. It does not implement the workflows, create database migrations or authorize production changes.

## 2. Governing requirements and precedence

### 2.1 PRD Section 04 — Content System
- Official LAB Originals require editorial review, fact-checking, reliable sources and human approval.
- The documented editorial sequence is Draft → Review → Revision → Approved → Published.
- Reviewers may request changes; authorized editors may approve; publishing permission is enforced server-side.
- The Owner may create, edit, review, approve, publish and archive content.
- Meaningful revisions, publication history, corrections, attribution and archival must be preserved.
- Community content is clearly identified as user-generated.
- Community Featured is a visibility/recognition label, not scientific verification.
- AI must not automatically publish content during initial implementation.

### 2.2 PRD Section 05 — Connections & What If
For Connections, the detailed review sequence is:
Draft → Submitted → Under Review → Revision Required → Approved → Published → Archived.

Community improvements use a separate proposal workflow:
Submitted → Under Review → Accepted / Rejected.
Only authorized editors may merge accepted improvements into published content. Original authors retain attribution and accepted contributors receive credit.

Potentially harmful misinformation may be temporarily hidden during review. Hypotheses and analogies must not be presented as proven facts.

### 2.3 PRD Section 06 — Community & Moderation
- Editorial decisions and moderation decisions are independent (CR-006).
- Users can report content, comments, profiles and other targets.
- Moderation cases, sanctions and appeals are separately tracked.
- Serious sanctions, permanent bans and appeals require human review and Owner oversight.
- An appeal does not automatically suspend the original restriction.
- Accepted appeals may correct or reverse the original decision.
- Sensitive reports and internal moderation notes are access-restricted.

### 2.4 PRD Section 10 — Owner Control Center
- Owner retains final publication authority unless a specific publishing permission is explicitly granted.
- Content Editor prepares and submits content for approval.
- Content management supports review assignment, corrections, revision history, attribution, scheduling, archive and bulk operations.
- Bulk publication/deletion require additional confirmation.
- Owner can review and overturn moderation decisions; this does not merge moderation status into editorial status.

### 2.5 CR-037 and owner decisions
- CR-006: editorial and moderation workflows remain independent.
- CR-017: published versions are immutable; edits create new drafts.
- CR-024: unified content model with immutable version history.
- CR-037.2/.3/.6/.8/.20: roles, visibility, versioning, workflow separation and final consistency.
- OD-02: exactly three content types; origin separate; Unexpected Connections is a curated CONNECTION grouping.
- OD-08: M1 is Foundation only; this is a later product-domain specification.

### 2.6 Workflow terminology reconciliation

PRD-04 uses a concise five-step editorial sequence. PRD-05 specifies the more detailed Connection sequence. This document uses one canonical editorial state model with explicit transition events:

`DRAFT → SUBMITTED → UNDER_REVIEW → REVISION_REQUIRED → SUBMITTED → UNDER_REVIEW → APPROVED → PUBLISHED → ARCHIVED`

Mapping:
- PRD-04 “Review” maps to `UNDER_REVIEW`.
- PRD-04 “Revision” maps to `REVISION_REQUIRED`.
- PRD-04 “Approved” maps to `APPROVED`.
- PRD-04 “Published” maps to `PUBLISHED`.

This is a normalized technical interpretation of the approved PRD wording, not a new product requirement. Submission is made explicit so the system can record when a draft enters the review queue. A revision resubmission re-enters review; it does not bypass review.

## 3. Independent state dimensions

The following state dimensions must never be collapsed into one generic `status` field:

| Dimension | Governs | Examples |
|---|---|---|
| Content type | What the content is | TOPIC, CONNECTION, WHAT_IF |
| Content origin | Where it originated | LAB_ORIGINAL, COMMUNITY |
| Version lifecycle | The immutable authored snapshot | Draft version, submitted snapshot, published version |
| Editorial status | Editorial decision process | DRAFT, SUBMITTED, UNDER_REVIEW, REVISION_REQUIRED, APPROVED, PUBLISHED, ARCHIVED |
| Moderation status | Safety/report enforcement | No active case, under investigation, restricted/hidden, restored |
| Visibility | Whether and to whom content is discoverable | Public, unlisted/private where permitted, hidden |
| Account status | Creator's account access | OD-03 canonical account status |
| Quality label | Public quality/provenance presentation | VERIFIED_ORIGINAL, COMMUNITY_CREATION, COMMUNITY_FEATURED |
| Discovery grouping | Feed curation | UNEXPECTED_CONNECTIONS and other curated placements |

A content item may be editorially published but temporarily hidden by moderation. A report does not itself change editorial approval. An appeal does not itself republish content. An archived item is not necessarily deleted.

## 4. Canonical editorial state model

### 4.1 States

| State | Meaning | Public visibility |
|---|---|---|
| `DRAFT` | Private working version not submitted for review | Not public |
| `SUBMITTED` | Immutable review snapshot queued for review | Not public |
| `UNDER_REVIEW` | Assigned reviewer is assessing the submitted snapshot | Not public |
| `REVISION_REQUIRED` | Reviewer returned the snapshot with required changes | Not public |
| `APPROVED` | Exact version passed required editorial checks and is eligible for publication | Not public until published |
| `PUBLISHED` | Exact approved version is the authoritative public version | Public subject to moderation/visibility/access rules |
| `ARCHIVED` | Content has been retired from normal discovery | Not in normal discovery; retained per policy |

Editorial state is tracked per content version and/or via append-only workflow events, while the content identity holds the current and published version pointers as defined by TDOC-05. The final physical representation is owned by TDOC-02.

### 4.2 Allowed transitions

| From | To | Actor / trigger | Required guard |
|---|---|---|---|
| No version | DRAFT | Authorized creator/editor creates content | Permission, valid type/origin, account eligibility |
| DRAFT | SUBMITTED | Creator/editor submits | Required fields valid; source and attribution checks; version snapshot frozen |
| SUBMITTED | UNDER_REVIEW | Review queue assigns/claims review | Reviewer permission; no conflicting active review claim |
| UNDER_REVIEW | REVISION_REQUIRED | Reviewer requests changes | Structured reasons and actionable feedback recorded |
| REVISION_REQUIRED | DRAFT | Author/editor starts revision | New immutable version created; prior submitted version retained |
| DRAFT | SUBMITTED | Author/editor resubmits | New snapshot passes validation |
| UNDER_REVIEW | APPROVED | Authorized approver accepts | Checklist complete; role separation and approval policy satisfied |
| APPROVED | PUBLISHED | Authorized publisher | Exact approved version selected; publication confirmation and audit |
| PUBLISHED | DRAFT | Authorized editor starts a new edit | New draft version created; current public version remains unchanged |
| PUBLISHED | ARCHIVED | Authorized Owner or explicitly permitted editor | Reason, impact and audit recorded |
| ARCHIVED | DRAFT | Authorized Owner/editor reopens | New draft version or controlled reactivation path; prior versions retained |

No direct transition from `DRAFT`, `SUBMITTED`, `UNDER_REVIEW` or `REVISION_REQUIRED` to `PUBLISHED` is allowed. No content author may approve or publish solely because they created the content; separation-of-duties policy applies as specified below.

### 4.3 State invariants

- Every submitted version is immutable as a review snapshot.
- Every approval refers to one exact version ID and its content hash.
- Publication refers to the approved version ID, not a mutable draft.
- A change after approval invalidates approval for the changed content and requires a new review.
- Rejected/returned versions remain in history; they are not overwritten.
- An editorial state transition must be server-authorized, transactional and audited.
- The client cannot set editorial state or publication pointers directly.
- State transitions are idempotent or protected against duplicate requests.
- A published version is never edited in place.

## 5. LAB Original workflow

### 5.1 Roles and responsibilities

- **Creator/author:** prepares the initial draft and supplies sources/attribution.
- **Content Editor:** prepares and edits LAB Originals, checks sources and factual accuracy, and submits for approval.
- **Reviewer:** checks quality, evidence, clarity, originality and compliance.
- **Approver:** makes the editorial approval decision within granted permission.
- **Publisher:** performs the publication action where separately authorized.
- **Owner:** retains final publication authority unless a specific publishing permission is explicitly granted.

The Owner may delegate a specific publishing permission, but a role label alone does not grant it. TDOC-03 remains authoritative for permissions.

### 5.2 LAB Original review checklist

Before approval, the reviewer must assess:
1. Factual claims are supported by reliable, relevant and traceable sources.
2. Source metadata and claim/source relationships are complete enough to verify.
3. Hypotheses, analogies, interpretations and speculation are clearly distinguished from established facts.
4. Content is understandable, structured and relevant.
5. Content provides meaningful value and originality.
6. Attribution, copyright and permitted media use are respected.
7. The content's type, origin, category, tags and quality label are accurate.
8. Any mathematical notation, links, media and user-facing rendering are safe and valid.
9. No unresolved critical editorial issue remains.

The reviewer records checklist outcomes, findings, evidence references and a decision. A numeric quality score cannot override a major factual or safety defect.

### 5.3 LAB Original flow

1. Authorized creator/editor creates a `LAB_ORIGINAL` draft.
2. The draft is validated and saved as a new immutable version.
3. Creator/editor submits a snapshot.
4. Review queue assigns a qualified reviewer.
5. Reviewer records approve or revision-required decision.
6. If revision is required, author/editor creates a new draft version and resubmits.
7. After approval, the exact approved version becomes eligible for publication.
8. Owner or explicitly authorized publisher confirms publication.
9. Publication event updates the published-version pointer atomically and emits downstream events.
10. Discover/search/cache projections update from the published snapshot.

Initial AI assistance may help draft or identify duplicates, but it cannot replace human source verification or publish automatically.

## 6. Community Creation workflow

### 6.1 Origin and public identity

Community-created content has `content_origin = COMMUNITY` and must be clearly identified as user-generated content. It must never be relabelled as a LAB Original merely because an editor improves it.

The creator remains the original author. Accepted contributors and editors receive separate, version-scoped attribution.

### 6.2 Submission and review

Community content follows the detailed PRD-05 review sequence:
`DRAFT → SUBMITTED → UNDER_REVIEW → REVISION_REQUIRED / APPROVED → PUBLISHED`.

- The creator may edit their own draft within permission and quota rules.
- Submission freezes a review snapshot.
- Reviewers assess quality, safety, source integrity, originality and compliance.
- Revision requests include actionable feedback.
- Approval and publication require appropriate permissions.
- The publication policy may permit an explicitly authorized community-content publisher; the exact role-to-permission mapping is governed by TDOC-03 and must not be inferred from a UI role.
- Basic/Pro subscription status does not affect review standards, editorial priority or ranking fairness.

### 6.3 Community Featured

`COMMUNITY_FEATURED` is a recognition/discovery label, not an editorial state, content origin or scientific verification claim.

- It may only apply to eligible published Community content.
- Selection criteria must be documented and applied consistently.
- The action is audited and may be revoked.
- It must not change the underlying content origin or authorship.
- It must not imply the content is scientifically verified.

### 6.4 Community improvements to existing published content

A suggestion to improve an existing Connection is not a direct edit to the published version.

Proposal workflow:
`SUBMITTED → UNDER_REVIEW → ACCEPTED / REJECTED`.

Each proposal includes:
- target content and published version reference;
- explanation of the suggested change;
- proposed content or structured delta;
- supporting sources;
- submitter identity and timestamp.

On acceptance:
1. Record the acceptance decision and reviewer.
2. Create a new draft version based on the current published version.
3. Apply only the accepted contribution.
4. Preserve original author attribution.
5. Add the accepted contributor credit.
6. Run the normal editorial review and approval process.
7. Publish only through the authorized publication action.

Acceptance of a proposal does not itself alter published content. A proposal based on a stale version must be reconciled against the latest published version before merge. Rejected proposals remain in the audit/history according to retention policy.

## 7. Review queue, assignment and separation of duties

### 7.1 Review assignment

The editorial queue should support:
- pending review list;
- content type, origin and category filters;
- submission time and age;
- reviewer assignment and reassignment;
- review workload visibility;
- due-date/priority metadata where policy defines it;
- version and source preview;
- review history and conflict indicators.

Assignment does not grant approval or publication permission.

### 7.2 Reviewer conflict controls

- A creator must not approve their own submitted version.
- A reviewer must not approve content where a declared conflict of interest prevents impartial review.
- High-impact LAB Original publication should receive independent review from its author.
- Where staffing makes full separation impractical, the Owner records an explicit exception and rationale; this must not become an invisible bypass.
- A reviewer cannot alter the submitted snapshot. They request revision or record a decision.
- A Content Editor cannot publish merely because they prepared the content.

### 7.3 Owner authority

The Owner retains final publication authority unless a specific publishing permission is explicitly granted. Owner override must be an explicit, reasoned, audited action. It must not delete review history or rewrite prior decisions.

## 8. Publication, scheduling and visibility

### 8.1 Publication transaction

Publishing must:
1. Verify actor identity, account status, role and explicit permission.
2. Verify the content is eligible for publication and the exact version is approved.
3. Verify the version belongs to the content identity and its immutable hash matches.
4. Verify no blocking moderation hold or legal restriction prevents publication.
5. Re-check that the content has not changed since approval.
6. Atomically set the published-version pointer and publication metadata.
7. Append the publication audit/workflow event.
8. Enqueue idempotent outbox events for search, Discover, notifications and cache invalidation.

If any precondition fails, publication is rejected without partial state changes.

### 8.2 Scheduled publication

The Owner Control Center PRD supports scheduled publication. Therefore:
- only approved versions may be scheduled;
- schedule records reference an exact approved version and target UTC timestamp;
- a worker rechecks approval, permissions, moderation state, content visibility and version hash at execution time;
- a scheduled item is not public before successful publication;
- cancellation/rescheduling is authorized and audited;
- missed or failed schedules are retried idempotently and surfaced operationally;
- time-zone display is presentation only; UTC timestamp is authoritative.

### 8.3 Unpublishing and hiding

Unpublishing is an editorial/visibility action, not a moderation sanction by itself.

- Authorized Owner/publisher may unpublish with a reason.
- The previous published version remains in history.
- Public access and downstream projections are invalidated.
- A hidden/temporarily withheld item may remain available to authorized reviewers.
- Moderation may independently hide content pending investigation; that action does not rewrite editorial approval.
- The final schema must represent the source and reason for visibility restriction so an editorial unpublish cannot accidentally clear a moderation hold.

### 8.4 Archive

Archiving retires content from normal discovery but preserves identity, versions, authorship, source history and required audit records.

- Archive requires permission and a reason.
- Archive is not physical deletion.
- Archived content is excluded from normal Discover/search results.
- Authorized staff may inspect archived content.
- Reopening requires an authorized action and appropriate new review/publication process.
- Collections and relationship integrity must be preserved; dangling references must not be created.

## 9. Corrections and factual-error handling

### 9.1 Correction workflow

When an error is identified:
1. Receive an internal review finding, user report or other credible signal.
2. Assess severity and affected claims.
3. If the issue may materially mislead or harm users, an authorized reviewer/moderator may temporarily hide the content under the appropriate moderation/visibility process.
4. Create a correction draft as a new immutable version.
5. Record affected claims/sections, reason, evidence and responsible editor.
6. Run appropriate review and approval.
7. Publish the corrected version through the standard publication transaction.
8. Preserve the prior version and a visible correction notice when the correction is significant.
9. Resolve any associated report/moderation case separately.

A correction does not erase the original publication event. A correction notice must not expose private reporter identity or confidential investigation details.

### 9.2 Rollback

Rollback creates a new version derived from an earlier version and follows the review/publication process. It never changes or deletes historical versions. The rollback reason and source version are recorded.

## 10. Editorial and moderation workflow separation

### 10.1 Separate responsibilities

Editorial workflow answers: “Is this version accurate, clear, properly sourced and ready to publish?”

Moderation workflow answers: “Does this content or behavior violate community rules, create safety risk or require restriction?”

The same content may simultaneously have:
- editorial status `PUBLISHED`;
- a moderation case `UNDER_REVIEW`;
- visibility `HIDDEN_PENDING_REVIEW`.

These are not contradictory states.

### 10.2 Report handling

The Owner Control Center defines report workflow:
`NEW → UNDER_REVIEW → ACTION_REQUIRED → RESOLVED`.

Reports may concern users, content, comments, profiles, spam, copyright or safety. Each report has a unique ID, category, target, reporter reference, timestamp, assigned moderator, current status and resolution history.

A report:
- creates or links to a moderation case;
- does not automatically change editorial status;
- does not automatically prove the reported claim false;
- does not automatically trigger a sanction;
- may trigger a temporary visibility action only through authorized moderation rules.

### 10.3 Moderation actions and appeals

Moderation actions are governed by PRD Section 06 and the dedicated moderation specification, not by editorial state transitions.

- Warnings, restrictions, suspension and bans are separate moderation/account actions.
- Serious sanctions and permanent bans require human review and Owner oversight.
- Appeals follow their own lifecycle and are independently audited.
- Appeal acceptance may reverse a moderation action and restore visibility where appropriate; it does not automatically change editorial approval or publish a draft.
- An appeal does not automatically suspend the original restriction.
- Private moderation notes and reporter identity are not exposed publicly.

The moderation state model and sanction matrix are out of scope for this document and must be fully specified in the dedicated Community & Moderation technical document.

## 11. Quality labels and transparency

The three quality/provenance labels recorded by CR-037 are:
- `VERIFIED_ORIGINAL`;
- `COMMUNITY_CREATION`;
- `COMMUNITY_FEATURED`.

Rules:
- `VERIFIED_ORIGINAL` applies only to official LAB content that has completed the required editorial review process.
- `COMMUNITY_CREATION` identifies user-generated content.
- `COMMUNITY_FEATURED` identifies selected Community content receiving additional visibility; it does not imply scientific verification.
- Quality labels are not editorial workflow states.
- A label must not be inferred from a user's role, subscription tier or popularity.
- Label changes are permission-controlled and audited.
- Labels display consistently in Discover, content pages, profiles and search.

Evidence classification on Connections and What If content remains separate from these labels.

## 12. Audit, notifications and downstream events

### 12.1 Audited events

At minimum, append-only audit/workflow records cover:
- content created and origin assigned;
- version created, submitted and resubmitted;
- reviewer assignment/reassignment;
- review started/completed;
- revision requested;
- approval/rejection;
- publication and scheduled publication;
- unpublish, archive and reopen;
- correction and rollback;
- quality-label changes;
- Unexpected Connections curation changes;
- community improvement submitted, accepted, rejected and merged;
- report-linked visibility action;
- Owner override and bulk operation.

Each event should include actor, action, target content/version, timestamp, reason/result and correlation ID. Internal notes and personal data must be access-restricted and minimized.

### 12.2 Notifications

Notifications may be generated for:
- submission received;
- review assignment;
- revision requested;
- approval or rejection;
- publication;
- accepted/rejected community improvement;
- significant correction affecting a contributor's content;
- moderation action or appeal decision through the separate moderation notification policy.

Notifications are delivered through the Transactional Outbox/background job system. Duplicate delivery must be controlled by idempotency keys. Notification failure must not roll back a successfully committed editorial decision.

### 12.3 Search, Discover and cache projections

Only authoritative published and visible versions may appear in public search and Discover. Publish, unpublish, archive, correction, moderation hide/restore and label/grouping changes emit idempotent events. Projections are derived and must be rebuildable from canonical records. A projection failure must not change the canonical publication state.

## 13. Data model responsibilities

TDOC-02 owns the physical schema. The logical model must support:
- stable content identity and immutable content versions (TDOC-05);
- per-version editorial workflow events/decisions;
- review assignments and reviewer findings;
- approval records referencing exact version IDs and hashes;
- publication records and scheduled publication;
- unpublish/archive/correction records;
- community improvement proposals and accepted contribution attribution;
- quality labels and discovery grouping membership;
- separate reports/moderation cases/actions/appeals;
- append-only audit events and outbox events.

Do not store all these independent concepts in one overloaded `status` column. Do not duplicate authored content snapshots in review records; reference the immutable version.

## 14. Security and authorization requirements

- All state transitions are server-side operations.
- Every protected action checks identity, account status, role, permission, resource ownership and applicable RLS.
- Client-side button visibility is not an authorization boundary.
- Authors cannot approve their own version.
- Content Editor cannot publish unless the explicit publish permission is granted.
- Owner publication authority is preserved.
- Moderators cannot edit editorial approval or publish content merely by virtue of moderation permissions.
- Content Editors cannot access private moderation notes unless explicitly authorized for a defined purpose.
- Review assignment does not imply approval permission.
- Bulk operations require preview, explicit confirmation, permission checks and per-item audit outcomes.
- Service-role credentials remain server-side.
- Untrusted content is safely rendered and validated.
- AI suggestions are treated as untrusted input and cannot approve/publish or bypass source checks.

## 15. Failure, concurrency and recovery

- Submission creates an immutable snapshot and queue event atomically.
- A review claim must prevent two reviewers from accidentally overwriting the same decision.
- Approval must bind to the exact version hash reviewed.
- Editing after approval creates a new version and requires re-review.
- Publication uses a transaction and outbox event; partial publication is not allowed.
- Scheduled publication revalidates all preconditions at execution.
- Repeated publish/approve/merge requests are idempotent or rejected as already completed.
- Concurrent edits use optimistic concurrency/version checks.
- Accepted community improvements are merged against the latest published version; stale proposals require reconciliation.
- Search/cache/notification failures are retried independently and must not duplicate editorial decisions.
- Moderation visibility holds cannot be cleared by a normal editorial publish operation.
- All failures produce sanitized logs and traceable correlation IDs.

## 16. Acceptance criteria

### Editorial workflow
- [ ] Canonical editorial states and transitions are enforced server-side.
- [ ] PRD-04 and PRD-05 workflow language maps to one consistent state model.
- [ ] Submitted versions are immutable.
- [ ] Revision requests include actionable feedback.
- [ ] Resubmission creates a new version and returns to review.
- [ ] Approval references the exact reviewed version/hash.
- [ ] Changes after approval require a new review.
- [ ] Authors cannot approve their own versions.

### LAB Originals and Owner authority
- [ ] LAB Originals cannot be published without required human editorial review.
- [ ] Source, factual integrity, attribution and copyright checks are recorded.
- [ ] Owner retains final publication authority unless explicit publishing permission is granted.
- [ ] Content Editor can prepare and submit but cannot publish by default.
- [ ] AI cannot automatically approve or publish.

### Community content and contributions
- [ ] Community origin is retained and visibly disclosed.
- [ ] Community Featured does not imply scientific verification.
- [ ] Community improvements follow Submitted → Under Review → Accepted/Rejected.
- [ ] Acceptance does not directly mutate published content.
- [ ] Accepted contribution creates a new version and preserves contributor credit.
- [ ] Stale contribution proposals are reconciled before merge.

### Publication and archival
- [ ] Only approved exact versions can be published.
- [ ] Scheduled publication revalidates state, permissions and moderation holds.
- [ ] Publish updates canonical pointer atomically.
- [ ] Unpublish and archive preserve version history.
- [ ] Archived content is excluded from normal discovery.
- [ ] Corrections and rollback create new versions.
- [ ] Search/cache projections update after publication/visibility events.

### Moderation separation
- [ ] Reports do not automatically change editorial status.
- [ ] Moderation can temporarily hide published content without rewriting editorial approval.
- [ ] Editorial publish cannot override an active moderation hold.
- [ ] Appeals and sanctions remain separate state machines.
- [ ] Private moderation notes are not publicly accessible.

### Audit and reliability
- [ ] Sensitive decisions and overrides are audited.
- [ ] Duplicate requests do not create duplicate decisions or publication events.
- [ ] Concurrent review/edit operations cannot silently overwrite changes.
- [ ] RLS and server-side authorization are tested independently.
- [ ] Failure/retry tests cover publication, scheduled publication, outbox and projections.

## 17. Open items before implementation

| ID | Open item | Required resolution |
|---|---|---|
| E-01 | Final role-to-permission mapping for review, approval, publish, archive and schedule. | Reconcile TDOC-03 with Owner's explicit delegation policy. |
| E-02 | Whether Community submissions can be published by a delegated editor or require Owner publication for all content. | Owner policy decision; preserve Owner authority by default. |
| E-03 | Detailed review checklist templates by content type. | Editorial quality rubric for Topic, Connection and What If. |
| E-04 | Review assignment SLA, priority and escalation rules. | Operational policy; do not invent automatic deadlines. |
| E-05 | Rejection terminal state vs return-for-revision semantics for ordinary submissions. | Align PRD-04/05 behavior; current normalized flow uses revision-required. |
| E-06 | Scheduled publication cancellation and failure policy. | Owner Control Center and job-runner design. |
| E-07 | Temporary hiding thresholds and authorized roles. | Dedicated moderation threat/risk policy. |
| E-08 | Exact moderation case and appeal state machines. | Dedicated Community & Moderation specification. |
| E-09 | Quality label assignment/revocation authority and rubric. | Reconcile CR-037 labels with editorial quality policy. |
| E-10 | Correction notice threshold and display duration. | Editorial policy. |
| E-11 | Retention of rejected drafts, review notes and reports. | Data-retention/legal review. |
| E-12 | Bulk operation transaction size and partial-failure UX. | API and operations specification. |
| E-13 | Conflict-of-interest exception process where reviewer staffing is limited. | Owner-approved governance rule. |

## 18. Phase boundary and dependencies

TDOC-06 is a later-phase product-domain specification and does not expand M1 implementation scope.

Before G2 for content/editorial implementation:
- TDOC-02 must define the final workflow, version, review, publication and contribution entities.
- TDOC-03 must define the exact permission catalog and RLS policies for each transition.
- TDOC-05 must remain the canonical content identity/version model.
- A dedicated moderation specification must define report/case/sanction/appeal state machines.
- API, Owner Control Center and Content Studio specifications must use these same transitions.
- Automated tests must cover state transitions, bypass attempts, concurrency, audit and downstream event behavior.

No migrations, application code, production data changes or deployment are authorized by this draft.

## 19. Source references

- `docs/PRD/04_DISCOVER_AND_CONTENT_SYSTEM.md` — CONTENT-003, CONTENT-006 through CONTENT-010.
- `docs/PRD/SECTION 05 — CONNECTIONS & WHAT IF.md` — CONNECTION-002, CONNECTION-003, CONNECTION-006 and related review requirements.
- `docs/PRD/SECTION 06 — COMMUNITY & MODERATION.md` — COMM-004 through COMM-010 and appeal requirements.
- `docs/PRD/SECTION 10 — OWNER CONTROL CENTER & ANALYTICS.md` — OWN-004, OWN-005 and team dashboards.
- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md`.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — CR-006, CR-017, CR-024 and CR-037.
- TDOC-02 — Database Schema Specification.
- TDOC-03 — Authentication & Authorization Specification.
- TDOC-04 — Account Lifecycle & Authentication Flows.
- TDOC-05 — Content Model & Versioning Specification.
- Owner Decisions OD-02 and OD-08.

---

**END — TDOC-06 WORKING DRAFT 0.1**
