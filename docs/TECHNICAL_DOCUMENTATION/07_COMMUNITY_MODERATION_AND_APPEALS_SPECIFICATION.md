# TDOC-07 — Community Moderation & Appeals Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-07  
**Version:** Working Draft 0.1  
**Status:** SOURCE DRAFT — NOT AUTHORITATIVE. Kept for history; use canonical TDOC-07.  
**Workstream:** AR-06 — Community Moderation, Enforcement & Appeals  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; PRD Sections 02, 03, 06, 10 and 11; TDOC-02; TDOC-03; TDOC-04; TDOC-05; TDOC-06; Owner Decisions OD-01–OD-08

---

## 1. Purpose and scope

This document specifies the moderation domain for WHAT IF LAB:
- user reports and complaints;
- moderation cases and evidence records;
- triage, assignment, investigation and resolution;
- content hiding/removal and user restrictions;
- warning, temporary restriction, suspension and permanent-ban workflows;
- user notifications and confidential handling;
- appeals, independent review and reversal;
- abuse/report-manipulation controls;
- moderator permissions, Owner oversight and auditability;
- integration with editorial workflow, account lifecycle, notifications and data retention.

The design is a logical specification. It does not create migrations, configure Supabase, deploy RLS, implement automated moderation, or authorize production changes.

## 2. Governing requirements and precedence

### 2.1 PRD Section 06 — Community & Moderation

This document implements the intent of:
- COMM-004: Community Guidelines and prohibited behavior.
- COMM-005: report targets, categories, unique Report IDs, confidentiality and report statuses.
- COMM-006: Moderation Center, metrics, filters, moderator actions and audit.
- COMM-007: disciplinary progression, restriction types, reason/evidence/actor/timestamps and user notification.
- COMM-008: appeal targets, Appeal IDs, workflow, independent review and Owner oversight.
- COMM-010: rate limits, duplicate detection, suspicious automation, report manipulation and user protection.
- COMM-012: moderation and appeal notifications.
- COMM-013: Owner and Moderator controls.
- COMM-014: privacy, blocking, confidential records and RLS.
- COMM-015: functional, security and release acceptance.

### 2.2 Cross-document authority

- CR-006: editorial and moderation workflows remain independent.
- CR-029: topic-centered Community and separate moderation cases/actions.
- CR-031: append-only, tamper-evident audit architecture.
- CR-030/CR-035: Transactional Outbox and PostgreSQL job queue with retries and dead-letter handling.
- CR-033: UTC-first timestamps and exact event ordering.
- OD-03: one canonical account_status enum; moderation restrictions do not create competing account-status enums.
- TDOC-03: canonical roles and permission identifiers govern access.
- TDOC-04: account suspension, ban, restoration and deletion lifecycle.
- TDOC-05: stable content identity and immutable versions.
- TDOC-06: editorial and moderation state dimensions remain separate.

If a technical proposal in this document conflicts with an approved PRD requirement or CR decision, the higher-authority requirement prevails and the conflict must be recorded for reconciliation.

## 3. Domain separation and core invariants

### 3.1 Separate domain objects

The system must distinguish:

| Object | Purpose |
|---|---|
| Report | A user's confidential allegation/complaint about a target. |
| Moderation case | A staff investigation record that may aggregate one or more reports or originate from a trusted internal signal. |
| Evidence record | A protected reference to relevant content, metadata or reviewer-supplied material. |
| Moderation action | A recorded enforcement or protective action. |
| Restriction | A time-bounded or continuing limitation on specified capabilities. |
| Appeal | A user's challenge to a specific moderation decision. |
| Audit event | Append-only record of sensitive actions and state transitions. |

A report is not proof of a violation. A moderation case is not itself a sanction. A moderation action does not automatically change editorial approval. An appeal is not automatically a reversal or stay.

### 3.2 State dimensions remain independent

Do not overload one generic status field with:
- report status;
- case workflow status;
- moderation action status;
- restriction state;
- appeal status;
- content editorial status;
- content visibility;
- account_status;
- role membership or subscription entitlement.

A published content item may be hidden by a moderation action while its editorial state remains PUBLISHED. A user's account may be ACTIVE while a capability-specific restriction applies. Account suspension and permanent ban use the canonical OD-03 account_status transitions, not a new account status enum.

### 3.3 Non-negotiable invariants

