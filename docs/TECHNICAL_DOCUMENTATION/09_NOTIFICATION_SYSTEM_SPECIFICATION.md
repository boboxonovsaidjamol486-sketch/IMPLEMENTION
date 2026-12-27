# TDOC-09 — NOTIFICATION SYSTEM SPECIFICATION

**Project:** WHAT IF LAB  
**Document ID:** TDOC-09  
**Version:** Working Draft 0.1  
**Status:** SOURCE DRAFT — NOT AUTHORITATIVE. Kept for history; use canonical TDOC-09.  
**Workstream:** AR-08 — Notification System  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; approved PRD Sections 02, 03, 06, 08, 09, 10, 11 and 12; CR-019, CR-030, CR-031, CR-033, CR-035; Owner Decisions OD-01–OD-08; TDOC-02, TDOC-03, TDOC-04, TDOC-07 and TDOC-08

> This is a logical product and technical specification. It does not create database migrations, provider accounts, email templates in production, scheduled workers, RLS policies or deployed infrastructure. All proposed schema details and unresolved operational values require review before implementation.

---

## 1. Purpose and scope

This document specifies the unified notification system for WHAT IF LAB, including:

- the centralized Notification Center and in-app notifications;
- email notifications and user delivery preferences;
- notification categories and priority classes;
- independent channel preferences;
- optional email frequency and digest generation;
- quiet hours and time-zone handling;
- notification templates and Owner controls;
- event validation, notification creation and channel selection;
- asynchronous delivery, retries, idempotency and failure handling;
- privacy, security, audit and observability;
- logical data responsibilities and acceptance criteria.

The notification module is a logical module within the existing modular-monolith architecture. It uses the shared Supabase PostgreSQL database, Transactional Outbox and PostgreSQL-backed background-job infrastructure. It is not a separate microservice in the MVP.

## 2. Governing requirements and precedence

### 2.1 Approved product baseline

CR-037 records all 12 PRD sections as approved. Approval confirms the product requirements and architectural decisions; it does not mean implementation, security testing, legal review or production deployment has been completed.

This document implements PRD Section 08:

- 08.008 — Notification Center & In-App Notifications.
- 08.009 — Email Notifications & Delivery Preferences.
- 08.010 — Notification Preferences & Smart Management.
- 08.011 — Weekly Discovery & Editorial Digest, where applicable.
- 08.012 — Notification Templates & Content Management.
- 08.013 — Notification Delivery Infrastructure & Reliability.

It also implements notification requirements referenced by:

- PRD Section 06: Community replies, reactions, mentions, moderation decisions and appeal outcomes.
- PRD Section 02: account verification, password/security events and session/security alerts.
- PRD Section 09: subscription, payment, failed-payment, refund and entitlement events.
- PRD Section 10: Owner notification and delivery analytics.
- PRD Section 11: privacy, data minimization, security and retention.
- CR-019: notification idempotency, retries and failure monitoring.
- CR-030: event-driven notifications, Transactional Outbox and background jobs.
- CR-031: append-only, tamper-evident audit architecture.
- CR-033: UTC-first timestamps and exact event ordering.
- CR-035: PostgreSQL-based job queue with leases, retries and Dead Letter Queue.

### 2.2 Cross-document ownership

- TDOC-02 owns physical database schema, indexes, constraints and foreign-key behavior.
- TDOC-03 owns roles, permissions and authorization evaluation.
- TDOC-04 owns account lifecycle and authentication/security flows.
- TDOC-07 owns moderation decisions, restrictions, reports and appeals.
- TDOC-08 owns Community interaction events and their source transactions.
- TDOC-09 owns notification records, preferences, template lifecycle, channel delivery and notification retry behavior.
- Billing specifications own subscription/payment/refund state machines and authoritative billing event generation.
- The API specification owns final public/server route contracts.
- The security specification owns the detailed threat model, RLS matrix and security test plan.

No module may write notification delivery records directly from an untrusted client. No notification module may become the source of truth for the business event that caused a notification.

---

## 3. Core architecture and processing flow

### 3.1 Required processing sequence

The PRD-defined sequence is:

`Event → Validation → Notification Creation → Preference Check → Channel Selection → Delivery → Status Tracking`

The implementation must preserve the following logical stages:

1. A source module commits a business action and its outbox event atomically.
2. The shared outbox dispatcher publishes or schedules the event for processing.
3. The notification event handler validates the event type, schema version, source identity and recipient eligibility.
4. The notification module resolves the intended recipient(s) and creates a notification record where applicable.
5. The preference resolver evaluates category, priority, channel, consent and user settings.
6. The channel planner chooses in-app and/or email delivery, or suppresses optional delivery.
7. Email/digest jobs are scheduled through the shared background-job system.
8. A worker performs the provider operation and records the outcome.
9. Retryable failures are retried according to the approved policy; exhausted jobs enter controlled dead-letter handling.
10. User actions such as read, delete or clear update the notification's user-facing state without rewriting the original business event.

### 3.2 Architectural constraints

- One PostgreSQL database organized into logical modules.
- Shared Transactional Outbox; do not create a second notification-specific outbox.
- Shared background job and Dead Letter Queue infrastructure; do not introduce a dedicated queue service for the MVP.
- Asynchronous email delivery; do not block the source business transaction on an email provider.
- Idempotent event handling and channel delivery.
- Provider-neutral email adapter; no vendor is selected by this document.
- UTC-first event timestamps.
- Server-side authorization and RLS together.
- Append-only audit for sensitive template, preference override and operational actions.
- No Pro ranking or delivery advantage unless a specific approved product entitlement explicitly requires a feature; the notification system must not invent priority based on subscription tier.

### 3.3 Source event versus notification

