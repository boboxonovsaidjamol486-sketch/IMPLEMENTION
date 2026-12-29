# TDOC-09 — Notifications & Background Jobs Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-09  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** Notification Center, email delivery, preferences, templates, event processing and background jobs  
**Authority:** CR-037; PRD Sections 02, 03, 06, 08, 09, 10, 11 and 12; CR-019, CR-030, CR-031, CR-033 and CR-035; TDOC-02/03/04/07/08; OD-07 and OD-08.

---

## 1. Purpose and scope

This specification consolidates the current Notification System draft into the canonical TR-003 subject **TDOC-09 — Notifications & Background Jobs**.

It defines:
- centralized Notification Center and in-app notification behavior;
- email notifications, verified-recipient rules and delivery preferences;
- notification categories, priority classes and event catalog;
- independent channel preferences, optional email frequency and Quiet Hours;
- daily/weekly digests and Weekly Discovery delivery integration;
- notification templates, versioning and Owner controls;
- event validation, recipient resolution, notification creation and channel selection;
- PostgreSQL-backed background jobs, leases, retries, backoff, attempt history and Dead Letter Queue;
- provider-neutral email adapter, webhook verification, bounce/suppression and delivery status;
- privacy, authorization, audit, observability, failure recovery and acceptance criteria.

The notification module is a logical module in the existing modular monolith. It uses the shared Supabase PostgreSQL database, shared Transactional Outbox and shared background-job infrastructure. It is not a separate microservice in the MVP.

This is a logical specification, not implementation authorization. It does not create migrations, provider accounts, production templates, deployed workers, RLS policies or production configuration.

## 2. Governing requirements and ownership

### 2.1 Product baseline

CR-037 records the approved PRD baseline. This document covers PRD Section 08:
- 08.008 Notification Center & In-App Notifications;
- 08.009 Email Notifications & Delivery Preferences;
- 08.010 Notification Preferences & Smart Management;
- 08.011 Weekly Discovery & Editorial Digest delivery;
- 08.012 Notification Templates & Content Management;
- 08.013 Notification Delivery Infrastructure & Reliability.

It also integrates:
- PRD Section 02: verification, password/security events and session/security alerts;
- PRD Section 06: replies, reactions, mentions, moderation decisions and appeals;
- PRD Section 09: subscription, payment, failed-payment, refund and entitlement events;
- PRD Section 10: Owner delivery analytics and controls;
- PRD Section 11: privacy, security, data minimization and retention;
- CR-019: notification idempotency, retries and failure monitoring;
- CR-030: event-driven notifications, Transactional Outbox and background jobs;
- CR-031: append-only, tamper-evident audit;
- CR-033: UTC-first timestamps and event ordering;
- CR-035: PostgreSQL-based job queue with leases, retries and DLQ.

### 2.2 Canonical module ownership

| Concern | Owner |
|---|---|
| Physical notification/job schema, indexes, constraints and FK behavior | TDOC-02 |
| Roles, permissions, authorization and RLS semantics | TDOC-03 |
| Authentication/account lifecycle and security event source | TDOC-03 canonical auth/account lifecycle spec |
| Moderation decisions, restrictions, reports and appeals | TDOC-07 |
| Community interaction source events (comments, reactions, mentions) | TDOC-07 canonical Community spec |
| Search/Recommendations and Weekly Discovery selection inputs | TDOC-08 |
| Notification records, preferences, templates, delivery and background jobs | TDOC-09 |
| Billing/subscription/refund state machines and authoritative event generation | TDOC-06 Billing & Entitlements |
| Storage/media security and retention | TDOC-10 |
| Owner Control Center/dashboard UI | TDOC-11 |
| API endpoint contracts | TDOC-12 |
| Test strategy and release evidence | TDOC-13 |
| Deployment, backup, restore and recovery operations | TDOC-14 |

A notification is downstream of a source business event. TDOC-09 must never become the source of truth for the business action that caused the notification. No untrusted client may write delivery records directly.

## 3. Architecture and processing flow

### 3.1 Required sequence

The PRD-defined sequence is:

`Event → Validation → Notification Creation → Preference Check → Channel Selection → Delivery → Status Tracking`

Logical processing:
1. A source module commits its business action and shared outbox event atomically.
2. Shared outbox dispatcher publishes/schedules the event.
3. Notification consumer validates event type, schema version, source identity, idempotency and recipient eligibility.
4. Recipient resolver determines intended recipient(s) from trusted domain references.
5. Notification module creates one logical recipient-facing notification where applicable.
6. Preference resolver evaluates category, priority, channel, consent and user settings.
7. Channel planner creates in-app and/or email delivery work or suppresses optional delivery.
8. Shared background-job worker claims the delivery job under a lease.
9. Worker validates current eligibility, renders the approved template and calls the provider adapter.
10. Delivery outcome and attempt are persisted.
11. Retryable failures are retried using bounded policy; exhausted jobs enter controlled DLQ.
12. Recipient actions (read/delete/clear) update their notification presentation state without rewriting the source business event.

### 3.2 Architectural constraints

