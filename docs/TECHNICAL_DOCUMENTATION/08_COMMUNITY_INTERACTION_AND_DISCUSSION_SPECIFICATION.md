# TDOC-08 — COMMUNITY INTERACTION & DISCUSSION SYSTEM SPECIFICATION

**Project:** WHAT IF LAB  
**Document ID:** TDOC-08  
**Version:** Working Draft 0.1  
**Status:** SOURCE DRAFT — NOT AUTHORITATIVE. Kept for history; use canonical TDOC-07.  
**Workstream:** AR-07 — Community Interaction & Discussion System  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; PRD Section 06 (COMM-001–COMM-015); PRD Section 08; TDOC-02; TDOC-03; TDOC-04; TDOC-05; TDOC-06; TDOC-07; Owner Decisions OD-01–OD-08

> This is a logical product and technical specification. It does not create database migrations, application code, Supabase policies, notification templates, or production configuration. All proposed schema details and open decisions require review before implementation.

---

## 1. Purpose and scope

This document defines the user-facing interaction layer for content-centered Community discussions:

- comments and threaded replies;
- comment creation, preview, editing and deletion;
- reactions on eligible comments and content;
- user mentions;
- user blocking and unblocking;
- discussion visibility and interaction eligibility;
- spam, duplicate and suspicious-automation controls;
- integration with content identity/versioning, moderation, notifications and authorization;
- logical data requirements, API behavior, concurrency, audit and acceptance criteria.

The system supports discussions attached to the platform's canonical content identity. It does not create a second content model or a separate social network detached from Topics, Connections and What If scenarios.

### 1.1 In scope

- Discussions on eligible TOPIC, CONNECTION and WHAT_IF content.
- Community Ideas discussions where the parent object is an explicitly supported Community content item.
- Comment replies with the PRD-defined maximum thread depth.
- Three MVP reaction types.
- @mention recognition and notification.
- User block preferences and their interaction effects.
- Moderation/reporting integration for comments and replies.

### 1.2 Out of scope for this MVP specification

- Direct messages or private chat between users.
- User-uploaded images, videos, files, stickers, GIFs or arbitrary media attachments in comments.
- Additional reaction types beyond the three PRD-defined types.
- Live chat, real-time voice/video rooms or presence indicators.
- A separate reputation score derived from raw reaction/comment counts.
- Automated moderation decisions that independently impose serious sanctions.

Links, references and mathematical formulas are supported as comment content, subject to validation and safe rendering.

---

## 2. Governing requirements and precedence

### 2.1 PRD Section 06 — Community

This specification implements:

- COMM-001: content-centered Topic, Connection and What If discussions.
- COMM-002: comments, threaded replies, own-comment edit/delete, links/references/formulas, preview, Edited label, sorting and three-level MVP thread depth.
- COMM-003: Insightful, Interesting and Thought-provoking reactions; one active reaction per user and target; change/remove; counts; anti-manipulation.
- COMM-005: comments are reportable targets.
- COMM-010: rate limiting, duplicate detection, suspicious automation, suspicious links and user protection.
- COMM-012: reply, reaction and mention notifications through the unified Notification System.
- COMM-014: privacy, blocking, content visibility, RLS and server-side authorization.
- COMM-015: functional, security and privacy acceptance.

### 2.2 Cross-document authority

- CR-016: backend authorization and database RLS operate together.
- CR-017: published content versions are immutable.
- CR-018: deletion and archiving preserve collection integrity and lawful retention.
- CR-019 / CR-030: reliable, idempotent notification delivery through outbox and background processing.
- CR-029: Topic-centered Community with separate moderation cases/actions.
- CR-031: append-only, tamper-evident audit.
- CR-033: UTC-first timestamps and exact event ordering.
- OD-02: exactly three content types — TOPIC, CONNECTION, WHAT_IF — with origin separate.
- OD-03: one canonical account_status enum; interaction restrictions do not create a competing account status.
- OD-08: M1 is Foundation only; this document is a later module specification.

TDOC-07 owns reports, moderation cases, enforcement, restrictions and appeals. TDOC-06 owns editorial workflow. TDOC-05 owns content identity and immutable versioning. TDOC-03 owns the permission catalog and authorization model. TDOC-02 owns the physical database schema.