A source event describes something that happened in a domain module. A notification is a user-facing communication derived from that event.

Examples:

- A comment reply is a Community event; a notification is a recipient-facing alert about the reply.
- A payment state transition is a Billing event; a notification communicates the relevant billing outcome.
- A password change is an Account Security event; the security event remains authoritative even if email delivery fails.

One source event may produce zero, one or multiple recipient notifications. Multiple channels for the same recipient notification must not create duplicate Notification Center items.

---

## 4. Notification categories and priority

### 4.1 Canonical categories

The Notification Center must support the six PRD categories:

| Stable category | User-facing category | Typical events |
|---|---|---|
| `COMMUNITY` | Community | Replies, reactions, mentions, moderation and appeal updates. |
| `CONTENT_DISCOVERY` | Content & Discovery | Discovery/editorial updates and eligible content activity. |
| `COLLECTIONS` | Collections | Collection activity and relevant item updates. |
| `ACHIEVEMENTS` | Achievements | Awards and nominations. |
| `SUBSCRIPTION_BILLING` | Subscription & Billing | Subscription confirmation, payment failure, refund and billing events. |
| `ACCOUNT_SECURITY` | Account & Security | Verification, password/security alerts and account protection events. |

The stable identifiers are proposed technical values derived from the PRD labels. They must be reconciled with the final event catalog before implementation. Do not create separate overlapping categories for marketing campaigns; optional marketing consent is a distinct concern.

### 4.2 Priority classes

PRD Section 08 defines three priority classes:

| Priority | Examples | Preference behavior |
|---|---|---|
| `CRITICAL` | Essential security alerts | Cannot be disabled through ordinary notification settings; not delayed by Quiet Hours. |
| `IMPORTANT` | Billing and moderation decisions | Must follow transactional/legal delivery requirements; exact optionality and channel policy depend on the event contract. |
| `OPTIONAL` | Weekly Discovery and ordinary Community updates | Subject to category/channel preferences, email frequency and Quiet Hours. |

The exact priority assigned to every event type must be recorded in the event catalog. A category alone must not determine priority: for example, a Community moderation decision may be Important while a routine comment reaction is Optional.

### 4.3 No priority inflation

A source module must not label routine product engagement as Critical merely to bypass user preferences. Critical status requires an approved event definition, reason and protected template policy.

Subscription tier must not change the priority of a security, billing, moderation or Community event.

---

## 5. Notification Center and in-app behavior

### 5.1 Notification Center

The platform provides one centralized Notification Center.

Required capabilities:

- list notifications belonging to the authenticated user;
- filter by canonical category;
- mark one notification as read;
- mark all eligible notifications as read;
- delete an individual notification;
- clear eligible notifications;
- open the related authorized content or destination;
- show unread count in the navigation bar;
- display compact `9+` when the unread count exceeds the compact display threshold.

The Notification Center must be private and permission-aware. A user may only read or mutate their own notification state, except for explicitly authorized operational support paths.

### 5.2 Read/unread state

Read/unread is a user-facing state, independent of channel delivery status.

- A newly created in-app notification starts unread unless an explicitly documented system event requires otherwise.
- Mark Read changes only the recipient's read state.
- Mark All as Read applies only to the authenticated recipient's eligible records.
- Read state persists across supported devices.
- Opening a notification may mark it read according to the approved UX behavior.
- A delivery retry must never revert a read notification to unread.
- A new distinct event may create a new notification even if an earlier notification about the same object was read.

The exact meaning of a notification opened from email versus opened in the Notification Center must be consistent across clients.

### 5.3 Delete and clear

The PRD permits individual deletion and clearing eligible notifications. The system should distinguish:

- user-hidden/deleted notification projection;
- underlying source event;
- channel delivery records;
- protected security/audit records.

Deleting a notification from the user's Center must not delete the underlying business event, billing record, moderation case, audit event or email-provider delivery evidence.

**Open policy:** whether Critical and Important in-app notifications may be hidden/deleted by the recipient, and what “Clear eligible notifications” excludes, must be decided before implementation. The default safe proposal is that users cannot disable essential delivery, but may be allowed to dismiss the in-app presentation after the information has been made available. The final rule must not erase required records or imply that a legal/security obligation has been withdrawn.

### 5.4 Unread count

- The unread count is calculated from the user's eligible in-app notifications.
- It must not count email-only deliveries as separate in-app items.
- Deleted/hidden items are excluded according to the final clear/delete policy.
- The displayed compact count uses `9+` where appropriate, as specified in the PRD.
- The underlying count must remain accurate even if the UI uses a compact representation.
- Count caching is permitted only if it can be reconciled with authoritative notification state.

### 5.5 Destination validation

A notification destination is a typed internal reference, not an arbitrary URL supplied by a client or event payload.

When opened, the server revalidates:

- recipient identity;
- current content visibility;
- current account and permission state;
- moderation hide/remove state;
- parent object existence;
- whether the target is still available to the recipient.

A notification must not become a route for bypassing private content, a block, a moderation restriction or an authorization boundary. If the target is no longer accessible, show a safe unavailable state without exposing private details.

---

## 6. Email notification channels

### 6.1 Supported email events

The PRD requires email notifications for:

- Community updates;
- Discovery updates;
- Collection activity;
- awards and nominations;
- billing events;
- account and security events.

The exact event catalog must be maintained centrally and include event ID, category, priority, supported channels, preference class, template key and owning module.

### 6.2 Email address eligibility

- Email notifications are sent only to a verified address.
- The address is obtained from the trusted account/authentication source, not a client-supplied recipient field.
- Email changes and verification are governed by TDOC-04 and the Auth provider.
- A notification worker must re-check recipient eligibility before sending.
- Do not reveal whether an email address belongs to an account through notification preference or delivery APIs.
- Do not include passwords, one-time codes, recovery tokens, session tokens or provider secrets in notification payloads or logs.

