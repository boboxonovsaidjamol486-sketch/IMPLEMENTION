# TDOC-07 — Community Moderation Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-07  
**Version:** Working Draft 0.2  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical scope:** Community interaction, discussion, reporting, moderation, restrictions and appeals  
**Authority:** CR-037; PRD Section 06 (COMM-001–COMM-015); relevant PRD Sections 02, 03, 04, 05, 07, 08, 10 and 11; TDOC-02 through TDOC-06; OD-02, OD-03, OD-07 and OD-08.

---

## 1. Purpose and scope

This canonical specification consolidates two preserved working drafts:
- current `07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md`;
- current `08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md`.

The canonical TDOC-07 contains four separately governed domains:
1. Community interaction and discussion: comments, threaded replies, reactions, mentions and user blocking.
2. Reporting and moderation: reports, cases, triage, evidence, decisions, content visibility actions and user restrictions.
3. Appeals and dispute resolution.
4. Shared safety, privacy, authorization, audit, notifications and reliability contracts.

These domains must not be forced into one state machine or one overloaded status field. The current TDOC-08 interaction draft is a source for this canonical TDOC-07; it is **not** canonical TDOC-08. Canonical TDOC-08 remains Search & Recommendations and must be authored separately.

This is a logical product/technical specification. It does not create migrations, deploy RLS, implement application code, configure production services or authorize production changes.

## 2. Governing authority and domain boundaries

### 2.1 Product and architecture requirements

PRD Section 06:
- COMM-001 Community structure and philosophy;
- COMM-002 comments and threaded discussions;
- COMM-003 reactions and engagement;
- COMM-004 Community Guidelines;
- COMM-005 reporting and complaints;
- COMM-006 Moderation Center;
- COMM-007 moderation actions and restrictions;
- COMM-008 appeals and dispute resolution;
- COMM-009 reputation and participation;
- COMM-010 spam, abuse and safety;
- COMM-011 Community events and activities;
- COMM-012 notifications and updates;
- COMM-013 Owner and Moderator controls;
- COMM-014 privacy and permissions;
- COMM-015 acceptance criteria.

Cross-document authority:
- CR-006: editorial and moderation workflows remain independent.
- CR-016: backend authorization and database RLS operate together.
- CR-017/018: immutable published versions and safe deletion/archive integrity.
- CR-029: content-centered Community with separate moderation cases/actions.
- CR-030/035: Transactional Outbox and PostgreSQL job queue/retry/dead-letter mechanics.
- CR-031: append-only, tamper-evident audit.
- CR-033: UTC-first timestamps and exact event ordering.
- OD-02: exactly three content types; origin independent.
- OD-03: one canonical `account_status` enum; moderation must not introduce competing account statuses.
- OD-07: phase-gated documentation approval.
- OD-08: M1 Foundation only.

### 2.2 Canonical ownership

| Concern | Owner |
|---|---|
| Stable content identity, content type/origin, immutable versions | TDOC-05 |
| Editorial review, approval, publication, archive and correction | TDOC-04 |
| Authentication, roles, permission catalog and authorization | TDOC-03 |
| Physical schema, keys, constraints, indexes and FK behavior | TDOC-02 |
| Account status and account lifecycle transitions | TDOC-03 (canonical auth/account lifecycle spec) |
| Search and recommendation ranking/indexing | Canonical TDOC-08 |
| Notification delivery, preferences, retries and dead-letter queue | TDOC-09 |
| Data retention, deletion, legal holds and media lifecycle | TDOC-10 |
| Owner/Moderator dashboard UI | TDOC-11 |
| API endpoint contracts | TDOC-12 |
| Test strategy and release evidence | TDOC-13 |

This document defines Community domain behavior and logical requirements. It must not duplicate these canonical authorities.

## 3. Domain objects and non-negotiable invariants

### 3.1 Separate objects

| Object | Purpose |
|---|---|
| Discussion | Content-centered interaction space attached to stable content identity. |
| Comment/reply | User-authored contribution with stable ID and parent relationship. |
| Reaction | One user's active reaction to one eligible typed target. |
| Mention | Resolved reference to a stable user identity in a comment. |
| User block | Directional personal interaction preference. |
| Report | Confidential allegation/complaint about a typed target. |
| Moderation case | Staff investigation record linking reports or trusted internal signals. |
| Evidence record | Protected reference to content, metadata or reviewer-supplied evidence. |
| Moderation action | Recorded protective/enforcement decision. |
| Restriction | Capability-specific or account-level limitation with scope and duration. |
| Appeal | User challenge to a specific moderation decision. |
| Audit event | Append-only record of sensitive actions and transitions. |
| Notification event | Domain event routed to TDOC-09 for delivery. |

### 3.2 Independent state dimensions

Never overload a generic status field with:
- comment lifecycle (active/edited/deleted);
- comment moderation visibility (visible/hidden/removed);
- reaction state;
- block relationship state;
- report status;
- case workflow status;
- moderation action status;
- capability restriction state;
- appeal status;
- content editorial/publication state;
- content visibility;
- account_status;
- role membership or subscription entitlement;
- notification delivery state.

A published content item may be hidden by moderation while editorial status remains PUBLISHED. A user may be ACTIVE while a capability-specific restriction applies. A deleted comment is not proof of a violation. A block is not a ban.

### 3.3 Mandatory invariants

1. Report volume alone never establishes guilt, severity or sanction.
2. Reporter identity and report details are confidential.
3. Basic and Pro users receive equal moderation treatment and no paid engagement/ranking advantage.
4. Human review is required for serious enforcement; AI cannot independently impose serious sanctions or permanent bans.
5. Every significant decision is reasoned, attributable, timestamped and audited.
6. Appeals are independently reviewed; the original decision-maker cannot be the final reviewer of their own decision.
7. Permanent-ban appeals receive Owner review.
8. Appeal submission does not automatically suspend an existing restriction.
9. Editorial approval/publication and moderation enforcement remain independent.
10. Protected operations fail closed when identity, permission, scope or policy cannot be verified.
11. All authoritative timestamps are server-generated UTC instants; local time is display-only.
12. RLS and server-side authorization both apply; frontend visibility is not a security boundary.
13. Interaction writes and corresponding outbox events commit atomically where they form one logical operation.
14. Notification failure never rolls back a committed interaction or moderation decision.
15. No user-uploaded media, stickers, GIFs or direct messaging are introduced by this MVP specification.

