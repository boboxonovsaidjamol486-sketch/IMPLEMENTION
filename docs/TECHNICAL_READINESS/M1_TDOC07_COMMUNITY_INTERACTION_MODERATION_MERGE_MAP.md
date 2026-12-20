# M1 TDOC-07 Community Interaction, Moderation & Appeals Merge Map

**Project:** WHAT IF LAB  
**Artifact ID:** M1-TDOC07-COMMUNITY-MERGE-MAP  
**Status:** DRAFT — RECONCILIATION ARTIFACT; NOT APPROVED FOR IMPLEMENTATION  
**Branch:** `docs/ar-01-schema-union`  
**Canonical target:** TDOC-07 — Community Moderation Specification (expanded to include Community Interaction & Discussion)  
**Next canonical subject:** TDOC-08 — Search & Recommendations (separate document; not the current interaction draft)

**Sources:** Current TDOC-07 Community Moderation & Appeals; current TDOC-08 Community Interaction & Discussion; PRD Section 06; relevant PRD Sections 02, 03, 04, 05, 07, 08, 10 and 11; TDOC-02/03; CR-006, CR-016, CR-018, CR-019, CR-029–031, CR-033, OD-02, OD-03 and OD-08.

---

## 1. Purpose and canonical mapping

The current pair consists of:
- Current TDOC-07: moderation, reports, cases, evidence, restrictions, appeals, privacy and Moderator/Owner controls.
- Current TDOC-08: comments, threaded discussions, reactions, mentions, blocking, interaction visibility, abuse controls and notification events.

The canonical TR-003 inventory has **TDOC-07 — Community Moderation** and **TDOC-08 — Search & Recommendations**. Therefore, the current interaction draft must **not** become canonical TDOC-08 merely because its current filename is numbered 08.

The recommended canonical result is one integrated **TDOC-07 — Community Moderation Specification**, with distinct internal domains:
1. Community interaction and discussion (comments, replies, reactions, mentions, blocks).
2. Reporting and moderation (reports, cases, evidence, actions, restrictions).
3. Appeals and dispute resolution.
4. Shared visibility, safety, privacy, authorization, audit and reliability contracts.

The merged TDOC-07 should not force these domains into one state machine or one overloaded status field. It is one canonical document with separately governed domain models.

Canonical TDOC-08 remains Search & Recommendations and must be created from its own PRD/source requirements later. The current interaction draft is a source document for canonical TDOC-07, not a substitute for search/recommendation documentation.

Both current source drafts remain unchanged. This map does not authorize implementation, schema migrations, RLS deployment, file renaming/deletion, or production changes.

## 2. Source inventory and verified revisions

| Source | Current path | Audited blob SHA | Canonical disposition |
|---|---|---|---|
| Current TDOC-07 | `docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md` | `3948264f0701f52ea216f843a37e09b63c2fe82c` | Primary moderation/report/case/action/restriction/appeal source for canonical TDOC-07. |
| Current TDOC-08 | `docs/TECHNICAL_DOCUMENTATION/08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md` | `7e8ecc6e44fabd3e881924a23b614d98599bfa4d` | Merge interaction/discussion sections into canonical TDOC-07, retaining them as a clearly separate interaction domain. |
| PRD Section 06 | `docs/PRD/SECTION 06 — COMMUNITY & MODERATION.md` | `506944c8ca37d04d0bdad27c9e9302bd3e76c277` | Product authority COMM-001–COMM-015; every requirement must have a destination, including events, reputation, notifications and Owner controls. |
| TDOC-03 | `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` | `0e68fd59b21563655094f47ca9ae3bccf6a805b2` | Canonical role/permission/account-status authority. |
| TDOC-02 | `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` | `edfa4cab2de30398d7791d12cab0e30df6d71a2d` | Physical schema authority; logical interaction/moderation entity requirements cross-reference it. |
| PRD Section 10 | `docs/PRD/SECTION 10 — OWNER CONTROL CENTER & ANALYTICS.md` | `979f1116546f15077ed57de7b981e5964ea789ee` | Owner/Moderator operational UI, oversight and analytics dependencies. |
| PRD Section 11 | `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` | `cb7d469b8e6bbb2e13415972275dc583ae5d2b71` | Confidentiality, minors, privacy, data retention, security and legal cross-cutting authority. |

## 3. Canonical TDOC-07 target structure

1. Purpose, scope, authority and M1/later-phase boundary.
2. Community domain model and independent state dimensions.
3. Community guidelines, eligibility and shared safety principles.
4. Discussion model: content-centered discussions, comments, replies and thread depth.
5. Comment body format, preview, editing, deletion and tombstones.
6. Reactions, counts, anti-manipulation and fairness.
7. Mentions and user blocking/unblocking.
8. Interaction visibility and write-eligibility evaluation.
9. Reporting taxonomy, report submission, confidentiality and report lifecycle.
10. Moderation cases, triage, assignment and evidence.
11. Moderation decisions, warnings, restrictions, hide/remove/restore and account sanctions.
12. Appeals and dispute resolution.
13. Abuse prevention, automation boundaries and human review.
14. Roles, permissions, Moderator Center and Owner oversight.
15. Notifications and event contracts (delivery mechanics cross-reference TDOC-09).
16. Privacy, minors, data minimization and retention (retention execution cross-reference TDOC-10).
17. Logical data requirements and TDOC-02 schema ownership.
18. API, transaction, concurrency, audit, failure and recovery requirements.
19. Acceptance criteria and unresolved issues.
20. Source references and requirement traceability.