- Report volume alone never establishes guilt or triggers a sanction.
- Reporters' identities and report details are confidential and are not disclosed to reported users.
- Basic and Pro users receive equal moderation treatment.
- Moderation actions require an authorized human decision where required by PRD; AI cannot independently impose serious discipline or permanent bans.
- Every significant action is reasoned, attributable, timestamped and audited.
- Moderators cannot decide appeals against their own decisions as the final reviewer.
- Permanent-ban appeals receive Owner review.
- An appeal does not automatically suspend an existing restriction.
- Only authorized users can view confidential report, case, evidence and appeal data.
- Editorial publication/approval and moderation enforcement remain independent.
- All protected operations fail closed when identity, permission, scope or policy state cannot be verified.

## 4. Community Guidelines and report taxonomy

### 4.1 Guideline categories

The moderation system must support the Community Guidelines in PRD Section 06, including:
- harassment, bullying, insults and targeted abuse;
- hate speech and discrimination;
- spam, scams and deceptive promotions;
- deliberately presenting false information as established fact;
- copyright infringement;
- threats, violence promotion and encouragement of harmful activity;
- unauthorized disclosure of personal information;
- inappropriate or sexual content;
- manipulation of engagement, reporting or platform systems.

Scientific discussion must distinguish established facts, hypotheses, inferences and speculation. Respectful disagreement and criticism of ideas/evidence must remain possible.

### 4.2 Report targets

A report may reference:
- TOPIC, CONNECTION or WHAT_IF content;
- comments and replies;
- user profiles;
- Community contributions;
- spam or suspicious activity.

The target reference must use a typed target model and stable identifiers. For content, use the stable content identity and, where relevant, the exact content version. For comments or profiles, use their own stable identifiers. A report must not copy a full private record into an unrestricted report payload.

### 4.3 Canonical report categories

Use the PRD category set:
- `HARASSMENT`
- `HATE_OR_DISCRIMINATION`
- `SPAM`
- `MISINFORMATION`
- `COPYRIGHT_VIOLATION`
- `INAPPROPRIATE_CONTENT`
- `PRIVACY_VIOLATION`
- `THREATS_OR_HARM`
- `OTHER`

Display labels may be localized; persisted identifiers remain stable. The category is a routing hint, not a finding that a violation occurred.

## 5. Report submission and lifecycle

### 5.1 Submission requirements

A valid report submission must:
1. Authenticate the reporter where the product requires an account; any guest-reporting capability must be explicitly confirmed against product policy before implementation.
2. Validate the target type and target identifier.
3. Require one canonical report category.
4. Accept optional explanatory details with length and abuse controls.
5. Record the target reference and a server-generated unique Report ID.
6. Record server timestamp in UTC.
7. Apply rate limits and duplicate/report-abuse controls.
8. Return a neutral confirmation that the report was received.

The reported user must not be told who submitted the report. The system must not reveal whether another person has also reported the same target.

### 5.2 Canonical report statuses

The PRD defines these report statuses. Persisted identifiers are proposed as follows:

| Status | Meaning |
|---|---|
| `SUBMITTED` | Report received and awaiting triage. |
| `UNDER_REVIEW` | Report is being assessed by an authorized reviewer. |
| `ACTION_TAKEN` | A moderation action was recorded in response. |
| `NO_VIOLATION_FOUND` | Review found insufficient basis for enforcement. |
| `CLOSED` | Report handling is complete. |

The report status describes the report's handling, not the full investigation state or the reported user's guilt.

### 5.3 Allowed report transitions

| From | To | Trigger / guard |
|---|---|---|
| — | SUBMITTED | Valid report accepted by server. |
| SUBMITTED | UNDER_REVIEW | Authorized moderator claims/assigns report. |
| UNDER_REVIEW | ACTION_TAKEN | One or more linked moderation actions committed. |
| UNDER_REVIEW | NO_VIOLATION_FOUND | Reviewer records reasoned no-violation outcome. |
| ACTION_TAKEN | CLOSED | Required action and user-notification workflow recorded; report handling complete. |
| NO_VIOLATION_FOUND | CLOSED | Review outcome recorded and report closed. |

Reopening a closed report must not overwrite its prior history. If policy permits reopening, create a new review event or linked follow-up case with an explicit reason. The exact reopen permission is an open item.

A report may be merged as a duplicate into an existing case while retaining its own Report ID and confidential reporter record. The report's relationship to the case must remain auditable.

### 5.4 Reporter privacy