## 4. Community Guidelines and shared discussion principles

The system must support Community Guidelines covering:
- harassment, bullying, insults and targeted abuse;
- hate speech and discrimination;
- spam, scams and deceptive promotions;
- deliberately presenting false information as established fact;
- copyright infringement;
- threats, violence promotion and encouragement of harmful activity;
- unauthorized disclosure of personal information;
- inappropriate or sexual content;
- manipulation of engagement, reporting or platform systems.

Scientific discussion must distinguish established facts, evidence-based inference, hypotheses and speculation. Respectful disagreement and criticism of ideas/evidence must remain possible. Basic and Pro users are subject to the same rules.

COMM-001 supports content-centered discussions around Topics, Connections, What If scenarios and supported Community content. Direct messages/private chat, live rooms, voice/video presence and real-time social chat are outside MVP scope. Challenges/events are asynchronous product features specified in §23 and managed with Owner tools, not folded into moderation state machines.

## 5. Comments and threaded discussions

### 5.1 Content-centered discussion

A discussion belongs to the stable content identity defined by TDOC-05, not to a mutable title, URL slug or transient page. Supported content types are exactly:
- `TOPIC`;
- `CONNECTION`;
- `WHAT_IF`.

Do not create separate Topic-comment, Connection-comment and What-If-comment subsystems. A comment may retain an optional exact content-version reference where it refers to a particular published version; the stable discussion parent remains the content identity. Community discussion must not change content type, origin, editorial state, quality label or published version.

### 5.2 Root comments and replies

A root comment includes stable comment ID, parent content ID, author user ID, body, server timestamp, optional edit metadata/history, lifecycle/visibility projection and optional content-version context.

A reply references exactly one parent comment. The server derives the discussion/content ID from that parent and verifies consistency. A reply cannot be moved to another discussion by changing a client-supplied parent ID.

PRD COMM-002 specifies a maximum thread depth of three levels. Proposed technical interpretation:
- Level 1: root comment;
- Level 2: reply to root;
- Level 3: reply to a Level-2 comment;
- Level 4 is rejected.

This root-as-level-one interpretation must be confirmed against final UX before implementation. The limit is enforced server-side. New replies to hidden/removed parents are denied by default; exact descendant behavior is an open UX/policy item.

### 5.3 Comment body, preview and safe rendering

MVP supports:
- plain text;
- safe hyperlinks;
- references/citations;
- mathematical formulas.

The rendering pipeline must accept a constrained format, sanitize unsafe markup/attributes, validate and normalize links, render formulas through a controlled math-rendering path, prevent script execution/unsafe embeds/deceptive links, and treat all user content as untrusted data.

Arbitrary HTML, JavaScript, iframe embeds and executable content are prohibited. User-uploaded images, video, files, stickers and GIFs are out of scope. Server-side link preview fetching is not implied; if introduced, it requires isolated SSRF-reviewed design. Composer preview is client-side only and must not create persisted content or replace server validation.

### 5.4 Comment presentation and sorting

The discussion UI displays author avatar/username, body, publication date/time, Edited label, reaction summary, and Reply/Report actions, subject to privacy and visibility rules.

Required sorting:
- `MOST_RELEVANT`;
- `NEWEST`;
- `OLDEST`.

Newest/Oldest use server timestamps and a stable secondary key for deterministic pagination. MOST_RELEVANT must not be raw reaction count alone; scoring signals, weights, freshness and anti-manipulation rules are owned by canonical TDOC-08 and remain open. Use stable cursor/keyset pagination where practical.

### 5.5 Editing own comments

A user may edit their own comment only after server-side authentication, account/permission/restriction checks, ownership validation, eligibility checks, rate controls and optimistic concurrency validation.

Successful edit:
- preserves comment ID and author;
- updates current body and edited timestamp;
- exposes an Edited label;
- preserves auditable revision history or equivalent;
- does not rewrite submitted report/evidence snapshots;
- does not erase moderation or notification audit history.

Edit window, edit-count cap and post-report editing restrictions remain open; no numeric window is invented.

### 5.6 Deleting own comments and tombstones

The recommended behavior is soft deletion/tombstone rather than destructive cascading deletion, because replies, reports, cases, appeals, audit and notification references may depend on the stable ID.

After deletion:
- body is no longer publicly readable;
- ordinary client restore is unavailable unless later policy permits it;
- replies and thread integrity are not destroyed by cascading deletion;
- UI may show a neutral “Comment deleted” placeholder where needed;
- retained body/evidence is accessible only to explicitly authorized processes/personnel under TDOC-10 retention rules;
- audit records the deletion without copying unnecessary body text.

Tombstone display, descendant behavior and retention duration require Owner, privacy and legal review.

Moderation hide/remove is not user deletion. Moderation states HIDDEN/REMOVED are governed by the moderation action lifecycle below and preserve restricted evidence/history.

## 6. Reactions and engagement integrity

### 6.1 Exact MVP reaction vocabulary

Exactly three reaction types:
- `INSIGHTFUL` — Insightful;
- `INTERESTING` — Interesting;
- `THOUGHT_PROVOKING` — Thought-provoking.

No extra reaction types, emoji reactions, likes/dislikes or new categories without approved product change.

### 6.2 Eligible targets and uniqueness

A reaction may target an eligible visible comment/reply or eligible supported content item (`TOPIC`, `CONNECTION`, `WHAT_IF`). Targets are typed and validated against canonical identity.

For each user-target pair:
- at most one active reaction exists;
- user may change reaction type;
- user may remove reaction;
- repeated identical submissions are idempotent;
- concurrent requests cannot create duplicate active rows.