The sections must explicitly preserve separate report, case, action, restriction, appeal, comment, reaction, block, notification, editorial, visibility and account-status dimensions.

## 4. Current TDOC-07 section-by-section disposition

| Current source section | Canonical target | Action | Required preservation |
|---|---|---|---|
| §1 Purpose and scope | TDOC-07 §§1–2 | Retain | Reports, cases, evidence, triage, enforcement, restrictions, appeals, abuse controls, moderation permissions, audit and integrations. |
| §2 Governing requirements and precedence | TDOC-07 §2 | Retain and expand | COMM-004–010, COMM-012–015; CR-006/029/031/030/035/033; OD-03; TDOC-03/04/05/06 authority. Add interaction requirements from current TDOC-08. |
| §2.1 PRD Section 06 | TDOC-07 §§2, 3, 9–16 | Retain | All listed COMM requirements and their authority. |
| §2.2 Cross-document authority | TDOC-07 §2 | Retain | Preserve canonical account status, RBAC, content identity/version, editorial separation, audit, outbox, UTC and retention boundaries. |
| §3 Domain separation and core invariants | TDOC-07 §2 | Retain and integrate | Separate report, case, evidence, action, restriction, appeal, interaction objects and all independent states. |
| §3.1 Separate domain objects | TDOC-07 §2 | Retain | Keep each object distinct and purpose-specific. |
| §3.2 State dimensions remain independent | TDOC-07 §2 | Retain | Preserve report/case/action/restriction/appeal/editorial/visibility/account/role/entitlement separation. |
| §3.3 Non-negotiable invariants | TDOC-07 §§2, 12–16 | Retain | Report volume is not guilt; confidentiality; equal treatment; human review; independent appeal; no automatic stay; fail-closed access; editorial/moderation separation. |
| §4 Community Guidelines and report taxonomy | TDOC-07 §§3, 9 | Retain | Preserve all prohibited behavior categories, scientific discussion standards, target types and canonical report categories. |
| §4.1 Guideline categories | TDOC-07 §3 | Retain | Harassment, hate/discrimination, spam/scams, misinformation, copyright, threats/harm, privacy disclosure, inappropriate/sexual content and manipulation. |
| §4.2 Report targets | TDOC-07 §9 | Retain | Topics, Connections, What If, comments, profiles, Community contributions and suspicious activity; stable typed targets and version references where relevant. |
| §4.3 Canonical report categories | TDOC-07 §9 | Retain | Stable identifiers: HARASSMENT, HATE_OR_DISCRIMINATION, SPAM, MISINFORMATION, COPYRIGHT_VIOLATION, INAPPROPRIATE_CONTENT, PRIVACY_VIOLATION, THREATS_OR_HARM, OTHER. |
| §5 Report submission and lifecycle | TDOC-07 §9 | Retain | Submission validation, unique Report ID, UTC timestamp, rate limits, neutral confirmation, report statuses and transitions. |
| §5.1 Submission requirements | TDOC-07 §9 | Retain | Auth/guest policy open item; validated target/category; optional details; server-generated ID/time; abuse controls. |
| §5.2 Canonical report statuses | TDOC-07 §9 | Retain | SUBMITTED, UNDER_REVIEW, ACTION_TAKEN, NO_VIOLATION_FOUND, CLOSED. |
| §5.3 Allowed report transitions | TDOC-07 §9 | Retain | Preserve transition guards, closed-history integrity and duplicate report linkage. |
| §5.4 Reporter privacy | TDOC-07 §14 | Retain | Reporter identity restricted, access audited, no disclosure to reported users or public endpoints/notifications. |
| §6 Moderation cases and triage | TDOC-07 §10 | Retain | Case aggregation, case lifecycle proposal, triage, priority and assignment controls. |
| §6.1 Case creation and linking | TDOC-07 §10 | Retain | Cases may originate from reports, direct observation or authorized internal signals; one case may link multiple reports without treating count as proof. |
| §6.2 Case workflow | TDOC-07 §10 | Retain as proposed | OPEN, TRIAGED, INVESTIGATING, RESOLVED plus ESCALATED/ON_HOLD; explicitly unapproved until Owner confirms. |
| §6.3 Triage and priority | TDOC-07 §10 | Retain | Moderation Center filters and priority routing; no invented SLA/thresholds. |
| §6.4 Assignment and reviewer controls | TDOC-07 §10 | Retain | Assignment audit, evidence integrity, conflict declarations, independent appeals and Owner escalation. |
| §7 Evidence and decision records | TDOC-07 §§10–11 | Retain | Minimum necessary evidence, protected access, decision IDs, rule, action scope, reason, evidence, actor, time, duration, appeal eligibility and notification reference. |
| §7.1 Evidence handling | TDOC-07 §10 | Retain | References to immutable content versions; no unnecessary personal data or public evidence links. |
| §7.2 Decision record | TDOC-07 §11 | Retain | All required decision fields and preservation of original decision after reversal. |
| §8 Moderation actions and restrictions | TDOC-07 §11 | Retain | Disciplinary progression as guideline, restriction types, lifecycle, account suspension/ban and warning notifications. |
| §8.1 PRD disciplinary progression | TDOC-07 §11 | Retain | Warning, 24-hour, 7-day, 30-day, permanent ban; no automatic strike-count sanction. |
| §8.2 Restriction types | TDOC-07 §11 | Retain | Comment, discussion, content creation, Community participation, suspension, permanent ban. |
| §8.3 Restriction lifecycle | TDOC-07 §11 | Retain as proposed | SCHEDULED/ACTIVE/EXPIRED and REVOKED history; expiry enforced at authorization time; overlapping restrictions deterministic. |
| §8.4 Account suspension and permanent ban | TDOC-07 §11; TDOC-03 account lifecycle | Retain/cross-reference | Use OD-03 SUSPENDED/BANNED only; no competing status enum; human review and Owner oversight; all transitions via canonical account lifecycle. |
| §8.5 Warning and notification | TDOC-07 §§11, 15 | Retain | Rule, explanation, duration, appeal path and delivery event. |
| §9 Content hide, remove and restore | TDOC-07 §§11, 12 | Retain | Distinguish hide/remove/restore from editorial unpublish and user deletion; preserve version/audit/evidence. |
| §9.1 Hide | TDOC-07 §11 | Retain | Temporary visibility restriction; authorized role, reason, scope and review. |
| §9.2 Remove | TDOC-07 §11 | Retain | Moderation removal semantics and restricted retention; not destructive deletion. |
| §9.3 Restore | TDOC-07 §11 | Retain | Authorized restoration after review/appeal; preserve original action and history. |
| §10 Appeals and dispute resolution | TDOC-07 §12 | Retain | Appealable decisions, Appeal IDs/statuses/transitions, independent review, Owner oversight, no automatic stay and accepted appeal execution. |
| §10.1 Appealable decisions | TDOC-07 §12 | Retain | Content/comment removal, warnings, temporary restrictions, suspension and permanent ban. |
| §10.2 Canonical appeal statuses | TDOC-07 §12 | Retain | Submitted, Under Review, Decision Made, Accepted, Rejected, Closed; clarify proposed persisted identifiers. |
| §10.3 Allowed appeal transitions | TDOC-07 §12 | Retain | All allowed transitions and guards; no appeal auto-stay. |
| §10.4 Independent review and Owner oversight | TDOC-07 §12 | Retain | Original decision-maker not final reviewer; permanent ban appeal receives Owner review. |
| §10.5 No automatic stay | TDOC-07 §12 | Retain | Existing restriction remains until explicit authorized temporary stay/reversal. |
| §10.6 Accepted appeal execution | TDOC-07 §12 | Retain | Correct/reverse original action; restore visibility/account capability where appropriate; append audit; never erase history. |
| §11 Block and user protection controls | TDOC-07 §7 | Merge with current TDOC-08 §8 | Preserve blocking as user-controlled interaction preference, separate from moderation restrictions and safety workflows. |
| §12 Abuse prevention and automation boundaries | TDOC-07 §§3, 13 | Retain and merge | Layered controls, report manipulation, AI assistance only, no autonomous serious sanctions. Add comment/reaction spam, duplicate and link controls from current TDOC-08. |
| §12.1 Required layered controls | TDOC-07 §13 | Retain | Rate limits, duplicate detection, suspicious automation/link and account activity monitoring. |
| §12.2 Report abuse and coordinated reporting | TDOC-07 §13 | Retain | Report manipulation detection and human review; report count alone never proves violation. |
| §12.3 AI-assisted moderation | TDOC-07 §13 | Retain | AI may assist triage/detection but cannot independently impose serious sanctions or permanent bans. |
| §13 Moderation Center and dashboards | TDOC-07 §14 | Retain | Operational views, metrics, moderator activity and Owner oversight; UI implementation belongs to canonical TDOC-11. |
| §13.1 Required operational views | TDOC-07 §14 | Retain | New, under-review, high-priority, resolved, no-violation, user and content report views. |
| §13.2 Required metrics | TDOC-07 §14 / TDOC-11 | Retain/cross-reference | Metrics sourced from real records; dashboard presentation in TDOC-11. |
| §13.3 Moderator activity and Owner oversight | TDOC-07 §14 / TDOC-11 | Retain/cross-reference | Audit and permission semantics in TDOC-07; dashboard surfaces in TDOC-11. |
| §14 Roles, permissions and sensitive action controls | TDOC-03; TDOC-07 references | Cross-reference | Permission identifiers must be reconciled with canonical TDOC-03; do not create a second role/permission catalog. |
| §14.1 Canonical permission identifiers | TDOC-03 | Cross-reference | Keep required moderation permission mapping as a domain-specific matrix, but TDOC-03 owns canonical permission definitions. |
| §14.2 Default role boundaries | TDOC-03 / TDOC-07 | Cross-reference | Owner/Moderator boundaries; no Finance access for Moderator; team-role governance remains Owner-only. |
| §14.3 Sensitive actions | TDOC-03 / TDOC-07 | Cross-reference | Extra verification, reasons, Owner oversight and audit for serious actions. |
| §15 Privacy, minors and data retention | TDOC-07 + TDOC-10 | Split | Moderation confidentiality, reporter privacy and restricted access in TDOC-07; retention/deletion/legal holds in TDOC-10; age/legal review cross-reference. |
| §15.1 Confidentiality and data minimization | TDOC-07 §14 | Retain | Least-privilege access, private notes, reporter identity and evidence minimization. |
| §15.2 Minor safety and jurisdiction | TDOC-07 / TDOC-10 | Cross-reference | Preserve protections and legal review dependency; no invented age/consent policy. |
| §15.3 Retention and deletion | TDOC-10 | Cross-reference | Preserve retention dependencies; TDOC-07 specifies required records and access, TDOC-10 defines lifecycle/deletion execution. |
| §16 Notifications and event processing | TDOC-07 / TDOC-09 | Split | Moderation event triggers in TDOC-07; templates, delivery preferences, retry and idempotency in TDOC-09. |
| §16.1 Notification events | TDOC-07 §15 | Retain | Report receipt where permitted, decisions, restrictions, appeals and moderator alerts. |
| §16.2 Delivery reliability | TDOC-09 | Cross-reference | Transactional outbox, retry, dead-letter and delivery-state semantics. |
| §17 Audit and event integrity | TDOC-07 §18; TDOC-03/02 | Retain/cross-reference | Append-only audit, actor, target, timestamp, reason, outcome and tamper-evidence; physical audit schema owned by TDOC-02, global audit policy TDOC-03. |
| §18 Logical data model responsibilities | TDOC-07 §17; TDOC-02 | Retain/cross-reference | Reports, cases, evidence, actions, restrictions, appeals and links to interactions; no duplicate physical schema. |
| §19 API and transaction requirements | TDOC-07 §18; TDOC-12 | Split | Domain operation invariants and atomicity in TDOC-07; endpoint contracts in TDOC-12. |
| §20 Failure, concurrency and recovery | TDOC-07 §18 | Retain | Idempotent decisions, concurrency-safe claims, safe retry and no partial enforcement; job mechanics TDOC-09/14. |
| §21 Acceptance criteria | TDOC-07 §19 | Retain and merge interaction criteria | All report, case, action, restriction, appeal, privacy and reliability tests; add comments/reactions/blocking/mentions criteria from current TDOC-08. |
| §22 Open items before implementation | TDOC-07 §19 | Retain | Keep all open items with owner and status; add interaction policy questions. |
| §23 Phase boundary and dependencies | TDOC-07 §19 | Retain | Later product-domain work; M1 Foundation only under OD-08. |
| §24 Source references | TDOC-07 §20 | Update | Add current TDOC-08 as preserved source, PRD COMM requirements and canonical cross-references; remove stale numeric references only after normalization. |