- One PostgreSQL database with logical modules.
- One shared Transactional Outbox; no second notification-specific outbox.
- Shared background jobs, job attempts and DLQ; no dedicated queue service for MVP.
- Email delivery is asynchronous; never block source transactions on email provider calls.
- Event processing, notification creation and delivery are idempotent.
- Email provider is isolated behind a provider-neutral adapter; provider selection is open.
- Timestamps are UTC-first.
- RLS and server-side authorization both apply.
- Sensitive template, preference override, provider configuration and operational actions are audited.
- Pro status does not increase notification priority or bypass required delivery rules.

### 3.3 Source event versus notification

A source event describes a domain action; a notification communicates it to a recipient. One source event may produce zero, one or multiple recipient notifications. Multiple channels for one logical notification must not create duplicate Notification Center items.

Examples:
- comment reply → Community event → recipient notification;
- payment transition → Billing event → billing notification;
- password change → security event → essential alert.

Email delivery failure does not reverse the source action.

## 4. Event catalog and domain integrations

### 4.1 Required event families

| Domain | Examples | Source authority |
|---|---|---|
| Account & Security | Welcome, verification, password reset/change, suspicious/new login, MFA/security alert | TDOC-03/Auth |
| Community | Comment reply, reaction, mention, Community update | TDOC-07 |
| Moderation | Report confirmation, moderation decision, restriction change/expiry, appeal outcome | TDOC-07 |
| Content & Discovery | Eligible editorial/discovery update, Weekly Discovery edition | TDOC-04/08 |
| Collections | Relevant Collection activity | Collection/profile module |
| Achievements | Award or nomination | Recognition/profile module |
| Subscription & Billing | Subscription confirmation, failed payment, refund confirmation, entitlement/billing notice | TDOC-06 |
| Platform operations | Required service/security notice to affected users or staff | Owner-approved event |

Each concrete event requires a stable event type, schema version, source owner, recipient rule, category, priority, preference class, allowed channels, template key, deduplication identity and retention classification. Examples in the table do not automatically authorize every channel.

### 4.2 Event envelope

A source event should include:
- stable event ID;
- event type and schema version;
- source module and source entity reference;
- actor reference where applicable;
- occurrence timestamp (UTC);
- correlation/causation ID;
- idempotency identity;
- minimal safe payload.

Do not place secrets, OTPs, reset tokens, session tokens, full payment credentials, private reporter identity or confidential moderation notes in general event payloads.

### 4.3 Community integration

Community events originate in TDOC-07. Examples: reply, reaction and valid mention.

- Actor receives no self-notification unless explicitly specified.
- Duplicate reactions/outbox deliveries do not create duplicate notifications.
- Block relationship and recipient eligibility are checked before notification creation/delivery.
- Preferences are evaluated at dispatch/send time.
- Hidden/removed/deleted comments are not exposed in previews.
- Notification processing cannot bypass moderation visibility or account restrictions.

### 4.4 Moderation integration

TDOC-07 owns moderation event meaning. Notifications must not disclose reporter identity, private evidence, confidential moderator notes or private appeal records. Staff-only operational events require staff authorization and never appear in ordinary user Notification Centers.

### 4.5 Billing integration

TDOC-06 is authoritative for payment/subscription/refund state:
- notification does not change payment status;
- failed email does not reverse payment/refund;
- failed refund notification does not mark refund failed;
- billing webhook and notification event have independent idempotency boundaries;
- messages do not expose payment credentials or unnecessary financial details.

### 4.6 Account/security integration

TDOC-03 is authoritative for account security. Notification delivery must not delay or replace security controls. Exact event definitions and mandatory channels align with the auth threat model. PENDING_VERIFICATION users receive only permitted verification/account flows.

## 5. Notification categories and priority

### 5.1 Canonical categories

| Stable identifier | User-facing category | Typical events |
|---|---|---|
| `COMMUNITY` | Community | Replies, reactions, mentions, moderation and appeals |
| `CONTENT_DISCOVERY` | Content & Discovery | Discovery/editorial updates |
| `COLLECTIONS` | Collections | Collection activity |
| `ACHIEVEMENTS` | Achievements | Awards and nominations |
| `SUBSCRIPTION_BILLING` | Subscription & Billing | Subscription, payment failure, refund |
| `ACCOUNT_SECURITY` | Account & Security | Verification and security alerts |

These stable identifiers are proposed technical values derived from PRD labels and require reconciliation with the final event catalog. Marketing is not a seventh notification category by default; marketing consent is a distinct concern.

### 5.2 Priority classes

| Priority | Examples | Preference behavior |
|---|---|---|
| `CRITICAL` | Essential security alerts | Cannot be disabled through ordinary settings; not delayed by Quiet Hours. |
| `IMPORTANT` | Billing and moderation decisions | Event-specific channel/mandatory policy; do not assume every event is mandatory on every channel. |
| `OPTIONAL` | Weekly Discovery and routine Community updates | Subject to category/channel preferences, email frequency and Quiet Hours. |