A database unique constraint or equivalent transactional guarantee enforces uniqueness. Counts derive from eligible active reactions and are rebuildable if cached.

### 6.3 Fairness and anti-manipulation

- Pro does not provide reaction or ranking advantage.
- Reaction totals are engagement signals, not evidence of scientific correctness, quality or consensus.
- Ranking does not rely exclusively on raw reactions.
- Suspicious bursts, coordinated engagement, duplicate requests and automated patterns may be flagged.
- Automated signals may add friction or queue activity for human review; they do not independently impose serious sanctions.

## 7. Mentions and blocking

### 7.1 Mentions

The composer may recognize `@username` and suggest eligible accounts. At submission, the server resolves the mention to a stable user ID and verifies actor eligibility, recipient eligibility, supported syntax and block policy.

Mention resolution must not reveal email, private profile fields, moderation history or hidden account data. Username normalization/escaping must align with the identity/profile model.

A valid mention may create in-app and, where enabled, email notification through TDOC-09. Duplicate mentions in one comment must not create duplicate notifications. Editing to add a new mention may notify only after server validation. Notification preferences and quiet hours belong to TDOC-09. Essential account/security/billing notices are not optional Community messages.

Whether self-mentions are allowed and whether mention text remains visible when a block exists are open policy decisions. A mention must never bypass a recipient's block.

### 7.2 User blocking

Blocking is a directional user-controlled interaction preference, not a moderation sanction. User A blocking B is not automatically reciprocal.

Block records should include actor, target and timestamps, with uniqueness for active block. Blocking must not:
- publicly reveal the blocker's identity;
- delete either user's content;
- erase reports, cases, evidence, appeals or audit records;
- prevent authorized moderation, reporting, legal or safety workflows;
- be used as an account suspension substitute.

Proposed safe-default effects, pending Owner/UX confirmation:
1. blocker does not receive ordinary interaction notifications generated by blocked user;
2. blocked user cannot reply to, mention or react to blocker-authored content where block policy applies;
3. blocker is not prompted to interact with blocked user's content in personalized Community surfaces;
4. shared public threads are not automatically deleted or globally hidden for all participants;
5. alternate interaction paths cannot circumvent the block;
6. reporting, appeal, legal and moderation channels remain available.

A block hides both users’ interactions from each other; others still see the thread (M07-10). Unblocking affects future interactions only; it does not recreate missed notifications, undo moderation actions or restore independently removed content.

### 7.3 Block/moderation precedence

Moderation, safety and legal controls take precedence over personal block preferences. A block cannot conceal a report from authorized staff or prevent review. User-level hide/mute preferences do not change global editorial or moderation state.

## 8. Interaction visibility and write eligibility

### 8.1 Public reads

Hidden, removed or deleted comments must not be publicly readable through APIs, search, cache, notification previews or guessed IDs. Public reads require parent content to be published/visible and all applicable account, moderation, privacy and access checks to pass.

### 8.2 Write eligibility

Every comment, reply, edit, reaction, mention and block operation checks:
- verified actor identity;
- current account_status and applicable capability restrictions;
- canonical permission and resource scope;
- ownership for self-service operations;
- parent content/comment eligibility;
- moderation visibility and any active hold;
- block relationship;
- rate/abuse controls;
- concurrency/idempotency constraints.

Restrictions are evaluated synchronously by authorization even if an expiry worker is delayed.

### 8.3 Consistency

Search/index/cache projections must stop exposing hidden/removed/deleted comments within the approved consistency objective. Notification previews re-check visibility when opened. Private block preferences and moderation metadata never enter public search documents. If visibility cannot be reliably evaluated, protected reads fail closed. Exact cache invalidation and index-removal objective remain open for TDOC-08/09/13.

## 9. Reporting taxonomy and submission

### 9.1 Report targets

Reports may reference:
- `TOPIC`, `CONNECTION`, `WHAT_IF` content;
- comments and replies;
- user profiles;
- Community contributions;
- spam or suspicious activity.

Use a typed target reference and stable ID. Content reports reference stable content identity and, where relevant, exact version; comment/profile targets use their own stable IDs. Do not copy full private records into unrestricted report payloads.

### 9.2 Canonical report categories

Stable identifiers:
- `HARASSMENT`;
- `HATE_OR_DISCRIMINATION`;
- `SPAM`;
- `MISINFORMATION`;
- `COPYRIGHT_VIOLATION`;
- `INAPPROPRIATE_CONTENT`;
- `PRIVACY_VIOLATION`;
- `THREATS_OR_HARM`;
- `OTHER`.

Display labels may be localized. Category is a routing hint, not a finding.

### 9.3 Submission contract

A valid report:
1. authenticates reporter where account is required (only signed-in users report in the product, M07-01);
2. validates target type/ID;
3. requires one canonical category;
4. accepts optional explanation with length/abuse controls;
5. receives server-generated Report ID and UTC timestamp;
6. is rate-limited and checked for duplicate/report abuse;
7. returns neutral confirmation.

Reported user is not told who reported or whether others reported the same target.

### 9.4 Reporter confidentiality

Reporter identity/details are visible only to explicitly authorized moderation personnel with legitimate need. They are not exposed to reported users, ordinary users, public APIs, analytics or ordinary notifications. Staff access is audited. Reported-user notifications describe relevant decision/rule but not reporter identity or confidential notes. Reporter feedback is limited to information allowed by policy; another user's private sanction details are not disclosed.

## 10. Report lifecycle

Canonical report statuses:
- `SUBMITTED`: received, awaiting triage;
- `UNDER_REVIEW`: authorized reviewer assessing;
- `ACTION_TAKEN`: moderation action recorded;
- `NO_VIOLATION_FOUND`: review found insufficient basis for enforcement;
- `CLOSED`: handling complete.