### 6.3 Email frequency

The PRD defines optional email frequency:

- `IMMEDIATELY`
- `DAILY_DIGEST`
- `WEEKLY_DIGEST`
- `DISABLED`

This frequency applies only to eligible optional email notifications. It must not suppress essential security or transactional billing messages that are required by the approved event policy.

Digest scheduling must use the user's configured time zone where a local delivery time is relevant. The exact default delivery time and day for daily/weekly digests are open decisions.

### 6.4 Email unsubscribe

- Unsubscribe controls apply to optional marketing emails.
- Transactional/security emails must not be treated as marketing.
- Unsubscribing from marketing does not disable required security, account or transactional billing communications.
- Marketing consent and notification preferences are distinct records/concepts.
- Every marketing send must use the applicable consent and unsubscribe state at send time.
- A stale preference cache must not override a more recent unsubscribe/consent withdrawal.

### 6.5 Delivery status

Email provider results must be mapped conservatively to the PRD delivery statuses.

- `PENDING`: delivery work is waiting to be processed.
- `PROCESSING`: a worker has claimed the job.
- `SENT`: the provider accepted the send request or the system handed off the message, but recipient delivery is not yet confirmed.
- `DELIVERED`: use only when the provider supplies adequate delivery confirmation.
- `FAILED`: terminal failure or failure after the approved retry policy is exhausted.
- `CANCELLED`: the delivery was intentionally cancelled before successful completion.

A provider API response indicating acceptance must not be misrepresented as proof that the message reached the recipient's inbox.

Bounce, complaint and suppression events must be stored/processed where the selected provider supports them. Provider-specific webhook signatures must be verified. Webhook processing must be idempotent.

---

## 7. Notification preferences

### 7.1 Unified settings interface

Users manage preferences through one unified settings interface.

The interface must support:

- In-App;
- Email;
- Both;
- Disabled, where permitted;
- independent in-app and email preferences;
- category-level controls;
- optional email frequency;
- Quiet Hours;
- daily/weekly summaries;
- cross-device synchronization.

The system must present unavailable controls as protected rather than suggesting the user can disable a mandatory event.

### 7.2 Preference evaluation

For each candidate delivery, evaluate in a deterministic order:

1. Validate event schema, event identity and recipient.
2. Confirm the source event is eligible and not revoked/superseded.
3. Resolve event category and priority from the approved event catalog.
4. Check whether the event is mandatory/transactional or optional.
5. Check recipient account state and verified email eligibility where applicable.
6. Evaluate category and channel preferences.
7. Evaluate email frequency and digest eligibility.
8. Evaluate Quiet Hours for optional notifications.
9. Select channel(s) and schedule/deliver.
10. Record the decision and a safe suppression reason.

Critical security notifications must not be disabled by ordinary preferences and must not be delayed by Quiet Hours.

Important billing/moderation events must follow their approved event-specific policy. Do not assume every Important event is always email-mandatory until the event catalog defines it.

### 7.3 Independent channel preferences

In-App and Email settings are independent. For an optional event:

- In-App enabled + Email disabled: create an in-app notification only.
- In-App disabled + Email enabled: send email according to frequency and Quiet Hours; do not create an in-app item unless the event policy explicitly requires one.
- Both enabled: create one in-app item and one email delivery record for the same logical notification.
- Both disabled: suppress optional delivery and record the preference outcome where operationally appropriate.

Mandatory events override ordinary disablement only for the channels required by the event policy. Do not automatically send every mandatory event through every channel without a defined contract.

### 7.4 Quiet Hours

Quiet Hours support:

- start time;
- end time;
- time zone;
- days of the week.

Quiet Hours apply only to Optional notifications, not essential security or transactional billing messages.

Requirements:

- Store event timestamps in UTC.
- Store the user's configured time-zone identifier, not only a fixed UTC offset.
- Evaluate local day and time using the configured zone and daylight-saving rules where applicable.
- Support quiet windows that cross midnight.
- Define behavior for daylight-saving gaps/overlaps in implementation tests.
- If the configured time zone is missing or invalid, use an explicit safe fallback policy; do not silently infer a permanent location from IP.
- Changing a time zone affects future scheduling and must not rewrite historical event timestamps.

Exact fallback behavior and default Quiet Hours are open decisions.

### 7.5 Cross-device synchronization

Preference changes must be persisted server-side and apply across supported devices.

- The server is authoritative.
- Clients must not keep a conflicting local preference as the source of truth.
- Preference updates require authenticated ownership and server-side validation.
- Concurrent updates must not silently overwrite newer settings; use versioning or equivalent concurrency control.
- Preference changes must be effective for future scheduling and re-evaluated before an optional send when feasible.
- Already delivered emails cannot be recalled by a later preference change.

---

## 8. Event catalog and domain integrations

### 8.1 Required event families

The initial event catalog must include at least the following families:

| Domain | Event examples | Source authority |
|---|---|---|
| Account & Security | Welcome, verification, password reset, password changed, suspicious/new login, security alert | TDOC-04 / Auth |
| Community | Comment reply, reaction, mention, Community update | TDOC-08 |
| Moderation | Report confirmation, moderation decision, restriction change/expiry, appeal outcome | TDOC-07 |
| Content & Discovery | Eligible editorial/discovery update, weekly Discovery edition | Content/Discovery modules |
| Collections | Relevant Collection activity | Collections module |
| Achievements | Award or nomination | Achievement module |
| Subscription & Billing | Subscription confirmation, failed payment, refund confirmation, relevant entitlement/billing notice | Billing module |
| Platform operations | Required service/security notice to affected users or staff | Owner-approved platform event |