If a proposed behavior conflicts with an approved PRD requirement or CR decision, the higher-authority requirement prevails and the discrepancy must be recorded.

---

## 3. Core domain model and invariants

### 3.1 Content-centered discussion

A discussion belongs to a stable content identity, not to a mutable title, URL slug or transient rendered page.

The supported parent content types are:

- `TOPIC`
- `CONNECTION`
- `WHAT_IF`

Each discussion must reference the canonical `contents.id` defined by TDOC-05. The system must not create independent Topic-comment, Connection-comment and What-If-comment subsystems.

Where a comment is specifically about a published version, the interaction may retain an optional `content_version_id` reference to the exact immutable version displayed when the comment was created. This version reference is contextual metadata; it does not change the stable discussion parent.

A comment attached to a Community contribution remains Community-origin content. Discussion activity must not change `content_origin`, editorial status, quality label or publication version.

### 3.2 Invariants

1. A comment has one author and one stable comment ID.
2. A reply has exactly one parent comment and belongs to the same discussion/content identity as that parent.
3. A reply cannot be moved to a different content discussion by changing a client-supplied parent ID.
4. Each user has at most one active reaction per eligible target.
5. A user's reaction can be changed or removed without creating duplicate active rows.
6. Reaction totals are engagement signals, not evidence of scientific correctness.
7. A block preference never bypasses moderation, reporting, legal or safety workflows.
8. A hidden or removed comment is not publicly readable through APIs, search, notifications or guessed IDs.
9. A notification failure does not roll back a committed comment, reaction, mention or moderation action.
10. No client-supplied author ID, role, permission, moderation status, timestamp or visibility state is trusted.
11. Every write operation is authorized server-side and protected by RLS.
12. User-facing content and private moderation records remain separate data-access domains.

### 3.3 Independent state dimensions

Do not combine the following into one generic status:

- comment lifecycle (active, edited, deleted);
- moderation visibility (visible, hidden, removed);
- parent content editorial status;
- parent content publication/version state;
- author account_status;
- capability-specific restrictions;
- user block relationships;
- reaction state;
- notification delivery state.

A moderation-hidden comment may remain stored for review and appeal while being unavailable to public readers. A deleted comment must not be interpreted as a moderation finding. A block does not delete either user's content.

---

## 4. Comment and reply model

### 4.1 Root comments

A root comment is a top-level contribution to the discussion attached to one eligible content item.

A root comment must contain:

- stable comment ID;
- parent content ID;
- author user ID;
- body in the approved comment format;
- server-created timestamp;
- optional edited timestamp and edit-history reference;
- current comment lifecycle/visibility projection;
- optional contextual content-version reference;
- moderation/report linkage where applicable.

The user interface displays the author avatar and username, comment body, publication date/time, Edited label when applicable, reaction summary, and Reply and Report actions.

### 4.2 Threaded replies

A reply references its immediate parent comment. The server derives the discussion/content ID from the parent and verifies consistency.

PRD COMM-002 specifies a maximum depth of three levels in the MVP. For implementation clarity, this document proposes the following convention:

- Level 1: root comment.
- Level 2: reply to a root comment.
- Level 3: reply to a Level-2 comment.
- No Level-4 reply is accepted.

The depth convention is a technical interpretation of the PRD's “maximum depth of three levels”; confirm it against the final UX before implementation. The limit must be enforced server-side, not only by hiding a Reply button.

A reply must not be attached to a deleted or hidden parent unless the product's final policy explicitly allows a restricted continuation. The recommended default is to prevent new replies to removed/hidden parents and to preserve existing descendants according to the visibility rules in Section 8.

### 4.3 Comment body format

The MVP supports:

- plain text;
- safe hyperlinks;
- references/citations;
- mathematical formulas.

The rendering pipeline must:

1. Accept a constrained input format.
2. Sanitize unsafe markup and attributes.
3. Validate and normalize links.
4. Render formulas through a controlled math-rendering path.
5. Prevent script execution, unsafe embeds and deceptive link behavior.
6. Preserve the original submitted source for authorized moderation/audit needs, subject to retention policy.
7. Render user content as untrusted data.

Arbitrary HTML, JavaScript, iframe embeds and executable content are prohibited. Link-preview fetching, if introduced, must be server-side, isolated from internal network access and separately specified; it is not implied by basic hyperlink support.