Allowed transitions:
- new → SUBMITTED on valid acceptance;
- SUBMITTED → UNDER_REVIEW on authorized assignment/claim;
- UNDER_REVIEW → ACTION_TAKEN when linked action commits;
- UNDER_REVIEW → NO_VIOLATION_FOUND with reasoned outcome;
- ACTION_TAKEN → CLOSED after required action/notification workflow is recorded;
- NO_VIOLATION_FOUND → CLOSED after outcome recorded.

Reopening must not overwrite history. If permitted, create a linked follow-up review/case with reason. A duplicate report may be linked to an existing case while retaining its own Report ID and confidential reporter record. Report status describes handling, not guilt or full case state.

**Owner decision (register §21):** these five statuses, from PRD-06, are the only report statuses. PRD-10 wording for report workflow (`New → Under Review → Action Required → Resolved`) is not used for reports. Any transition not listed above is refused; there is no direct path from `SUBMITTED` to `CLOSED`, and `CLOSED` is terminal. "Resolved Reports" in dashboard wording is a metric label, not a status.

## 11. Moderation cases, triage and evidence

### 11.1 Case creation and lifecycle

Cases may originate from one or more reports, moderator direct observation, authorized internal security/abuse signals or escalated support/copyright/privacy requests.

Each case has unique Case ID, creation time, target(s), issue category, priority, assigned reviewer, workflow history and links to reports/actions/appeals.

Proposed internal case workflow (not PRD-defined; requires Owner approval):
`OPEN → TRIAGED → INVESTIGATING → RESOLVED`, with optional `ESCALATED` and `ON_HOLD`.

Case state is not report status. Multiple reports may link to one case; report count never becomes proof or automatic severity score.

### 11.2 Triage and assignment

Moderation Center operational views:
- New Reports;
- Reports Under Review;
- High Priority;
- Resolved;
- No Violation Found;
- User Reports;
- Content Reports;
- Assigned to me;
- Escalated to Owner (staff-only).

Priority is an operational queue attribute, not a guilt finding. Exact SLAs, priority scores and escalation thresholds are open. Assignment/reassignment records actor, previous/new assignee, timestamp and reason. Reviewers declare conflicts. Serious cases and permanent-ban decisions are escalated for Owner oversight.

### 11.3 Evidence

Evidence references only the minimum necessary:
- target ID and relevant immutable content version;
- report details and timestamps;
- permitted snapshots/metadata;
- related reports/cases;
- reviewer notes and decision rationale.

Evidence links are not public. Do not copy unnecessary sensitive personal data. Access is scoped, logged and audited. Case notes distinguish allegations, factual observations, reviewer analysis and final findings.

### 11.4 Decision record

Every enforcement decision includes:
- unique action ID;
- case ID and linked reports;
- target user/content/resource;
- Community rule identifier;
- action type and scope;
- reasoned findings;
- supporting evidence references;
- responsible moderator/approver;
- decision timestamp;
- start/end timestamps if time-bounded;
- appeal eligibility/deadline if defined;
- notification reference;
- related prior/reversed action where applicable.

Original decisions remain preserved if later reversed.

## 12. Moderation actions, restrictions and content visibility

### 12.1 Disciplinary progression

PRD progression is a guideline, not an automatic strike algorithm:
1. warning;
2. 24-hour restriction;
3. 7-day restriction;
4. 30-day restriction;
5. permanent ban.

Serious violations may justify stronger immediate action subject to human review and required Owner oversight. Do not automatically escalate solely because a strike count threshold is reached; exact thresholds are not specified.

### 12.2 Restriction types and lifecycle

Capability restrictions may cover:
- commenting;
- discussion participation;
- content creation;
- broader Community participation.

These are distinct from account suspension and permanent ban.

Proposed temporary restriction lifecycle:
`SCHEDULED → ACTIVE → EXPIRED`, with early reversal recorded as `REVOKED`.

Exact persisted representation belongs to TDOC-02. Start/end are server UTC instants. Expiry is checked at authorization time; a worker is not the sole enforcement mechanism. Revoked restrictions remain in history. Overlapping restrictions require deterministic precedence so expiry of one does not remove another active restriction. Exact overlap rules remain open.

### 12.3 Account suspension and ban

Use only OD-03 canonical account statuses:
- temporary suspension → `SUSPENDED`;
- permanent ban → `BANNED`.

Do not introduce moderation-specific account status values. Transitions use the canonical account lifecycle service in TDOC-03. Moderators act only with explicit permission/delegation. Serious sanctions and permanent bans require human review and Owner oversight; permanent bans require Owner review. Reversals are explicit audited restoration/appeal actions, not silent overwrites.

A warning is a moderation action, not a new account status. It identifies the rule, explanation, corrective action and appeal route where applicable.

### 12.4 Hide, remove and restore

**Hide** denies public access while preserving content and immutable versions for authorized review. Record actor/permission, target/version, reason/rule, visibility scope, start/review time and case/report links.

**Remove** is a stronger moderation outcome. It denies public access but does not physically erase immutable versions, audit history or legally required records. Exact distinction among hide, remove, deletion request, legal takedown and editorial archive remains open across TDOC-04/10 and legal review.

**Restore** requires an authorized reasoned audited action, e.g. accepted appeal or corrected decision. It does not change editorial approval, origin, type or published version. If content is independently unpublished or archived, moderation restoration alone does not republish it.

## 13. Appeals and dispute resolution

### 13.1 Appealable decisions

Users may appeal:
- content removal;
- comment removal;
- warnings;
- temporary restrictions;
- account suspension;
- permanent ban.

An appeal references one original action and has unique Appeal ID, explanation and optional evidence. The original action reference cannot be changed by the client after submission.

### 13.2 Appeal statuses

Proposed persisted identifiers:
- `SUBMITTED`;
- `UNDER_REVIEW`;
- `DECISION_MADE`;
- `ACCEPTED`;
- `REJECTED`;
- `CLOSED`.

Transitions:
- new → SUBMITTED on valid eligible appeal;
- SUBMITTED → UNDER_REVIEW on independent assignment;
- UNDER_REVIEW → DECISION_MADE on reasoned decision;
- DECISION_MADE → ACCEPTED or REJECTED;
- ACCEPTED/REJECTED → CLOSED after outcome handling.

