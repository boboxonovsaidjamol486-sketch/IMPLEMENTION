# TDOC-10 — PRIVACY, DATA RETENTION & USER DATA MANAGEMENT SPECIFICATION

**Project:** WHAT IF LAB  
**Document ID:** TDOC-10  
**Version:** Working Draft 0.1  
**Status:** SOURCE DRAFT — NOT AUTHORITATIVE. Kept for history; use canonical TDOC-03 and 10.  
**Workstream:** AR-09 — Privacy, Retention & User Data Management  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; approved PRD Section 11 and related sections; CR-002, CR-004, CR-011, CR-018, CR-021, CR-022, CR-031, CR-032, CR-036; Owner Decisions OD-01–OD-08; TDOC-02, TDOC-03, TDOC-04, TDOC-07 and TDOC-09

> This document specifies product behavior, data-governance requirements and logical technical controls. It is not legal advice and does not establish that WHAT IF LAB is currently compliant in any jurisdiction. Legal bases, age thresholds, parental-consent requirements, retention periods, international-transfer mechanisms and contractual obligations require qualified jurisdiction-specific review before launch. No production migrations, deletion jobs, export services, consent interfaces, provider contracts or deployment changes are authorized by this draft.

---

## 1. Purpose and scope

This document defines how WHAT IF LAB collects, classifies, uses, stores, accesses, exports, retains, deletes and protects personal data throughout the account lifecycle.

It covers:

- Privacy by Design and data minimization.
- Data classification and the processing inventory.
- Personal-data purposes, legal-basis records and data-flow mapping.
- User privacy controls and profile/content visibility.
- Age-appropriate safeguards and jurisdiction launch gates.
- Consent, policy versions and withdrawal.
- Data-subject requests and user data export.
- Supported account-data import.
- Account deletion, the 30-day cancellation period and anonymization.
- Retention schedules for each data category.
- Backups, caches, search indexes, object storage and third-party deletion.
- Legal holds and lawful retention exceptions.
- Third-party processors and international data transfers.
- Privacy incident response, auditability and Owner oversight.
- Security controls, tests and acceptance criteria.

This specification is a cross-cutting governance layer. It does not replace the domain specifications that own individual data and business state.

## 2. Governing requirements and document authority

### 2.1 Approved product baseline

CR-037 records PRD Section 11 — Security, Privacy & Legal Requirements — as Approved. This means the product requirements and recorded architectural decisions have passed the documented approval stage. It does not mean legal review, implementation, security testing, provider due diligence or launch compliance has been completed.

The principal requirements in PRD Section 11 include:

- 11.004 — Data Privacy & Data Minimization.
- 11.005 — Personal Data Collection & Processing.
- 11.006 — Minors' Privacy & Age Requirements.
- 11.007 — Data Retention, Export & Deletion.
- 11.008 — Encryption & Secrets Management.
- 11.010 — Infrastructure, Backups & Disaster Recovery.
- 11.012 — Third-Party Services & International Data Transfers.
- 11.013 — Legal Policies & User Agreements.
- 11.014 — Cookies, Analytics & Consent Management.
- 11.017 — Administrative Security & Audit.

### 2.2 Governing consistency decisions

| Decision | Requirement carried into this specification |
|---|---|
| CR-002 | Age and parental-consent requirements depend on jurisdiction-specific legal review. |
| CR-004 | One account-deletion process, a 30-day cancellation period and lawful data retention. |
| CR-011 | Basic Discovery History is 30 days; Pro has access to the full available history subject to retention rules. |
| CR-018 | Content deletion/archiving must preserve Collection integrity and lawful retention. |
| CR-021 | One Supabase PostgreSQL database organized into logical modules. |
| CR-022 | Supabase Auth identity is separate from the platform profile. |
| CR-031 | Audit records are append-only and tamper-evident. |
| CR-032 | Supabase Storage uses database metadata and controlled access. |
| CR-036 | Multi-layer backups, restore tests and defined recovery targets. |

### 2.3 Cross-document ownership

- TDOC-02 owns the canonical relational schema, constraints, foreign keys and physical retention-related columns.
- TDOC-03 owns roles, permissions, authorization and access to sensitive administrative operations.
- TDOC-04 owns authentication, account status, deletion request transitions and the exact 30-day cancellation deadline.
- TDOC-07 owns moderation evidence, reports, appeals, restrictions and moderation retention dependencies.
- TDOC-09 owns notification records, delivery records, notification preferences and notification-specific retention dependencies.
- Content specifications own content identity, immutable versions, provenance, publication and content lifecycle.
- Billing specifications own payment, refund, invoice, subscription and financial record state.
- Storage/media specifications own object metadata, access policies and media lifecycle.
- The API specification owns request/response contracts for export, import, privacy settings and deletion.
- The security specification owns the detailed threat model, encryption controls, incident severity and security testing.
- Qualified legal counsel owns jurisdiction-specific legal interpretation and review; product documents cannot substitute for that review.

No module may silently create a competing account status, retention schedule, consent source of truth or deletion workflow.

---

## 3. Privacy principles and data governance

### 3.1 Privacy by Design

Privacy must be considered when a feature is proposed, designed, implemented, tested and operated, rather than added only after launch.

Required principles:

1. **Purpose limitation:** each data category must have a documented and specific platform purpose.
2. **Data minimization:** collect only fields necessary for that purpose.
3. **Proportionality:** do not collect more precise or sensitive data than the feature requires.
4. **Transparency:** explain relevant collection, use, sharing, retention and user controls.
5. **Access limitation:** grant staff and services only the access required for their responsibilities.
6. **Security:** protect data in transit, at rest, in backups and in operational workflows.
7. **Lifecycle control:** define retention, deletion, anonymization and provider cleanup before collection begins.
8. **Accountability:** preserve evidence of policy decisions and sensitive administrative actions without copying unnecessary personal data into audit logs.
9. **Default privacy:** new accounts begin with privacy-protective defaults where the PRD and applicable law permit.
10. **No secondary use by assumption:** data collected for one purpose is not automatically available for unrelated advertising, profiling or external sharing.

### 3.2 Prohibited data practices

WHAT IF LAB must not:

- sell users' personal data;
- collect unnecessary identity documents;
- store passwords, raw authentication tokens, OTPs or recovery secrets in application tables;
- expose private profile, interest, activity, billing or moderation data through public endpoints;
- use production personal data in development or test environments without an approved protection method;
- treat optional consent as pre-granted where explicit consent is required;
- use a legal hold as a blanket reason to retain unrelated personal data;
- allow staff to override a valid consent withdrawal or legal restriction;
- use privacy settings as a substitute for server-side authorization;
- expose raw personal data in analytics dashboards when aggregate metrics are sufficient.

### 3.3 Data governance roles

Data responsibility is divided by function:

- **Owner:** accountable for platform-level governance, approved policies, provider registry and oversight; cannot override applicable law or valid user rights.
- **Authorized administrators:** perform only delegated operations within TDOC-03 permissions.
- **Moderators:** access only moderation information required for assigned cases; no general access to billing, security administration or unrelated user exports.
- **Content Editors:** access content and provenance information needed for editorial duties, not unrestricted account data.
- **Support personnel:** use minimum necessary account context and approved support workflows.
- **Automated services:** use scoped service credentials and documented processing purposes.
- **External processors:** receive only documented data required for contracted services under reviewed terms.

The exact permission identifiers remain governed by TDOC-03. This document does not create new permission codes.

---

## 4. Data classification

### 4.1 Canonical classes

The PRD defines four data classes:

| Class | Meaning | Examples | Default handling |
|---|---|---|---|
| `PUBLIC` | Intended for public display under current visibility rules. | Published public Topic, public profile fields, public Community contribution. | Public read is allowed only while the object is published and visible. |
| `INTERNAL` | Operational information not intended for public access. | Internal platform configuration, non-sensitive operational metadata. | Authenticated, role-scoped access. |
| `CONFIDENTIAL` | Personal or business-sensitive data requiring restricted access. | Private profile details, email address, private interests, support requests, non-public activity. | Owner-scoped access and least privilege. |
| `RESTRICTED` | Highly sensitive information with strict access and handling requirements. | Authentication/security events, recovery metadata, private moderation evidence, financial records, sensitive export packages, provider credentials. | Narrow service/staff access, stronger audit and encryption controls. |

The class is assigned to a data field or record based on its actual content and context. A public content object may contain a restricted moderation record about that object; classification is not inherited indiscriminately across all related records.

### 4.2 Classification rules

- Classification must be recorded in the data inventory.
- The most restrictive applicable classification governs a combined dataset or export.
- Public visibility does not make internal audit or moderation metadata public.
- Aggregation does not automatically anonymize data; re-identification risk must be assessed.
- Data exports inherit the strictest classification of their included fields.
- Logs and analytics must not downgrade the classification of the source data.

### 4.3 Sensitive-field inventory

The data inventory must explicitly identify, at minimum:

- account identifiers and verified email addresses;
- profile fields and privacy settings;
- age-assurance or parental-consent evidence, if legally required;
- authentication and security event metadata;
- session/device metadata;
- interests, Collections and activity history;
- user-generated content and contribution history;
- moderation reports, evidence and appeals;
- billing and financial records;
- notification preferences and delivery metadata;
- consent records and policy acceptance;
- support requests and correspondence;
- analytics events and derived metrics;
- data exports and import validation records.

Do not collect an additional sensitive field merely because it may be useful in the future. A documented product purpose and legal basis are required first.

---

## 5. Processing inventory and data-flow register

### 5.1 Required processing registry

WHAT IF LAB must maintain a data-processing registry. Each data category and processing activity must document:

- data name/category;
- exact fields or field groups;
- purpose;
- applicable legal basis, as confirmed by legal review;
- whether consent is required;
- collection source;
- storage location and region where known;
- data classification;
- authorized roles/services;
- recipient categories and third-party processors;
- retention trigger and approved retention period;
- deletion, anonymization or archival method;
- export eligibility;
- cross-border transfer status and safeguards;
- owner of the processing activity;
- last review date and change history.

The registry must be versioned. Material changes to collection, purpose, provider, location or retention require review before deployment.

### 5.2 Initial processing-purpose inventory

| Processing purpose | Typical data | Owning module |
|---|---|---|
| Account operation | Auth identity reference, profile, account status, verification state | Supabase Auth / Account |
| Platform functionality | Preferences, interests, Collections, content references | Profile / Collections |
| Personalization | Discovery activity, search history, recommendation signals | Discovery / Search |
| Community participation | Comments, reactions, mentions, block relationships | Community |
| Moderation and safety | Reports, cases, evidence, decisions, appeals | Moderation |
| Security | Sanitized authentication events, session metadata, audit references | Auth / Security |
| Billing | Subscription, payment, refund and invoice records | Billing |
| Support | User-submitted support messages and case metadata | Support |
| Notifications | Notification preferences, logical notifications and delivery metadata | Notifications |
| Analytics | Minimized event data and aggregated metrics | Analytics |
| Legal/compliance | Consent records, policy acceptance, lawful hold references | Privacy / Legal |

This table is an initial map, not a final exhaustive record of processing. Every production feature must be added to the registry before it begins collecting personal data.

### 5.3 Data-flow mapping

For every processing activity, document:

1. collection point;
2. trusted source of the data;
3. validation and transformation;
4. database/storage destination;
5. services that can access it;
6. external processor recipients;
7. public/private visibility behavior;
8. backup and replication path;
9. export behavior;
10. retention trigger;
11. deletion/anonymization propagation;
12. incident response owner.

Data flows must include asynchronous systems such as outbox events, background jobs, analytics pipelines, email providers, object storage, caches and backups.

### 5.4 Development and test environments

- Production personal data must not be copied into development/test environments by default.
- Use synthetic or appropriately anonymized test data.
- Any approved exception requires a documented purpose, access restriction, protection method, time limit and deletion plan.
- Test exports must not contain live personal data unless specifically approved and protected.
- Debugging output must not reveal secrets or unnecessary personal data.
- Production database snapshots used for testing require a separate security/privacy review.

---

## 6. Data subject transparency and user privacy controls

### 6.1 User-facing privacy settings

Users must have clear controls for:

- profile visibility;
- Interest Node visibility;
- Collection visibility;
- activity privacy;
- email/notification preferences;
- applicable cookie and optional analytics preferences;
- consent review and withdrawal where available;
- data export;
- account deletion.

A setting must describe what it changes and what it does not change. For example, hiding a profile does not necessarily remove public content already published under a separate visibility policy.

### 6.2 Privacy defaults

- Apply strong privacy defaults for minors where the account is lawfully eligible.
- Avoid exposing sensitive profile fields by default.
- Do not expose private interests or activity through public search.
- Do not allow a privacy toggle to bypass content authorization, blocking or moderation.
- Do not use targeted advertising or unnecessary tracking as a default product behavior.
- User-facing privacy controls must be consistent across web, email previews, search, notifications and exports.

Exact default visibility for each profile field and activity type must be reconciled with the relevant PRD sections and legal review before implementation.

### 6.3 Public contributions and shared discussions

A user's public contribution may be connected to shared discussions, replies, reactions, Collections or immutable content versions.

Account deletion must not blindly cascade-delete shared objects or destroy the integrity of other users' Collections and discussion threads.

The product must define, before launch, whether each contribution type is:

- deleted;
- anonymized while preserving the shared object;
- retained with attribution removed;
- archived or hidden;
- retained under a documented legal or contractual basis.

The decision must be consistent with Terms of Service, copyright ownership/licensing, moderation requirements and applicable law.

### 6.4 User transparency