### 4.4 Preview before publication

The composer must support a preview state before submission. Preview is client-side presentation only and does not create a persisted comment, notification, reaction target or moderation record.

The server must repeat validation at submission. A client preview is not a security or content-safety boundary.

### 4.5 Sorting

The discussion UI must support the PRD sorting choices:

- `MOST_RELEVANT`
- `NEWEST`
- `OLDEST`

`NEWEST` and `OLDEST` use server timestamps with a stable secondary key to ensure deterministic pagination. `MOST_RELEVANT` must not be defined as raw reaction count alone. Its scoring inputs, weighting, freshness behavior and anti-manipulation controls remain open and must be documented before implementation.

Pagination must use stable cursor/keyset semantics where practical. A page boundary must not duplicate or silently skip comments when new comments are submitted concurrently.

---

## 5. Comment editing and deletion

### 5.1 Editing own comments

A user may edit their own comment, subject to:

- verified authenticated identity;
- active account and applicable interaction permissions;
- ownership check performed on the server;
- comment still eligible for editing;
- rate and abuse controls;
- optimistic concurrency/version check.

On successful edit:

- preserve the stable comment ID and author;
- update the current body and edited timestamp;
- expose the Edited label;
- preserve an auditable revision record or equivalent change history;
- do not rewrite a previously submitted report/evidence snapshot;
- do not erase moderation history or notification audit records.

Whether an edit window, edit-count cap or special post-moderation edit restriction is required is an open policy item. No numeric edit window is invented here.

### 5.2 Deleting own comments

The user may request deletion of their own comment. The recommended storage behavior is a soft-delete/tombstone rather than destructive cascading deletion, because replies, reports, moderation cases, audit records and notification references may depend on the stable comment ID.

After deletion:

- the comment body must no longer be publicly readable;
- the author must not be able to restore it through an ordinary client operation unless a later policy explicitly permits restoration;
- replies and discussion integrity must not be broken by cascading deletion;
- the UI may show a neutral “Comment deleted” placeholder when needed to preserve thread structure;
- private retained content is accessible only to explicitly authorized processes/personnel and subject to retention rules;
- the delete event is audited without copying unnecessary body text into the audit log.

The exact tombstone display, retention duration and treatment of descendants require privacy/legal review and Owner approval.

### 5.3 Moderation removal is not user deletion

A moderation hide/remove action is governed by TDOC-07, not by the user's self-delete endpoint. A moderator must not impersonate the author or rewrite the author's deletion history.

- `HIDDEN`: public access is denied while authorized review/appeal access may remain.
- `REMOVED`: public access is denied and the content is treated as removed under moderation policy; retained evidence remains restricted.
- Appeal acceptance or restoration is recorded through TDOC-07's corrective-action flow.

The comment record must retain a stable reference so that reports, appeals and audit history remain coherent.

---

## 6. Reactions

### 6.1 MVP reaction vocabulary

The MVP supports exactly these three reaction types from COMM-003:

| Stable identifier | User-facing label |
|---|---|
| `INSIGHTFUL` | Insightful |
| `INTERESTING` | Interesting |
| `THOUGHT_PROVOKING` | Thought-provoking |

Do not add emoji reactions, likes/dislikes or additional reaction categories without an approved product change.

### 6.2 Eligible targets

A reaction may target:

- an eligible visible comment/reply; or
- an eligible supported content item (TOPIC, CONNECTION or WHAT_IF).

The target must be represented by a typed reference and validated against the canonical content/comment identity. A reaction to a comment is not the same record as a reaction to the parent content.

### 6.3 One active reaction per user and target

For each user-target pair:

- at most one active reaction exists;
- the user may change the reaction type;
- the user may remove their reaction;
- repeated identical submissions are idempotent;
- concurrent requests must not create duplicate active reactions.

A unique constraint or equivalent transactional guarantee must enforce one active reaction per user and target. The exact physical representation belongs to TDOC-02.

Reaction counts are computed from eligible active reactions and must exclude invalid, removed or otherwise ineligible records according to the moderation/visibility rules. Cached counts, if used, must be rebuildable from the source of truth.

### 6.4 Ranking and integrity