A new appeal must not bypass a final decision without an approved eligibility rule. Exact deadlines and repeated-appeal policy remain open.

### 13.3 Independent review and no automatic stay

The original decision-maker must not be the final reviewer of their own decision. Permanent-ban appeals require Owner review. Serious appeals are escalated to Owner. Appeal submission does not suspend a restriction. A temporary stay, if justified, is a separate authorized, time-bounded, reasoned and audited action.

### 13.4 Accepted appeal execution

1. Verify appeal decision and reviewer authority.
2. Identify original action and dependent active effects.
3. Record accepted outcome.
4. Reverse/correct only applicable action(s).
5. Restore capability/content visibility only if no independent restriction remains.
6. Restore eligible account status through TDOC-03 if applicable.
7. Preserve original action and append reversal event.
8. Notify user of outcome/effective changes.
9. Close appeal after corrective action is confirmed.

Appeal acceptance against content removal does not publish a draft or override editorial archive/unpublish.

### 13.5 Copyright notices, takedown and counter-notice workflow

This section assigns the copyright notice and counter-notice workflow to TDOC-07 under Owner decision D3. It defines a technical workflow boundary only; it does not state legal sufficiency or set statutory deadlines.

**Notice intake and case creation**
1. Receive a copyright complaint through the designated, monitored contact channel recorded in LEGAL_POLICY_READINESS_REGISTER.md.
2. Create or link a restricted-access case using the COPYRIGHT_VIOLATION category; assign a stable case identifier and record receipt time.
3. Capture the submitted work/rights-holder identification, allegedly infringing material and location, reporter contact, authority/representation information, required declarations and supporting evidence as defined by the legally reviewed notice form.
4. Record missing information as a case deficiency; do not silently treat an incomplete notice as legally valid or invalid.
5. Restrict access to notice content and evidence to authorized reviewers. Preserve provenance, access events and audit history.

**Triage and action**
1. An authorized reviewer checks the notice against the approved policy and legally reviewed completeness criteria.
2. Any visibility restriction, removal or preservation action must use the existing moderation action model, record its reason and evidence, and distinguish a copyright takedown from ordinary community moderation.
3. Do not destroy the underlying content version, audit trail or case evidence merely because public visibility is restricted.
4. Notify the affected contributor when required by the approved policy and applicable law; notification content must avoid disclosing unrelated personal data or confidential reporter information.
5. Record the decision, reviewer, timestamp, affected content, notice reference and user notification outcome.

**Counter-notice and review**
1. Provide the affected contributor with the approved counter-notice channel and the legally reviewed instructions/required statements.
2. Link a received counter-notice to the original case and preserve its original receipt time and submitted evidence.
3. Route the counter-notice to an authorized reviewer; legal escalation is required where validity, eligibility, disclosure or statutory timing is uncertain.
4. Record required forwarding/notice steps, recipient, timestamp and delivery outcome only as specified by the approved jurisdiction-specific procedure.
5. Do not restore content solely because a counter-notice was submitted. Restoration eligibility, any waiting period and the final action must follow the legally approved policy.
6. If restoration is authorized, append a corrective moderation action; preserve the original takedown action and case history. Restoration must not override an independent editorial, safety, privacy or legal restriction.

**Controls and unresolved legal parameters**
- The system must support auditable case states, restricted evidence access, notice/counter-notice linkage, deadlines as configured from approved policy, notifications, escalation and an append-only action history.
- Exact notice/counter-notice form fields, legal declarations, jurisdictional applicability, designated agent/contact, forwarding obligations, response periods, repeat-infringer rules, restoration triggers and retention periods remain OPEN in LEGAL_POLICY_READINESS_REGISTER.md.
- No statutory deadline or legal conclusion may be invented by implementation staff or an AI assistant.
- Retention, legal holds, export and deletion propagation remain governed by TDOC-10 and the privacy retention register.

## 14. Moderation Center, roles and Owner oversight

### 14.1 Required views and metrics

Required operational views are listed in §11.2. PRD metrics include:
- New Reports;
- Reports Under Review;
- Resolved Reports;
- Restricted Users.

Metrics derive from canonical database records with documented definitions/time windows. Never fabricate production metrics or expose reporter identity/private notes through dashboard aggregation.

### 14.2 Role boundaries

TDOC-03 owns roles and permissions. Relevant permission codes:
- `community.report`;
- `reports.view`;
- `reports.manage`;
- `moderation.hide_content`;
- `moderation.remove_content`;
- `moderation.restrict_user`;
- `moderation.review_appeals`.

Do not introduce duplicate permission aliases without revising TDOC-03.

- OWNER: full moderation oversight subject to sensitive-action verification/audit.
- MODERATOR: assigned moderation scope; no Finance/Billing, role governance or unrestricted Owner settings.
- ADMIN: no broad implicit bundle; only explicit Owner-delegated permissions.
- CONTENT_EDITOR: no moderation permissions by default.
- REGISTERED_USER: may report and manage own eligible interactions.
- GUEST: report only if explicitly enabled; no staff access.

Owner may view reports, monitor moderator activity, review/reverse decisions, manage restrictions/bans, maintain Guidelines, assign/revoke moderator permissions and inspect audit logs. Dashboard UI belongs to TDOC-11.

### 14.3 Sensitive actions

Additional verification and reasoned audit are required for permanent bans, serious suspension, reversal of serious sanctions, Owner override, bulk hide/remove, privileged permission changes and highly sensitive evidence access where classified high-risk. MFA/re-authentication freshness is governed by TDOC-03; do not hardcode a universal timeout.

## 15. Abuse prevention and automation boundaries

Layered controls include:
1. client UX to prevent accidental repeats;
2. edge/API rate limiting and validation;
3. server-side account/permission/block/target checks;
4. database uniqueness and transactional constraints;
5. event idempotency;
6. monitoring and human review.

Required controls: rate limiting, duplicate content/report detection, suspicious automation/link checks, account activity monitoring, report manipulation detection, fake engagement detection and repeated-abuse detection.