The event catalog assigns priority per event type. Category alone does not determine priority. A routine reaction is Optional; a moderation decision may be Important. A source module cannot label routine engagement Critical merely to bypass preferences. Subscription tier does not change event priority.

## 6. Notification Center and in-app behavior

### 6.1 Required capabilities

One centralized Notification Center must allow the authenticated user to:
- list own notifications;
- filter by category;
- mark one as read;
- mark all eligible notifications as read;
- delete an individual notification;
- clear eligible notifications;
- open related authorized content/destination;
- see unread navigation count, compacted as `9+` when appropriate.

The Center is private and permission-aware. Recipient identity is derived from the session, never trusted from client input.

### 6.2 Read/unread state

Read/unread is independent of delivery status:
- new in-app notification starts unread unless event policy says otherwise;
- Mark Read changes only recipient presentation state;
- Mark All Read affects only the authenticated recipient's eligible records;
- state persists across devices;
- opening behavior must be consistent across clients;
- delivery retry cannot revert read to unread;
- a distinct later source event may create a new notification even if an earlier one was read.

### 6.3 Delete and clear

Deleting/clearing a notification changes the user's presentation record, not the source business event, billing record, moderation case, audit event or provider delivery evidence.

Open policy: whether Critical/Important in-app items may be dismissed and what Clear Eligible excludes. Safe proposal: mandatory delivery cannot be disabled, but in-app presentation may be dismissible only after making the information available; required records remain retained. Final rule requires Owner/privacy review.

### 6.4 Unread count and destination

Unread count is calculated from eligible in-app records; email-only deliveries are not separate in-app items. Hidden/deleted items are excluded according to approved clear/delete policy. Counts may be cached only if reconcilable.

Destinations are typed internal references, not arbitrary URLs from clients/events. On open, re-check recipient, current content visibility, account/permission state, moderation state and target existence. Unavailable targets show a safe state without leaking private details.

## 7. Email channels and recipient eligibility

### 7.1 Supported event families

Email may support Community, Discovery, Collections, Achievements, Billing and Account/Security. The event catalog defines concrete event/channel policy.

### 7.2 Verified address

- Send only to a verified address.
- Resolve address from trusted Auth/account data, not client payload.
- Email change/verification belongs to TDOC-03.
- Re-check recipient eligibility before send.
- Avoid account enumeration through preference/delivery APIs.
- Never include passwords, OTPs, reset/recovery tokens, session tokens or provider secrets in notification payloads/logs.

### 7.3 Optional email frequency

PRD options:
- `IMMEDIATELY`;
- `DAILY_DIGEST`;
- `WEEKLY_DIGEST`;
- `DISABLED`.

These apply only to eligible Optional email. They do not suppress essential security or transactional billing events where event policy requires delivery.

Digest local delivery uses the user's configured time zone. Default delivery time and weekly day remain open.

### 7.4 Marketing unsubscribe

Marketing consent is separate from transactional/security notifications:
- unsubscribe applies to optional marketing emails;
- required security/account/transactional billing messages are not treated as marketing;
- every marketing send re-checks consent/withdrawal at send time;
- Special Pro Offers follow applicable consent/unsubscribe rules;
- stale preference caches cannot override a newer consent withdrawal.

### 7.5 Delivery statuses

PRD delivery statuses:
- `PENDING`: waiting to process;
- `PROCESSING`: worker claimed;
- `SENT`: provider accepted/handoff completed, not necessarily inbox delivery;
- `DELIVERED`: only when provider gives adequate confirmation;
- `FAILED`: terminal failure or retries exhausted;
- `CANCELLED`: intentionally cancelled before successful completion.

Provider acceptance must never be represented as proof of inbox delivery. Bounce/complaint/suppression events are processed where provider supports them; webhooks are signature-verified and idempotent.

## 8. Preferences, channels and Quiet Hours

### 8.1 Unified settings

Support:
- In-App;
- Email;
- Both;
- Disabled where permitted;
- category-level controls;
- independent channel preferences;
- email frequency;
- Quiet Hours;
- daily/weekly summaries;
- cross-device synchronization.

Protected controls must not imply a user can disable mandatory events.

### 8.2 Deterministic preference evaluation

For each candidate:
1. validate event schema/identity/recipient;
2. confirm source event is eligible and not revoked/superseded;
3. resolve category/priority from event catalog;
4. classify mandatory/transactional vs optional;
5. check account state and verified email eligibility;
6. evaluate category/channel preferences;
7. evaluate frequency/digest eligibility;
8. evaluate Quiet Hours for Optional;
9. select channel(s) or suppress optional delivery;
10. record decision and safe suppression reason.

Critical security notifications cannot be disabled through ordinary settings or delayed by Quiet Hours. Important billing/moderation rules are event-specific.

### 8.3 Independent channel combinations

For Optional events:
- In-App enabled / Email disabled → in-app only;
- In-App disabled / Email enabled → email per frequency/Quiet Hours; no in-app item unless event policy requires it;
- Both enabled → one in-app notification plus one email delivery record;
- Both disabled → suppress optional delivery and record outcome where appropriate.