- Pro status must not provide a reaction or ranking advantage.
- Reaction counts must not be treated as proof of accuracy, quality or consensus.
- Ranking must not rely exclusively on reaction totals.
- Suspicious bursts, coordinated engagement, duplicate requests and automated patterns may be flagged for review.
- Anti-abuse signals may trigger friction or human review, but must not independently impose serious moderation sanctions.

---

## 7. User mentions

### 7.1 Recognition

The comment composer may recognize an `@username` mention and offer an eligible account suggestion. Mention recognition must resolve to a stable user ID at submission; the display string alone is not authoritative.

The server must verify:

- the mentioned account exists and is eligible for mention notification;
- the mention is present in the submitted body according to the supported syntax;
- the actor is permitted to create the comment;
- the actor has not been blocked from interacting with the mentioned user under the effective block policy;
- the mention is not a self-mention if self-notifications are not meaningful.

The exact username normalization and escaping rules must be consistent with the profile/identity specification.

### 7.2 Mention privacy and blocking

Mention suggestions and resolution must not reveal private account fields, email addresses, moderation history or hidden profile data.

A blocked relationship must be evaluated before generating a mention notification. The default proposal is that a user cannot use a mention to bypass a recipient's block. Whether the mention text remains visible to other readers in a shared public thread, or is rejected entirely, is an open UX/policy decision.

### 7.3 Notification behavior

A valid mention may create an in-app notification and, where enabled, an email notification through the unified notification system.

- The notification links to the correct comment and parent content.
- The notification must not expose private content or a hidden comment.
- Duplicate mentions in one comment should not create duplicate notifications for the same recipient/event.
- Editing a comment to add a new mention may create a notification only after server validation.
- Removing a mention in a later edit does not retroactively erase an already delivered notification; it may update the in-app destination state if the target is no longer visible.
- Notification preference and quiet-hour rules are owned by PRD Section 08 / TDOC-09.
- Essential security/account/billing notifications remain separate from optional Community preferences.

---

## 8. User blocking and interaction visibility

### 8.1 Block relationship

A user may block and unblock another user under COMM-010 and COMM-014.

The block relationship is directional: user A blocking user B is not automatically equivalent to B blocking A. The system must store the actor, target and timestamps and prevent duplicate active block records.

Blocking must not:

- reveal the blocker's identity through public APIs or error messages beyond what is necessary for the UI;
- delete either user's content;
- remove or alter reports, moderation cases, evidence, appeals or audit records;
- prevent staff from carrying out authorized moderation or safety actions;
- bypass legal or platform safety obligations.

### 8.2 Recommended interaction effects

The following is the proposed safe default, subject to the open block-policy decision:

1. The blocker no longer receives ordinary interaction notifications generated by the blocked user.
2. The blocked user cannot reply to, mention or react to the blocker's authored comments/content where the block is applicable.
3. The blocker is not prompted to interact with the blocked user's content in personalized Community surfaces.
4. Existing shared public discussions are not automatically deleted or hidden from every participant.
5. A blocked user must not be able to use alternate interaction paths to circumvent the restriction.
6. Reporting, appeal submission, legal requests and authorized moderation workflows remain available through their protected channels.

Whether the blocker's view of the blocked user's existing public content is hidden, collapsed or still accessible through direct navigation must be explicitly decided in the final UX. Do not infer a global content takedown from a user-level block.

### 8.3 Unblocking

Unblocking ends the active block relationship for future interactions. It does not:

- restore deleted notifications;
- retroactively create notifications missed during the block;
- undo moderation restrictions;
- restore content hidden or removed by moderators;
- automatically recreate reactions or comments that were removed for independent reasons.

### 8.4 Block and moderation precedence

Moderation, safety and legal controls take precedence over personal block preferences. A block cannot conceal a report from authorized moderators or prevent a moderator from reviewing a target. Access to confidential report/case data remains controlled by TDOC-07 and TDOC-03.

---

## 9. Visibility and eligibility evaluation

Every read or write must evaluate the applicable conditions rather than relying on a frontend-only visibility state.

### 9.1 Public discussion reads

A public comment/reply is readable only when all applicable checks pass:

- parent content is publicly readable and currently published;
- comment lifecycle is not deleted;
- moderation visibility is not hidden or removed;
- author/account and applicable restriction policy permit the intended exposure;
- no privacy or legal hold requires restricted handling;
- the requesting route/API is authorized for the requested representation.