## 5. Current TDOC-08 section-by-section disposition

| Current source section | Canonical target | Action | Required preservation |
|---|---|---|---|
| §1 Purpose and scope | TDOC-07 §§1, 4–8 | Merge | Content-centered discussions, comments/replies, reactions, mentions, blocks, visibility, spam/abuse and integrations. |
| §1.1 In scope | TDOC-07 §§4–8 | Retain | Discussions on TOPIC/CONNECTION/WHAT_IF, Community Ideas where supported, three-level replies, three reactions, mentions, blocks and moderation integration. |
| §1.2 Out of scope | TDOC-07 §1 | Retain | No DMs/private chat, user-uploaded media/stickers/GIFs, extra reactions, live rooms, raw activity reputation or autonomous serious sanctions. Preserve links/references/formulas with safe validation. |
| §2 Governing requirements and precedence | TDOC-07 §2 | Merge | COMM-001/002/003/005/010/012/014/015 and CR-016/017/018/019/029/030/031/033; OD-02/03/08. |
| §2.1 PRD Section 06 — Community | TDOC-07 §2 | Retain | Exact requirement mapping for discussions, comments, reactions, report targets, abuse, notifications, privacy and acceptance. |
| §2.2 Cross-document authority | TDOC-07 §2 | Merge | TDOC-07 moderation; TDOC-04 editorial; TDOC-05 content identity/version; TDOC-03 permissions; TDOC-02 schema; TDOC-09 notifications. |
| §3 Core domain model and invariants | TDOC-07 §§2, 4–8 | Merge | Stable content-centered discussion; one comment author/ID; parent-child consistency; one active reaction; reactions not truth; blocks do not bypass safety; no client-trusted identity/status. |
| §3.1 Content-centered discussion | TDOC-07 §4 | Retain | One canonical content identity; no parallel Topic/Connection/What If comment subsystems; optional exact version context. |
| §3.2 Invariants | TDOC-07 §§4–8 | Retain | All 12 invariants including authorization, visibility, notification and data separation. |
| §3.3 Independent state dimensions | TDOC-07 §2 | Merge | Comment lifecycle, moderation visibility, parent editorial/version state, account status, restrictions, blocks, reactions and notification delivery remain distinct. |
| §4 Comment and reply model | TDOC-07 §4 | Retain | Root comments, threaded replies, body format, preview and sorting. |
| §4.1 Root comments | TDOC-07 §4 | Retain | Stable ID, parent content, author, body, server time, edit history, visibility, optional version context and moderation linkage. |
| §4.2 Threaded replies | TDOC-07 §4 | Retain | Parent-derived discussion, same-content constraint, maximum depth of three levels; preserve as technical interpretation pending UX confirmation. |
| §4.3 Comment body format | TDOC-07 §5 | Retain | Plain text, safe hyperlinks, references, math; sanitize markup; no arbitrary HTML/JS/iframes; SSRF controls for any future link fetching. |
| §4.4 Preview before publication | TDOC-07 §5 | Retain | Preview is client-only; server revalidates on submit. |
| §4.5 Sorting | TDOC-07 §4 | Retain | MOST_RELEVANT, NEWEST, OLDEST; deterministic pagination; no raw-reaction-only relevance score. |
| §5 Comment editing and deletion | TDOC-07 §5 | Retain | Ownership and permission checks, optimistic concurrency, Edited label, history, soft-delete/tombstone and distinction from moderation removal. |
| §5.1 Editing own comments | TDOC-07 §5 | Retain | Preserve author/ID; update edit metadata; do not rewrite evidence/report history; edit window remains open. |
| §5.2 Deleting own comments | TDOC-07 §5 | Retain | Soft-delete recommendation, stable references, no public body, no cascading damage, retention/legal policy open. |
| §5.3 Moderation removal is not user deletion | TDOC-07 §11 | Merge | HIDDEN/REMOVED moderation action belongs to moderation state machine; not author deletion. |
| §6 Reactions | TDOC-07 §6 | Retain | Exactly three reaction types, eligible target types, one active reaction, change/remove, anti-manipulation and fairness. |
| §6.1 MVP reaction vocabulary | TDOC-07 §6 | Retain | INSIGHTFUL, INTERESTING, THOUGHT_PROVOKING only. |
| §6.2 Eligible targets | TDOC-07 §6 | Retain | Eligible visible comment/reply or supported content item; typed target validation. |
| §6.3 One active reaction per user and target | TDOC-07 §6 | Retain | Unique transactional guarantee, idempotent change/remove and no duplicate active rows. |
| §6.4 Ranking and integrity | TDOC-07 §6 / TDOC-08 | Split | Anti-manipulation and no Pro advantage remain TDOC-07; discovery/recommendation ranking algorithms belong to canonical TDOC-08 Search & Recommendations. |
| §7 User mentions | TDOC-07 §7 | Retain | Stable user ID resolution, eligibility, no private-field leakage, block-aware mention handling and notification event. |
| §7.1 Recognition | TDOC-07 §7 | Retain | @username suggestions and server-side resolution; self-mention policy open. |
| §7.2 Mention privacy and blocking | TDOC-07 §§7–8 | Retain | Block-aware mention behavior; no email, moderation history or private profile disclosure. |
| §7.3 Notification behavior | TDOC-09; TDOC-07 trigger | Split | Mention trigger and recipient eligibility in TDOC-07; delivery/template/preferences in TDOC-09. |
| §8 User blocking and interaction visibility | TDOC-07 §8 | Retain | Block relationship, interaction effects, unblock, precedence with moderation and safety. |
| §8.1 Block relationship | TDOC-07 §8 | Retain | Directed user-to-user relationship; no block-as-moderation-suspension. |
| §8.2 Recommended interaction effects | TDOC-07 §8 | Retain as proposed | Preserve effects but label policy/UX choices requiring confirmation; no silent assumptions. |
| §8.3 Unblocking | TDOC-07 §8 | Retain | Authorized reversal and history/visibility behavior. |
| §8.4 Block and moderation precedence | TDOC-07 §8 | Retain | Block cannot conceal or obstruct legitimate moderation/reporting/legal process. |
| §9 Visibility and eligibility evaluation | TDOC-07 §8 | Retain | Public discussion reads, write eligibility, parent visibility, account status, restrictions, block and moderation checks. |
| §9.1 Public discussion reads | TDOC-07 §8 | Retain | No visibility through API, search, cache, notification or guessed IDs when hidden/removed. |
| §9.2 Write eligibility | TDOC-07 §8 | Retain | Server checks identity, account state, permissions, restrictions, block state and parent content eligibility. |
| §9.3 Search, cache and notification consistency | TDOC-07 §15; TDOC-08; TDOC-09 | Split | Visibility event contract in TDOC-07; search/cache indexing in canonical TDOC-08; notification delivery in TDOC-09. |
| §10 Spam, abuse and automation controls | TDOC-07 §13 | Merge | Rate limits, duplicates, suspicious links, automation and layered controls across reports/comments/reactions/mentions. |
| §10.1 Required controls | TDOC-07 §13 | Retain | Rate limits, duplicate detection, suspicious automation and link controls. |
| §10.2 Layered enforcement | TDOC-07 §13 | Retain | Progressive friction, review and human decision boundaries; no automatic serious sanctions. |
| §10.3 Duplicate detection | TDOC-07 §13 | Retain | Detect duplicate comments/reports/reactions while avoiding false positives; no automatic guilt. |
| §10.4 Suspicious links | TDOC-07 §13 | Retain | Safe link validation and abuse review; link-preview fetching remains separate SSRF-reviewed capability. |
| §10.5 Automated systems | TDOC-07 §13 | Retain | AI/detection may assist flagging; human review for serious enforcement. |
| §11 Permissions and authorization | TDOC-03; TDOC-07 references | Cross-reference | Canonical permission definitions stay in TDOC-03; community-specific operation mapping remains in TDOC-07. |
| §11.1 Authorization requirements | TDOC-07 §14 | Retain | Server-side checks for every read/write, ownership, state and visibility. |
| §11.2 RLS responsibilities | TDOC-03 / TDOC-02 | Cross-reference | RLS and physical policy design owned by TDOC-03/02; TDOC-07 states access requirements. |
| §12 Notifications and event contracts | TDOC-07 §15 / TDOC-09 | Split | Comment/reply/reaction/mention event definitions in TDOC-07; templates, channels, preferences, delivery/retry in TDOC-09. |
| §12.1 Community event types | TDOC-07 §15 | Retain | All supported community interaction event triggers. |
| §12.2 Event creation | TDOC-07 §15 | Retain | Event created only after successful authorized state change; sanitized payload. |
| §12.3 Transactional behavior | TDOC-07 §18; TDOC-09 | Retain/cross-reference | Domain mutation and outbox record atomic; notification failure does not roll back interaction. |
| §13 Logical data requirements | TDOC-07 §17; TDOC-02 | Split | Comments, replies, reactions, mentions and blocks logical entities to TDOC-07; physical schema to TDOC-02. |
| §13.1 Candidate relationships | TDOC-07 §17 | Retain | Preserve candidate entity/relationship inventory and avoid duplicate content identity model. |
| §13.2 Physical design constraints | TDOC-02 | Cross-reference | FK, unique constraints, indexes, RLS and delete behavior owned by TDOC-02. |
| §14 API behavior and transaction boundaries | TDOC-07 §18; TDOC-12 | Split | Atomicity/idempotency/domain invariants to TDOC-07; endpoint contracts to TDOC-12. |
| §14.1 Atomicity | TDOC-07 §18 | Retain | Comment/reaction/block operations and outbox event transactional requirements. |
| §14.2 Idempotency and concurrency | TDOC-07 §18 | Retain | Duplicate requests, concurrent reaction changes, stale edits and pagination safety. |
| §15 Privacy, data minimization and retention | TDOC-07 §16; TDOC-10 | Split | Public/private access and data minimization in TDOC-07; retention/deletion periods and legal holds in TDOC-10. |
| §16 Observability and operational requirements | TDOC-07 §18; TDOC-11/13 | Split | Sanitized logs and operational signals in TDOC-07; dashboards and test reporting elsewhere. |
| §17 Failure handling and recovery | TDOC-07 §18; TDOC-09 | Split | Domain consistency/idempotency in TDOC-07; job retry and delivery recovery in TDOC-09. |
| §18 Acceptance criteria | TDOC-07 §19 | Retain and merge | All functional, security/privacy, reliability/integrity tests for comments, reactions, mentions, blocks and moderation. |
| §19 Open decisions and dependencies | TDOC-07 §19 | Retain | All interaction policy, block behavior, sorting, thread-depth interpretation, deletion/tombstone, link and reaction decisions remain explicit. |
| §20 Cross-document reconciliation checklist | TDOC-07 §19 | Retain and update | Check against canonical TDOC-02/03/04/05/09/10/12/13 and PRD Section 06. |
| §21 Source documents | TDOC-07 §20 | Update | Preserve current TDOC-08 as source; canonical TDOC-07 will absorb it; canonical TDOC-08 is separately Search & Recommendations. |