Mandatory event channels follow explicit event policy; do not automatically send through every channel without a contract.

### 8.4 Quiet Hours

Quiet Hours support start, end, time zone and days of week. They apply only to Optional notifications.

- Store event times in UTC.
- Store IANA time-zone identifier, not only fixed offset.
- Evaluate local day/time with daylight-saving rules.
- Support windows crossing midnight.
- Test daylight-saving gaps/overlaps.
- Missing/invalid time zone requires explicit safe fallback; do not infer permanent location from IP.
- Time-zone change affects future scheduling, not historical timestamps.

Default Quiet Hours and fallback remain open.

### 8.5 Cross-device synchronization

Server is authoritative. Preference changes are authenticated, validated, persisted with version/concurrency control and applied across devices. Future scheduled Optional deliveries re-evaluate latest settings where feasible. Already delivered emails cannot be recalled.

## 9. Digests and Weekly Discovery

### 9.1 Digest eligibility

Daily/weekly digest may combine only events explicitly marked digest-eligible:
- Critical security events are never digested;
- transactional billing events are not silently delayed;
- Important moderation/billing events follow their event-specific policy;
- an event already included is not repeated unless recap is explicitly allowed;
- current preferences, account eligibility and target visibility are rechecked at generation/send.

### 9.2 Digest idempotency

Stable digest identity is based on recipient, digest type and period/window. Repeated worker runs/manual replay cannot send the same digest twice. A delivery ledger records event inclusion so an immediate send and digest cannot accidentally duplicate the same event.

### 9.3 Weekly Discovery edition

Weekly Discovery is a curated editorial publication, not a raw notification-event dump. TDOC-04/08/11 own selection, content quality, ordering, schedule and Owner controls. LAB Originals must pass editorial review; Community selections meet quality standards; sources and uncertainty are checked. In-app edition is a Discovery resource; optional email edition follows recipient preferences. TDOC-09 owns delivery and digest mechanics. Archive exposes only published public editions.

## 10. Templates and content management

### 10.1 Required template catalog

PRD templates:
- Welcome Email;
- Email Verification;
- Password Reset;
- Comment Replies;
- Achievement Awards;
- Special Pro Offers;
- Subscription Confirmation;
- Failed Payments;
- Refund Confirmation;
- Weekly Discovery;
- Moderation Decisions;
- Security Alerts.

Support in-app title/body/action presentation where relevant. A template is not an event; multiple event types may map to a controlled template version.

### 10.2 Dynamic variable allowlist

PRD variables:
- User Display Name;
- Notification Title;
- Message;
- Related Content;
- Action URL;
- Date and Time;
- Offer Details;
- Expiration Date.

Each template declares explicit variable names/types. Values resolve server-side from authorized records. Template authors cannot access arbitrary DB fields, secrets or untrusted raw HTML.

### 10.3 Safe rendering

- Escape dynamic text by output context.
- Sanitize permitted rich content.
- Generate internal action URLs from approved route identifiers and stable entity refs.
- Do not accept arbitrary action URLs from user-generated content/untrusted events.
- Validate external links and reject unsafe schemes.
- Prevent dynamic variables from injecting executable markup.
- Exclude one-time codes, reset tokens and sensitive account data from analytics/logging.
- Minimize sensitive details in subject lines and previews.

### 10.4 Owner controls and versioning

Owner controls: Create, Edit, Preview, Send Test Email, Activate/Deactivate and Review Version History.

These are privileged actions; exact permission identifiers are owned by TDOC-03/11 and are not invented here.

Recommended versioning:
- stable template identity;
- immutable published versions;
- edits create new draft versions;
- activation selects one approved version per event/channel/locale;
- rollback selects a prior version without erasing history;
- test sends are marked and excluded from production metrics unless separately reported;
- sensitive security/billing templates require protected review/audit;
- deactivation cannot silently drop mandatory events; safe fallback/error handling is required.

Second-person review requirement and exact fallback remain open.

### 10.5 Design and language

MVP is English-only with localization-ready architecture. Email design follows ocher/mustard-gold accents, white/cream backgrounds, Playfair Display headings, Roboto body and IBM Plex Mono metadata. Templates remain readable without images, provide plain-text alternative where supported, and do not use color alone for priority.

## 11. Background jobs and queue architecture

### 11.1 Shared PostgreSQL job system

CR-030/035 require a PostgreSQL-backed job queue foundation using shared:
- `outbox_events`;
- `background_jobs`;
- `job_attempts`;
- `dead_letter_jobs`.

No separate notification queue/outbox is created. No Kafka, Redis, managed queue vendor or microservice is required for MVP absent measured evidence and Owner approval.

### 11.2 Outbox contract

The source domain writes its business change and outbox event in the same database transaction. The dispatcher reads eligible events and publishes/schedules processing idempotently.

- Outbox event has stable ID, event type/schema version, source ref, occurrence time, payload version, correlation ID and dispatch metadata.
- Dispatch may occur more than once; consumers deduplicate by stable event identity.
- Marking an event dispatched must not imply downstream notification delivery succeeded.
- Outbox retention and cleanup follow TDOC-02/14 policy; preserve auditability.