This is an event-family inventory, not authorization to send every example in every channel. Each concrete event must have a stable event type, priority, recipient rule, preference class and template mapping before implementation.

### 8.2 Community integration

TDOC-08 is the source of Community interaction events.

Examples include:

- a reply to a user's comment;
- a reaction to a comment or eligible content;
- a valid mention.

Rules:

- The actor does not receive a self-notification unless a specific product behavior requires it.
- Duplicate reactions or duplicate outbox deliveries must not generate duplicate notifications.
- A block relationship must be checked before creating a notification.
- The recipient's notification preference is checked at dispatch/send time.
- Hidden, removed or deleted comments must not be exposed through notification previews.
- Notification creation must not bypass TDOC-07 moderation visibility or account restrictions.

### 8.3 Moderation integration

TDOC-07 owns moderation events. Notification content must not disclose:

- reporter identity;
- private evidence;
- confidential moderator notes;
- private appeal records;
- unnecessary details about another user's account.

The affected user may receive the applicable decision/restriction/appeal notification. Staff-only operational events must use staff authorization and must not appear in ordinary user Notification Centers.

### 8.4 Billing integration

The billing module is the authority for subscription/payment/refund state. Notification delivery is downstream.

- A notification does not change payment status.
- A failed email does not reverse a payment or refund.
- A failed refund notification does not mark the refund failed.
- Payment/refund webhooks and notification events have independent idempotency boundaries.
- Billing email content must not expose payment credentials or unnecessary financial details.
- Subscription tier must not be used to bypass security or billing notification requirements.

### 8.5 Account and security integration

TDOC-04/Auth are authoritative for account security events. Notification processing must not delay or replace security controls.

Examples include password-change alerts, recovery completion, suspicious login alerts and MFA changes. Exact event definitions and mandatory channels must align with the authentication threat model.

---

## 9. Daily and weekly digests

### 9.1 Digest purpose

Digests combine eligible Optional events into a single scheduled email to reduce unnecessary individual messages.

The PRD supports Daily Digest and Weekly Digest preferences and a curated Weekly Discovery edition.

### 9.2 Digest eligibility

- Only events explicitly marked digest-eligible may be included.
- Critical security events are never moved into a digest.
- Transactional billing events are not silently delayed into a digest.
- Important moderation/billing events follow their event-specific delivery policy.
- Events already included in a digest must not be included again in a later digest unless the event policy explicitly supports a recap.
- Digest generation must re-check current recipient preferences and target visibility.
- A digest must not include private or hidden content references the recipient cannot access.

### 9.3 Digest idempotency

A digest needs a stable logical identity based on recipient, digest type and period/window. Re-running a worker for the same period must not create duplicate digest emails.

A user changing frequency must not cause the same eligible event to be sent twice through an immediate email and a digest. The system needs a delivery ledger or equivalent record of which event was included in which channel delivery.

### 9.4 Weekly Discovery edition

The curated Weekly Discovery edition is a product/editorial publication, not merely a dump of user notification events.

- Editorial content selection remains under the relevant content/editorial workflow.
- The edition may be available as an in-app Discovery item and optional email edition, consistent with PRD Section 08.
- A recipient's optional email preference controls the email edition.
- The edition must respect current content visibility and publication status.
- The exact edition schedule, editorial workflow and recipient eligibility remain owned by the Discovery/editorial specification.

---

## 10. Templates and content management

### 10.1 Required template catalog

PRD Section 08 lists reusable templates for:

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

The template catalog must also support in-app title/body/action presentation where relevant. A template is not itself an event; multiple event types may map to a controlled template version.

### 10.2 Validated dynamic variables

The PRD identifies these template variables:

- User Display Name;
- Notification Title;
- Message;
- Related Content;
- Action URL;
- Date and Time;
- Offer Details;
- Expiration Date.

Each template must declare an explicit allowlist of variables and their types. Values are resolved server-side from authorized records. Template authors cannot inject arbitrary database fields, secrets or untrusted raw HTML.

### 10.3 Rendering and link safety

- Escape dynamic text according to output context.
- Sanitize any permitted rich content.
- Generate internal action URLs from approved route identifiers and stable entity references.
- Do not accept arbitrary action URLs from user-generated content or untrusted source events.
- Validate external links according to the security policy.
- Prevent template variables from inserting executable markup or unsafe URL schemes.
- Do not place one-time codes, password reset tokens or sensitive account data into analytics/logging payloads.
- Email subject lines and preview text must avoid revealing sensitive security/moderation details on lock screens.

### 10.4 Owner template controls

The Owner Control Center must support the PRD controls:

- Create;
- Edit;
- Preview;
- Send Test Email;
- Activate or Deactivate;
- Review Version History.

These are privileged operations. Exact permission identifiers must be reconciled with TDOC-03 and the Owner Control Center specification; this document does not invent permission codes.

### 10.5 Template versioning

Recommended controls:

- Every template has a stable identity and immutable published versions.
- Editing creates a new draft version.
- Activation selects one approved version for the relevant event/channel/locale.
- Rollback selects a previous known-good version; it does not erase history.
- Test sends are clearly marked and cannot be mistaken for real user notifications.
- Sensitive security/billing templates require protected review and audit.
- Deactivated templates cannot silently cause a mandatory event to disappear; a safe fallback/error path must be defined.
- Template changes are audited with actor, timestamp, reason, template ID and version.

Exact approval workflow and whether a second-person review is required for sensitive templates remain open.

### 10.6 Design and language

The MVP language is English, with architecture ready for future localization.