A hidden/removed parent content item must not expose its comments through a direct comment endpoint, search index, notification preview, cache or guessed ID.

### 9.2 Write eligibility

Creating, editing, replying or reacting requires:

- verified Supabase Auth identity;
- canonical account_status and lifecycle check;
- the exact TDOC-03 permission required for the operation;
- no applicable comment/discussion/community restriction from TDOC-07;
- eligible parent content/comment state;
- block relationship evaluation;
- rate-limit and abuse checks;
- successful server-side validation and transaction.

A user restriction must be enforced synchronously by the authorization path even if an expiry worker or notification worker is delayed.

### 9.3 Search, cache and notification consistency

- Hidden, removed and deleted comments must be removed from public search/index projections within the defined consistency objective.
- Public caches must not continue serving a comment after a successful hide/remove/delete operation beyond the explicitly approved invalidation window.
- Notification previews must re-check visibility at read time.
- Private block preferences and moderation metadata must never be included in public search documents.
- If visibility cannot be reliably evaluated, protected content reads fail closed.

The exact cache invalidation objective and search-index deletion SLA are open operational requirements.

---

## 10. Spam, abuse and automation controls

### 10.1 Required controls

The system must support the PRD COMM-010 controls:

- rate limiting;
- duplicate content detection;
- suspicious automation detection;
- suspicious link checks;
- account activity monitoring;
- report manipulation detection;
- fake engagement detection;
- repeated-abuse detection.

### 10.2 Layered enforcement

Controls should be applied at multiple layers:

1. Client-side UX feedback to prevent accidental repeated submission.
2. Edge/API rate limiting and request validation.
3. Server-side account, permission, block and target checks.
4. Database uniqueness and transaction constraints.
5. Event-level idempotency for retried writes.
6. Monitoring and human review for suspicious patterns.

Client-side controls are supplementary and never replace server enforcement.

### 10.3 Duplicate detection

Duplicate detection may consider normalized body similarity, same author, same target, timing and repeated request identifiers. It must avoid treating legitimate short replies, formulae, citations or common scientific terminology as automatic abuse.

No numeric rate limits, similarity thresholds, cooldowns, account-age requirements or duplicate windows are defined here. They require abuse testing, capacity testing and Owner approval.

### 10.4 Suspicious links

Links must be normalized and checked for unsafe schemes, deceptive formatting and known abuse indicators. The application must not automatically fetch arbitrary URLs from the user's browser session or internal network. External link reputation checks, provider selection and false-positive appeal behavior remain open.

### 10.5 Automated systems

Automated signals may:

- reject malformed or clearly invalid requests;
- apply temporary friction or request re-authentication where policy allows;
- queue suspicious activity for human review;
- provide evidence/context to moderators.

Automated systems must not independently impose permanent bans or serious disciplinary sanctions. Moderation decisions remain governed by TDOC-07.

---

## 11. Permissions and authorization

TDOC-03 remains the sole permission-catalog authority. This document does not create new permission identifiers.

Relevant existing codes include:

| Operation | Existing permission code |
|---|---|
| Create comments and replies | `community.comment` |
| React to eligible targets | `community.react` |
| Report a comment | `community.report` |
| Read public content | `content.read_public` |
| Read restricted content within assigned scope | `content.read_restricted` |
| Update own permitted profile fields | `profile.update_self` |

Own-comment edit/delete, mentions and block/unblock must be mapped to the existing self-service/Community authorization model during the TDOC-03/TDOC-13 permission reconciliation. Do not invent a new permission code in an implementation until that mapping is approved.

### 11.1 Authorization requirements

- Derive actor identity from verified Supabase Auth context.
- Evaluate account_status and capability-specific restrictions.
- Verify ownership for own-comment operations.
- Validate parent content and target scope.
- Evaluate block relationships.
- Enforce server-side authorization and PostgreSQL RLS together.
- Deny by default.
- Never trust client-supplied author IDs, role names, permission arrays or moderation states.
- Avoid exposing whether a private/blocked target exists when a generic denial is sufficient.

### 11.2 RLS responsibilities

RLS policies must prevent:

- reading another user's private block list;
- reading hidden/removed/deleted comment bodies through public paths;
- creating reactions/comments as another user;
- changing another user's comment;
- bypassing block or moderation restrictions by direct table/API access;
- reading private moderation evidence or reports;
- writing notification records directly from an untrusted client.

Service-role operations remain server-side and narrowly scoped. The exact SQL policy matrix is deferred to the security/RLS specification.

---

## 12. Notifications and event contracts

### 12.1 Community event types

The following event categories are required by the PRD:

- comment reply;
- comment reaction;
- user mention.

The notification system may also receive moderation decision and appeal outcome events, but those are owned by TDOC-07 and TDOC-09.

### 12.2 Event creation

A successful write may emit an event containing only the minimum necessary references:

- unique event ID;
- event type;
- actor user ID;
- recipient user ID;
- target type and stable target ID;
- parent content ID;
- comment ID where applicable;
- event timestamp in UTC;
- idempotency/correlation key;
- safe metadata required to construct the notification.

Do not place full comment bodies, private email addresses, block lists, moderation notes or sensitive account details in general event payloads.

### 12.3 Transactional behavior

Where the business write and event creation are one logical operation, the event/outbox record must be committed atomically with the comment/reaction/mention state change.

- Duplicate event delivery must not create duplicate notifications.
- Notification delivery failure must not roll back the interaction.
- Retry and dead-letter handling follow CR-030 / CR-035 and TDOC-09.
- Recipient preferences and channel selection are evaluated by the notification module.
- Notification destination and visibility are revalidated when opened.

---

## 13. Logical data requirements

TDOC-02 owns final physical schema and migration design. The logical model must support at least the following concepts:

| Logical entity | Purpose |
|---|---|
| `comments` | Root comments and replies, with stable ID, parent content, author, parent comment, body and timestamps. |
| `comment_revisions` or equivalent | Auditable edit history, subject to retention and privacy policy. |
| `reactions` | One active reaction per user and typed target. |
| `user_blocks` | Directional block relationship and lifecycle timestamps. |
| `comment_mentions` or equivalent | Resolved mention references for notification and integrity. |
| `comment_reports` or typed report target reference | Integration with TDOC-07 report records; avoid duplicate report systems. |
| `outbox_events` | Reliable interaction/notification event publication, using the shared outbox. |
| `audit_logs` | Shared append-only audit stream for sensitive actions; do not create a competing audit system. |

### 13.1 Candidate relationships

- One `contents` record may have many root comments.
- One comment may have many direct replies, subject to depth limit.
- Each reply belongs to the same content discussion as its root.
- One user may author many comments and reactions.
- One user-target pair may have at most one active reaction.
- One user may have many outgoing block relationships.
- One comment may mention multiple distinct users, subject to duplicate suppression.
- Reports reference the canonical comment ID and are owned by TDOC-07.
- Notification events reference stable entity IDs, not copied private content.

### 13.2 Physical design constraints

The final schema must define:

- UUID primary keys and explicit foreign-key behavior;
- indexes for parent discussion, parent comment, author, creation time and moderation visibility;
- maximum reply depth enforcement;
- unique active reaction constraint;
- unique active block relationship constraint;
- safe handling of deleted authors/accounts;
- retention and anonymization behavior;
- pagination indexes and query plans;
- RLS policy coverage and automated tests.

Do not use cascading deletes that erase moderation, appeal, audit or notification history. Exact FK delete rules and partitioning are TDOC-02 decisions.

---

## 14. API behavior and transaction boundaries

The API surface should expose logical operations, not unrestricted table writes. Candidate operations include:

- list comments for a content item;
- create a root comment;
- reply to a comment;
- preview/validate a comment draft;
- edit own comment;
- delete own comment;
- set/change/remove a reaction;
- resolve eligible mention suggestions;
- create a user block;
- remove a user block;
- report a comment through the shared reporting endpoint.

Exact routes, payload schemas and response codes belong to the API specification.

### 14.1 Atomicity

A comment create operation should atomically:

1. verify identity, account state, permission and interaction eligibility;
2. validate content and parent relationship;
3. enforce thread-depth and duplicate/idempotency rules;
4. persist the comment;
5. persist mention references where applicable;
6. append audit/outbox records as required;
7. commit.

Reaction changes must atomically enforce the one-active-reaction invariant. Block/unblock must be idempotent. Comment edit/delete must use concurrency control so simultaneous edits do not silently overwrite one another.