- Reporter identity is visible only to explicitly authorized moderation personnel with a legitimate need.
- Reported users, ordinary users, public APIs, analytics dashboards and notification payloads must not expose reporter identity.
- Reporter-provided details are confidential and must be protected from access through guessed IDs or broad list endpoints.
- Moderator access to reporter identity is itself auditable.
- Notifications to the reported user describe the decision and relevant rule, not the reporter or confidential internal notes.
- Reporters receive only the status/outcome information permitted by product policy; they do not receive confidential sanctions or another user's private account details.

## 6. Moderation cases and triage

### 6.1 Case creation and linking

A moderation case may be created from:
- one or more user reports;
- a moderator's direct observation;
- an authorized internal security/abuse signal;
- a properly escalated support or copyright/privacy request.

Each case has a unique Case ID, creation time, target(s), category/issue classification, priority, assigned reviewer, case workflow history and linked reports/actions/appeals.

Multiple reports about one target may be associated with one case. This aggregation must not convert report count into proof or an automatic severity score.

### 6.2 Case workflow — proposed technical model

The PRD specifies report statuses but does not define a separate case state machine. The following is a proposed internal case workflow requiring Owner confirmation before implementation:

`OPEN → TRIAGED → INVESTIGATING → RESOLVED`

Optional operational states:
- `ESCALATED` — requires higher-level or Owner review;
- `ON_HOLD` — waiting for a defined external/legal/provider dependency.

These case states are not user-facing report statuses. A case may have several reports with different report statuses.

### 6.3 Triage and priority

Moderation Center filters must include the PRD-defined views:
- New Reports;
- Under Review;
- High Priority;
- Resolved;
- No Violation Found;
- User Reports;
- Content Reports.

Priority is an operational queue attribute, not a guilt determination. Serious safety and privacy reports receive appropriate human attention. Exact response-time SLAs, priority scoring and escalation thresholds remain open until the Owner defines them.

### 6.4 Assignment and reviewer controls

- A moderator may review only cases within their assigned scope and permissions.
- Assignment and reassignment record actor, previous assignee, new assignee, timestamp and reason.
- A reviewer may not silently edit or erase submitted evidence.
- Case notes distinguish factual observations, reporter allegations, reviewer analysis and final findings.
- A reviewer must disclose conflicts of interest.
- Appeals are routed for independent review; the original decision-maker cannot be the final reviewer of their own decision.
- Serious cases and permanent-ban decisions are escalated for Owner oversight.

## 7. Evidence and decision records

### 7.1 Evidence handling

Evidence records should reference the minimum necessary material:
- target ID and relevant immutable content version;
- report details and relevant timestamps;
- permitted snapshots or metadata needed to explain the decision;
- links to related reports/cases;
- reviewer notes and decision rationale.

Do not copy unnecessary sensitive personal data into evidence. Do not expose internal evidence links through public APIs. Evidence access is scoped and audited.

### 7.2 Decision record

Every enforcement decision must include:
- unique action ID;
- case ID and linked report IDs where applicable;
- target user/content/resource;
- relevant Community rule identifier;
- action type and scope;
- reasoned findings;
- supporting evidence references;
- responsible moderator/approver;
- decision timestamp;
- start and end timestamps where time-bounded;
- appeal eligibility and submission deadline if a deadline is eventually defined;
- notification delivery reference;
- related prior/reversed action where applicable.

The system must preserve the original decision even if later corrected or reversed.

## 8. Moderation actions and restrictions

### 8.1 PRD disciplinary progression

The PRD's standard progression is a guideline, not an automatic escalation algorithm:

1. Warning.
2. 24-hour restriction.
3. 7-day restriction.
4. 30-day restriction.
5. Permanent ban.

Serious violations may justify stronger immediate action, subject to human review and required Owner oversight. The system must not automatically escalate a user merely because a numeric strike threshold was reached; exact policy thresholds are not specified in the PRD.

### 8.2 Restriction types

The PRD identifies:
- comment restriction;
- discussion restriction;
- content creation restriction;
- Community participation restriction;
- account suspension;
- permanent account ban.

A restriction record must identify its capability scope. A capability-specific restriction is not automatically an account suspension.

### 8.3 Restriction lifecycle — proposed model

For temporary capability restrictions, the proposed operational model is:
`SCHEDULED → ACTIVE → EXPIRED`