The email design system follows the PRD:

- Ocher/Mustard-Gold accents.
- White/Cream backgrounds.
- Playfair Display headings.
- Roboto body text.
- IBM Plex Mono metadata.

Template content must remain readable without images, degrade safely in email clients and provide a plain-text alternative where supported. The design must not rely on color alone to communicate priority or action.

---

## 11. Delivery statuses and state transitions

### 11.1 Canonical PRD statuses

The PRD defines:

- `PENDING`
- `PROCESSING`
- `SENT`
- `DELIVERED`
- `FAILED`
- `CANCELLED`

These statuses describe a delivery attempt/channel operation, not whether a Notification Center item is read.

### 11.2 Conceptual transition model

A typical delivery lifecycle is:

`PENDING → PROCESSING → SENT → DELIVERED`

Possible failure/cancellation paths:

- `PROCESSING → PENDING` when a retryable failure is safely rescheduled;
- `PROCESSING → FAILED` when the failure is terminal or retry policy is exhausted;
- `PENDING → CANCELLED` when the delivery is no longer eligible before processing;
- `PROCESSING → CANCELLED` only where cancellation can be confirmed safely before provider acceptance.

The exact transition table must distinguish provider handoff from delivery confirmation. A provider webhook may arrive after the worker has recorded SENT; webhook handling must reconcile state without creating an invalid regression.

### 11.3 Delivery attempts

A notification may have multiple delivery attempts for one channel. Preserve attempt history sufficient to diagnose provider failures and retries without exposing secrets.

Do not overwrite all previous attempt information with the latest error. The logical notification, channel delivery and individual provider attempt are separate concepts even if TDOC-02 later chooses a compact physical representation.

### 11.4 State ownership

- Notification Center read/unread state belongs to the recipient's in-app notification state.
- Email delivery status belongs to the email channel delivery record.
- Provider event status belongs to the verified provider webhook/attempt record.
- Source business status remains owned by its source domain.
- Audit history is append-only and shared.

---

## 12. Idempotency, duplicate prevention and ordering

### 12.1 Event idempotency

Every source event must have a stable event identifier and schema version. The notification consumer must record successful processing or an equivalent idempotency marker.

Reprocessing the same event must not create duplicate logical notifications for the same recipient and event.

### 12.2 Channel idempotency

One logical notification may have multiple channels, but each recipient/channel/event combination must be deduplicated according to the approved delivery identity.

Provider idempotency keys should be used where supported. If the provider lacks idempotency support, the adapter must document the residual duplicate-send risk and use a conservative delivery ledger.

### 12.3 Digest idempotency

Digest identity must be stable for a recipient and period. Worker restarts, overlapping schedules and manual replay must not send the same digest twice.

### 12.4 Ordering

- Source events use UTC timestamps and stable event IDs.
- Related notifications should preserve meaningful source ordering where required.
- Do not assume asynchronous delivery completion order equals event creation order.
- A delayed old event must not overwrite a newer account/security state.
- Read/unread operations must not be undone by delayed delivery updates.
- Provider webhooks may arrive out of order; reconcile them using provider event identity and permitted state transitions.

---

## 13. Retry, backoff and Dead Letter Queue

### 13.1 Retry principles

The PRD requires exponential backoff, retry limits, idempotent processing, duplicate prevention, failed-delivery logging and monitoring.

The shared job system provides:

- durable jobs;
- leases;
- retry count and scheduling metadata;
- job-attempt history;
- Dead Letter Queue;
- controlled, audited replay.

### 13.2 Retryable versus terminal failures

The email adapter must classify provider outcomes into:

- transient/retryable failures;
- rate limiting/throttling;
- provider/service outage;
- invalid or suppressed recipient;
- permanent bounce/invalid address;
- authentication/configuration error;
- malformed request/template failure;
- unknown outcome.

Retry only where the failure is plausibly transient and a retry is safe. Permanent recipient failures must not be retried indefinitely. Unknown outcomes after a timeout require idempotency-aware reconciliation before another send to avoid duplicate emails.

### 13.3 Backoff and retry limits

Use bounded exponential backoff with jitter where appropriate. Do not define numeric retry counts, delay intervals, maximum delivery age, queue concurrency or lease duration in this draft.

Those values must be chosen using:

- provider rate limits and contractual behavior;
- measured load and queue latency;
- expected event criticality;
- duplicate-send risk;
- operational recovery requirements;
- Owner approval.

No numeric production retry policy is approved here.

### 13.4 Dead Letter Queue

When an event/job exhausts its approved retry policy:

- preserve the job and attempt history;
- record a safe failure classification and correlation ID;
- prevent automatic infinite replay;
- expose the item only to authorized operators;
- require a reason and audit record for manual replay or cancellation;
- re-check recipient preferences, account state, event validity and target visibility before replay;
- preserve idempotency identity across replay.

A DLQ replay must not bypass a user's current unsubscribe/consent state or resend an obsolete security link.

### 13.5 Notification failure isolation

A failed notification must not reverse:

- a committed comment/reaction/mention;
- a moderation decision or restriction;
- a password change or security action;
- a payment/refund state transition;
- a content publication or editorial decision.

The notification subsystem is downstream and recoverable independently.

---

## 14. Provider integration and email security

### 14.1 Provider-neutral adapter

The system must isolate provider-specific APIs behind a narrow email-delivery adapter.

The provider selection is outside this document. Before selection, validate:

- WHAT IF LAB's sender-domain eligibility;
- sender identity and domain authentication;
- SPF, DKIM and DMARC support;
- transactional email support;
- bounce/complaint webhooks;
- delivery-event semantics;
- rate limits and throughput;
- data-processing terms and privacy jurisdiction;
- operational status and support;
- cost and scale assumptions.