## 6. PRD Section 06 COMM-001–COMM-015 traceability

| Requirement | Canonical destination | Required coverage / routing |
|---|---|---|
| COMM-001 Community Structure & Philosophy | TDOC-07 + later event/challenge specs | Content-centered Topic/Connection/What If discussions and Community Ideas supported; challenges/events route to dedicated event/engagement specification, not moderation state machine. Private messaging/open chat remain excluded from MVP. |
| COMM-002 Comments & Threaded Discussions | TDOC-07 | Create/reply/edit/delete, links/references/formulas, preview, Edited label, author/time/actions, sort choices and max three-level thread depth. |
| COMM-003 Reactions & Community Engagement | TDOC-07 | Three reaction types, one active reaction per user/target, change/remove/counts, notifications, anti-manipulation, no Pro advantage and no raw-count-only ranking. |
| COMM-004 Community Guidelines & Rules | TDOC-07 | All prohibited behavior categories, scientific discussion integrity, respectful disagreement, equal Basic/Pro treatment. |
| COMM-005 Reporting & User Complaints | TDOC-07 | All target types/categories, Report ID, details, target reference, statuses, confidentiality, no guilt by report volume. |
| COMM-006 Moderation Center | TDOC-07 + TDOC-11 | Moderation metrics/filters, report detail access, actions and audit in TDOC-07; Owner Control Center interface in TDOC-11. No fabricated metrics. |
| COMM-007 Moderation Actions & Restrictions | TDOC-07 + TDOC-03 | Warnings, progression guideline, scoped restrictions, account suspension/ban via OD-03, action records, notification, equal treatment and Owner oversight. |
| COMM-008 Appeals & Dispute Resolution | TDOC-07 | Appealable targets, Appeal ID, statuses, independent review, Owner escalation, no automatic stay, reasoned decision and audit. |
| COMM-009 Community Reputation & Participation | Later reputation/recognition specification; TDOC-07 supplies safety/anti-manipulation boundaries | Meaningful contribution rather than volume; fairness, no Pro advantage, no raw reaction/comment count reputation, appeals correct moderation errors. Public badges/awards route to profile/recognition specs. |
| COMM-010 Spam, Abuse & Safety Protection | TDOC-07 | Rate limits, duplicates, suspicious automation/links, activity monitoring, report manipulation, fake engagement, repeated abuse, block/unblock and human review. |
| COMM-011 Community Events & Activities | Dedicated event/challenge specification; TDOC-11 for Owner tools; TDOC-09 notifications | Asynchronous challenges/events, participation/submissions/results, Owner event management, UTC/IANA timezone behavior and rewards integration. Do not silently omit; do not implement within moderation state machine. |
| COMM-012 Community Notifications & Updates | TDOC-07 event triggers + TDOC-09 delivery | Replies, reactions, mentions, challenges/events, accepted/rejected contributions, awards, moderation and appeal events; in-app/email MVP; preferences; essential security/account/billing notices protected. |
| COMM-013 Owner & Moderator Controls | TDOC-07 + TDOC-11 + TDOC-03 | Owner/Moderator permission boundaries, audit and oversight in TDOC-07/03; dashboard sections and operational UI in TDOC-11; Moderator no Finance/unrestricted Owner access. |
| COMM-014 Community Privacy & Permissions | TDOC-07 + TDOC-03 + TDOC-10 | Public/private data, blocking, visibility, private reports/appeals, RLS/server authorization, data export/deletion and retention. |
| COMM-015 Community Acceptance Criteria | TDOC-07 + TDOC-13 | Functional, security, UX, test and release evidence; TDOC-07 domain acceptance, TDOC-13 cross-platform testing strategy and sign-off. |