An authorized early reversal is recorded as a separate `REVOKED` event/state. The exact persisted representation is owned by TDOC-02.

Rules:
- Start/end are server-generated UTC instants.
- Expiry is evaluated at authorization time; a background worker is not the only enforcement control.
- A delayed expiry job must not extend the effective restriction.
- A revoked restriction remains in history.
- Overlapping restrictions must be resolved by a deterministic policy; the system must not accidentally remove a still-active independent restriction when one expires.
- User-facing UI must state the scope and duration clearly.

### 8.4 Account suspension and permanent ban

Account suspension and permanent ban must use the canonical OD-03 account_status values:
- temporary suspension → `SUSPENDED`;
- permanent ban → `BANNED`.

Do not create `MODERATION_SUSPENDED`, `PERMA_BANNED` or another competing account status.

Transitions must go through the TDOC-04 account lifecycle service and its safeguards. A moderator may only perform these actions if the relevant explicit permission and delegated authority allow it. Serious disciplinary decisions and permanent bans require human review and Owner oversight. A permanent ban requires Owner review/approval under the PRD governance requirements.

The system must preserve the previous account status and a full reasoned transition event. A later reversal is an explicit, audited restoration/appeal action; it is not a silent status overwrite.

### 8.5 Warning and notification

A warning is a recorded moderation action, not a new account status. It must:
- reference the relevant rule;
- provide a clear explanation;
- identify any required corrective action;
- state whether appeal is available;
- be delivered through the unified notification system.

No public warning badge or public moderation-history display is implied.

## 9. Content hide, remove and restore

### 9.1 Hide

Hiding prevents public access/discovery while preserving the underlying content and immutable versions for authorized review. It may be used as a temporary protective measure or an enforcement outcome, depending on the recorded reason and authority.

A hide action must record:
- actor and permission;
- target and exact relevant version where applicable;
- reason and rule;
- scope of visibility restriction;
- start time and review/reassessment requirement where applicable;
- related case and reports.

### 9.2 Remove

Removal is a stronger content enforcement action. It must not physically erase immutable versions, audit history or legally required records. Public access is removed according to the product's removal policy; the underlying records remain access-restricted and subject to retention rules.

The exact distinction between hide, remove, deletion request, legal takedown and archive must be finalized in the content/data-retention implementation specifications. Moderation removal must not be implemented as an unrestricted hard delete.

### 9.3 Restore

Restoration after a moderation decision requires an authorized, reasoned and audited action. It may result from:
- successful appeal;
- corrected mistaken decision;
- Owner review;
- expiry of a temporary visibility restriction where policy permits.

Restoring visibility does not change editorial approval, content origin, content type or published version. If the content was independently unpublished or archived, moderation restoration alone must not republish it.

## 10. Appeals and dispute resolution

### 10.1 Appealable decisions

Users may appeal:
- content removal;
- comment removal;
- warnings;
- temporary restrictions;
- account suspensions;
- permanent bans.

An appeal references one original moderation decision/action. It includes a unique Appeal ID, explanation and optional additional evidence. The platform must prevent users from changing the original decision reference after submission.

### 10.2 Canonical appeal statuses

The PRD defines these statuses. Proposed persisted identifiers:

| Status | Meaning |
|---|---|
| `SUBMITTED` | Appeal received. |
| `UNDER_REVIEW` | Appeal assigned and being assessed. |
| `DECISION_MADE` | Reviewer has recorded a reasoned decision. |
| `ACCEPTED` | Appeal accepted; correction/reversal workflow is authorized. |
| `REJECTED` | Appeal rejected with explanation. |
| `CLOSED` | Appeal handling complete. |

The status `DECISION_MADE` is a decision-recording stage. `ACCEPTED` or `REJECTED` is the final outcome. Do not treat acceptance as a direct database mutation of the original action.

### 10.3 Allowed appeal transitions

| From | To | Trigger / guard |
|---|---|---|
| — | SUBMITTED | Valid appeal references an eligible decision. |
| SUBMITTED | UNDER_REVIEW | Authorized independent reviewer assigned. |
| UNDER_REVIEW | DECISION_MADE | Reviewer records reasoned decision. |
| DECISION_MADE | ACCEPTED | Decision accepts the appeal and authorizes corrective action. |
| DECISION_MADE | REJECTED | Decision rejects the appeal with explanation. |
| ACCEPTED | CLOSED | Required reversal/correction workflow completed and audited. |
| REJECTED | CLOSED | Decision notification and closure recorded. |