### 11.3 Job lifecycle

The shared job system must support:
- queued/pending work;
- scheduled execution time;
- worker claim/lease;
- processing state;
- attempt count/history;
- retry schedule;
- successful completion;
- terminal failure;
- dead-letter state;
- controlled cancellation/replay.

Exact persisted enum names are TDOC-02 decisions. A worker must claim a job atomically and acquire a lease/visibility timeout so concurrent workers do not execute the same job as if exclusively owned.

### 11.4 Leases and worker safety

- Lease expiry allows safe reclaim after worker crash.
- A worker that loses its lease must not commit a stale completion.
- Lease renewal is bounded and auditable where needed.
- Duplicate execution is expected; handlers must be idempotent.
- A job's side effect and completion marker must be coordinated so a crash between provider call and DB update can be reconciled.
- No worker may hold a database transaction open across a long external provider call.

### 11.5 Job attempts and observability

Each attempt records job ID, attempt number, start/end, outcome class, safe error code/message, worker identity and correlation ID. Never record secrets, full private notification bodies or provider credentials. Preserve attempt history rather than overwriting all previous failures.

### 11.6 Dead Letter Queue

After approved retry policy exhaustion:
- preserve job and attempt history;
- record safe failure classification/correlation ID;
- prevent infinite automatic replay;
- expose only to authorized operators;
- require reason and audit for manual replay/cancel;
- re-check event validity, recipient preference, account state, consent and target visibility before replay;
- preserve idempotency identity across replay.

DLQ replay cannot bypass unsubscribe/consent state or resend an obsolete security link.

## 12. Delivery retry, backoff and ordering

### 12.1 Retry principles

Use bounded exponential backoff, with jitter where appropriate, for transient failures. Classify:
- transient provider failure;
- throttling/rate limit;
- provider outage;
- invalid/suppressed recipient;
- permanent bounce;
- auth/configuration error;
- malformed request/template;
- unknown outcome.

Retry only when safe. Permanent recipient failures are not retried indefinitely. Unknown provider timeout outcomes require idempotency/status reconciliation before another send.

### 12.2 Numeric policy

No retry count, backoff interval, max delivery age, queue concurrency or lease duration is approved in this Draft. Set these from provider contracts, measured load/latency, event criticality, duplicate-send risk, recovery requirements and Owner approval.

### 12.3 Delivery state transitions

Typical path:
`PENDING → PROCESSING → SENT → DELIVERED`.

Failure/cancel paths:
- PROCESSING → PENDING for safely rescheduled retry;
- PROCESSING → FAILED for terminal/exhausted failure;
- PENDING → CANCELLED when no longer eligible;
- PROCESSING → CANCELLED only when cancellation is confirmed before provider acceptance.

A provider webhook may arrive after SENT; reconcile without invalid state regression. Notification Center read/unread, email delivery and provider webhook states are separate.

### 12.4 Idempotency and ordering

- Each source event has stable ID/schema version.
- Same event replay does not create duplicate logical notifications for same recipient.
- Per-recipient/channel/event identity is deduplicated.
- Provider idempotency keys are used where supported; residual duplicate risk is documented where unsupported.
- Digest identity is stable per recipient/type/period.
- Source event timestamps are UTC; asynchronous completion order is not assumed to equal source order.
- Delayed old events cannot overwrite newer account/security state.
- Read state is not reverted by delivery updates.
- Provider webhooks are deduplicated and reconciled if out of order.

## 13. Provider integration, sender identity and webhooks

### 13.1 Provider-neutral adapter

Provider selection is open. Validate:
- WHAT IF LAB sender-domain eligibility;
- sender identity/domain authentication;
- SPF, DKIM and DMARC support;
- transactional mail support;
- bounce/complaint webhooks;
- delivery event semantics;
- rate limits/throughput;
- data-processing terms and privacy jurisdiction;
- support/operational status;
- cost and scale.

Do not hard-code provider-specific fields into canonical notification records without documented adapter need.

### 13.2 Sender identity

Use approved WHAT IF LAB-branded sender and verified domain. Exact From/reply-to/provider config remains open. Do not send production mail from personal developer address or unverified domain.

### 13.3 Webhook security

- Verify provider webhook signatures using documented method.
- Validate timestamp/replay protections where supported.
- Reject malformed/unauthenticated requests.
- Process provider event IDs idempotently.
- Never trust browser/client to report delivery/bounce.
- Avoid logging full payloads containing personal data/secrets.
- Restrict webhook endpoints to minimum required operations.

### 13.4 Bounce and suppression

Maintain provider suppression state where supported and reconcile with account email verification/consent. Hard bounce or complaint prevents unsafe repeated sends. Updating account contact status, prompting email change and handling critical security messages require provider/legal review.

## 14. Privacy, security and account eligibility