Do not hard-code provider-specific fields into the canonical notification model unless a documented adapter mapping requires them.

### 14.2 Sender identity

Use an approved WHAT IF LAB-branded sender identity and verified sending domain. The exact From address, reply-to address and provider configuration must be finalized during email infrastructure setup.

Do not send production mail from a developer's personal address or an unverified domain.

### 14.3 Webhook security

- Verify provider webhook signatures using the provider's documented method.
- Validate timestamp/replay protections where supported.
- Reject malformed or unauthenticated webhook requests.
- Process provider event IDs idempotently.
- Do not trust a browser/client to report delivery or bounce status.
- Avoid logging full payloads containing personal data or provider secrets.
- Restrict webhook endpoints to the minimum required operations.

### 14.4 Suppression and bounce handling

Maintain provider suppression state where supported and reconcile it with account email verification and consent.

A hard bounce or complaint must prevent unsafe repeated sends. The exact policy for updating account contact status, prompting the user to change their email, and handling security-critical messages requires provider and legal review.

---

## 15. Privacy, security and access control

### 15.1 Recipient privacy

- A user may access only their own Notification Center and preferences.
- Notification records must not expose another user's email address, private profile fields, block list, moderation history or billing details.
- Notification previews must not reveal content the recipient cannot currently access.
- A recipient ID supplied by the client is never trusted as proof of ownership.
- Bulk notification lookup/export requires explicit authorization and audit.

### 15.2 Sensitive notification content

Security, billing and moderation notifications must follow data minimization.

Do not include:

- passwords or password hashes;
- OTP codes or recovery tokens in logs/analytics;
- session tokens;
- full payment credentials;
- private reporter identity;
- confidential moderation evidence or internal notes;
- unnecessary personal data.

Email subject lines and preview text should reveal the minimum necessary information. Detailed sensitive information, if required, should be accessed only after authentication through an authorized application destination.

### 15.3 Authorization and RLS

TDOC-03 remains the sole permission-catalog authority. This document does not introduce new permission identifiers.

Required controls:

- derive actor identity from verified Supabase Auth context;
- enforce recipient ownership server-side;
- enforce RLS on user-owned notification and preference data;
- restrict template management and test sends to explicitly authorized staff;
- restrict delivery logs, provider metadata and operational queues to authorized operators;
- protect security/billing notification records from unauthorized reads;
- deny by default;
- audit sensitive administrative access and mutation.

A service-role key or equivalent elevated credential must never be exposed to a browser client.

### 15.4 Account lifecycle

Notification delivery must consider account state and event purpose.

- PENDING_VERIFICATION accounts may receive only the minimum verification/account flows permitted by TDOC-04.
- Suspended, banned or anonymized accounts must not receive ordinary Community engagement notifications unless a specific essential/legal/security event policy requires delivery.
- Account deletion must follow TDOC-04 and PRD Section 11.
- Deleting/anonymizing an account must not erase legally required billing, security or audit evidence.
- The notification module must not create its own account status field or alternate lifecycle.

Exact event eligibility for deletion-pending and deleted-anonymized accounts is an open cross-document item.

### 15.5 Marketing consent

Marketing messages are separate from transactional and essential notifications.

- Maintain consent state and source as required by the legal specification.
- Respect withdrawal at send time.
- Do not use transactional notification preferences as a substitute for marketing consent.
- A user disabling optional Community email must not automatically be treated as having withdrawn all marketing consent, or vice versa, unless the final legal/product policy explicitly links them.
- Special Pro Offers are marketing/offer communications and must follow applicable consent and unsubscribe rules.

---

## 16. Audit and operational administration

### 16.1 Audited actions

The shared append-only audit architecture should capture sensitive actions such as:

- template created, edited, activated, deactivated or rolled back;
- test email initiated by staff;
- protected template access;
- privileged preference override;
- manual notification replay/cancellation;
- DLQ inspection and replay;
- provider configuration changes;
- bulk notification operation;
- sensitive delivery-log access;
- administrative change to notification policy.

Audit entries should include actor, action, target, timestamp, reason/outcome and correlation ID. Avoid copying entire email bodies or secrets into audit metadata.

### 16.2 Owner analytics

PRD Section 08 requires these Owner analytics:

- Total Notifications;
- Successful Deliveries;
- Failed Deliveries;
- Pending Queue;
- Email Bounce Rate;
- Average Delivery Time.

Metric definitions must be explicit and avoid misleading aggregation:

- distinguish logical notifications from channel deliveries;
- distinguish Sent from Delivered;
- define the denominator/time window for bounce rate;
- define whether average delivery time measures queue delay, provider handoff or confirmed delivery;
- exclude test sends from production delivery metrics unless shown separately;
- segment by channel and category where useful without exposing recipient-level private data.

### 16.3 Operational dashboards

Authorized operators should be able to inspect queue health, retry backlog, DLQ count, provider health, failure classifications and delivery latency. Access to recipient details or full message content must be restricted and audited.

---

## 17. Logical data responsibilities

TDOC-02 owns final physical schema. Its current logical inventory names `notifications` and `notification_preferences`; this document refines the responsibilities without declaring final DDL.

The logical model must support:

| Entity/concept | Responsibility |
|---|---|
| `notifications` | One logical recipient-facing notification, source-event reference, category, priority, safe content snapshot/reference and in-app state. |
| `notification_preferences` | Recipient's category/channel/frequency settings and preference version. |
| Channel delivery record | Per-notification channel state, scheduling, provider reference and current delivery status. |
| Delivery attempt history | Individual provider/worker attempt outcomes and timestamps. |
| Template identity/version | Stable template key and immutable version history. |
| Event catalog | Approved event type, owner module, category, priority, recipient rule, channel policy and template mapping. |
| Digest batch/ledger | Recipient, digest type/period, included event references and idempotency identity. |
| Marketing consent record | Consent purpose, status, source, timestamp and withdrawal history as required by legal policy. |
| Shared `outbox_events` | Transactional publication of source events; no duplicate outbox. |
| Shared `background_jobs`, attempts and DLQ | Durable scheduling, retries, leases and controlled replay. |
| Shared `audit_logs` | Append-only, tamper-evident record of sensitive operations. |

### 17.1 Data integrity

Final schema must define:

- stable UUID identifiers;
- unique source-event/recipient idempotency constraints;
- one logical notification per intended recipient/event identity where applicable;
- per-channel delivery uniqueness;
- provider event ID deduplication;
- stable digest period identity;
- explicit status transitions;
- indexes for recipient unread queries, category filters, pending delivery and retry scheduling;
- retention and anonymization behavior;
- FK behavior that does not cascade-delete required audit or billing evidence;
- RLS and server-side authorization.

### 17.2 Data minimization

Prefer references to source entities over copying entire source records. A minimal safe display snapshot may be retained where required for reliable user-facing history, but it must not preserve private content beyond the approved retention policy.

Do not store provider API keys, SMTP passwords, OAuth secrets or signing secrets in notification tables.

---

## 18. API and transaction requirements

The API specification should define logical operations for:

- list notifications;
- filter/paginate by category;
- mark one read;
- mark all read;
- delete one notification;
- clear eligible notifications;
- retrieve unread count;
- read/update own notification preferences;
- manage Quiet Hours;
- update optional email frequency;
- manage marketing consent separately;
- staff template management and preview;
- protected test email;
- authorized DLQ inspection/replay.

Exact routes and payload schemas are deferred to the API specification.

### 18.1 User preference transaction

A preference update must:

1. authenticate the actor;
2. derive recipient identity from the session;
3. validate allowed category/channel/frequency values;
4. enforce protected mandatory-event rules;
5. persist the new preference version;
6. record audit data where required;
7. ensure future scheduled optional deliveries re-evaluate the latest preference.

### 18.2 Notification creation transaction

The source business transaction writes its outbox event. The notification consumer then idempotently creates the logical notification and channel work. Do not make a remote email-provider call inside the source business transaction.

### 18.3 Delivery transaction

A worker claims a job with a lease, validates current eligibility, records an attempt, calls the provider, and persists the outcome. Provider calls and database transactions cannot be assumed to be one atomic transaction; use idempotency and reconciliation to handle uncertain outcomes.

---

## 19. Failure handling and recovery

- If source event validation fails, quarantine or reject it with a safe reason and alert authorized operators; do not create a malformed notification.
- If notification creation fails transiently, retry the event consumer idempotently.
- If recipient preferences are unavailable, do not bypass preferences for Optional events; apply the approved fail-closed behavior.
- If a critical security event cannot be delivered through the preferred provider, record the failure and invoke the approved fallback/escalation path; do not claim delivery succeeded.
- If email provider acceptance is uncertain after timeout, reconcile using provider idempotency/status before resending.
- If a provider webhook is duplicated, process it once.
- If provider webhooks arrive out of order, apply only valid state transitions.
- If a template is missing or invalid, do not send malformed content; use only an explicitly approved safe fallback for mandatory events and alert operators.
- If a notification target is hidden/deleted after creation, re-check visibility at open time and suppress unsafe previews.
- If a worker lease expires, another worker may safely reclaim the job using the same idempotency identity.
- If retries are exhausted, move the job to the shared DLQ for controlled inspection.
- A failed notification must never reverse the source business event.

---

## 20. Performance, capacity and observability

Measure rather than invent production guarantees.

Monitor:

- event ingestion rate;
- notification creation latency;
- pending queue depth and oldest pending age;
- worker throughput and lease expiry;
- delivery attempts by outcome;
- Sent-to-Delivered confirmation delay where available;
- retry and DLQ rates;
- provider API errors and throttling;
- bounce and complaint rates;
- digest generation duration;
- unread-count query latency;
- preference update propagation;
- duplicate suppression rate;
- notification destination authorization failures.

Capacity testing must include bursts caused by Community activity, batch moderation decisions, billing events and weekly digests.

Do not introduce Kafka, Redis, a dedicated queue vendor or microservices solely to solve an unmeasured problem. Reassess only when measured capacity/reliability evidence justifies a change and the Owner approves the architecture update.

No numeric throughput, latency SLO, retention duration, retry count, backoff interval or queue concurrency is approved by this draft.

---

## 21. Acceptance criteria

### 21.1 Functional

- [ ] One centralized Notification Center is available to authenticated users.
- [ ] The six PRD notification categories are supported.
- [ ] Users can mark one notification read and mark all eligible notifications read.
- [ ] Users can delete an individual notification and clear eligible notifications.
- [ ] The navigation unread count supports compact `9+` display.
- [ ] Notification destinations open only currently authorized content.
- [ ] Email supports Community, Discovery, Collections, Achievements, Billing and Account/Security event families.
- [ ] Optional email frequency supports Immediately, Daily Digest, Weekly Digest and Disabled.
- [ ] In-App and Email preferences are independent.
- [ ] Quiet Hours support start/end time, time zone and days of week.
- [ ] Daily/weekly summaries and cross-device preference synchronization are supported.
- [ ] Critical security notifications cannot be disabled through ordinary preferences.
- [ ] Quiet Hours do not delay essential security or transactional billing messages.
- [ ] The required reusable template catalog and Owner controls are available.
- [ ] Owner analytics include the six PRD delivery metrics.