Privacy Policy and in-product explanations must describe:

- categories of information collected;
- purposes and applicable legal bases;
- storage and processing locations where required;
- third-party processor categories;
- international transfers;
- retention criteria;
- export and deletion processes;
- public contribution treatment;
- minors' privacy safeguards;
- how to exercise rights or contact the platform.

Do not promise absolute deletion from every backup or provider at the moment a user clicks Delete. Explain the verified deletion lifecycle and any lawful, technically bounded residual retention.

---

## 7. Minors' privacy and jurisdiction launch controls

### 7.1 Jurisdiction-specific age requirements

The minimum permitted age must be determined through qualified legal review for every target jurisdiction.

This document does not set a universal minimum age and does not select a legal interpretation of Uzbekistan law, GDPR/GDPR-K, COPPA or any other jurisdictional framework.

Before enabling registration in a jurisdiction, the launch checklist must record:

- applicable privacy and child-protection laws;
- minimum age and any age-assurance requirement;
- parental/legal guardian consent requirements, if any;
- rules for processing children's personal data;
- applicable user rights and request-handling requirements;
- international transfer restrictions;
- required notices and policy language;
- regulator/contact obligations where applicable;
- approved technical and operational safeguards;
- named legal reviewer and approval date.

### 7.2 No age-restriction bypass

- Do not provide a mechanism to bypass a legally applicable age restriction.
- Do not encourage users to falsify age information.
- Do not collect identity documents by default.
- If age assurance is legally required, select the least intrusive method that meets the reviewed requirement.
- Store only the minimum result/evidence necessary; do not retain raw identity documents unless specifically required and legally reviewed.
- Restrict access to age-assurance data as RESTRICTED.

### 7.3 Minor safety defaults

The MVP must preserve the PRD safeguards:

- no direct messaging between users;
- strong privacy defaults;
- appropriate moderation and reporting;
- no inappropriate or sexually explicit content;
- no unnecessary tracking or targeted advertising;
- additional safeguards for minors' personal information.

Support and Owner Inbox are separate from user-to-user DMs. A support channel must not accidentally become an unmoderated private messaging feature.

### 7.4 Launch gate

No jurisdiction may be launched until its required legal review and safeguards are completed.

The Owner cannot waive a mandatory legal requirement through a product setting or administrative override. Where the founder is a minor, legal contracts, provider agreements, payment arrangements and other binding business commitments must be handled by a parent or legal guardian as appropriate under the PRD and applicable law.

---

## 8. Consent, preferences and policy acceptance

### 8.1 Separate consent purposes

Consent must be transparent and separate where required.

At minimum, distinguish:

- essential account/service processing;
- optional analytics;
- functional cookies or storage where consent is required;
- marketing communications;
- any additional optional processing that requires separate consent.

Marketing consent is separate from essential service communications. Notification preferences in TDOC-09 are not a substitute for a legally required consent record.

### 8.2 Consent Manager

Where consent is required, the user must be able to:

- Accept All;
- Reject Optional;
- Customize;
- Save Preferences;
- Change Preferences;
- Withdraw Consent.

Optional consent must not be pre-enabled where explicit consent is legally required. Rejecting optional consent must not disable essential account security or transactional service functionality.

### 8.3 Consent record

The consent record must support:

- subject/account reference;
- consent category/purpose;
- status;
- policy/notice version;
- timestamp in UTC;
- collection method/source;
- relevant jurisdiction where needed;
- withdrawal timestamp and method;
- evidence/reference needed to demonstrate the choice;
- processing context/version.

Do not store more evidence than necessary. A consent record must not contain raw identity documents, passwords or authentication tokens.

### 8.4 Withdrawal behavior

- Withdrawal applies to future processing that depends on that consent, subject to applicable legal exceptions.
- Stop optional processing and future optional sends within the documented operational timeframe.
- Update downstream processors where required by the data-flow and provider contract.
- Record withdrawal without erasing the evidence that the choice was made.
- Do not misrepresent withdrawal as deletion of all previously lawfully processed records.
- Do not allow an administrator to re-enable optional consent on a user's behalf.

### 8.5 Policy versioning and renewed acceptance

The Owner Legal Policy Manager should support:

- policy versions;
- effective dates;
- change comparisons;
- user notifications;
- required renewed acceptance;
- policy history.

Store which version a user accepted, when and by what method. Whether a policy change requires renewed acceptance must be determined by the policy's legal/product classification, not by a blanket rule.

Policy acceptance must not be bundled with optional marketing consent.

---

## 9. User data export

### 9.1 Export capability

Users must be able to request an export of supported account data.

The PRD indicates that an export should include available:

- account information;
- profile and interests;
- created content;
- Collections;
- contributions;
- activity records;
- billing history where legally and technically available.

The export is a user data portability feature, not a raw database dump.

### 9.2 Export authorization

Before creating an export:

1. authenticate the account;
2. require appropriate re-authentication for sensitive or high-risk exports;
3. verify that the requester controls the account;
4. determine the export scope and data categories;
5. apply current privacy, visibility and legal restrictions;
6. exclude data belonging to other users;
7. exclude secrets and data that must not be exported;
8. create an auditable export request.

Do not expose whether another email address or account exists through export endpoints.

### 9.3 Export exclusions

Never include:

- passwords or password hashes;
- active sessions, access tokens or refresh tokens;
- OTPs, recovery codes or recovery tokens;
- payment card numbers, CVV or provider credentials;
- another user's private information;
- confidential moderator notes or private reporter identity;
- internal security risk scores or secrets;
- legally retained restricted records where disclosure is not permitted;
- provider API keys, signing secrets or internal credentials.

Where a record includes both the user's data and another person's data, export only the requester's own data or a minimized representation that does not disclose the other person.

### 9.4 Export format and integrity

The final format is an implementation decision, but the export must be:

- machine-readable;
- documented with a schema/version manifest;
- separated into clear data categories;
- timestamped in UTC;
- explicit about omitted/unavailable categories;
- integrity-checkable;
- safe to parse without executing content.

A proposed package may include JSON data files and a manifest. This is a proposal, not a fixed requirement until the API/export specification approves it.

### 9.5 Export delivery and expiry

- Exports must be generated asynchronously for large accounts.
- Provide a secure, authenticated download path.
- If a time-limited link is used, it must be short-lived, revocable where supported and bound to the intended account/request.
- Do not expose public or guessable export URLs.
- Encrypt temporary export artifacts where supported.
- Automatically remove temporary packages according to an approved retention period.
- Log export request, completion, download and failure metadata without logging the export contents.
- Notify the user through an approved channel when the export is ready, without including the data package as an email attachment by default.

The exact download-link lifetime, package-size threshold, export concurrency and temporary artifact retention are open implementation decisions.

### 9.6 Export failure

If export generation fails:

- preserve a sanitized failure record;
- do not publish a partial package as complete;
- allow safe retry;
- retain idempotency for the same request where appropriate;
- notify the user without exposing internal system details;
- alert authorized operators for repeated or systemic failures.

---

## 10. Supported data import

### 10.1 Scope

The PRD requires users to be able to import supported account data through a validated process. Import is not a database restore and must not allow a user to overwrite platform security state or claim ownership of another user's data.

The initial supported import categories must be explicitly defined by the product/API specification. Candidate user-owned categories include selected profile preferences, interests, Collections and user-authored content where ownership and rights can be verified.

### 10.2 Required workflow

Import must support:

1. authenticated request;
2. file/type validation;
3. schema and version validation;
4. malware/content safety checks appropriate to supported formats;
5. preview;
6. validation report;
7. duplicate detection and resolution;
8. explicit user confirmation;
9. transactional or safely staged import;
10. completion/failure report;
11. audit metadata and cleanup of temporary files.

### 10.3 Import exclusions

The following must not be imported:

- passwords;
- active sessions;
- access or refresh tokens;
- payment tokens or provider credentials;
- legally retained records;
- data belonging to other users;
- moderation decisions or private evidence;
- another user's comments, reactions or private profile data;
- internal roles or permissions;
- account status or privileged settings;
- consent evidence purporting to represent another person.

Imported content must not automatically become published or bypass the editorial/moderation workflow.

### 10.4 Ownership and duplicate handling

- Validate ownership for every imported object.
- Use stable external IDs only as import references, never as authority to overwrite an existing account or object.
- Show duplicate conflicts in preview.
- Require explicit resolution where an import may create duplicates or change existing data.
- Preserve immutable content-version rules.
- Do not import a published content version as if it had been reviewed by WHAT IF LAB.
- Respect copyright, licensing and provenance requirements.

### 10.5 Import security

- Enforce file size and type limits.
- Reject malformed or unsupported files.
- Treat imported text/markup as untrusted input.
- Prevent archive/path traversal and unsafe file handling.
- Do not execute imported scripts or macros.
- Scan uploaded import files where supported and proportionate.
- Delete temporary import artifacts according to the approved schedule.
- Rate-limit import attempts and audit sensitive outcomes.

---

## 11. Account deletion and the 30-day cancellation period

### 11.1 Single lifecycle authority

TDOC-04 owns the account deletion state machine and the authoritative deletion process.

The platform account status follows OD-03:

- `ACTIVE`
- `PENDING_VERIFICATION`
- `RESTRICTED`
- `SUSPENDED`
- `BANNED`
- `DELETION_REQUESTED`
- `DELETION_SCHEDULED`
- `DELETED_ANONYMIZED`

`RESTORED` is an audited transition, not a stored account status.

Do not create a separate privacy-specific deletion status that conflicts with `profiles.account_status`. A deletion request may have its own operational record and processing-step state, while the canonical account status remains the platform authority.

### 11.2 Request initiation

The account deletion flow must:

1. begin from account settings or an approved support route;
2. explain consequences, the 30-day cancellation period, public-contribution treatment and legally retained records;
3. require explicit confirmation;
4. require email verification or an equivalent secure confirmation;
5. require re-authentication; privileged accounts require MFA;
6. create an audited deletion request;
7. transition to `DELETION_REQUESTED`;
8. after secure confirmation, transition to `DELETION_SCHEDULED`.

The user must receive a clear confirmation and the exact cancellation deadline.

### 11.3 Exact deadline calculation

The 30-day cancellation deadline is an exact UTC instant calculated from the server-recorded confirmation timestamp:

`cancellation_deadline = confirmed_at + INTERVAL '30 days'`

Requirements:

- Store `confirmed_at`, `cancellation_deadline` and `scheduled_deletion_at` as timezone-aware timestamps.
- Preserve seconds and fractional seconds; do not round to a calendar date.
- Display the deadline in the user's locale/time zone while UTC remains authoritative.
- Accept cancellation only when server time is strictly earlier than the deadline.
- At or after the deadline, the cancellation window is closed.
- Client clocks are never authoritative.
- Scheduler and deletion workers must be idempotent and safe to retry.

This is 30 elapsed days, not “the end of the 30th calendar day”.

### 11.4 During the cancellation period

- The user may securely cancel before the exact deadline.
- The user must be able to see the scheduled-deletion state and deadline.
- Ordinary platform access remains restricted by default; any permitted limited access must be explicitly specified.
- Cancellation requires account ownership verification and is audited.
- Cancellation restores the prior eligible account state only after checking current moderation/security restrictions.
- Cancellation must not erase an existing suspension, restriction or ban.
- A deletion request must not be silently cancelled by an unrelated login or support action.

### 11.5 After the deadline

The deletion worker must:

1. claim the due request using an idempotent lease;
2. re-check server time, current account status, cancellation state and legal holds;
3. revoke active sessions and authentication methods as required;
4. delete or anonymize personal data in primary tables according to the approved data map;
5. remove or anonymize applicable storage objects, caches, search projections and third-party copies according to provider capability and lawful retention;
6. preserve only financial or other records required by applicable law, segregated and access-restricted;
7. apply the approved treatment for public contributions and shared discussions;
8. write an append-only completion audit event without retaining unnecessary personal data;
9. transition to `DELETED_ANONYMIZED` only after required processing and verification succeed.

If a required deletion step fails, do not mark the account complete. Record a sanitized failure, retry safely, alert the responsible operator and retain the appropriate in-progress state.

### 11.6 Deletion completion and verification

Completion requires evidence that:

- the primary account/profile data was processed according to the approved map;
- Auth identity/session access was revoked or deleted as specified;
- user-owned storage objects were processed;
- search and cache projections were invalidated or queued for verified cleanup;
- applicable third-party deletion requests were issued and tracked;
- retained records have an approved legal basis and restricted access;
- shared content has the approved delete/anonymize/retain treatment;
- the completion audit event contains no unnecessary personal data.

The system must distinguish “request submitted”, “primary system processing complete”, “third-party request pending” and “backup expiry pending” where those statuses are relevant. Do not claim all copies have been physically erased if a provider's backup lifecycle has not yet expired.

---

## 12. Retention schedule and lifecycle controls

### 12.1 No invented retention periods

The PRD requires separate retention rules for account data, security logs, billing records, support tickets, analytics, user-generated content and deleted accounts.

This draft does not invent numeric retention periods for these categories. Each period must be approved through legal, product, security and operational review, taking account of purpose, applicable law, contractual duties, dispute windows, backup capability and data minimization.

A retention schedule is incomplete until every production data category has:
- a defined trigger;
- an approved duration or review criterion;
- a disposition action;
- an exception/hold rule;
- an owner;
- a verification method.

### 12.2 Required retention matrix