### 14.2 Idempotency and concurrency

- Repeating the same request with the same idempotency key must not create duplicate comments, reactions, blocks or notifications.
- A stale edit must return a conflict or equivalent safe response rather than overwriting a newer revision.
- Two concurrent replies must each receive unique stable IDs and preserve valid parent/depth constraints.
- A reaction change racing with removal must resolve to one valid final state.
- A moderation hide/remove racing with a comment/reaction write must not leave newly public interaction attached to an ineligible target.
- A block racing with a mention/reply/reaction must be re-evaluated at commit time.

---

## 15. Privacy, data minimization and retention

- Public comment APIs expose only fields classified as public by the profile/content policy.
- Email, security data, private interests, block lists, moderation history and appeal details are never exposed through comment payloads.
- Reporter identity remains confidential under TDOC-07.
- Audit metadata stores references and allowlisted context, not unnecessary copies of user-generated content.
- Deletion/anonymization must preserve only what is lawfully required for moderation, security, legal claims or system integrity.
- Retention periods for comments, revisions, mentions, blocks, reactions and deleted-content tombstones remain open pending the platform retention schedule and legal review.
- Account deletion must follow TDOC-04 and PRD Section 11; this document does not define a separate account-deletion state machine.

---

## 16. Observability and operational requirements

Operational monitoring should cover:

- comment/reply creation success and failure;
- rejected requests by validation/authorization/abuse category;
- duplicate and idempotency conflict rates;
- reaction write consistency;
- mention resolution and notification fan-out;
- notification delivery and retry outcomes;
- block enforcement consistency;
- hidden/removed/deleted content leakage checks;
- moderation queue integration and stale references;
- query latency and pagination stability.

Metrics must be aggregated and privacy-preserving. Do not expose private block relationships, report identities or comment bodies in general-purpose dashboards.

No numeric latency SLO, throughput target, rate limit or retention period is asserted in this draft. These must be set through measured baselines and approved operational budgets.

---

## 17. Failure handling and recovery

- If authorization cannot be evaluated, the write fails closed.
- If the comment transaction fails, no notification is emitted.
- If notification delivery fails after commit, the interaction remains committed and the outbox event is retried.
- If a mention target is deleted or becomes ineligible before delivery, the notification is suppressed or rendered safely without private details.
- If a parent comment is deleted, replies retain stable references and render according to the approved tombstone policy.
- If a content item is hidden/removed, its discussion is not publicly readable even if cached.
- If a reaction count projection becomes inconsistent, it can be rebuilt from authoritative reaction rows.
- If a block write races with another interaction, commit-time policy evaluation determines eligibility.
- Backup/restore must preserve relationships among content, comments, revisions, reactions, blocks, reports, moderation records and audit events.

---

## 18. Acceptance criteria

### 18.1 Functional

- [ ] Users can create comments on eligible public content.
- [ ] Users can reply within the three-level MVP depth limit.
- [ ] Root comments and replies remain attached to the canonical content identity.
- [ ] Users can preview comments before publication.
- [ ] Comments support links, references and mathematical formulas safely.
- [ ] Users can edit and delete their own comments.
- [ ] Edited comments display an Edited label.
- [ ] Discussion sorting supports Most Relevant, Newest and Oldest.
- [ ] The three reaction types are available on eligible targets.
- [ ] A user has at most one active reaction per target and can change/remove it.
- [ ] Mentions resolve to stable user identities and create eligible notifications.
- [ ] Users can block and unblock other users.
- [ ] Block behavior does not interfere with reporting or authorized moderation.
- [ ] Comment reports use the shared TDOC-07 reporting workflow.

### 18.2 Security and privacy

- [ ] Author identity cannot be spoofed through client payloads.
- [ ] Ownership checks prevent editing/deleting another user's comment.
- [ ] RLS and server-side authorization are both enforced.
- [ ] Hidden, removed and deleted comment bodies are not publicly accessible.
- [ ] Private block preferences and moderation records are not exposed.
- [ ] Mention suggestions do not leak private profile fields.
- [ ] Block restrictions cannot be bypassed through alternate interaction endpoints.
- [ ] Moderator/legal/safety workflows remain available despite personal blocks.
- [ ] Comment content is safely sanitized and rendered.
- [ ] Rate limiting, duplicate detection and suspicious-automation controls are tested.