## 7. Mandatory invariants to preserve

1. **No parallel content model:** all discussion parents reference the stable canonical content identity from TDOC-05.
2. **Three content types:** TOPIC, CONNECTION, WHAT_IF; no extra content types introduced by Community features.
3. **Separate state dimensions:** comment lifecycle, moderation visibility, report, case, action, restriction, appeal, editorial state, account_status, role, block and notification delivery remain distinct.
4. **Report is allegation, not proof:** report count never establishes guilt or triggers automatic sanction.
5. **Reporter confidentiality:** reporter identity/details never leak to reported users, public APIs or ordinary notifications; staff access is least-privilege and audited.
6. **Comment ownership:** server verifies author and parent; client-supplied IDs/roles/statuses are untrusted.
7. **Thread integrity:** replies remain within same content discussion; maximum depth three levels is server-enforced, subject to final UX interpretation.
8. **Safe rendering:** no arbitrary executable HTML/JS/iframes; links and formulas are validated and safely rendered.
9. **Deletion vs moderation:** user deletion, moderation hide/remove and editorial unpublish are separate actions with separate histories.
10. **Reaction integrity:** exactly three MVP types; one active reaction per user/target; idempotent change/remove; reactions are not proof of correctness.
11. **Fairness:** Basic/Pro tier does not grant moderation, reaction, reputation or ranking advantage.
12. **Mention privacy:** stable identity resolution; no private profile data leakage; block policy checked before notification.
13. **Block is not ban:** user blocking is a personal interaction preference; it does not bypass reports, moderation, legal or safety workflows.
14. **Account sanctions use OD-03:** suspension is SUSPENDED, permanent ban is BANNED; no competing account status enum.
15. **Human review:** AI may assist detection/triage but cannot independently impose serious sanctions or permanent bans.
16. **Independent appeals:** original decision-maker cannot be final reviewer of own decision; permanent-ban appeals receive Owner review.
17. **No automatic stay:** appeal submission does not itself suspend an existing restriction.
18. **Moderation/editorial independence:** moderation hide does not rewrite editorial approval; editorial publish cannot clear active moderation hold.
19. **Append-only decision history:** reversals/corrections append new events; original decisions are not erased.
20. **UTC-first:** authoritative timestamps are server-generated UTC instants; local time is display only.
21. **RLS + server authorization:** both layers enforce access; frontend visibility is not a security boundary.
22. **Transactional reliability:** domain writes and outbox events commit atomically; notification delivery failure does not roll back the domain action.
23. **Idempotency/concurrency:** duplicate reports, comments, reactions and moderation decisions cannot corrupt state or create duplicate active records.
24. **Retention ownership:** TDOC-07 defines data sensitivity/access and evidence requirements; TDOC-10 defines retention/deletion/legal-hold execution.
25. **Canonical numbering:** current TDOC-08 interaction draft is not canonical TDOC-08; it is merged into canonical TDOC-07. Canonical TDOC-08 remains Search & Recommendations.
26. **M1 boundary:** Community interaction/moderation are later product modules; OD-08 keeps M1 Foundation only.