- Users access only their own Notification Center and preferences.
- Notification records do not expose another user's email, private profile fields, block list, moderation history or billing details.
- Previews never reveal content recipient cannot currently access.
- Client-supplied recipient ID is not proof of ownership.
- Bulk lookup/export requires explicit permission and audit.
- Exclude passwords/hashes, OTP/recovery tokens, session tokens, payment credentials, reporter identity, confidential evidence/notes and unnecessary personal data from messages/logs.
- Detailed sensitive information is accessed after authentication through an authorized destination.
- Enforce recipient ownership, RLS and server authorization; deny by default.
- Template management, test sends, delivery logs, provider metadata and queues are restricted to authorized operators.
- Service-role/elevated keys never reach browser clients.

Account eligibility:
- PENDING_VERIFICATION may receive only permitted verification/account flows.
- SUSPENDED/BANNED/DELETED_ANONYMIZED accounts do not receive ordinary Community engagement notifications unless an explicit essential/legal/security policy requires it.
- Deletion follows TDOC-03 lifecycle and TDOC-10 retention.
- Notification module creates no alternate account-status field.
- Deletion-state accounts receive security and lifecycle messages only; deleted accounts receive none (N09-12).

Marketing:
- Consent purpose/source/status/withdrawal is separately recorded as required by legal policy.
- Respect withdrawal at send time.
- Optional Community email preference is not automatically equivalent to withdrawal of all marketing consent unless final policy says so.
- Special Pro Offers follow applicable consent/unsubscribe rules.

## 15. Audit and Owner analytics

### 15.1 Audited operations

Shared append-only audit covers:
- template create/edit/activate/deactivate/rollback;
- staff test email;
- protected template access;
- privileged preference override;
- manual notification replay/cancel;
- DLQ inspection/replay;
- provider configuration change;
- bulk notification operation;
- sensitive delivery-log access;
- policy administration.

Audit includes actor, action, target, timestamp, reason/outcome and correlation ID. Do not copy full email bodies or secrets into audit metadata.

### 15.2 Required Owner metrics

PRD metrics:
- Total Notifications;
- Successful Deliveries;
- Failed Deliveries;
- Pending Queue;
- Email Bounce Rate;
- Average Delivery Time.

Metric definitions must:
- distinguish logical notifications from channel deliveries;
- distinguish SENT from DELIVERED;
- define bounce denominator/time window;
- define whether delivery time is queue delay, provider handoff or confirmed delivery;
- separate test sends from production metrics;
- aggregate by channel/category without exposing recipient-level private data.

Operational views may show queue health, retry backlog, DLQ count, provider health, failure classes and delivery latency. Recipient details/full message content are restricted and audited.

## 16. Logical data requirements

TDOC-02 owns physical schema. Logical concepts:
- `notifications`: one logical recipient-facing item, source event ref, category, priority, safe snapshot/reference and in-app state;
- `notification_preferences`: recipient category/channel/frequency settings and version;
- channel delivery record: per-notification channel state, schedule and provider reference;
- delivery attempt history;
- template identity and immutable version;
- event catalog with owner/category/priority/recipient/channel/template policy;
- digest batch/ledger with recipient/type/period/event refs/idempotency;
- marketing consent record with purpose/source/status/withdrawal;
- shared outbox, background jobs, attempts and DLQ;
- shared append-only audit logs.

Final schema must define UUIDs, source-event/recipient idempotency, one logical notification per intended recipient/event where applicable, per-channel uniqueness, provider event dedupe, digest identity, status transitions, recipient unread/category indexes, pending/retry indexes, retention/anonymization, safe FK behavior and RLS.

Prefer source references over copying full domain records. Minimal safe display snapshots require explicit retention. Provider API keys, SMTP passwords, OAuth secrets and signing secrets never belong in notification tables.

## 17. API and transaction requirements

The API specification (TDOC-12) defines routes/payloads for:
- list/filter/paginate notifications;
- mark one/all read;
- delete one/clear eligible;
- unread count;
- read/update own preferences;
- Quiet Hours and email frequency;
- marketing consent;
- staff template management/preview/test;
- authorized DLQ inspection/replay.

Preference transaction:
1. authenticate actor;
2. derive recipient from session;
3. validate category/channel/frequency;
4. enforce mandatory-event protections;
5. persist versioned preferences;
6. audit where required;
7. ensure future optional jobs re-evaluate current preference.

Notification creation: source domain writes outbox with business action; consumer creates notification/channel work idempotently. No provider call inside source transaction.

Delivery transaction: worker claims job with lease, checks current eligibility, records attempt, calls provider and persists outcome. External provider and DB cannot be one atomic transaction; idempotency/reconciliation handles uncertain outcomes.

## 18. Failure handling and recovery

- Invalid source event is quarantined/rejected with safe reason and operator alert.
- Transient notification creation failure is retried idempotently.
- Preference lookup failure never bypasses Optional preferences.
- Critical security delivery failure is recorded and invokes approved fallback/escalation; never falsely claim success.
- Provider timeout/uncertain acceptance is reconciled before resend.
- Duplicate/out-of-order webhooks are safely deduplicated/reconciled.
- Missing/invalid template prevents malformed send; only an explicitly approved safe fallback may be used for mandatory events.
- Hidden/deleted targets are rechecked at open time; unsafe previews suppressed.
- Expired worker lease permits safe reclaim with same idempotency key.
- Retry exhaustion enters shared DLQ.
- Notification failure never reverses source business event, payment/refund, moderation action, security change or publication.