Reopening an appeal is not defined by the PRD and remains an open policy decision. A new appeal must not be used to bypass an already-final decision without a defined eligibility rule.

### 10.4 Independent review and Owner oversight

- Appeals should be reviewed by someone other than the original decision-maker whenever possible.
- The original decision-maker must not independently make the final decision on their own action.
- Serious appeals must be escalated to the Owner.
- Permanent-ban appeals require Owner review.
- The Owner may review and overturn moderation decisions.
- Every decision includes an explanation and audit record.

### 10.5 No automatic stay

Submitting an appeal does not automatically suspend an existing restriction. The Owner or an authorized reviewer may temporarily suspend a restriction when justified. Such a stay is a separate, reasoned, time-bounded and audited action; it must not be inferred from appeal status.

### 10.6 Accepted appeal execution

Acceptance authorizes a correction workflow:
1. Verify the appeal decision and reviewer authority.
2. Identify the exact original action and all dependent active effects.
3. Record the accepted appeal outcome.
4. Reverse or correct only the applicable action(s).
5. Restore affected capabilities or content visibility only if no independent restriction remains.
6. Restore eligible account status through TDOC-04 if applicable.
7. Preserve the original action and append a reversal event.
8. Notify the user of the outcome and effective changes.
9. Close the appeal after the corrective action is confirmed.

A successful appeal against a content removal does not automatically publish a draft or override an editorial archive/unpublish decision.

## 11. Block and user protection controls

PRD Section 06 requires users to block and unblock other users, hide inappropriate discussions and protect private information.

The block feature is a user-controlled interaction preference, not a moderation sanction:
- blocking does not disclose the blocker's identity through public interfaces;
- it limits unwanted interactions according to the product's defined interaction rules;
- it does not prevent authorized safety/moderation review;
- it does not suppress legitimate reports or required service notifications;
- unblocking is an explicit user action;
- the precise behavior for comments, mentions, profiles and shared discussions remains an open UX/API dependency.

User-level hide/mute preferences must not alter global content editorial status or platform moderation status.

## 12. Abuse prevention and automation boundaries

### 12.1 Required layered controls

The platform must support:
- rate limiting for report creation and sensitive moderation endpoints;
- duplicate-content and duplicate-report detection;
- suspicious automation and link checks;
- account activity monitoring;
- report manipulation detection;
- fake engagement and repeated abuse detection;
- safe handling of untrusted text and links;
- idempotency for report/action/appeal submissions.

Rate limits must be risk-based and configurable. Exact numerical limits require abuse testing and Owner approval; this draft does not invent values.

### 12.2 Report abuse and coordinated reporting

- Multiple reports about one target may be grouped for reviewer convenience.
- Report count alone must never establish guilt, severity or sanction.
- Suspicious coordinated reporting may be flagged for human review.
- Reporters must not be punished solely because a report was not upheld.
- Repeated demonstrably abusive reporting may be reviewed under Community Guidelines, with its own evidence and due process.
- Reporters' privacy remains protected during any such review.

### 12.3 AI-assisted moderation

AI may eventually assist with classification, duplicate detection, queue prioritization or summarizing evidence. Any such output is advisory and untrusted until reviewed.

AI must not independently:
- issue serious disciplinary decisions;
- permanently ban an account;
- decide an appeal;
- expose reporter identity;
- change editorial approval or publish/unpublish content;
- convert report volume into a guilt score.

The MVP must remain operable with human moderation and deterministic rules even if AI services are unavailable.

## 13. Moderation Center and dashboards

The Owner Control Center Moderation Center must expose only data permitted by the actor's scope.

### 13.1 Required operational views

- New Reports.
- Reports Under Review.
- High Priority.
- Resolved.
- No Violation Found.
- User Reports.
- Content Reports.
- Assigned to me.
- Escalated to Owner (staff-only).

### 13.2 Required metrics

PRD metrics:
- New Reports.
- Reports Under Review.
- Resolved Reports.
- Restricted Users.

Metrics must be derived from canonical database records, with definitions and time windows documented. Do not use fabricated values in production. Dashboard aggregation must not expose reporter identities or confidential case notes.

### 13.3 Moderator activity and Owner oversight

The Owner may:
- view all reports and complaints;
- monitor moderator activity;
- review and reverse moderation decisions;
- manage restrictions and bans;
- manage Community Guidelines;
- assign, modify and revoke moderator permissions;
- inspect moderation audit logs.