Exact numeric limits, cooldowns, similarity thresholds and duplicate windows require abuse/load testing and Owner approval. Duplicate detection must avoid false positives for legitimate short replies, formulae, citations and common scientific terms.

Suspicious coordinated reporting may be flagged for human review. Reporters are not punished merely because a report is not upheld. Repeated demonstrably abusive reporting may be investigated under Guidelines with separate evidence and due process.

AI may assist classification, duplicate detection, queue prioritization or evidence summarization. Outputs are advisory/untrusted until reviewed. AI must not independently issue serious discipline, permanent bans, appeal decisions, expose reporter identity, change editorial publication or turn report count into a guilt score. MVP moderation must function without AI availability.

## 16. Privacy, minors, retention and confidentiality

Moderation data may contain sensitive personal information. Apply least privilege, RLS, server authorization, private response schemas, no reporter identity in public/reported-user payloads, no sensitive notes in general logs, audited staff access and minimum necessary evidence.

PRD Section 11 requires age-appropriate safety/privacy protections, strong privacy defaults and legal review of age/guardian-consent requirements by launch jurisdiction. This document does not set a minimum age or determine legal obligations. Do not collect unnecessary identity documents for moderation convenience.

Retention periods for reports, evidence, case notes, appeals, comments, revisions, blocks, reactions and tombstones are not invented here. TDOC-10 owns retention/deletion/legal holds across production DB, logs, backups, caches, exports and processors. Preserve records required for active appeals, legal holds, security investigations or lawful obligations. Account deletion follows TDOC-03's canonical lifecycle.

Reporter identity, private block lists, evidence and internal notes remain need-to-know and audited. If identity is lawfully anonymized, retain only minimum audit evidence necessary to preserve decision integrity.

## 17. Notifications and event contracts

TDOC-07 defines event semantics; TDOC-09 owns templates, preferences, channel selection, delivery, retries and dead-letter handling.

Community event triggers include:
- comment reply;
- reaction;
- mention;
- report receipt where permitted;
- moderation decision;
- restriction start/end/change;
- appeal submission and outcome;
- accepted appeal correction/reversal;
- relevant safety/security notice;
- accepted/rejected community contribution where applicable.

A domain event contains only necessary IDs/type, actor/recipient references, parent content/comment target, UTC timestamp, correlation/idempotency key and safe metadata. Do not put full comment bodies, private emails, block lists, reporter identity or moderation notes in general event payloads.

Domain write and outbox record commit atomically. Delivery is asynchronous, idempotent and retryable. Notification failure does not roll back the domain action. Notification destination and visibility are revalidated when opened. Avoid sensitive detail in email subjects or lock-screen previews.

COMM-011 challenges/events and their lifecycle, timezone scheduling and reward integration are specified in §23 and use TDOC-09 notification integration and TDOC-11 Owner tools. Do not silently omit this requirement or create an event state machine inside moderation.

## 18. Logical data requirements and API/transaction boundaries

TDOC-02 owns physical schema. Logical model must support:
- discussions/comments/replies and edit history;
- reactions and typed targets;
- mentions and resolved user references;
- directional user blocks;
- reports and report status history;
- moderation cases, report-case links, assignment and escalation;
- protected evidence references;
- moderation decisions/actions and capability restrictions;
- account-status transition references through TDOC-03;
- appeals and appeal history;
- action reversal/correction records;
- shared append-only audit and outbox records.

Avoid duplicate content identity, report or audit systems. Do not use cascading deletes that erase moderation/appeal/audit/notification history. Exact FK rules, uniqueness, indexes and RLS are TDOC-02/03 decisions.

Protected APIs derive actor from verified Supabase Auth context, validate target/scope, call centralized authorization/account lifecycle, enforce RLS, use idempotency keys and concurrency controls, and return sanitized errors. No client may set author ID, role, permission, report/case/action/restriction/appeal/account status or trusted timestamp.

Atomicity requirements:
- comment creation validates identity, account state, permission, parent/depth, content and abuse rules; persists comment, mention references and outbox/audit as one logical transaction;
- reaction change enforces unique active reaction transactionally;
- block/unblock is idempotent;
- comment edit/delete uses optimistic concurrency;
- report/action/appeal state changes and corresponding audit/outbox records are atomic;
- case assignment/claim is concurrency-safe;
- restriction expiry is enforced at authorization time;
- moderation hide racing with interaction writes cannot leave newly public interaction on an ineligible target.

## 19. Failure, observability and recovery

Monitor aggregate, privacy-safe metrics for comment/reply success/failure, authorization/abuse rejection, duplicates/idempotency conflicts, reaction consistency, mention resolution/fan-out, block enforcement, visibility leakage, moderation queue age and outbox delivery. Do not expose comment bodies, private blocks, reporter identity or case notes in general dashboards.

Failure rules:
- authorization uncertainty fails closed;
- failed comment transaction emits no notification;
- post-commit notification failure is retried independently;
- ineligible mention recipient suppresses or safely renders notification;
- deleted parent retains stable references under tombstone policy;
- hidden/removed content is not served from stale public cache;
- reaction count projection can be rebuilt from authoritative records;
- dead-letter replay is restricted and audited;
- backup/restore preserves links among content, comments, reports, cases, actions, appeals and audit events.

No numeric latency SLO, throughput, rate limit, retention period or cache invalidation objective is approved here. Use measured baselines and Owner-approved operational budgets.

## 20. Acceptance criteria

### Interaction
- [ ] Discussion attaches to stable content identity for TOPIC, CONNECTION and WHAT_IF.
- [ ] Comments and replies support the three-level MVP depth limit with server enforcement.
- [ ] Preview, safe links/references/formulas and safe rendering work.
- [ ] Users can edit/delete own comments with audit/revision history.
- [ ] Deleted/hidden/removed bodies are not publicly readable; thread references remain coherent.
- [ ] Sorting supports MOST_RELEVANT, NEWEST and OLDEST; MOST_RELEVANT is not raw reactions alone.
- [ ] Exactly three reactions exist; one active reaction per user/target; change/remove is idempotent.
- [ ] Mentions resolve to stable IDs and cannot bypass block/privacy rules.
- [ ] Users can block/unblock; block is distinct from moderation sanction.
- [ ] User-uploaded media/stickers/GIFs and direct messaging are not introduced.