| Data category | Retention trigger | Required disposition | Authority / dependency |
|---|---|---|---|
| Account/profile data | Account lifecycle event or purpose end | Delete or anonymize applicable fields; preserve only justified records | TDOC-04; legal review |
| Auth/session data | Provider session lifecycle and account deletion | Revoke/delete through supported Auth controls; never retain tokens in app tables | Supabase Auth; TDOC-04 |
| Security logs | Event time / security retention policy | Retain only for approved security purpose; restrict access; expire under schedule | PRD 11; security review |
| Billing/payment/refund/invoice records | Transaction and statutory/accounting trigger | Retain only as required; segregate and restrict; do not erase lawful financial evidence through account deletion | Billing spec; legal/accounting review |
| Support tickets | Case closure and dispute/obligation trigger | Delete or anonymize when no longer needed; preserve scoped legal evidence if justified | Support spec; legal review |
| Analytics events | Event time and analytics purpose | Aggregate, anonymize or delete under schedule; avoid indefinite raw event retention | PRD 11; analytics spec |
| User-generated content | Content lifecycle, account deletion and rights/retention trigger | Delete, hide, archive or anonymize according to content type and legal/ownership rules | Content specs; TDOC-07 |
| Collections and activity | Account request and feature purpose | Export where supported; delete/anonymize personal references while preserving other users' integrity | Profile/Collections specs |
| Notification records | Notification creation and delivery lifecycle | Apply user-facing deletion separately from required delivery/audit retention | TDOC-09 |
| Moderation reports/evidence/appeals | Case closure, appeal and safety/legal obligations | Restrict, retain or delete according to approved moderation schedule; minimize reporter identity | TDOC-07; legal review |
| Consent and policy acceptance | Consent/policy event and applicable accountability period | Preserve minimal evidence of choices and withdrawals under approved schedule | PRD 11; legal review |
| Data export packages | Export generation and download lifecycle | Secure temporary storage; expire/delete package and temporary artifacts | This specification; API/storage |
| Import packages | Import completion/failure | Delete temporary upload and processing artifacts under schedule | This specification; storage |
| Backups | Backup creation and expiry | Expire according to backup policy; ensure deleted data is not reintroduced into live systems after restore | CR-036 |
| Provider copies | Provider processing and deletion request | Request deletion where required; track confirmation/contractual lifecycle | Provider registry and DPA |
| Audit logs | Audited action and accountability requirement | Append-only; access-restricted; retain per approved schedule; no ordinary edits/deletes | CR-031; TDOC-02 |

### 12.3 Basic Discovery History and Pro

CR-011 establishes:

- Basic Discovery History: 30 days.
- Pro: full available history subject to retention rules.

This is a product-access rule, not a universal retention period for all Discovery data. It does not authorize indefinite storage of raw personal analytics, nor does it override deletion, legal retention, privacy or security requirements.

The Discovery specification must define what counts as “history”, how expiry works, whether exports include available history and how deletion interacts with account state. Pro status must not override lawful retention limits or a valid deletion request.

### 12.4 Retention automation

Retention workers must:

- operate from approved, versioned retention policies;
- select only eligible records;
- use idempotent batch processing;
- support dry-run/report mode before destructive execution;
- preserve legal holds and documented exceptions;
- avoid broad cascading deletes;
- record counts and outcomes without copying unnecessary personal data;
- retry safely and expose failures to authorized operators;
- provide a verification report;
- prevent deleted/anonymized data from being reintroduced through ordinary replication or restore workflows.

A policy change must not retroactively delete records until the change is reviewed, approved and tested.

---

## 13. Anonymization, pseudonymization and shared-data integrity

### 13.1 Distinction

- **Deletion** removes data from the applicable system or record according to the approved deletion method.
- **Anonymization** transforms data so the individual is no longer identifiable using means reasonably available under the applicable assessment.
- **Pseudonymization** replaces direct identifiers with a separate reference; it remains personal data where re-identification is possible.

Do not label pseudonymized data “anonymous” merely because a display name or email has been removed.

### 13.2 Anonymization requirements

An anonymization process must:

- identify direct and indirect identifiers;
- assess re-identification risk in combination with other data;
- remove or transform linkage keys where required;
- avoid preserving unnecessary unique behavioral fingerprints;
- document the method and validation;
- ensure downstream analytics/search/export copies receive the appropriate treatment;
- retain only a minimal audit proof that the operation occurred.

The exact anonymization method is data-category-specific and requires review. A single generic “replace username with Deleted User” rule is not sufficient for all data.

### 13.3 Shared contributions

For content, comments, replies, reactions and Collections:

- preserve referential integrity for other users where required;
- do not expose deleted account identity through stale caches or search indexes;
- preserve immutable content-version history only where a valid purpose and legal basis remain;
- remove or anonymize authorship references according to the approved content policy;
- do not delete another user's contribution merely because it referenced the deleted user;
- maintain moderation and appeal integrity under the TDOC-07 retention rules;
- do not turn a deleted user's private data into public data through an export or anonymization job.

### 13.4 Collections and content ownership

Content deletion/archiving must preserve Collection integrity under CR-018.

- A deleted or unavailable item must not corrupt the Collection.
- The UI may display an unavailable/removed item state where appropriate.
- Ownership and attribution must be updated according to the content lifecycle policy.
- Legal retention must be scoped to the specific record and purpose.
- A Collection must not retain unnecessary personal metadata solely because one item remains referenced.

---

## 14. Backups, caches, search indexes and recovery

### 14.1 Backup lifecycle

CR-036 requires multi-layer backups, restore tests and defined recovery targets. PRD Section 11 requires backup retention and expiration to be documented.

The backup policy must define:

- backup types and schedules;
- storage locations/regions;
- encryption and access controls;
- retention and expiry periods;
- restoration permissions;
- restore verification;
- incident recovery objectives;
- handling of deletion requests against backup copies;
- provider responsibilities and backup expiration semantics.

Numeric backup retention, RPO and RTO values are not set by this document; they require the dedicated recovery specification, measured capability and Owner approval.

### 14.2 Deletion and backups

Deletion from the live database does not necessarily mean immediate physical erasure from an immutable backup.

The platform must:

- explain the verified backup-expiry behavior in its policy;
- ensure backups are access-restricted and not used as ordinary query sources;
- prevent deleted data from being reintroduced into active systems after restoration;
- replay deletion/anonymization tombstones or equivalent records after restore;
- track when the last backup containing the data expires, where technically possible;
- avoid retaining a separate copy indefinitely merely to prove deletion.

A restored backup must not silently restore a deleted account to active status.

### 14.3 Cache and search cleanup

Deletion/privacy changes must propagate to:

- application caches;
- CDN caches where user-specific/private data may exist;
- search indexes;
- recommendation projections;
- analytics staging systems where applicable;
- notification destination previews;
- derived exports and materialized views.

Cache invalidation and search cleanup must be idempotent and observable. Public content cache invalidation must not be confused with private user-data deletion.

### 14.4 Storage objects

Supabase Storage is governed by CR-032 and the storage/media specification.