## 8. Open issues and ownership

| ID | Open issue | Owner / resolution |
|---|---|---|
| M07-01 | Guest reporting allowed or authenticated users only? | Product/abuse policy; PRD wording does not settle guest submission. |
| M07-02 | Exact report reopen policy after CLOSED. | Moderation governance; preserve prior history. |
| M07-03 | Case state machine and escalation thresholds. | Owner approval; proposed internal states are not approved. |
| M07-04 | Exact triage priority, response SLAs and escalation times. | Owner operational policy; no invented deadlines. |
| M07-05 | Exact restriction overlap/precedence and restriction persistence model. | TDOC-02 + TDOC-03 + moderation policy. |
| M07-06 | Who may apply each restriction and when Owner approval is required. | TDOC-03 permission mapping and Owner governance. |
| M07-07 | Exact appeal deadlines, temporary stays and reopened appeal policy. | Owner policy; no deadline assumed. |
| M07-08 | Reporter privacy exception handling for legal/safety requests. | Qualified legal/privacy review; access always audited. |
| M07-09 | Retention of reports, evidence, moderation notes, appeals and deleted comments. | TDOC-10 + legal review. |
| M07-10 | User block effects on existing public threads and third-party visibility. | Product UX/policy; keep safety/moderation precedence. |
| M07-11 | Whether blocked users' mention text is rejected or visible without notification. | Product UX/policy; no notification bypass. |
| M07-12 | Comment edit window, edit-count cap and post-report editing restrictions. | Product policy; preserve evidence snapshots. |
| M07-13 | Comment tombstone display and descendant behavior after deletion/removal. | UX/privacy review; no destructive cascade. |
| M07-14 | Thread-depth interpretation and reply eligibility under hidden/removed parents. | Confirm PRD COMM-002 UX semantics before implementation. |
| M07-15 | MOST_RELEVANT scoring inputs and anti-manipulation policy. | Canonical TDOC-08 Search & Recommendations; not raw reaction count alone. |
| M07-16 | Exact spam/duplicate/link risk thresholds and false-positive appeal path. | Security/abuse testing; no automated serious sanction. |
| M07-17 | Exact permission codes for comments, reactions, mentions, blocks, reports and moderator actions. | TDOC-03; domain mapping in TDOC-07. |
| M07-18 | Notification triggers, preferences and deduplication identifiers. | TDOC-09; TDOC-07 supplies event semantics. |
| M07-19 | Community reputation/badges/awards scoring and display. | Separate recognition/profile specs; fairness rules remain mandatory. |
| M07-20 | Challenges/events lifecycle, timezone and rewards. | Dedicated event/challenge spec, TDOC-09 and Owner tooling TDOC-11. |
| M07-21 | Exact Moderation Center/dashboard views and metrics. | TDOC-11; all metrics must derive from real records. |
| M07-22 | Minor-safety reporting, escalation and jurisdiction requirements. | TDOC-10 and qualified legal review. |
| M07-23 | API contracts and typed target payloads. | TDOC-12 after domain model is stable. |
| M07-24 | Physical FK/delete behavior, unique constraints and RLS policy matrix. | TDOC-02/03; test plan TDOC-13. |