Moderators may:
- review assigned reports;
- review relevant comments and Community content;
- hide/remove violating content within permission scope;
- issue authorized warnings/restrictions;
- participate in eligible independent appeal reviews;
- escalate serious cases.

Moderators must not access financial information, Pro pricing management or unrestricted Owner settings. Admin receives no implicit moderation or finance access; each permission is explicitly delegated according to TDOC-03.

## 14. Roles, permissions and sensitive action controls

### 14.1 Canonical permission identifiers

Use the exact TDOC-03 permission catalog:
- `community.report`
- `reports.view`
- `reports.manage`
- `moderation.hide_content`
- `moderation.remove_content`
- `moderation.restrict_user`
- `moderation.review_appeals`

Do not introduce duplicate permission aliases unless TDOC-03 is formally revised.

### 14.2 Default role boundaries

- OWNER: full moderation oversight, subject to sensitive-action verification and audit.
- MODERATOR: default moderation scope defined in TDOC-03; no Finance/Billing, role governance or publishing.
- ADMIN: no broad implicit permission bundle; only explicit Owner-delegated permissions.
- CONTENT_EDITOR: no moderation permissions by default.
- REGISTERED_USER: may submit reports and manage own permitted Community interactions.
- GUEST: report access only if the product explicitly enables it; no staff access.

Role membership does not override account status, resource scope, deny overrides or Owner-protection invariants. Pro subscription never grants moderation authority.

### 14.3 Sensitive actions

At minimum, require stronger verification and reasoned audit for:
- permanent ban;
- serious account suspension;
- reversal of a serious sanction;
- Owner override;
- bulk hide/remove;
- privileged permission changes;
- access to highly sensitive report/evidence data where policy classifies it as high risk.

Exact re-authentication/MFA freshness windows are governed by TDOC-03 and the security implementation threat model; do not hardcode an unsupported timeout in this document.

## 15. Privacy, minors and data retention

### 15.1 Confidentiality and data minimization

Moderation records can contain sensitive personal information. Apply:
- least-privilege access;
- RLS and server-side authorization;
- private API response schemas;
- no reporter identity in public or reported-user payloads;
- no sensitive moderation notes in analytics or general logs;
- audited staff access;
- data minimization in evidence and notifications;
- encryption and secure storage according to the platform security baseline.

### 15.2 Minor safety and jurisdiction

PRD Section 11 requires age-appropriate privacy and safety protections, strong privacy defaults, no direct messaging in the MVP, and legal review of applicable age/guardian-consent requirements in each launch jurisdiction.

This document does not set a minimum age or determine legal obligations. Those remain jurisdiction-specific legal review items. Do not collect unnecessary identity documents or age-assurance data for moderation convenience.

### 15.3 Retention and deletion

PRD Section 11 requires separate documented retention rules for account data, security logs, support tickets, user-generated content and related records. Moderation data must have an explicit retention schedule.

- Do not invent a retention period in this draft.
- Preserve records required for an active appeal, legal hold, security investigation or lawful obligation.
- Apply deletion/anonymization rules to personal data when legally permitted and required.
- Where a reporter's identity is deleted/anonymized, preserve only the minimum lawful audit information needed to maintain decision integrity.
- Retention and deletion must cover production DB, logs, backups, caches, exports and third-party processors.
- A deletion request must follow TDOC-04's 30-day cancellation lifecycle and applicable legal retention constraints.

## 16. Notifications and event processing

### 16.1 Notification events

Integrate with the unified Notification System. Supported Community events include:
- report submission confirmation to reporter;
- moderation decision notification to affected user;
- restriction start/end or change;
- appeal submission confirmation;
- appeal outcome;
- accepted appeal correction/reversal;
- relevant safety/security notice.

Notification content must not reveal reporter identity, private evidence, confidential notes or unnecessary personal data.

### 16.2 Delivery reliability

- Commit the moderation decision and outbox event transactionally.
- Deliver notifications asynchronously.
- Use idempotency keys to prevent duplicates.
- Retry transient failures with bounded retry policy and dead-letter inspection.
- Notification delivery failure must not roll back an already committed moderation decision.
- Record delivery status where supported.
- Avoid exposing sensitive details in email subject lines or lock-screen previews.

## 17. Audit and event integrity