- Every object must have a database metadata record and documented owner/purpose.
- Access policies must enforce private/public visibility.
- Deletion jobs must reconcile object metadata with actual storage objects.
- Failed object deletion must remain visible as an incomplete task.
- Temporary export/import files require automatic expiry.
- No user profile-photo or Community-media upload feature may be added in conflict with the MVP restriction.
- Provider-side object versioning/backup behavior must be included in the deletion and retention review.

### 14.5 Restore procedure and deletion reconciliation

After restoring a backup:

1. isolate the restored environment from public traffic;
2. verify backup integrity;
3. apply migrations and recovery steps;
4. replay authoritative deletion/anonymization records created after the backup timestamp;
5. reapply consent withdrawals and account restrictions where required;
6. rebuild search/cache projections without deleted data;
7. verify provider/storage cleanup queues;
8. run privacy and security checks;
9. obtain the required recovery approval before relaunch.

The recovery process must be consistent with CR-036 and the dedicated backup/recovery specification.

---

## 15. Third-party processors and international transfers

### 15.1 Provider registry

The PRD's initial provider registry includes:

- Supabase;
- Vercel;
- Cloudflare;
- GitHub;
- selected payment provider;
- selected email provider.

This list is a planning inventory, not proof that every provider is currently configured, contracted or approved for production personal-data processing.

### 15.2 Required provider assessment

For each provider, document:

- service and processing purpose;
- data categories shared;
- data classification;
- data locations/regions;
- security practices;
- privacy policy and contractual terms;
- Data Processing Agreement status;
- subprocessors;
- access permissions and support access;
- breach notification terms;
- retention and deletion policies;
- backup behavior;
- international transfer mechanism, where applicable;
- exit/migration plan;
- review owner and review date.

### 15.3 Data Processing Agreements

Third-party processing must be covered by reviewed contractual terms where required.

Do not send production personal data to a provider before the required privacy/security and contractual review is complete. Provider terms must address processing scope, confidentiality, security, subprocessors, incident notification, deletion/return and audit/cooperation requirements as applicable.

### 15.4 International data transfers

International transfers must have an appropriate legal basis and required safeguards, such as Standard Contractual Clauses where applicable.

Before enabling a transfer, record:

- exporting and receiving jurisdictions;
- data categories and purposes;
- recipient/provider;
- applicable transfer mechanism;
- supplementary safeguards where required;
- access and onward-transfer restrictions;
- legal review and approval.

Special care is required for minors' personal information. Do not assume that choosing a provider's region automatically resolves every legal transfer requirement.

### 15.5 Provider exit plan

For every provider, document how to:

- export required platform data in a supported format;
- migrate service configuration and metadata;
- revoke credentials and integrations;
- verify data transfer integrity;
- request deletion of provider-held copies;
- track backup expiration;
- retain only records that have a continuing lawful basis;
- document service termination and final verification.

---

## 16. Security controls for personal data

### 16.1 Access control

- Apply server-side authorization and RLS together.
- Use least-privilege service credentials.
- Separate production and non-production access.
- Restrict RESTRICTED data to explicitly authorized roles/services.
- Require stronger authentication for privileged exports, provider configuration and sensitive deletion overrides.
- Audit sensitive data access and export.
- Ordinary administrators must not modify or delete append-only audit records.

### 16.2 Encryption and secrets

- Use HTTPS/TLS for data in transit.
- Use encryption at rest for databases, storage and backups where supported.
- Store secrets in approved server-side secret management.
- Rotate credentials and revoke compromised secrets.
- Do not put API keys, SMTP credentials, provider secrets, passwords, tokens or recovery codes in frontend code, public repositories, analytics or unrestricted logs.
- Encryption key management and recovery must be defined by the security specification.

### 16.3 Logging and telemetry

Logs must:

- use correlation IDs rather than unnecessary direct identifiers;
- sanitize email addresses and other personal fields where practical;
- exclude passwords, OTPs, recovery tokens and session tokens;
- avoid full request/response bodies by default;
- restrict access by operational role;
- follow a defined retention schedule;
- preserve audit integrity;
- support incident investigation without becoming a secondary uncontrolled personal-data store.

### 16.4 Administrative exports and access

- Sensitive exports require explicit authorization and audit.
- Bulk access must be limited to a documented purpose.
- Moderation, billing, security and support data must remain separated by permission boundaries.
- Staff must not browse user data out of curiosity.
- Administrative access must not override a user's lawful privacy choices.
- Emergency access must be time-limited, reasoned and audited.

---

## 17. Privacy incidents and data breaches

### 17.1 Incident handling

A suspected privacy incident follows the security incident process:

`Detection → Triage → Containment → Investigation → Recovery → Post-Incident Review`

The incident process must coordinate with the security specification and PRD Section 11.

### 17.2 Incident categories

Potential incidents include:

- unauthorized access to private profile or activity data;
- exposure of another user's export;
- public access to restricted storage objects;
- accidental disclosure through notifications/email previews;
- provider breach or unauthorized subprocessor access;
- lost/stolen credentials or secrets;
- improper retention or failed deletion;
- restored backup reintroducing deleted personal data;
- unauthorized staff access or export;
- consent withdrawal not propagated to optional processing.

### 17.3 Required response

- contain unauthorized access or disclosure;
- preserve relevant security evidence without expanding exposure;
- identify affected data categories and users where possible;
- identify providers/subprocessors involved;
- assess ongoing risk and scope;
- restore secure configuration;
- validate deletion/containment actions;
- document timeline, decisions and evidence;
- assess legal notification obligations with qualified counsel;
- provide legally required notices within applicable deadlines;
- conduct a post-incident review and corrective action tracking.

Do not invent a universal breach-notification deadline in this technical document. The applicable deadline and recipient depend on jurisdiction and incident facts.

### 17.4 Owner escalation

Critical incidents must trigger Owner notifications and appropriate escalation under the security incident policy. Where the Owner/founder is a minor, legal and contractual incident obligations must be coordinated with the responsible parent/guardian and qualified professionals as appropriate.

---

## 18. Logical data responsibilities

TDOC-02 owns final physical schema. This document defines logical responsibilities only.