### 21.2 Reliability

- [ ] Source event and outbox record commit atomically.
- [ ] Event handling is idempotent.
- [ ] Duplicate notifications and channel sends are prevented within the documented provider guarantees.
- [ ] Email delivery is asynchronous.
- [ ] Delivery statuses match provider evidence; Sent is not treated as Delivered.
- [ ] Retry uses bounded exponential backoff.
- [ ] Retry exhaustion enters the shared DLQ.
- [ ] Manual replay is authorized, audited and idempotent.
- [ ] Provider webhooks are authenticated and deduplicated.
- [ ] Notification failures do not reverse source business events.
- [ ] Read/unread state persists across devices.
- [ ] Preference changes are respected by future optional deliveries.

### 21.3 Security and privacy

- [ ] Users can access only their own Notification Center and preferences.
- [ ] RLS and server-side authorization are both enforced.
- [ ] Critical events cannot be suppressed by ordinary settings.
- [ ] Marketing consent is separate from transactional/security delivery.
- [ ] Verified email eligibility is checked before email send.
- [ ] Sensitive tokens, passwords and private moderation data are excluded from notifications/logs.
- [ ] Hidden/deleted content is not exposed through previews or stale destinations.
- [ ] Template variables are allowlisted, validated and safely rendered.
- [ ] Provider webhooks are signature-verified.
- [ ] Sensitive template, override and DLQ operations are audited.

---

## 22. Open decisions and dependencies

| ID | Open item | Required resolution |
|---|---|---|
| NS-01 | Exact event catalog and priority for every event type. | Cross-module event registry and Owner approval. |
| NS-02 | Which Important events require mandatory email, in-app or both. | Event-by-event policy with legal/product review. |
| NS-03 | Whether recipients may dismiss/delete Critical and Important in-app items. | Define protected presentation versus record retention. |
| NS-04 | Default Daily/Weekly Digest delivery time and weekly day. | Product decision; use recipient time zone. |
| NS-05 | Default Quiet Hours and invalid/missing time-zone fallback. | UX and privacy decision. |
| NS-06 | Exact email provider and sender-domain setup. | Provider eligibility, security, privacy and deliverability review. |
| NS-07 | Retry counts, backoff intervals, max delivery age and queue concurrency. | Load/failure tests and Owner approval. |
| NS-08 | Delivery confirmation and bounce semantics for selected provider. | Provider contract and adapter verification. |
| NS-09 | Template approval workflow and second-person review for sensitive templates. | Owner Control Center/security policy. |
| NS-10 | Template fallback behavior when a mandatory template is unavailable. | Security-reviewed fallback design. |
| NS-11 | Retention for notifications, delivery attempts, provider webhooks and digest ledgers. | PRD Section 11 legal/privacy schedule. |
| NS-12 | Deletion-pending/deleted account notification eligibility. | Align with TDOC-04 and account deletion/legal policy. |
| NS-13 | Marketing consent model and exact offer-email categories. | Legal review and marketing policy. |
| NS-14 | Exact permission mapping for template management, test sends and DLQ operations. | Reconcile with TDOC-03 and Owner Control Center specification. |
| NS-15 | Whether notification content snapshots are needed and for how long. | Data minimization and retention review. |
| NS-16 | Weekly Discovery edition schedule and editorial ownership. | Discovery/editorial specification. |
| NS-17 | User-visible notification grouping rules. | UX definition and pagination/query design. |

---

## 23. Cross-document reconciliation checklist

Before implementation:

- TDOC-02 must finalize the physical schema for notifications, preferences, channel deliveries, attempts, templates/versions and digest tracking while reusing shared outbox/jobs/DLQ.
- TDOC-03 must map user and staff operations to the canonical permission catalog.
- TDOC-04 must align account/security event definitions, verification, recovery, MFA and deletion states.
- TDOC-07 must align moderation/appeal event payloads and confidentiality rules.
- TDOC-08 must publish stable Community event contracts for replies, reactions and mentions.
- Billing specifications must publish authoritative payment/refund/subscription event contracts.
- Discovery/editorial specifications must define Weekly Discovery event and edition ownership.
- The API specification must define recipient-scoped endpoints and RLS tests.
- The security/privacy specification must define consent, retention, provider webhook and data-processing controls.
- CR-019, CR-030, CR-031, CR-033 and CR-035 remain governing architecture decisions.

---

## 24. Source documents

- `docs/PRD/SECTION 08 — SEARCH, RECOMMENDATIONS & NOTIFICATIONS.md` — 08.008 through 08.013 and notification acceptance criteria.
- `docs/PRD/SECTION 02 — AUTHENTICATION & USER ACCOUNTS.md` — authentication and account security requirements.
- `docs/PRD/SECTION 06 — COMMUNITY & MODERATION.md` — Community and moderation notification events.
- `docs/PRD/SECTION 09 — SUBSCRIPTION, BILLING & REFUNDS.md` — billing notification source events.
- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` — privacy, consent, retention and security.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — approved PRD baseline and CR-019/030/031/033/035.
- `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` — notifications, preferences, outbox and job entities.
- `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` — roles, permissions, server authorization and RLS.
- `docs/TECHNICAL_DOCUMENTATION/04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` — account/security lifecycle.
- `docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md` — moderation event confidentiality and delivery reliability.
- `docs/TECHNICAL_DOCUMENTATION/08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md` — Community event source and notification integration.

---

**Document status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No migrations, RLS policies, provider setup, application code, production templates, worker deployment or production changes are included.  
**Next review:** Cross-document consistency review with TDOC-02/03/04/07/08 and billing, API, security and editorial specifications, followed by the applicable Owner approval gate.