## 19. Performance, capacity and observability

Monitor:
- event ingestion rate;
- notification creation latency;
- queue depth and oldest pending age;
- worker throughput/lease expiry;
- attempts by outcome;
- SENT-to-DELIVERED confirmation delay;
- retry/DLQ rates;
- provider errors/throttling;
- bounce/complaint rate;
- digest duration;
- unread-count query latency;
- preference propagation;
- duplicate suppression;
- destination authorization failures.

Capacity tests include Community bursts, batch moderation, billing events and weekly digests. Do not introduce Kafka, Redis, a dedicated queue vendor or microservices for an unmeasured problem. Reassess only with measured evidence and Owner approval.

No numeric throughput, latency SLO, retention, retry count, backoff, lease duration or queue concurrency is approved here.

## 20. Acceptance criteria

### Notification Center and preferences
- [ ] One centralized private Notification Center supports the six PRD categories.
- [ ] Mark Read, Mark All Read, delete one and clear eligible work correctly.
- [ ] Unread navigation count supports compact `9+`.
- [ ] Destination is re-authorized when opened.
- [ ] In-App and Email preferences are independent and sync across devices.
- [ ] Optional email frequency supports Immediately, Daily Digest, Weekly Digest and Disabled.
- [ ] Quiet Hours support start/end, timezone and days.
- [ ] Critical security events cannot be disabled or delayed by Quiet Hours.
- [ ] Marketing consent is separate from transactional/security delivery.

### Email and templates
- [ ] Verified email is checked before sending.
- [ ] All required event families and template types are represented.
- [ ] Dynamic variables are allowlisted and safely rendered.
- [ ] Owner template create/edit/preview/test/activate/deactivate/history controls are permissioned and audited.
- [ ] Provider adapter is vendor-neutral.
- [ ] SENT is not misrepresented as DELIVERED.
- [ ] Provider webhooks are signature-verified and idempotent.
- [ ] Bounce/suppression is handled according to selected provider policy.

### Background jobs and reliability
- [ ] Source action and outbox event commit atomically.
- [ ] Shared queue uses durable jobs, leases, attempt history and DLQ.
- [ ] Event, notification, channel and digest idempotency are enforced.
- [ ] Email is asynchronous and does not block source transactions.
- [ ] Bounded exponential retry and terminal failure classification work.
- [ ] DLQ replay is restricted, reasoned, audited and idempotent.
- [ ] Notification failure does not roll back source business state.
- [ ] Read state is not overwritten by delivery retries.
- [ ] Worker crashes/lease expiry and uncertain provider outcomes are recoverable.

### Security and privacy
- [ ] Users access only their own notification records/preferences.
- [ ] RLS and server-side authorization are both enforced.
- [ ] Sensitive tokens, payment credentials, reporter identity and private moderation notes are excluded.
- [ ] Optional preferences cannot suppress required security/transactional events.
- [ ] Current visibility is checked for notification previews/destinations.
- [ ] Template, provider, delivery log and DLQ operations are permissioned and audited.
- [ ] Retention/legal deletion policy covers notifications, attempts, webhooks, digests and consent.

## 21. Open issues before implementation

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| N09-01 | Exact event catalog, priority and recipient rule for each event. | Default adopted | M1 sends authentication and security messages only; later events are added with their feature. | — | Closed |
| N09-02 | Which Important events require mandatory email, in-app or both. | Default adopted | Security and account events: email, plus in-app once it exists. | — | Closed |
| N09-03 | Dismiss/delete policy for Critical and Important in-app notifications. | Default adopted | Critical notices cannot be dismissed until read; none are deleted automatically. | — | Closed |
| N09-04 | Default Daily/Weekly Digest time and weekly day. | Default adopted | Digests off by default; if enabled, Monday 09:00 local. | — | Closed |
| N09-05 | Default Quiet Hours and missing/invalid timezone fallback. | Default adopted | Quiet hours 22:00-08:00 local; unknown time zone uses UTC; security messages ignore quiet hours. | — | Closed |
| N09-06 | Final email provider and sender-domain setup. | External | As ARC01-06. | Owner | Provider chosen and sender domain verified |
| N09-07 | Retry count, backoff, max delivery age, queue concurrency and lease duration. | Verify at build | 5 attempts, backoff from 1 minute to 1 hour, maximum age 24 hours. | Development agent | Failure tests pass |
| N09-08 | Delivery confirmation, bounce and complaint semantics. | Verify at build | Provider acceptance is recorded as sent, never as delivered. | Development agent | Provider contract reviewed |
| N09-09 | Template approval workflow and second-person review for sensitive templates. | Default adopted | Only the Owner approves templates. | — | Closed |
| N09-10 | Safe fallback when mandatory template is unavailable. | Default adopted | A fixed plain-text security message is the fallback; otherwise do not send and alert. | — | Closed |
| N09-11 | Retention for notifications, attempts, webhooks and digest ledgers. | External | No automatic purge. | Qualified legal reviewer (engaged by Owner) | Retention schedule approved |
| N09-12 | Notification eligibility for deletion-requested/scheduled/deleted accounts. | Default adopted | Deletion-state accounts get security and lifecycle messages only; deleted accounts get none. | — | Closed |
| N09-13 | Marketing consent model and Pro Offer email categories. | External | No marketing email. | Qualified legal reviewer (engaged by Owner) | Consent model approved |
| N09-14 | Permission mapping for templates, test sends, overrides and DLQ. | Default adopted | Templates, test sends, overrides and dead letters are Owner-only. | — | Closed |
| N09-15 | Need and lifetime of notification content snapshots. | Default adopted | Store template version and minimal parameters, not rendered bodies. | — | Closed |
| N09-16 | Weekly Discovery edition schedule and editorial ownership. | Default adopted | As S08-13. | — | Closed |
| N09-17 | User-visible notification grouping rules. | Default adopted | No grouping in the first release. | — | Closed |
| N09-18 | Exact event ordering requirements for account/security and billing events. | Default adopted | Order by source event time and sequence; handlers tolerate duplicates and reordering. | — | Closed |