Append-only, tamper-evident audit events must cover:
- report created, assigned, merged, status changed and closed;
- case created, assigned, reassigned, escalated and resolved;
- evidence added, accessed, redacted or restricted;
- moderation decision made;
- content hidden, removed or restored;
- warning or restriction issued, changed, expired, revoked or reversed;
- account suspended, banned or restored;
- appeal submitted, assigned, decided, accepted, rejected and closed;
- Owner override;
- reporter identity access;
- moderator permission assignment/revocation;
- bulk operation and per-target outcome.

Each event should include actor, action, target, related case/report/appeal IDs, timestamp, reason, outcome and correlation ID. Avoid storing full sensitive payloads in audit metadata; reference protected records.

## 18. Logical data model responsibilities

TDOC-02 owns the physical schema. The logical model must support, at minimum:
- reports;
- report status history;
- moderation cases;
- report-to-case relationships;
- case assignments and escalation;
- protected evidence references;
- moderation decisions/actions;
- capability restrictions;
- account-status transition references through TDOC-04;
- appeals and appeal status history;
- appeal-to-original-action relationships;
- action reversal/correction records;
- user block preferences;
- audit events;
- notification outbox events and delivery attempts.

Candidate entities and exact field definitions must be reconciled with TDOC-02 before implementation. Do not create duplicate account status, duplicate permission catalogs or an alternate content identity.

## 19. API and transaction requirements

Protected endpoints must:
- derive actor identity from verified Supabase Auth context;
- validate target and resource scope;
- call centralized authorization and account-lifecycle services;
- enforce RLS and server-side checks;
- use idempotency keys for externally retried create/action operations;
- apply optimistic concurrency or transaction locks for conflicting case/action transitions;
- write decision, state history, audit and outbox records atomically where they represent one logical operation;
- return sanitized errors without exposing private report data;
- prevent insecure direct-object-reference access by guessing IDs.

No client may set report, case, action, restriction, appeal or account status directly.

## 20. Failure, concurrency and recovery

- Concurrent moderators cannot silently overwrite each other's decisions.
- A case assignment/claim must be atomic.
- Duplicate report requests must not create duplicate records when the same idempotency key is retried.
- A report may remain SUBMITTED if case assignment fails; it must remain visible in the queue.
- Appeal acceptance and corrective action must be recoverable and idempotent.
- A failed notification must not reverse an enforcement decision.
- Restriction expiry must be enforced synchronously at authorization time even if a worker is delayed.
- A dead-lettered event must be safely inspectable and replayable only by authorized operators with audit.
- Backup/restore must preserve relationships among reports, cases, actions, appeals and audit events.
- Public visibility must fail closed if moderation state cannot be reliably evaluated.

## 21. Acceptance criteria

### Reports
- [ ] All PRD report targets and categories are supported.
- [ ] Each report receives a unique Report ID and server UTC timestamp.
- [ ] Report statuses match the PRD's five-state lifecycle.
- [ ] Reporter identity is confidential and inaccessible to reported users.
- [ ] Report volume alone cannot trigger guilt or enforcement.
- [ ] Rate limiting and abuse controls protect report endpoints.

### Moderation cases
- [ ] Reports can be triaged, assigned and linked to cases without losing individual IDs.
- [ ] Moderation Center filters and metrics use real database records.
- [ ] Evidence and internal notes are restricted and audited.
- [ ] Conflicts of interest and escalations are recorded.

### Actions and restrictions
- [ ] All action records include reason, rule, evidence, actor and timestamps.
- [ ] Capability restrictions are distinct from account suspension/ban.
- [ ] Account suspension and ban use OD-03/TDOC-04 transitions.
- [ ] Serious decisions and permanent bans receive human review and Owner oversight.
- [ ] Expiry is enforced even if background jobs are delayed.
- [ ] Basic and Pro users receive equal treatment.

### Appeals
- [ ] All PRD appeal targets and required fields are supported.
- [ ] Appeal statuses match the PRD's six-stage lifecycle.
- [ ] Original decision-maker cannot be final reviewer of own decision.
- [ ] Permanent-ban appeals receive Owner review.
- [ ] Appeal submission does not automatically suspend restrictions.
- [ ] Accepted appeals preserve original action and record a corrective reversal.
- [ ] Appeal outcome is explained and audited.