## 9. Consolidation sequence

1. Preserve current TDOC-07 and TDOC-08 unchanged.
2. Assemble one canonical TDOC-07 with separate interaction, moderation, appeal and shared safety domains.
3. Transfer all comment/reply/reaction/mention/block/visibility requirements from current TDOC-08 without changing their domain semantics.
4. Transfer all report/case/evidence/action/restriction/appeal requirements from current TDOC-07.
5. Reconcile COMM-001–COMM-015 against §6; route events, reputation, awards, analytics and dashboard UI to their true canonical owners, with no orphan requirements.
6. Replace role/permission definitions with references to TDOC-03; retain only domain-specific permission requirements.
7. Replace logical/physical schema duplication with a clear TDOC-02 contract.
8. Route notification delivery to TDOC-09, retention/deletion to TDOC-10, dashboard UI to TDOC-11, APIs to TDOC-12, testing to TDOC-13 and search/ranking to canonical TDOC-08.
9. Run a requirement coverage check, state-dimension check, internal-link check and security/privacy review.
10. Only after canonical TDOC-07 is complete and verified should filenames/IDs be normalized. Do not delete or rename either source draft before traceability is complete.

## 10. Completion criteria

- Every section of current TDOC-07 and current TDOC-08 has a disposition in §§4–5.
- Every COMM-001–COMM-015 requirement has an explicit destination in §6.
- Comments, reactions, mentions, blocks, reports, cases, actions, restrictions and appeals retain separate domain semantics.
- OD-03 account statuses and TDOC-03 permissions remain canonical.
- Moderation, editorial, visibility and account states remain independent.
- Current TDOC-08 is explicitly mapped into canonical TDOC-07; canonical TDOC-08 remains Search & Recommendations.
- Events, reputation, awards, analytics and dashboard UX are routed to appropriate future documents rather than dropped.
- All unresolved policy/technical issues remain visible in §8.
- The canonical document remains DRAFT until its phase-specific approval.
- No implementation authorization or M1 scope expansion is implied.

**END — M1 TDOC-07 COMMUNITY INTERACTION, MODERATION & APPEALS MERGE MAP**