### 18.3 Reliability and integrity

- [ ] Duplicate requests are idempotent.
- [ ] Concurrent reactions cannot create multiple active reactions for one user-target pair.
- [ ] Concurrent edits cannot silently overwrite newer revisions.
- [ ] Notification failures do not roll back committed interactions.
- [ ] Outbox retries do not create duplicate notifications.
- [ ] Reaction count projections can be reconciled.
- [ ] Parent deletion/moderation preserves thread and audit integrity.
- [ ] Search, cache and notification paths respect current visibility.

---

## 19. Open decisions and dependencies

| ID | Open item | Required resolution |
|---|---|---|
| CI-01 | Exact interpretation of three-level thread depth. | Confirm root-as-level-one convention against final UX. |
| CI-02 | `MOST_RELEVANT` ranking definition. | Define explainable signals, anti-manipulation and fairness constraints; never raw reactions alone. |
| CI-03 | Comment edit window and edit restrictions. | Product/Owner policy; no duration assumed. |
| CI-04 | Deleted-comment tombstone and descendant behavior. | UX, privacy and moderation review. |
| CI-05 | Comment revision retention. | Legal/privacy retention schedule. |
| CI-06 | Mention behavior when a block exists. | Decide whether text remains visible, is rejected or is transformed; notification must not bypass block. |
| CI-07 | Full block visibility matrix. | Specify profile, existing content, shared threads, mentions, reactions, replies and notifications. |
| CI-08 | Exact numeric rate limits and duplicate windows. | Abuse/load testing and Owner approval. |
| CI-09 | Suspicious-link provider and false-positive handling. | Security/provider review. |
| CI-10 | Permission mapping for own-comment edit/delete, mentions and block/unblock. | Reconcile with TDOC-03 and TDOC-13 without creating duplicate permission catalogs. |
| CI-11 | Comment and reaction eligibility on archived/unpublished content. | Align with TDOC-05/TDOC-06 lifecycle and visibility model. |
| CI-12 | Cache invalidation and search-index removal objective. | Set measured operational target and test. |
| CI-13 | Comment/mention/block/reaction retention and account-deletion treatment. | Align with TDOC-04 and PRD Section 11 legal review. |
| CI-14 | Whether any Community Ideas discussion uses a distinct parent entity. | Confirm canonical parent identity; avoid a second comment subsystem. |

---

## 20. Cross-document reconciliation checklist

Before implementation:

- TDOC-02 must add/reconcile the final physical entities and constraints for comments, revisions, reactions, blocks and mentions.
- TDOC-03 must map every protected interaction operation to the canonical permission model.
- TDOC-04 must define account lifecycle behavior relevant to comment/reaction access and user deletion.
- TDOC-05 must supply stable content IDs and immutable version references.
- TDOC-06 must define how editorial publication/archive states affect public discussion eligibility.
- TDOC-07 must own comment reports, moderation visibility, removal, restrictions and appeals.
- TDOC-09 must define notification event processing, preferences, delivery and retry behavior.
- TDOC-13 must define API contracts, RLS policies and automated security tests.
- CR-037 and the approved PRD baseline remain governing authority.

---

## 21. Source documents

- `docs/PRD/SECTION 06 — COMMUNITY & MODERATION.md` — COMM-001 through COMM-015.
- `docs/PRD/SECTION 08 — SEARCH, RECOMMENDATIONS & NOTIFICATIONS.md` — unified notification requirements.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — approved cross-module architecture and decisions.
- `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` — canonical schema ownership.
- `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` — roles, permissions and authorization.
- `docs/TECHNICAL_DOCUMENTATION/04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` — account status and lifecycle.
- `docs/TECHNICAL_DOCUMENTATION/05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md` — content identity and immutable versions.
- `docs/TECHNICAL_DOCUMENTATION/06_CONTENT_LIFECYCLE_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md` — editorial lifecycle and publication.
- `docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md` — reports, moderation, restrictions and appeals.

---

**Document status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No migrations, RLS policies, application code, production configuration or deployment are included.  
**Next review:** Cross-document consistency review with TDOC-02/03/05/06/07/09/13, followed by the applicable Owner approval gate.