### Privacy and security
- [ ] RLS and server-side authorization are both enforced.
- [ ] Public APIs and notifications never expose reporter identity or private notes.
- [ ] Moderators cannot access Finance/Billing or unrestricted Owner settings.
- [ ] Admin permissions are explicit; no implicit broad access.
- [ ] Minor-safety and jurisdictional legal-review gates are documented.
- [ ] Retention/deletion rules cover all data copies and processors.

### Reliability
- [ ] Sensitive transitions are atomic and concurrency-safe.
- [ ] Duplicate requests are idempotent.
- [ ] Notification failures do not roll back committed decisions.
- [ ] Background-job retries and dead-letter replay are controlled and audited.
- [ ] Backup/restore tests preserve moderation relationships and audit integrity.

## 22. Open items before implementation

| ID | Open item | Required resolution |
|---|---|---|
| M-01 | Separate case workflow states and exact persisted values. | Owner approval of proposed OPEN/TRIAGED/INVESTIGATING/RESOLVED plus optional ESCALATED/ON_HOLD. |
| M-02 | Guest reporting availability. | Confirm whether unauthenticated visitors may submit reports and required anti-abuse controls. |
| M-03 | Exact numeric rate limits and duplicate windows. | Abuse testing and Owner approval; no values assumed here. |
| M-04 | Report reopening policy. | Define who may reopen and whether a new linked case is required. |
| M-05 | Case priority definitions and response-time targets. | Operational moderation policy. |
| M-06 | Exact restriction durations and progression exceptions. | Confirm PRD guideline mapping and staff decision policy. |
| M-07 | Capability restriction overlap precedence. | Define deterministic conflict behavior. |
| M-08 | Removal vs hide vs legal takedown semantics. | Align content, privacy, copyright and legal workflows. |
| M-09 | Appeal submission deadlines and eligibility for repeated appeals. | Product/legal policy; not specified by PRD. |
| M-10 | Appeal stay/suspension permission and maximum duration. | Owner governance policy. |
| M-11 | Reporter feedback and status visibility. | Notification/privacy UX policy. |
| M-12 | Moderator access to reporter identity and sensitive evidence. | Need-to-know matrix and audit policy. |
| M-13 | Retention periods for reports, evidence, case notes and appeals. | Legal/privacy review and data-retention schedule. |
| M-14 | Block behavior across comments, mentions, profile and shared discussions. | Product UX/API specification. |
| M-15 | Final moderation data entities and RLS policies. | Reconcile TDOC-02, TDOC-03 and dedicated API/RLS specs. |
| M-16 | Exact Owner approval path for permanent bans and serious sanctions. | Formal Owner governance and sensitive-action policy. |

## 23. Phase boundary and dependencies

TDOC-07 is a later-phase product-domain specification and does not expand M1 implementation scope.

Before G2 for Community/Moderation implementation:
- TDOC-02 must define final reports, cases, actions, restrictions, appeals and audit entities.
- TDOC-03 must define exact permission grants, scope and RLS policy mapping.
- TDOC-04 must own account suspension, ban, restoration and deletion transitions.
- TDOC-06 must remain the authority for editorial workflow and visibility interaction.
- Notification/API/Owner Control Center specifications must use the same status and permission definitions.
- Legal review must confirm launch-jurisdiction age, privacy, copyright and retention requirements.
- Automated tests must cover unauthorized access, reporter confidentiality, state transitions, appeal independence, concurrency, expiry and recovery.

No migrations, application code, production data changes or deployment are authorized by this draft.

## 24. Source references

- `docs/PRD/SECTION 06 — COMMUNITY & MODERATION.md` — COMM-004 through COMM-015.
- `docs/PRD/SECTION 02 — AUTHENTICATION & USER ACCOUNTS.md` — account security and lifecycle.
- `docs/PRD/SECTION 03 — USER ROLES & PERMISSIONS.md` — roles and permissions.
- `docs/PRD/SECTION 10 — OWNER CONTROL CENTER & ANALYTICS.md` — moderation oversight and dashboards.
- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` — minors, security, retention and privacy.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — CR-006, CR-029, CR-030, CR-031, CR-033 and CR-037.
- TDOC-02 — Database Schema Specification.
- TDOC-03 — Authentication & Authorization Specification.
- TDOC-04 — Account Lifecycle & Authentication Flows.
- TDOC-05 — Content Model & Versioning Specification.
- TDOC-06 — Content Lifecycle & Editorial Workflow Specification.

---

**END — TDOC-07 WORKING DRAFT 0.1**