| Entity/concept | Responsibility |
|---|---|
| `profiles` | Platform profile and canonical account status; linked to Supabase Auth identity. |
| Supabase Auth identity | Credentials, verified identity attributes and provider-managed authentication state. |
| Account deletion request | Request, confirmation timestamp, exact deadline, cancellation, processing and completion references. |
| Account status history | Audited account lifecycle transitions; does not create a competing status authority. |
| User privacy settings | Profile, interests, Collections and activity visibility preferences. |
| Consent records | Category/purpose, policy version, status, method, timestamp and withdrawal evidence. |
| Policy versions/acceptance | Versioned legal notices, effective dates and user acceptance where required. |
| Data processing registry | Data categories, purpose, legal basis, storage, recipients, retention and disposition. |
| Export request | Authenticated request, scope, status, timestamps and safe artifact reference. |
| Export artifact metadata | Temporary package metadata, expiry and download audit; never public package content. |
| Import request | File validation, preview, duplicate decisions, confirmation and processing outcome. |
| Retention policy/ledger | Approved policy version, due records, processing outcome and exception references. |
| Legal hold record | Specific scope, legal basis/reason, authority, review/expiry and audit trail. |
| Provider registry | Processor, service, data categories, region, agreement and exit/deletion status. |
| Deletion propagation job | Cache/search/storage/provider cleanup and retry state using shared job infrastructure. |
| Shared `audit_logs` | Append-only, tamper-evident evidence of sensitive actions. |
| Shared `outbox_events` and background jobs | Reliable propagation of deletion, consent and retention events. |

### 18.1 Schema constraints

The final schema must:

- use Supabase Auth as identity authority;
- link profile records to Auth identity;
- avoid duplicate credentials/session token tables;
- represent all timestamps as timezone-aware UTC instants;
- preserve exact deletion deadline precision;
- distinguish consent purpose and status;
- version retention policies;
- support scoped legal holds;
- record export/import request state without storing package contents in ordinary tables;
- support idempotent deletion/retention jobs;
- define FK behavior that does not cascade-delete required billing/audit evidence;
- apply RLS and server-side authorization;
- minimize direct personal identifiers in operational and audit records.

### 18.2 No second audit stream by default

CR-031 and TDOC-02 establish one global append-only audit stream for platform/security actions. A module-specific operational view may be implemented, but it must not create duplicate canonical audit events. Any separate restricted billing audit projection must be justified by finance access, retention or reconciliation requirements and linked to the global audit architecture.

---

## 19. API and workflow requirements

The API specification must define endpoints and schemas for:

- read/update own privacy settings;
- view consent state and history where appropriate;
- accept/withdraw optional consent;
- view applicable policy versions and acceptance state;
- request data export;
- check export status and securely download the package;
- preview and validate supported import;
- confirm/cancel an import;
- request account deletion;
- view exact deletion deadline;
- cancel deletion before the deadline;
- access support/privacy request workflow;
- authorized administrative processing/retention operations.

### 19.1 User request authorization

Every user request must derive the subject identity from the authenticated session. A client-supplied account ID is not proof of ownership.

High-risk operations such as export and deletion require re-authentication or equivalent verification according to the security policy.

### 19.2 Administrative workflow

Administrative actions must:

- verify the actor's role and granular permission server-side;
- enforce least privilege;
- require a documented reason for exceptional access or override;
- record an audit event;
- avoid exposing full personal data in dashboards;
- prevent an administrative control from overriding legal restrictions or valid consent choices.

### 19.3 Asynchronous processing

Large exports, deletion propagation, retention cleanup and provider deletion requests must use the shared Transactional Outbox/background-job architecture.

- Do not run long destructive operations inside a browser request.
- Use idempotency keys and leases.
- Track per-system completion.
- Retry transient failures safely.
- Send exhausted jobs to the shared DLQ.
- Require audited manual replay.
- Do not mark an overall request complete while required steps remain unresolved.

---

## 20. Failure handling and edge cases

- **Auth provider unavailable:** fail closed for high-risk export/deletion confirmation; do not infer identity from a client-provided email.
- **Deletion worker timeout:** retry using the same idempotency identity; do not duplicate destructive side effects.
- **Storage deletion failure:** retain an incomplete task and alert operators; do not mark full completion.
- **Search/cache cleanup failure:** restrict access through authoritative checks while retrying projection cleanup.
- **Provider deletion unavailable:** record the request, retry or escalate according to contract; do not claim completion without evidence.
- **Legal hold conflict:** pause only the scoped affected records; continue unrelated deletion where safe and legally permitted.
- **Cancellation at deadline boundary:** evaluate server time against the exact stored deadline; equality or later means the cancellation window is closed.
- **Concurrent deletion cancellation:** serialize or use compare-and-set state transitions so only one valid transition wins.
- **Backup restoration:** replay deletion and consent-withdrawal records before restoring public traffic.
- **Export race with deletion:** define whether export is cancelled, completed under the verified request, or denied; never expose a stale package after access has been revoked.
- **Import duplicate conflict:** require preview and explicit resolution; do not silently overwrite user data.
- **Account restriction/ban:** deletion does not automatically clear moderation state or legal evidence.
- **User-generated content references:** preserve other users' integrity while applying the approved attribution treatment.
- **Consent withdrawal during queued email:** TDOC-09 must re-check the latest applicable consent/preferences before sending optional marketing content.
- **Provider webhook delay:** reconcile the latest verified provider event without exposing private payloads or regressing authoritative state.

---

## 21. Privacy and retention observability

The Owner/authorized privacy dashboard should show aggregated operational status, including:

- open export requests;
- completed/failed export requests;
- open deletion requests and upcoming deadlines;
- deletion jobs pending, failed or awaiting provider action;
- retention jobs due, completed and failed;
- records under legal hold by category and status;
- provider deletion requests pending/confirmed;
- consent configuration and aggregated consent statistics;
- policy versions and acceptance status;
- privacy/security incident counts and status;
- backup expiry/recovery reconciliation status.

Dashboards must not expose unnecessary user-level personal data. Access to subject-level details must be role-scoped and audited.

Metrics must distinguish:
- request accepted;
- primary-system processing complete;
- provider request submitted;
- provider deletion confirmed;
- backup expiry pending;
- overall verified completion.

---

## 22. Testing and acceptance criteria

### 22.1 Data governance

- [ ] Every production data category has a documented purpose, classification, legal basis, storage location, access rule and retention disposition.
- [ ] Processing registry is versioned and reviewable.
- [ ] Data flows include third-party processors, caches, search, backups and asynchronous jobs.
- [ ] Production personal data is not used in development/test by default.
- [ ] No user personal data is sold.
- [ ] Data collection is minimized and no unnecessary identity documents are collected.

### 22.2 Privacy controls and consent

- [ ] Profile, interests, Collections and activity privacy controls are enforced server-side.
- [ ] Privacy defaults are reviewed for minor safety.
- [ ] Optional consent is not pre-enabled where explicit consent is required.
- [ ] Marketing consent is separate from essential service communications.
- [ ] Consent records include category, status, policy version, timestamp, method and withdrawal.
- [ ] Consent withdrawal propagates to relevant optional processing and providers.
- [ ] Administrative controls cannot override legal restrictions or valid user choices.

### 22.3 Export/import