### Reporting/moderation
- [ ] All supported targets/categories and unique Report IDs are implemented.
- [ ] Report statuses follow the five-state model.
- [ ] Report volume cannot trigger automatic guilt or sanction.
- [ ] Reporter identity and evidence are confidential and audited.
- [ ] Cases can link multiple reports without losing report identities.
- [ ] Case workflow states are approved before implementation.
- [ ] Actions include rule, scope, reason, evidence, actor and timestamps.
- [ ] Capability restrictions are distinct from account suspension/ban.
- [ ] Suspension/ban use OD-03 statuses and canonical lifecycle transitions.
- [ ] Expiry is enforced even if workers are delayed.
- [ ] Serious sanctions/permanent bans receive human review and Owner oversight.

### Appeals
- [ ] All appealable actions and Appeal IDs are supported.
- [ ] Appeal lifecycle and guards are enforced.
- [ ] Original decision-maker cannot be final reviewer of own decision.
- [ ] Permanent-ban appeals receive Owner review.
- [ ] Appeal submission does not automatically suspend restrictions.
- [ ] Accepted appeal preserves original decision and appends corrective action.

### Privacy, security and reliability
- [ ] RLS and server-side authorization are both tested.
- [ ] Public APIs/notifications never expose reporter identity or private notes.
- [ ] Moderator cannot access Finance/Billing or unrestricted Owner settings.
- [ ] Basic/Pro treatment is equal for moderation and engagement.
- [ ] Legal/minor-safety and retention blockers are resolved before launch.
- [ ] Sensitive state changes are atomic, audited and concurrency-safe.
- [ ] Duplicate requests are idempotent; notification failure does not roll back committed domain state.
- [ ] Retry/dead-letter replay is controlled and audited.
- [ ] Backup/restore preserves domain relationships and audit integrity.

## 21. Open issues and dependencies

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| M07-01 | Guest reporting allowed or authenticated users only? | Default adopted | Only signed-in users report in the product. Copyright and legal notices from anyone use a published contact address. | — | Closed |
| M07-02 | Reopen policy after CLOSED report. | Default adopted | A closed report is never reopened; a new linked report is created. | — | Closed |
| M07-03 | Exact case workflow states and escalation thresholds. | Corrected (RECON-03) | Case states are those of §11.1: OPEN, TRIAGED, INVESTIGATING, RESOLVED, with ESCALATED and ON_HOLD. Report states stay those of §10. | — | Closed |
| M07-04 | Triage priority, response SLAs and escalation times. | Default adopted | No promised response time; safety and legal reports first. | — | Closed |
| M07-05 | Restriction overlap/precedence and persistence. | Default adopted | The most restrictive active restriction applies until it expires or is lifted. | — | Closed |
| M07-06 | Who may apply each restriction and when Owner approval is mandatory. | Default adopted | Moderator may warn or pause up to one month; longer suspension and ban need the Owner. | — | Closed |
| M07-07 | Appeal deadlines, temporary stays and repeated-appeal eligibility. | Default adopted | One appeal per decision within 30 days; no automatic stay. | — | Closed |
| M07-08 | Reporter privacy exceptions for legal/safety requests. | External | Reporter identity is never shown to the reported user. | Qualified legal reviewer (engaged by Owner) | Disclosure exceptions advised |
| M07-09 | Retention of reports, evidence, notes, appeals, deleted comments and revisions. | External | Restricted retention; no automatic purge. | Qualified legal reviewer (engaged by Owner) | Retention period approved |
| M07-10 | Block effects on existing public threads and third-party visibility. | Default adopted | A block hides both users' interactions from each other; others still see the thread. | — | Closed |
| M07-11 | Blocked-user mention behavior: reject or visible without notification. | Default adopted | A blocked mention shows as text and sends no notification. | — | Closed |
| M07-12 | Comment edit window, edit-count cap and post-report restrictions. | Default adopted | Edit within 15 minutes, at most 5 edits; no edit after a report. | — | Closed |
| M07-13 | Comment tombstone display and descendant behavior. | Default adopted | Deleted comments leave a tombstone; replies stay. | — | Closed |
| M07-14 | Three-level depth interpretation and hidden-parent reply rules. | Default adopted | Three levels in total; replies to level three attach at level three; no new reply under a hidden parent. | — | Closed |
| M07-15 | MOST_RELEVANT scoring and anti-manipulation inputs. | Open | PRD-06 COMM-002 requires Most Relevant, Newest and Oldest in MVP. Newest and Oldest are specified; the Most Relevant formula is not. | Product Owner; TDOC-08 | Ranking formula specified and tested |
| M07-16 | Copyright notice, takedown and counter-notice details, including jurisdiction-specific fields, deadlines and restoration rules. | External | Takedown requests are received and handled manually with audit. | Qualified legal reviewer (engaged by Owner) | Notice and counter-notice procedure approved |
| M07-16B | Numeric spam/duplicate/link thresholds and false-positive path. | Verify at build | At most 5 comments per minute and 2 links per comment; rejected items get a clear message. | Development agent | Abuse and false-positive tests pass |
| M07-17 | Permission mapping for own-comment edit/delete, mentions, blocks and moderation actions. | Default adopted | Users edit and delete only their own comments and blocks; moderation needs its TDOC-03 permission. | — | Closed |
| M07-18 | Notification triggers/preferences/deduplication identifiers. | Default adopted | Triggers and keys as in TDOC-09. | — | Closed |
| M07-19 | Reputation/badges/awards scoring and display. | Owner-approved | In MVP scope and specified in §23. Scoring method and voting rules are designed before the phase. | Product Owner | Scoring design approved |
| M07-20 | Challenges/events lifecycle, timezone and rewards. | Owner-approved | In MVP scope and specified in §23. Event lifecycle states are designed before the phase. | Product Owner | Lifecycle design approved |
| M07-21 | Moderation Center exact UI and metrics. | Default adopted | A queue with status, age and reason; counts only from real records. | — | Closed |
| M07-22 | Minor-safety escalation and jurisdiction requirements. | External | Suspected risk to a minor is escalated to the Owner at once and content hidden. | Qualified legal reviewer (engaged by Owner) | Jurisdiction duties advised |
| M07-23 | API contracts and typed target payloads. | Default adopted | Contracts follow TDOC-12 and are written with the feature. | — | Closed |
| M07-24 | Physical FK/delete behavior, unique constraints and RLS matrix. | Default adopted | Restrict deletes that would orphan reports; RLS rows and tests ship with each table. | — | Closed |
| M07-25 | COMM-009 reputation/recognition policy boundaries. | Default adopted | Raw activity counts never rank or reward users. | — | Closed |
| M07-26 | COMM-011 event/challenge feature ownership and MVP scope details. | Owner-approved | Owned by §23; in MVP (register §21). | — | Closed |