## 22. Dependencies and phase boundary

TDOC-09 is a later-phase specification and does not expand M1 Foundation scope. Before G2 for notification/job implementation:
- TDOC-02 finalizes notifications, preferences, deliveries, attempts, templates and digest schema while reusing shared outbox/jobs/DLQ;
- TDOC-03 maps recipient/staff operations to canonical permissions and RLS;
- TDOC-03 account lifecycle defines verification/security/deletion eligibility;
- TDOC-06 defines authoritative billing event contracts;
- TDOC-07 defines moderation and Community event contracts/confidentiality;
- TDOC-08 defines search/discovery and Weekly Discovery selection contracts;
- TDOC-10 defines retention, consent and deletion;
- TDOC-11 defines Owner dashboard UI;
- TDOC-12 defines API endpoints;
- TDOC-13 defines reliability/security test evidence;
- TDOC-14 defines worker deployment, backup and recovery.

Under OD-07, this document must be approved before its dependent implementation phase. No queue/provider implementation is authorized by this Draft.

## 23. Source references and consolidation traceability

- PRD Section 08 — 08.008 through 08.013.
- PRD Section 02 — account verification/security event sources.
- PRD Section 06 — Community/moderation event sources.
- PRD Section 09 — billing event sources.
- PRD Section 10 — Owner delivery analytics.
- PRD Section 11 — privacy, consent, security and retention.
- PRD Section 12 — technical architecture/acceptance.
- CR-019, CR-030, CR-031, CR-033 and CR-035.
- TDOC-02/03/06/07/08/10/11/12/13/14.
- Preserved source: `09_NOTIFICATION_SYSTEM_SPECIFICATION.md`.

The canonical document consolidates Notification Center, email, preferences, digests, templates, delivery statuses, idempotency, retry/backoff, provider integration, privacy, audit, logical data, API/transaction, failure/recovery, performance and acceptance requirements. The former source remains unchanged. Global ID/link normalization remains pending.

---

**Document status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Implementation authorization:** None. No migrations, provider setup, RLS deployment, production templates, workers, application code or deployment are included.

**END — TDOC-09 WORKING DRAFT 0.1**

## M1 security notifications (register §20, 2026-12-29)

This section is part of M1 and governs over later-phase text in this document for these events only.

| Rule | Requirement |
|---|---|
| Events | MFA factor enrolled, replaced or removed; recovery code used; Admin or Owner factor approved; Owner bootstrap; role assigned or revoked; permission override set or revoked. Flows that M1 does not have, such as password change, add their events when built |
| Persistence | The security change, its audit record and one `outbox_events` row commit in one transaction. The payload holds event type and identifiers, no secrets, codes or message text |
| Delivery | A protected scheduled worker claims events through the Foundation job tables with a lease and sends by email. In-app delivery comes with the Notification Center |
| Idempotency | One logical notification per outbox event, recipient and channel; a replay sends no second one. Use the provider’s idempotency key where offered; otherwise a duplicate after an unknown outcome is a documented residual risk |
| Retry | 5 attempts with backoff from 1 minute to 1 hour, maximum age 24 hours (N09-07, verify at build), then dead letter and alert |
| No provider | Events stay pending and are not marked delivered |
| Failure | Never reverses, blocks or delays the security action |
| Audit | Final failure and manual replay are audited; attempts are kept in `job_attempts` |
| Duplicates with Supabase Auth | Auth verification and reset mail stays provider-sent. Provider-native MFA notices are switched off once this path delivers them |

Implementation status: not built. No code writes `outbox_events` and no worker exists. External dependency: an email provider and sender domain (Owner).

---

## Events from the MVP features of register §21

Award winners get an Inbox notice; event announcements and moderation decisions about Collections use the categories and consent rules of this specification. No new delivery channel is added.