- [ ] Export requires authenticated ownership and appropriate high-risk verification.
- [ ] Export contains only supported data belonging to the requester.
- [ ] Passwords, sessions, tokens, payment secrets and other users' data are excluded.
- [ ] Export artifacts are private, integrity-checkable and expire under an approved schedule.
- [ ] Export status and download actions are audited without logging package contents.
- [ ] Import supports preview, validation, duplicate handling and explicit confirmation.
- [ ] Import rejects passwords, active sessions, payment tokens, legally retained records and other users' data.
- [ ] Imported content cannot bypass editorial/moderation review.
- [ ] Temporary import/export artifacts are securely cleaned up.

### 22.4 Account deletion

- [ ] Deletion requires explicit confirmation and secure re-authentication.
- [ ] Deletion uses the single TDOC-04 account lifecycle.
- [ ] The cancellation deadline is exactly 30 elapsed days from the server-recorded confirmation timestamp.
- [ ] Deadline precision includes seconds/fractional seconds; no calendar-date rounding occurs.
- [ ] Cancellation is accepted only strictly before the deadline.
- [ ] Cancellation does not erase moderation restrictions or bans.
- [ ] Deletion workers are idempotent and safe to retry.
- [ ] Account completion is not recorded while required deletion steps remain unresolved.
- [ ] Shared content and Collection integrity follow CR-018 and approved ownership rules.
- [ ] Lawfully retained financial records are segregated and access-restricted.
- [ ] Deletion is reconciled across primary DB, Auth, storage, cache, search and providers.
- [ ] Backup restoration cannot silently resurrect deleted accounts/data.

### 22.5 Retention, providers and security

- [ ] Each data category has an approved retention period or review criterion.
- [ ] No numeric retention period is invented without legal/product approval.
- [ ] Legal holds are scoped, justified, reviewable and audited.
- [ ] Third-party providers have documented processing and transfer assessments.
- [ ] Provider exit/deletion plans are documented.
- [ ] Sensitive data is encrypted in transit and at rest where supported.
- [ ] RLS and server-side authorization are both enforced.
- [ ] Logs exclude secrets and unnecessary personal data.
- [ ] Sensitive access and exports are audited.
- [ ] Privacy incident response and applicable notification review are tested.
- [ ] Jurisdiction-specific legal and age safeguards are approved before launch.

---

## 23. Open decisions and dependencies

| ID | Open item | Required resolution |
|---|---|---|
| PRIV-01 | Minimum age and age-assurance approach by launch jurisdiction. | Qualified legal review; CR-002. |
| PRIV-02 | Parental/legal guardian consent requirements and evidence model. | Jurisdiction-specific legal review. |
| PRIV-03 | Approved legal basis for each processing activity. | Processing registry and legal review. |
| PRIV-04 | Exact retention duration for account/profile data. | Legal/product review. |
| PRIV-05 | Security-log retention and access schedule. | Security threat model and legal review. |
| PRIV-06 | Billing/invoice/refund retention and accounting obligations. | Qualified legal/accounting review. |
| PRIV-07 | Support ticket and moderation evidence retention. | Support/moderation policy and legal review. |
| PRIV-08 | Analytics raw-event retention and anonymization threshold. | Analytics/privacy review. |
| PRIV-09 | Public contribution treatment after account deletion by content type. | Content policy, copyright and legal review. |
| PRIV-10 | Exact profile, Interest Node, Collection and activity privacy defaults. | PRD reconciliation and UX review. |
| PRIV-11 | Supported export format, categories and download expiry. | API/storage specification. |
| PRIV-12 | Initial supported import categories and file formats. | Product/API/security review. |
| PRIV-13 | Backup retention, expiry, RPO/RTO and deletion reconciliation. | CR-036 and recovery specification. |
| PRIV-14 | Provider list, regions, DPAs, subprocessors and transfer mechanisms. | External provider/legal/security review. |
| PRIV-15 | Legal-hold authority, review interval and release procedure. | Qualified legal review. |
| PRIV-16 | Consent categories and cookie/analytics behavior by jurisdiction. | Legal/privacy and analytics review. |
| PRIV-17 | Data protection request support channel and operational ownership. | Support/Owner operations specification. |
| PRIV-18 | Exact anonymization method for each retained shared-data category. | Data mapping and re-identification review. |
| PRIV-19 | Export/deletion race behavior and request prioritization. | API/workflow design. |
| PRIV-20 | Retention policy versioning and approval roles. | Owner governance and TDOC-03 permission mapping. |

No open item in this table is silently treated as approved.

---

## 24. Cross-document reconciliation checklist

Before implementation:

- TDOC-02 must finalize data entities, foreign keys, account status, audit and retention metadata without duplicate identity or audit systems.
- TDOC-03 must map privacy settings, exports, legal holds, provider administration and sensitive access to the canonical permission catalog.
- TDOC-04 must remain the sole authority for account deletion lifecycle and exact 30-day cancellation deadline.
- TDOC-07 must align report/evidence/appeal retention and confidentiality.
- TDOC-09 must align notification preferences, marketing consent, delivery metadata and deletion behavior.
- Content specifications must define shared contribution attribution and immutable version handling after deletion.
- Billing specifications must define lawful financial retention, exact record access and reconciliation.
- Storage/media specification must define object ownership, access, deletion and provider versioning.
- API specification must define export/import/deletion request contracts and secure artifact delivery.
- Security specification must define encryption, threat model, incident response and access tests.
- Recovery specification must define backup expiry, restore validation and deletion tombstone replay.
- Legal Policy Manager must publish reviewed Terms of Service, Privacy Policy, Cookie Policy, Refund Policy, Community Guidelines, Copyright Policy and Acceptable Use Policy.
- Jurisdiction launch review must be complete before registration is enabled in each target market.

---

## 25. Source documents

- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` — data minimization, processing registry, minors, retention, export/import, deletion, encryption, backups, providers, legal policies, consent and audit.
- `docs/PRD/SECTION 09 — SUBSCRIPTION, BILLING & REFUNDS.md` — billing records, exact refund records, financial audit and restricted exports.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — CR-002, CR-004, CR-011, CR-018, CR-021, CR-022, CR-031, CR-032 and CR-036.
- `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` — Auth/profile boundary, account status, audit, outbox/jobs and module entities.
- `docs/TECHNICAL_DOCUMENTATION/04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` — canonical account deletion and exact 30-day cancellation process.
- `docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md` — moderation data and confidentiality.
- `docs/TECHNICAL_DOCUMENTATION/09_NOTIFICATION_SYSTEM_SPECIFICATION.md` — notification/consent/delivery lifecycle.
- CR-031 — append-only, tamper-evident audit architecture.
- CR-032 — Supabase Storage with database metadata and controlled access.
- CR-036 — multi-layer backups, restore tests and recovery targets.

---

**Document status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No migrations, retention schedules configured in production, export/import services, deletion workers, provider contracts, legal policies, consent interfaces or deployments are included.  
**Next review:** Cross-document consistency review with TDOC-02/03/04/07/09, billing, content, storage, API, security and recovery specifications, followed by qualified jurisdiction-specific legal review and the applicable Owner approval gate.