## 22. Phase boundary and source traceability

Community interaction/moderation are later product-domain modules and do not expand M1 Foundation scope. Before G2 for this domain:
- TDOC-02 defines physical entities/constraints;
- TDOC-03 defines permission/RLS and account-status contracts;
- TDOC-04 owns editorial workflow and publication;
- TDOC-05 owns stable content identity/version;
- TDOC-08 owns search/ranking and projection behavior;
- TDOC-09 owns notification delivery/retries;
- TDOC-10 owns retention/deletion/legal holds;
- TDOC-11 owns dashboard UI;
- TDOC-12 owns API contracts;
- TDOC-13 owns test strategy and acceptance evidence.

Requirement traceability:
- COMM-001 → §§4–5 and §23.
- COMM-002 → §5.
- COMM-003 → §6.
- COMM-004 → §4.
- COMM-005 → §§9–10.
- COMM-006 → §§11, 14.
- COMM-007 → §12.
- COMM-008 → §13.
- COMM-009 → §§6, 15, 23.
- COMM-010 → §§7, 15.
- COMM-011 → §23.
- COMM-012 → §17 and TDOC-09.
- COMM-013 → §14 and TDOC-11.
- COMM-014 → §§7–8, 16, TDOC-03/10.
- COMM-015 → §20 and TDOC-13.

Sources preserved unchanged:
- `07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md`;
- `08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md`;
- `M1_TDOC07_COMMUNITY_INTERACTION_MODERATION_MERGE_MAP.md`;
- PRD Section 06 and related PRD sections;
- CR-037 and relevant CR decisions.

The canonical document carries forward moderation reports, cases, evidence, triage, actions, restrictions, hide/remove/restore, appeals, privacy, dashboards, abuse controls, audit, outbox, reliability, and interaction comments/replies/edit/delete, reactions, mentions, blocking, visibility, safe rendering, sorting, idempotency, data requirements and acceptance criteria. COMM-009 and COMM-011 are explicitly routed to their correct future feature owners rather than silently omitted.

This document is a new Draft. It does not authorize implementation, migrations, RLS deployment, application code or production configuration. Source renaming/deletion and global ID normalization remain package-level tasks.

---

**END — TDOC-07 WORKING DRAFT 0.2**

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

Also required by PRD-06 and not yet specified: Owner-editable Community Guidelines (COMM-013); comment preview, links and formulas (COMM-002); notification deletion and category preferences (COMM-012, TDOC-09).

---

## 23. Reputation, awards, challenges and events

Canonical home for PRD-06 COMM-009 and COMM-011 and PRD-05 CONNECTION-008, 009, 009A and 015 (register §21). All of this section is MVP scope (register §21) and outside M1 (OD-08). Data shapes are logical; table names, columns and endpoints are designed before the owning phase. An operation without a permission code in TDOC-03 is denied. This section supersedes earlier statements here that a separate specification is needed.

### 23.1 Reputation and recognition

- Reflects constructive contributions, helpful answers, accepted corrections, sources, challenge participation and conduct. Raw reaction or comment counts never decide it; Pro gives no advantage; manipulation is monitored.
- Badges include those named by PRD-06 and PRD-05. Editorial quality scoring (accuracy, logic, originality, clarity, evidence, relevance) is separate from popularity, and a major scientific error is not offset by the total.
- Public profiles may show badges, accepted and featured contributions, awards and participation history, never moderation notes. Users can dispute significant quality decisions.

### 23.2 Awards

Monthly, yearly and Owner-created categories; record: name, recipient, description, date, period, category. Owner's Choice is shown separately from community votes. Evaluation criteria are published; decisions are audited; invalid awards can be corrected or revoked; past winners are public. Rewards that grant Pro or discounts go through TDOC-06 and require explicit activation; winners get an Inbox notice (TDOC-09).

### 23.3 Challenges and events

- Daily, weekly, monthly creative, special and community-discussion events; asynchronous in the MVP. Users view, take part, submit, explore, react, comment and see their history. User-suggested prompts are moderated.
- Owner creates, configures, publishes, edits, cancels and announces results. Submissions follow the same moderation and quota rules as other content.
- Times are stored in UTC and shown in the user's local time zone with IANA identifiers and daylight saving.
- Participation is optional; anti-spam and rate limits apply; no Pro advantage.

### 23.4 Acceptance criteria

- [ ] No score or award can be produced by raw counts or bought with Pro.
- [ ] Award decisions and revocations are audited and published criteria exist.
- [ ] Event times display correctly across time zones; cancelled events accept no submissions.

Still to design: scoring method, voting rules, lifecycle states of events and awards, and permission codes.

---

## 24. Guideline scope (COMM-004)

Community Guidelines apply to Topics, Connections, What If scenarios, profiles, comments and contributions, equally for Basic and Pro. The Owner can edit them (COMM-013); each published version is recorded.
