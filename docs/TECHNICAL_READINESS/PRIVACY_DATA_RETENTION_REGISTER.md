# WHAT IF LAB — Privacy Processing & Data Retention Register

**Status:** Working governance artifact — Draft 0.1; NOT APPROVED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** PRD Section 11, CR-037 baseline, privacy source draft and canonical TDOC-02/03/10/14  
**Purpose:** Consolidate data-processing categories and lifecycle decisions without inventing legal bases, retention durations, jurisdictional rules or provider capabilities.

## 1. Governing rules

1. This register is a cross-domain governance artifact, not a substitute for the canonical TDOCs or qualified legal review.
2. Each production processing activity must be recorded before the activity begins collecting or processing personal data.
3. A retention period is not approved merely because a value is present in a draft or a provider has a default.
4. Every duration, trigger, lawful basis, legal hold and cross-border transfer must have an evidence-backed review and approval record.
5. Consent is recorded only where it is the applicable and required legal basis. Essential service processing, contract necessity and legal obligations must not be mislabeled as consent.
6. Notification preferences are not legal consent records.
7. Data deletion must be reconciled across primary databases, storage objects, derivatives, caches, search projections, exports, processors and backups as applicable.
8. Do not collect data categories that are not required for an approved product purpose.

## 2. Register field definitions

Each activity must have a stable ID and maintain the following fields:

| Field | Required content |
|---|---|
| Activity ID | Stable identifier, e.g. PRIV-DATA-001 |
| Processing purpose | Specific purpose, not a vague umbrella |
| Data category | Exact data elements or a linked data inventory |
| Data classification | PUBLIC / INTERNAL / CONFIDENTIAL / RESTRICTED, as applicable |
| Data subjects | Account holder, visitor, staff member, reporter, etc. |
| Canonical owner | TDOC/module responsible for data behavior |
| Collection/source | User, platform event, staff workflow or provider |
| Systems/locations | Tables, storage, cache, indexes, jobs, backups and environments |
| Processor/recipient | Provider, subprocessor, recipient category; mark not selected if unknown |
| Jurisdiction/region | Actual region and transfer destination, or OPEN |
| Legal basis | Approved basis and reviewer reference; do not infer |
| Consent requirement | Required / Not required / Under legal review / Not applicable with reason |
| Retention trigger | Event that starts the clock or review |
| Retention duration | Approved value or OPEN; never guess |
| Exception/legal hold | Authority, scope, reason, review/expiry and release evidence |
| Disposition | Delete, anonymize, aggregate, archive or restrict |
| Propagation | Processor, backup, cache, search, export and derivative handling |
| Verification | Test, report, provider confirmation or audit evidence |
| Failure handling | Retry, alert, escalation and unresolved state |
| Accountable role | Role responsible for review and execution; do not invent a person's name |
| Policy version | Version, approval/effective date and next review |
| Status | OPEN / LEGAL_REVIEW / DESIGN / APPROVED / IMPLEMENTED / VERIFIED |


### 2.1 Processor and international-transfer register fields

Every external processor/subprocessor or recipient that handles platform data must also have a linked processor record containing:
- processor-register ID, legal entity/provider name and service/product;
- processing role (processor, subprocessor, independent recipient or other reviewed role);
- data categories and processing purposes;
- data subjects and processing operations;
- primary processing region and all known subprocessor regions;
- DPA/contract status, version/date and accountable review role;
- subprocessor list, change-notice mechanism and review date;
- international-transfer destination and approved safeguard/mechanism reference, or OPEN pending legal review;
- security assurance and relevant audit/certification evidence where available;
- incident/breach notification and cooperation terms;
- data return/export, deletion confirmation and provider-exit capability;
- retention/deletion behavior for provider backups and derived data;
- integration owner role, last review and next review date.

A provider must not be marked APPROVED solely because its API works or it is named in an architecture draft. Provider/plan eligibility, contractual terms, data location and legal transfer assessment must be verified before production data is sent. Do not invent a DPA, certification, region or transfer safeguard.

## 3. Initial processing inventory

This is an initial coverage inventory derived from the preserved privacy source's processing-purpose map. It is not a complete data-element inventory. All rows begin OPEN.

| Activity ID | Processing purpose / data category | Canonical owner(s) | Retention trigger / duration | Legal basis / consent | Processor / region | Status |
|---|---|---|---|---|---|---|
| PRIV-DATA-001 | Account operation: Auth identity reference, profile, account status, verification state | TDOC-02 / TDOC-03 | OPEN — account lifecycle and legal review | OPEN — legal review | Supabase Auth; exact region/terms to verify | OPEN |
| PRIV-DATA-002 | Platform functionality: preferences, interests, Collections, content references | TDOC-02 / TDOC-04 / TDOC-05 | OPEN — purpose-specific lifecycle | OPEN — purpose-by-purpose assessment | Provider/region inventory required | OPEN |
| PRIV-DATA-003 | Personalization: Discovery activity, search history, recommendation signals | TDOC-08 / TDOC-02 | OPEN — event/history lifecycle and user controls | OPEN — optional/essential distinction under review | Provider/region inventory required | OPEN |
| PRIV-DATA-004 | Community participation: comments, reactions, mentions, block relationships | TDOC-07 / TDOC-02 | OPEN — content/account lifecycle and legal review | OPEN — purpose-by-purpose assessment | Provider/region inventory required | OPEN |
| PRIV-DATA-005 | Moderation and safety: reports, cases, evidence, decisions, appeals | TDOC-07 / TDOC-10 / TDOC-11 | OPEN — case closure, appeal and legal-hold review | OPEN — legal review | Storage/provider details not finalized | OPEN |
| PRIV-DATA-006 | Security: sanitized authentication events, session metadata, audit references | TDOC-01 / TDOC-02 / TDOC-03 / TDOC-14 | OPEN — event category and security schedule | OPEN — legal/security review | Auth, hosting and monitoring providers to verify | OPEN |
| PRIV-DATA-007 | Billing: subscription, payment, refund and invoice records | TDOC-06 / TDOC-02 / TDOC-14 | OPEN — contract/accounting event; legal review | OPEN — legal/accounting review | Payment provider not selected | OPEN |
| PRIV-DATA-008 | Support: user-submitted support messages and case metadata | TDOC-11 / TDOC-02 | OPEN — case closure and appeal/legal hold | OPEN — legal review | Support/email providers to verify | OPEN |
| PRIV-DATA-009 | Notifications: notification preferences, logical notifications and delivery metadata | TDOC-09 / TDOC-02 | OPEN — event and preference lifecycle | OPEN — distinguish service messages from marketing consent | Email provider not selected | OPEN |
| PRIV-DATA-010 | Analytics: minimized event data and aggregated metrics | TDOC-01 / TDOC-11 / TDOC-02 | OPEN — raw-event expiry and aggregate lifecycle | OPEN — analytics/cookie review | Analytics provider/region not selected | OPEN |
| PRIV-DATA-011 | Legal/compliance: consent records, policy acceptance and lawful-hold references | TDOC-02 / TDOC-03 / TDOC-11 / TDOC-14 | OPEN — policy version, withdrawal and legal retention review | Purpose-specific; legal review required | Processor/region inventory required | OPEN |

## 4. Required cross-system reconciliation

For every approved deletion, expiry or anonymization workflow, the owner must assess:

- primary relational records and dependent foreign keys;
- append-only audit/security records and lawful retention exceptions;
- object storage originals, derivatives, exports and temporary imports;
- CDN and application caches;
- search indexes and recommendation projections;
- outbox events, background jobs and dead-letter records;
- email/payment/analytics and other external processors;
- backups, point-in-time recovery and restore tombstones;
- public/shared content and attribution where deletion of the account does not automatically imply deletion of the contribution.

A workflow must not report completion while required steps are unresolved. Failed steps require safe retry, an accountable operator, sanitized diagnostics and a visible unresolved state. Restore procedures must reapply deletion/anonymization tombstones before public relaunch.

## 5. Approval and evidence workflow

A register row may move to APPROVED only when:
1. its data inventory and purpose are specific;
2. its lawful basis and consent requirements have been reviewed for the target jurisdiction;
3. its retention trigger and duration are explicitly approved;
4. processor, region, subprocessor and transfer details are recorded;
5. legal-hold and exception handling are defined;
6. disposition and downstream propagation are specified;
7. test/verification evidence and operational owner are assigned;
8. the approving authority, policy version and effective date are recorded.

Move to IMPLEMENTED only after the corresponding canonical TDOC implementation and change evidence exist. Move to VERIFIED only after tests/provider evidence demonstrate the control. An approval is not a test result.

## 6. Open governance decisions

| ID | Decision | Current state | Required resolution |
|---|---|---|---|
| PDR-01 | Accountable owner and canonical storage location for this consolidated register | OPEN | Owner governance decision before G2 |
| PDR-02 | Target launch jurisdictions and age/minor requirements | OPEN | Qualified legal review before launch |
| PDR-03 | Legal basis per processing purpose | OPEN | Purpose-level legal assessment |
| PDR-04 | Retention periods and triggers by category | OPEN | Legal/product/security/accounting review |
| PDR-05 | Processor/subprocessor register, regions, DPAs and transfer safeguards | OPEN | Provider selection and legal/security due diligence |
| PDR-06 | Consent purpose catalogue and cookie/analytics rules | OPEN | Product/legal review and TDOC-02/03/09 alignment |
| PDR-07 | Legal-hold authority, scope, review and release | OPEN | Qualified legal review and Owner governance |
| PDR-08 | Public contribution treatment after account deletion | OPEN | Content/community policy and legal review |
| PDR-09 | Backup retention and deletion reconciliation | OPEN | TDOC-14 provider validation and restore tests |
| PDR-10 | Data subject request intake, assignment and evidence | OPEN | TDOC-11/12 operational workflow and acceptance tests |

## 7. Canonical document ownership

- TDOC-01: architecture-wide data flows, trust boundaries and provider topology.
- TDOC-02: logical schema, data classification references, consent event model and integrity constraints.
- TDOC-03: identity/account lifecycle, request authorization, consent-change authorization and deletion state.
- TDOC-04/05: content lifecycle, provenance and shared-contribution treatment.
- TDOC-06: billing records, refunds and financial reconciliation.
- TDOC-07: community, moderation, reports, appeals and evidence meaning.
- TDOC-08: search, Discovery History, personalization and Interest Graph data.
- TDOC-09: notification preferences, delivery and channel suppression; not the consent ledger.
- TDOC-10: storage-object classification, secure access, object deletion and legal-hold enforcement.
- TDOC-11: support/admin operations, privacy request handling and audit views.
- TDOC-12: API contracts, export/import endpoints, validation and idempotency.
- TDOC-13: privacy/security acceptance tests and evidence.
- TDOC-14: backups, restore, deletion tombstones and recovery reconciliation.

## 8. Status

This register is a Draft governance artifact. It contains no approved retention durations, legal bases, jurisdictional age rules, provider transfer mechanisms or named operational assignments. It does not certify legal compliance or production readiness. It does not authorize data collection, implementation, migration or deployment.

**END — PRIVACY DATA RETENTION REGISTER DRAFT 0.1**


## 3.1 Category-level lifecycle profiles — PRIV-04 to PRIV-06

The following profiles refine the initial inventory into data-class-specific lifecycle contracts. They deliberately do not set numeric retention periods. Each profile remains OPEN until its legal/accounting review, exact data inventory, accountable role and verification evidence are recorded.

### PRIV-DATA-001A — Account and profile data (PRIV-04)

**Canonical owners:** TDOC-02 (logical records), TDOC-03 (identity/account and deletion state), TDOC-14 (recovery reconciliation).

| Element | Required profile |
|---|---|
| In-scope records | Supabase Auth identity reference; application profile fields; account status and verification state; profile privacy settings; account lifecycle timestamps; user-controlled preferences and profile metadata. Do not include password hashes, tokens or provider-managed credentials in application records. |
| Purpose | Account creation, authentication linkage, profile operation, user-requested account controls and lawful account administration. Each optional profile field must have its own documented purpose. |
| Classification | At least CONFIDENTIAL for non-public profile/contact data; public profile fields remain PUBLIC only while intentionally published. Classification is field/record-specific. |
| Retention trigger | Field-specific purpose end; account deletion request/scheduling; account anonymization completion; or another documented lifecycle event. Creation time alone is not a universal trigger. |
| Disposition | Delete or anonymize fields no longer required; preserve only separately justified records under a documented legal/contractual exception. Do not cascade-delete shared content or other users' references without the owning domain's integrity rules. |
| Propagation | Auth identity/session controls; profile and dependent relational records; search/recommendation projections; caches; outbox/jobs; exports; processors; backup/restore tombstones. |
| Access | Subject self-service for eligible fields; staff access only by explicit permission and purpose. Security/admin access must be audited. |
| Verification | Field-level deletion/anonymization report; Auth/session revocation evidence; projection/cache invalidation evidence; exception/hold linkage; restore reconciliation test. |
| Unresolved | Exact profile-field inventory, target jurisdiction/legal basis, retention trigger and duration per field, exception scope, named accountable role, and provider-specific Auth deletion/backup behavior. |

### PRIV-DATA-006A — Security logs and audit records (PRIV-05)

**Canonical owners:** TDOC-01 (cross-cutting security architecture), TDOC-02 (global audit schema/integrity), TDOC-03 (authentication/security event semantics), TDOC-14 (backup/recovery).

| Element | Required profile |
|---|---|
| In-scope records | Sanitized authentication/security events, session/security metadata, authorization-denial events, privileged-action audit events, incident references and integrity metadata. Distinguish operational/security logs from the append-only global audit stream; do not duplicate the same event as competing authorities. |
| Purpose | Detect and investigate account compromise, abuse, unauthorized access, privileged changes and security incidents; demonstrate accountability for protected actions. |
| Classification | RESTRICTED by default for authentication/security event detail and sensitive audit evidence; individual fields may be less restrictive only after classification review. |
| Retention trigger | Event timestamp, incident/case lifecycle, or a documented security/audit obligation. Incident-linked preservation must be scoped to relevant records and reviewed. |
| Disposition | Expire/delete operational logs under an approved schedule. Preserve append-only audit integrity during its approved lifecycle; ordinary application roles must not update/delete audit events. A lawful hold is narrow, time-bounded/reviewed and must not preserve unrelated records. |
| Propagation | Logging/monitoring provider, database audit stream, incident/evidence store, backups, exports and any derived alert/analytics projection. |
| Access | Least-privilege security/operations roles; access, search and export of restricted records are themselves auditable. Never log passwords, OTPs, tokens, secret values, full payment credentials or unnecessary personal content. |
| Verification | Scheduled expiry/deletion test; access-control test; audit-integrity verification; hold/release test; backup restore reconciliation; evidence that logs exclude prohibited secrets. |
| Unresolved | Separate retention classes and durations for operational logs vs immutable audit; exact event-field inventory; security/legal basis; incident hold authority and review cadence; monitoring provider/region; accountable roles; integrity/key verification procedure. |

### PRIV-DATA-007A — Billing and financial records (PRIV-06)

**Canonical owners:** TDOC-06 (billing/payment/refund/entitlement business state), TDOC-02 (logical schema and audit integrity), TDOC-14 (backup/recovery).

| Element | Required profile |
|---|---|
| In-scope records | Purchase/plan/price version, payment and provider transaction references, amount/currency, discount, tax/fee data where available, refund request/calculation/result, invoice/receipt references, entitlement linkage, reconciliation and billing audit evidence. Card numbers, CVV and provider credentials are excluded. |
| Purpose | Execute and reconcile user-initiated purchases/refunds; provide user payment history/receipts; resolve disputes; meet reviewed accounting/tax/contractual obligations. |
| Classification | RESTRICTED for financial records and sensitive provider references; user-visible payment history is a minimized projection and does not change the source classification. |
| Retention trigger | Transaction event, refund/dispute lifecycle, invoice issuance, contract/accounting period end or a jurisdiction-specific statutory trigger confirmed by legal/accounting review. Account deletion is not by itself authority to erase required financial evidence. |
| Disposition | Retain only records required for the approved purpose/obligation; segregate and restrict records that must survive account deletion; delete/anonymize unnecessary account linkage when legally and technically permitted. Preserve transaction integrity and reconciliation evidence. |
| Propagation | Billing database, global audit/outbox, provider transaction/invoice records, user receipt/export, finance reports, backups and provider-exit workflow. |
| Access | User may view own permitted payment history/receipts; finance/Owner roles access restricted records by explicit permission. Moderator/content roles receive no general billing access. Bulk export and sensitive actions require additional verification and audit. |
| Verification | Payment/refund reconciliation; access/RLS tests; deletion-exception test; invoice/receipt integrity; provider deletion/retention confirmation; restore reconciliation. |
| Unresolved | Applicable statutory/accounting periods by launch jurisdiction; legal basis and required invoice fields; provider and processor regions; dispute/chargeback windows; exact data minimization/anonymization treatment; named finance/legal reviewer and accountable role. |

**Cross-profile control:** A category may not be marked APPROVED by copying a duration from another category or provider default. Where one record serves multiple purposes, document each purpose and retain only the minimum record/fields for the longest independently justified obligation. Record the legal/accounting reviewer and evidence reference per affected jurisdiction.


## 3.2 Category-level lifecycle profiles — PRIV-07 to PRIV-09

The following profiles extend the category-level lifecycle review to support/moderation evidence, analytics events and public/shared contributions. They define required controls and evidence without selecting legal bases, numeric retention periods, jurisdictional rules or provider capabilities. All three profiles remain OPEN.

### PRIV-DATA-005A — Support and moderation records (PRIV-07)

**Canonical owners:** TDOC-07 (reports, cases, evidence, decisions and appeals); TDOC-11 (support tickets and staff workflow); TDOC-10 (restricted evidence objects and object lifecycle); TDOC-02 (relational records and audit integrity); TDOC-14 (backup/restore reconciliation).

| Element | Required profile |
|---|---|
| In-scope records | Support ticket content and correspondence; ticket metadata and assignment history; report and reporter references; moderation cases; evidence references and permitted snapshots; reviewer notes/findings; enforcement decisions; appeal submissions/decisions; legal/privacy/copyright escalations; scoped legal-hold references. Keep support records distinct from moderation case evidence even when linked. |
| Purpose | Respond to user support requests; assess reported content or conduct; protect Community safety; process appeals and disputes; investigate authorized security/abuse matters; demonstrate the integrity of moderation decisions. |
| Classification | CONFIDENTIAL for ordinary support correspondence; RESTRICTED for reporter identity, private moderation evidence, sensitive case notes, safety/security escalations and legal-hold material. Classify each field/object by actual content; a public target does not make its linked evidence public. |
| Retention trigger | Ticket closure and any defined dispute/reopen period for support records; report/case closure, appeal completion and any applicable safety, security, legal or contractual obligation for moderation records. Active appeal/investigation/hold may pause disposition only for the scoped records and with documented authority/review. |
| Disposition | Delete or anonymize correspondence/evidence when no longer required; retain only the minimum decision/audit record independently justified to preserve case integrity or meet a reviewed obligation. Do not retain a whole support conversation merely because one attachment or linked case is on hold. |
| Propagation | Primary DB; restricted object storage and derivatives; staff dashboard/search; notification/email copies; logs/audit references; exports; caches; processors; backups and restore tombstones. Deletion or anonymization must not expose reporter identity or private notes through dashboard projections, search, notifications or exports. |
| Access | Support staff access only assigned/authorized ticket scope; moderators access only assigned moderation cases; legal/security access only under explicit role and case purpose. Reporter identity and restricted evidence are need-to-know. Reads, downloads, exports, reassignment, holds and disposition overrides must be auditable. |
| Verification | RLS and server-authorization tests by role; reporter-confidentiality tests across API/search/notifications/dashboard; evidence-object private-access tests; case/ticket hold and release tests; appeal-integrity tests; expiry/deletion and backup-restore reconciliation evidence. |
| Unresolved | Exact support/moderation data-element inventory; separate retention classes and approved durations; dispute/reopen windows; legal basis by purpose/jurisdiction; hold authority and review cadence; provider/region and contract terms; accountable operational roles; evidence-store and deletion verification evidence. |

### PRIV-DATA-010A — Analytics raw events and derived metrics (PRIV-08)

**Canonical owners:** TDOC-01 (data-flow/trust boundaries and security architecture); TDOC-02 (event/data schema and classification); TDOC-08 (Discovery/search/recommendation signals); TDOC-11 (dashboard metrics and report exports); TDOC-09 (notification preferences and channel suppression where relevant); TDOC-14 (backup/recovery).

| Element | Required profile |
|---|---|
| In-scope records | Raw product/usage events; event timestamps; pseudonymous account/session references where used; event properties and device/context metadata; consent/preference state references; aggregation outputs; dashboard metrics; saved reports and exported analytics. Do not assume pseudonymous or aggregated data is anonymous without a documented re-identification assessment. |
| Purpose | Measure platform reliability, product usage, content/community health and business performance; improve features and detect operational issues. Each event/property must map to a specific purpose; unrelated advertising/profiling is not implied. |
| Classification | CONFIDENTIAL for linkable raw events and user-level activity; INTERNAL or lower only for reviewed, sufficiently aggregated metrics with re-identification risk assessed. Exports inherit the classification of included fields. |
| Retention trigger | Event timestamp and the documented purpose-specific lifecycle for raw events; aggregation completion and continuing documented reporting need for derived metrics; saved-report/export lifecycle for report artifacts. These are triggers, not approved durations. |
| Disposition | Minimize event properties at collection; aggregate, irreversibly anonymize where demonstrable, or delete raw events under an approved schedule. Apply consent withdrawal to future optional processing and required downstream suppression/update tasks. Preserve only derived metrics whose aggregation and re-identification risk have been reviewed. |
| Propagation | Event collection/edge and application services; primary event store or analytics provider; outbox/jobs; dashboards/report builder; exports; caches; backups; processors/subprocessors and any derived recommendation/search projections. Consent changes and deletion/anonymization must propagate to applicable downstream copies. |
| Access | Raw user-level events are restricted to specifically authorized analytics/security roles and must not be exposed broadly in Owner dashboards when aggregate metrics suffice. Exports require permission, scope limits and audit. |
| Verification | Event-schema/data-minimization review; consent accept/reject/customize/withdraw tests; no-optional-tracking-before-required-consent tests where applicable; raw-event expiry/deletion tests; aggregation/re-identification review; downstream suppression and provider propagation evidence; export-access tests. |
| Unresolved | Complete event/property inventory; essential vs optional purpose classification; jurisdiction-specific cookie/analytics choices; approved consent rules; aggregation/anonymization threshold and method; raw-event and aggregate retention durations; analytics provider/region/subprocessors; legal basis; accountable owner and test evidence. |

### PRIV-DATA-004A — Public contributions and shared-content attribution after account deletion (PRIV-09)

**Canonical owners:** TDOC-03 (authoritative account deletion lifecycle and request authorization); TDOC-04 (content identity, editorial lifecycle and publication); TDOC-05 (immutable versions, provenance and contribution lineage); TDOC-07 (community discussions, reports and moderation dependencies); TDOC-02 (relational integrity and tombstone/reference model); TDOC-08 (search/discovery projections); TDOC-10 (storage objects); TDOC-14 (backup/restore reconciliation).

| Element | Required profile |
|---|---|
| In-scope records | User-created Topics, Connections and What If submissions; community suggestions and proposed edits; comments/replies/reactions; source submissions and version contributions; Collections and references; creator/author identifiers; public attribution labels; moderation/report links; search/recommendation projections; deletion/anonymization tombstones. |
| Purpose | Preserve the integrity and provenance of shared knowledge and discussions where justified; respect account-deletion rights; maintain other users' Collections and thread integrity; support moderation, copyright and dispute resolution under reviewed rules. |
| Classification | Published public content may remain PUBLIC while intentionally published and permitted. Creator identity, private account linkage, draft material, moderation links and deletion mappings are CONFIDENTIAL or RESTRICTED as appropriate. Public content does not make its account linkage or moderation metadata public. |
| Retention trigger | Account deletion completion; content withdrawal/unpublish/archive event; ownership/licence or dispute event; moderation/appeal/legal-hold event; or a documented rights request. The trigger must be evaluated by content type and relationship, not by a blanket account-wide cascade. |
| Disposition | Before launch, define for each content type whether to delete, anonymize, remove attribution, retain a minimized contribution record, archive/hide, or preserve under a documented legal/contractual basis. Preserve immutable version/audit integrity without retaining unnecessary identity linkage. Do not assume continued public attribution is permitted merely because content is shared; do not assume every contribution must be deleted if that would destroy other users' shared objects. |
| Propagation | Canonical content/version/provenance records; author/profile references; comments/replies/reactions/Collections; moderation cases and appeals; search/recommendation indexes; caches/CDN; exports; storage objects; processors; backups and restore tombstones. Public projections must reflect the approved treatment and must not reveal a deleted identity through stale caches or derived indexes. |
| Access | Account deletion actions are authorized through TDOC-03. Content editors may manage editorial lifecycle only within their permissions; moderators retain only scoped case/evidence access. Any retained identity-to-tombstone mapping must be restricted and audited. |
| Verification | Per-content-type deletion/anonymization/attribution test matrix; foreign-key and shared-Collection integrity tests; immutable-version/provenance tests; search/cache/export cleanup tests; moderation/legal-hold interaction tests; restore-tombstone replay; public API checks for residual identity disclosure. |
| Unresolved | Approved treatment for each content type and interaction type; creator attribution policy and user notice; copyright/licence/Terms review; identity-linkage minimization; tombstone schema and access; shared-object dependency rules; retention/legal basis; processor/backup propagation; jurisdiction-specific legal review and Owner approval. |

**Cross-profile rule:** A support/moderation hold, analytics purpose or public-content preservation rule must never become a blanket account-wide retention exception. Scope each exception to the minimum record, purpose and duration independently justified; record the authority, review/expiry and release evidence. No profile above is an approved schedule or implementation authorization.


## 3.3 Category-level lifecycle and user-control profiles — PRIV-10 to PRIV-12

These profiles extend the privacy register to privacy defaults, user data exports and user data imports. They distinguish product policy from API/storage enforcement and test evidence. All remain OPEN; no default visibility matrix, final export format, supported import catalogue or artifact expiry duration is approved by this section.

### PRIV-DATA-002A — Profile, interest, Collection and activity privacy controls (PRIV-10)

**Canonical owners:** TDOC-03 (profile-field authorization and account permissions); TDOC-04 (content publication/visibility state); TDOC-05 (content identity and provenance); TDOC-07 (community visibility and moderation precedence); TDOC-08 (search, Discovery History and Personal Interest Graph); TDOC-02 (schema and policy metadata); TDOC-12 (API enforcement); TDOC-13 (acceptance evidence).

| Element | Required profile |
|---|---|
| In-scope records | Profile fields; profile visibility; Interest Nodes and Personal Interest Graph; Collections and saved items; Discovery History, recent searches and activity; public creator fields; privacy preferences and their change history; derived search/recommendation projections. |
| Purpose | Give users understandable control over public profile information, personal interests, saved content and activity while allowing platform features to enforce visibility consistently. |
| Classification | Public profile/content fields are PUBLIC only when explicitly configured and currently eligible for public display. Private profile fields, interests, Collections, history and activity are CONFIDENTIAL. Privacy preference changes and sensitive access/audit metadata are restricted to authorized scopes. |
| Retention trigger | User preference change; account lifecycle event; feature-purpose end; history expiry/clear/pause action; content visibility or moderation transition; or deletion request. Each category follows its own lifecycle and must not inherit a single account-wide default. |
| Disposition | Apply a field/resource-specific visibility matrix. Private interests and activity must not enter public search, autocomplete, creator pages, notification previews or exports for other users. A privacy toggle cannot bypass account authorization, blocking, moderation, editorial publication or legal restrictions. Delete history independently without deleting Collections or authored content. |
| Propagation | Profile/API responses; public creator pages; search/autocomplete indexes; recommendation inputs; Discover/related content; Collections; notification/email previews; caches/CDN; exports; analytics projections and backups. Changes must invalidate or recompute affected projections without leaking stale private data. |
| Access | Users manage only their own permitted settings. Public reads expose only explicitly public fields and eligible resources. Staff access to private fields requires explicit permission and purpose; moderation and security exceptions remain scoped and audited. |
| Verification | Field/resource matrix tests across anonymous and authenticated roles; search/autocomplete/count non-disclosure tests; cache and notification-preview tests; block/moderation precedence tests; history pause/clear/delete tests; privacy-default tests for eligible minor-safety requirements after legal review. |
| Unresolved | Exact default visibility for every profile field, Interest Node, Collection and activity type; minor-specific defaults by launch jurisdiction; user-facing explanations; physical preference schema; consistency rules for stale projections; permission matrix and executable acceptance evidence. |

### PRIV-DATA-012A — User data export requests and temporary export packages (PRIV-11)

**Canonical owners:** TDOC-03 (requester identity, authorization and account lifecycle); TDOC-02 (export request/metadata records); TDOC-12 (API request/response, validation, idempotency and race handling); TDOC-10 (private artifact storage, signed delivery and cleanup); TDOC-11 (privacy operations dashboard); TDOC-13 (acceptance tests); TDOC-14 (backup/recovery).

| Element | Required profile |
|---|---|
| In-scope records | Export request and status; requester/account reference; selected data categories and scope; schema/format version; generation metadata; integrity manifest/checksum; temporary package and object metadata; download attempts; expiry/deletion state; sanitized failure and audit references. |
| Purpose | Provide an authenticated user with a portable copy of supported personal data without exposing another person's private information, secrets, restricted moderation material or unauthorized retained records. |
| Classification | Export request metadata is CONFIDENTIAL; package contents inherit the strictest classification of included data and must be stored as CONFIDENTIAL or RESTRICTED as appropriate. Download credentials/URLs are sensitive and must not be logged. |
| Retention trigger | Request creation, package generation, successful/failed delivery, download completion, cancellation, account deletion race or approved package expiry. Exact artifact lifetime remains OPEN pending approval. |
| Disposition | Generate large exports asynchronously; provide authenticated/account-bound or short-lived revocable delivery; expire and delete temporary packages under an approved schedule. Never publish a guessable URL. Do not mark a partial/failed package complete. Do not use export as a raw database dump. |
| Propagation | Export API/job/outbox; private storage object and derivatives; notification-ready status; audit metadata; temporary download path; caches; provider backups; deletion workflow and account deletion race handling. A package must be revoked or denied if the requester's authorization becomes invalid under the approved race policy. |
| Access | Requester may access only their own eligible export after ownership verification and any required re-authentication. Staff access is limited to support/operations roles with explicit permission and audited purpose. Bulk administrative exports require stronger verification and scope limits. |
| Verification | Ownership and re-authentication tests; category allowlist/exclusion tests; cross-user data isolation; package integrity/schema-version tests; signed-link expiry/revocation tests; no-content-in-logs tests; retry/idempotency and partial-failure tests; deletion/export race tests; expiry and restore-cleanup evidence. |
| Unresolved | Final supported categories and field-level mapping; final machine-readable format/package structure and schema-version policy; exact download lifetime, package-size/concurrency limits, revocation behavior, temporary retention duration, processor/region, request prioritization and legal/jurisdiction review. |

### PRIV-DATA-013A — User data import requests and temporary import packages (PRIV-12)

**Canonical owners:** TDOC-03 (requester identity and permissions); TDOC-02 (import metadata and domain integrity); TDOC-12 (API contracts, validation and idempotency); TDOC-10 (private temporary artifact storage and file safety); TDOC-04/05 (content ownership, editorial review and provenance); TDOC-07 (community/moderation boundaries); TDOC-13 (acceptance tests); TDOC-14 (backup/recovery where relevant).

| Element | Required profile |
|---|---|
| In-scope records | Import request; authenticated requester reference; uploaded temporary file/object metadata; detected file type and size; declared schema/version; validation and safety-scan results; preview; duplicate/conflict decisions; explicit confirmation; import job status; sanitized errors; temporary cleanup evidence. |
| Purpose | Allow users to bring supported user-owned account data into WHAT IF LAB through a validated, reviewable process without restoring databases, overwriting security state, claiming another person's data or bypassing editorial/moderation controls. |
| Classification | Temporary import files and validation reports are CONFIDENTIAL or RESTRICTED according to contents. File metadata and ownership references are protected; untrusted imported content must not be publicly accessible before validation and authorized domain processing. |
| Retention trigger | Upload completion; validation failure; preview/confirmation decision; import completion/cancellation; or account deletion. Temporary objects must be deleted after completion/failure according to an approved schedule; exact duration remains OPEN. |
| Disposition | Define supported user-owned categories and formats before enabling import. Require type/size/schema/version validation, safe parsing, malware/content checks where supported, preview and explicit confirmation, ownership checks, duplicate/conflict handling and staged/transactional application. Reject credentials, sessions, payment secrets, roles/permissions, account status, moderation evidence, legally retained records and other users' data. Imported content must not auto-publish. |
| Propagation | Private isolated storage; validation/scanning workers; import API/job/outbox; domain records; editorial/moderation queues; audit metadata; failure/dead-letter handling; temporary object cleanup; backups and restore reconciliation. Never execute imported scripts/macros or trust client-provided ownership/IDs. |
| Access | Only the authenticated owner may submit and preview their import. Processing services use scoped credentials. Staff access to failed or sensitive packages requires explicit role, case purpose and audit. |
| Verification | File-type/size/schema/version tests; malformed and adversarial-file tests; archive/path traversal and script/macro non-execution tests; malware-scan failure handling; cross-user ownership tests; duplicate/conflict tests; preview/confirmation tests; editorial/moderation bypass tests; idempotency/retry and cleanup tests. |
| Unresolved | Initial supported categories; accepted file formats and schema versions; size limits; scanning capability/provider; duplicate/conflict policy; import of user-authored content and rights evidence; retention/cleanup duration; accountable roles; API error/preview contract and acceptance evidence. |

**Cross-profile rule:** Privacy controls must be enforced at the server/API and data-projection layers, not merely hidden in the UI. Export/import artifact controls do not themselves define the user's substantive data rights or the final supported product scope. No profile above is an approved policy, format, duration or implementation authorization.


## 3.4 Category-level lifecycle profiles — PRIV-13 to PRIV-15

These profiles cover backup/restore privacy reconciliation, third-party processors/international transfers and legal holds. They distinguish documented targets from verified provider capability and operational evidence. All remain OPEN.

### PRIV-DATA-014A — Backups, expiry and deletion reconciliation (PRIV-13)

**Canonical owners:** TDOC-14 (backup architecture, recovery targets, restore and recovery evidence); TDOC-10 (storage objects, legal holds and deletion propagation); TDOC-02 (authoritative data/audit/tombstone records); TDOC-03 (account deletion state); TDOC-08 (search/history projections); TDOC-13 (restore/privacy acceptance evidence).

| Element | Required profile |
|---|---|
| In-scope records | Database backups and point-in-time recovery data; storage originals/derivatives and metadata; configuration backups; backup catalog/manifest; restore points; deletion/anonymization tombstones; legal-hold references; recovery logs and test evidence. |
| Purpose | Recover a consistent platform after accidental deletion, corruption, operator error, provider outage or disaster while preventing deleted/anonymized data, revoked consent or restricted accounts from being silently reintroduced. |
| Classification | CONFIDENTIAL or RESTRICTED according to the backed-up dataset; backup catalogs, restore credentials and recovery evidence are access-restricted. Backups must not become ordinary query sources. |
| Retention trigger | Backup creation and approved backup schedule; backup-set expiry; point-in-time recovery window; pre-change snapshot lifecycle; restore-test and incident-evidence lifecycle. The documented daily backup and quarterly restore-test targets require provider/configuration validation. |
| Disposition | Expire backup sets under an approved schedule; restrict backup access; do not keep a separate proof copy indefinitely. After restore, replay authoritative deletion/anonymization tombstones, consent withdrawals and restrictions before public relaunch. Reconcile DB rows, storage objects, caches, search projections, outbox/jobs and provider state. |
| Propagation | Supabase/database backup and PITR; storage backup/replication; configuration backup; backup catalogs; restore environment; cache/search rebuild; object metadata; providers and job queues. Restore must distinguish the backup's point-in-time from subsequent authoritative privacy events. |
| Access | Restore privileges are separate from ordinary application/dashboard permissions. Only explicitly authorized recovery/security roles may access backups or initiate restore; access and restore actions are audited. |
| Verification | Provider-plan capability check; backup completion/integrity monitoring; scheduled database and storage restore exercises; measured RPO/RTO; deletion/consent tombstone replay; RLS/role checks; financial/provider and Outbox reconciliation; evidence of no deleted-data resurrection before relaunch. |
| Unresolved | Actual backup provider/plan capabilities and regions; verified PITR availability; backup/storage retention and expiry durations; cross-region strategy; encryption/key recovery; measured RPO/RTO against the PRD targets (RPO 24 hours or better; RTO 8 hours or less); restore-test schedule approval and executed evidence. |

### PRIV-DATA-015A — Third-party processors, subprocessors and international transfers (PRIV-14)

**Canonical owners:** TDOC-01 (provider topology and trust boundaries); TDOC-02 (data inventory and processing metadata); TDOC-06 (payment provider data and contractual interface); TDOC-09 (email/notification provider data); TDOC-10 (storage provider data and deletion); TDOC-12 (provider/API integration contracts); TDOC-14 (backup/recovery providers and operational access); qualified legal/privacy review.

| Element | Required profile |
|---|---|
| In-scope records | Provider and legal-entity identity; service/product; processing role; data categories/purposes; data subjects; region and subprocessor locations; DPA/contract and version; transfer mechanism/safeguards; security assurance; support access; incident terms; retention/deletion/backup behavior; exit/migration and deletion confirmations; review history. |
| Purpose | Use external services for hosting, identity, storage, email, payment, analytics, monitoring, source control and recovery only where the processing purpose, data scope, contractual terms and applicable transfer requirements have been reviewed. |
| Classification | Provider inventory and contract metadata are INTERNAL/CONFIDENTIAL; credentials, security assessments and sensitive support-access details are RESTRICTED. Data sent to a provider retains the classification of the underlying data. |
| Retention trigger | Provider onboarding/contract execution; material change to service, data category, purpose, region, subprocessor or terms; periodic review; incident; provider exit; deletion/return confirmation. |
| Disposition | Do not send production personal data before required privacy/security/contract review. Minimize data shared with each provider. On exit, export required records, verify integrity, revoke credentials, request provider-held copy deletion, track backup expiry and retain only independently justified records. |
| Propagation | Provider/subprocessor systems; support access; replicated/backup regions; webhooks and logs; data export/migration; deletion/return workflows; internal provider register and approval evidence. Include onward transfers and provider backup copies where known. |
| Access | Only authorized Owner/legal/security/integration roles may approve or change provider processing. Secrets remain in approved server-side secret management, not this register. Provider access and material configuration changes are audited. |
| Verification | Provider/plan eligibility and region verification; DPA/terms review; subprocessor and transfer assessment; security assurance review; incident/deletion cooperation check; data export/exit rehearsal where proportionate; provider deletion confirmation and periodic re-review. |
| Unresolved | Actual provider selections and legal entities; current processing regions and subprocessors; DPA/contract status; applicable transfer mechanism and supplementary safeguards; support access locations; provider retention/backup/deletion capabilities; legal approval and named accountable role for each processor. |

### PRIV-DATA-016A — Legal holds and retention exceptions (PRIV-15)

**Canonical owners:** TDOC-03 (account lifecycle and request authorization); TDOC-07 (moderation cases, appeals and evidence); TDOC-10 (storage-object holds and enforcement); TDOC-14 (backup/restore reconciliation); TDOC-02 (record/audit integrity); qualified legal counsel and Owner governance.

| Element | Required profile |
|---|---|
| In-scope records | Hold request and authority reference; legal/contractual basis; affected data subjects and exact record/object identifiers; purpose and scope; creation actor/time; affected deletion/retention tasks; review/expiry date; access history; modification/release decision; downstream provider/backup actions. |
| Purpose | Pause deletion or alteration only for records that must be preserved for a documented legal, regulatory, dispute, security or contractual obligation, while allowing unrelated user-data deletion and normal retention to continue where safe and lawful. |
| Classification | RESTRICTED by default for legal-hold rationale, affected-record mapping, privileged/legal material and access history. Do not copy privileged legal advice into general support or dashboard notes. |
| Retention trigger | Authorized hold creation; scheduled review; material scope change; resolution/expiry of the underlying matter; release authorization; and completion of post-release deletion/retention actions. |
| Disposition | A hold must identify exact records and prevent only the scoped deletion actions that must pause. It must not create a blanket indefinite hold. Review/renew or release according to approved authority. After release, resume the underlying retention/deletion workflow and verify downstream propagation. |
| Propagation | Primary DB records; object storage/derivatives; moderation/support cases; exports; caches/search where applicable; providers/subprocessors; backup and restore tombstones; background jobs and dead-letter records. A hold must not silently block unrelated deletion or be lost during restore. |
| Access | Creation, modification, review and release require explicit role authority, separation of duties where approved, reason and audit. Access to held records is need-to-know. Ordinary administrators cannot create or broaden holds by convenience. |
| Verification | Scope-enforcement tests proving unrelated records continue through deletion; authorization and audit tests; review/expiry/release workflow tests; hold persistence through restore; provider notification/confirmation where required; post-release deletion completion evidence. |
| Unresolved | Jurisdiction-specific legal authority and eligible grounds; authorized roles and approval thresholds; review interval and expiry policy; emergency hold procedure; scope representation/schema; conflict resolution with user requests; provider/backup hold capability; release authority and evidence; qualified legal approval. |

**Cross-profile rule:** A backup, processor or legal hold is not a blanket reason to retain all user data. Each exception must be limited to identified records, purpose, authority and review/expiry, and must be reconciled across providers and restores. The PRD RPO/RTO targets and backup frequency are planning requirements until verified by actual provider configuration and executed recovery evidence.


## 3.5 Category-level governance profiles — PRIV-16 to PRIV-18

These profiles address consent/cookie governance, the operational channel for data-protection requests, and data-category-specific anonymization. They build on §§3.2–3.4 and the logical consent model in TDOC-02 §13. All remain OPEN; this section does not determine jurisdictional law, create a public contact address, approve a consent purpose, or certify any anonymization technique.

### PRIV-DATA-017A — Consent categories, cookie and analytics behavior (PRIV-16)

**Canonical owners:** TDOC-02 (purpose catalogue and immutable choice events); TDOC-03 (authenticated user choice, account/profile privacy settings and staff restrictions); TDOC-08 (personalization inputs, Discovery History and Personal Interest Graph); TDOC-09 (notification preferences and marketing/service communication separation); TDOC-10 (cookie/local storage and client-side artifact security where applicable); TDOC-12 (consent-aware API/provider integration); TDOC-13 (jurisdiction and behavior acceptance tests); qualified privacy/legal review.

| Element | Required profile |
|---|---|
| In-scope purposes/technologies | Essential authentication, session, security and load-balancing storage; optional analytics cookies/SDKs/events; functional preferences where consent is required; personalization based on declared interests, history, saved items or activity; marketing communications/trackers if ever introduced; third-party embedded resources and provider scripts that may set/read identifiers. |
| Purpose catalogue | Each purpose has a stable code, plain-language description, data categories, technologies/providers, optional/essential classification, applicable jurisdiction/eligibility, lawful basis, notice/policy version, owner, effective dates and review status. Purposes must not be bundled merely because they use the same cookie or SDK. |
| Choice model | Where consent is the applicable basis, offer distinct accept/reject/customize choices, granular categories and later withdrawal. No optional purpose may be pre-enabled where affirmative consent is required. Essential security/account functions must continue when optional consent is refused. Record purpose code, catalogue/policy version, choice, UTC time, channel/context and minimal evidence; never store credentials or raw identity documents in consent evidence. |
| Cookie/client behavior | Maintain an inventory of first-party cookies, local/session storage, SDKs, pixels and third-party scripts, including name/vendor, purpose, domain/scope, duration, data collected, region and whether it activates before/after choice. Block optional technologies until the required choice is recorded; withdrawal must stop future consent-dependent collection and initiate applicable downstream suppression. Do not describe a technology as “essential” solely to avoid consent. |
| Analytics/personalization boundary | Analytics consent is separate from personalization controls and from notification preferences. A user disabling personalization must stop the corresponding optional personal-interest/history inputs even if aggregate operational metrics remain permitted under a separately reviewed basis. Marketing consent is separate from essential service/security communications. |
| Retention/disposition | Retain minimal proof of the user's choice and policy version under an approved schedule; remove/expire client identifiers and downstream optional event processing according to the applicable purpose lifecycle. Withdrawal stops future processing that depends on consent but does not automatically erase every record previously processed on another valid basis. |
| Propagation | Consent manager/UI; browser storage and scripts; application/edge collection; analytics provider/SDK; personalization/recommendation pipelines; event queues; dashboards/exports; caches and processors. Changes must be idempotent, observable and auditable without logging full identifiers or consent payloads unnecessarily. |
| Verification | Jurisdiction-specific purpose matrix; first-load tests proving optional tags do not fire before required consent; accept/reject/customize/withdraw/reconfirm tests; stale-consent and policy-version tests; essential-service continuity; cross-device/account behavior where supported; provider suppression; personalization-source disable tests; no staff ability to grant consent for users. |
| Unresolved | Launch jurisdictions and user eligibility; approved purpose catalogue/legal basis; actual cookie/SDK/vendor inventory; cookie durations and identifiers; consent UI language and accessibility; whether functional storage requires consent in each jurisdiction; consent re-prompt/version rules; provider region/subprocessors; retention schedule; qualified legal/privacy approval. |

### PRIV-DATA-018A — Data-protection request intake, routing and operational ownership (PRIV-17)

**Canonical owners:** TDOC-11 (Feedback & Support Management Center and staff assignment UI); TDOC-03 (requester authentication, identity verification, account status and sensitive permissions); TDOC-02 (request metadata, status history and audit references); TDOC-12 (secure request APIs and idempotency); domain TDOCs 04–10/14 (execution by data owner); TDOC-13 (workflow and access-control tests); Owner governance and qualified privacy/legal support.

| Element | Required profile |
|---|---|
| Intake channels | Provide a clearly signposted, secure in-product Privacy/Data Request route for authenticated users, linked from privacy settings/help. A public privacy contact channel must also be documented for people who cannot sign in or who are not account holders; its actual address/provider must be selected and verified before publication. Ordinary public feedback forms must not be treated as a secure channel for sensitive identity documents. |
| Request types | Support access/copy, correction, deletion, restriction/objection, portability, consent withdrawal and privacy complaint/escalation as applicable to the launch jurisdiction and available product functionality. The interface must not promise a right, outcome or response deadline until legal review confirms applicability. |
| Request record | Unique request ID; requester/account reference where available; channel; request category; received timestamp; jurisdiction/eligibility determination where necessary; minimum identity-verification status/evidence reference; affected data categories/systems; assigned accountable role; status/history; clarification/extension/legal-review flags; decision/reason; execution references; response/delivery method; closure and audit references. Avoid storing full identity documents or unnecessary sensitive material in the ticket. |
| Identity and scope | Authenticate account holders through the canonical identity system; apply proportionate additional verification only where risk and law justify it. For non-account holders or representatives, define a reviewed verification and authority process. Never disclose account existence or data to an unverified requester. Scope the search and response to the requester and legally accessible records; exclude other users' data and restricted evidence unless disclosure is authorized. |
| Routing/ownership | TDOC-11 currently assigns ordinary ticket categories to Moderator, Content Editor and Owner. Privacy requests must be separately classified as sensitive and routed to a designated privacy-request owner; ordinary Moderators/Content Editors must not access identity evidence or decide legal rights by default. Owner oversight is required, with qualified legal/privacy review and a responsible adult/authorized professional where required for the project operator's legal capacity. Domain owners execute only their assigned data actions. |
| Workflow | Proposed workflow: RECEIVED → IDENTITY_CHECK → SCOPE_REVIEW → DOMAIN_TASKS → PRIVACY_OR_LEGAL_REVIEW (if needed) → RESPONSE_READY → RESPONDED → CLOSED. Allow NEEDS_CLARIFICATION, ON_HOLD and REJECTED with reason/audit. This is a proposed operational workflow, not a new account-status state machine. Partial fulfillment and lawful refusal must be recorded by category and reason. |
| Time and escalation | Calculate statutory response/extension deadlines only from an approved jurisdiction rule set and verified receipt date. Track internal target separately from legal deadline. Escalate approaching deadlines, identity disputes, overlapping deletion/export requests, legal holds, minors/guardian representation, security incidents and cross-provider dependencies. Do not invent a universal response SLA. |
| Retention/access | Request metadata and evidence follow a dedicated approved schedule. Keep the request record distinct from the data being requested/deleted. Restrict identity evidence, legal advice and sensitive correspondence; audit reads, exports, assignments, decisions and overrides. Do not retain a full copy of the response package in the ticket unless necessary and approved. |
| Verification | Anonymous vs authenticated intake; account ownership/representative verification; cross-user disclosure prevention; staff role isolation; request duplicate/idempotency; domain task completion/failure; deadline and escalation calculation using jurisdiction fixtures; partial/refusal reason; response delivery; request-record retention and deletion. |
| Unresolved | Actual public contact channel and provider; named accountable privacy-request owner and deputies; project operator/legal-capacity arrangements; supported rights by jurisdiction; verification standards; approved response deadlines/extensions; appeal/escalation route; domain response contracts; retention duration; privacy notice wording and legal approval. |

### PRIV-DATA-019A — Data-category-specific anonymization and re-identification assessment (PRIV-18)

**Canonical owners:** TDOC-02 (identity/reference schema, constraints and audit); TDOC-03 (account identity deletion and authorization); TDOC-04/05 (authored content, immutable versions, provenance and attribution); TDOC-07 (community interaction, reports and appeals); TDOC-08 (search/history/personalization projections); TDOC-09 (notification/delivery data); TDOC-10 (object metadata and derivatives); TDOC-11 (staff analytics/exports); TDOC-14 (backup/restore tombstones); qualified privacy/legal and re-identification review.

**Non-negotiable distinction:** pseudonymization is not anonymization while a person can reasonably be re-identified through a key, linkage table, unique behavior, content, timestamps or auxiliary datasets. A display-name replacement alone is not an anonymization method. The table below is a required decision matrix; candidate dispositions are not approved final methods.

| Data category | Candidate treatment to assess | Required risk review / unresolved decision |
|---|---|---|
| Account identity and profile fields | Delete direct identifiers and credentials where required; retain only a minimal restricted tombstone/reference where independently justified. | Determine which fields are legally/operationally required, whether residual linkage remains, key separation/access and retention period. |
| Public Topics, Connections and What If content | Evaluate retain-with-detached-attribution, anonymized contributor label, unpublish/archive or deletion per content type and rights. | Assess embedded self-identification, unique writing, source/metadata, version history, copyright/licence, editorial purpose and attribution expectations. |
| Comments and replies | Evaluate deletion, content removal with a neutral placeholder, or retention with detached author reference where justified. | Conversation context may identify the author; preserve thread integrity without retaining unnecessary identity or private content. |
| Reactions, follows and interaction edges | Remove user-linked edges or retain only sufficiently aggregated statistics where justified. | Sparse combinations, timestamps and graph neighborhoods can re-identify; define aggregation threshold and graph-linkage tests. |
| Collections and saved items | Delete private Collections/history as required; preserve another user's Collection integrity using unavailable-item references where justified. | Ensure placeholders do not expose former owner identity or private Collection metadata; do not convert private data to public. |
| Search history, Discovery History and Personal Interest Graph | Delete or irreversibly aggregate; do not preserve a user-level pseudonymous behavioral trail and call it anonymous. | Evaluate query uniqueness, temporal patterns, interest combinations, embedding/derived features and downstream recommendation copies. |
| Raw analytics and event data | Delete raw identifiers/events or transform into reviewed aggregate outputs; keep linkable pseudonymous events classified as personal data. | Evaluate quasi-identifiers, low-volume segments, rare events, timestamp granularity, joins and provider copies. |
| Support, moderation, reports and appeals | Keep only scoped records under approved purpose/retention/legal hold; remove unrelated identity references where safe; restrict retained evidence. | Do not destroy due process, reporter confidentiality or case integrity; determine what must remain personal/restricted rather than claiming it is anonymous. |
| Billing, refund and statutory records | Separate legally required transaction records from general account identity; minimize or tokenize unnecessary profile linkage where permitted. | Legal/accounting basis, reconciliation needs and re-identification risk require specialist review; do not anonymize records required to remain attributable. |
| Security/audit records | Preserve integrity with minimized actor references or restricted pseudonymous identifiers where lawful; retain key mapping only if justified and access-restricted. | Audit usefulness may require controlled attribution; assess whether the dataset is still personal data and define key custody/retention. |
| Derived reports and public aggregate statistics | Release only after minimum cohort/threshold and re-identification review; suppress or generalize rare categories. | Set evidence-based thresholds and test differencing, repeated queries, small groups and auxiliary-data linkage. |

| Element | Required profile |
|---|---|
| Method approval | Every category requires a versioned method record: source fields, purpose, transformation, retained fields, linkage/key treatment, downstream copies, expected residual risk, reviewer, approval and effective date. |
| Risk assessment | Evaluate direct identifiers, quasi-identifiers, uniqueness, linkage with public/auxiliary data, rare events, text/media content, graph structure, timestamps and repeated releases. Use a documented threat model and proportionate independent review for high-risk categories. |
| Propagation | Apply the same approved treatment to primary records, immutable/version projections where applicable, storage objects/derivatives, caches/CDN, search/recommendations, analytics, exports, notifications, processors and backup/restore tombstones. |
| Evidence | Keep a minimal restricted proof of method/version, execution scope, time, result and validation; do not retain a full source copy merely to prove anonymization. Failed/partial downstream transformations remain visible as incomplete work. |
| Verification | Synthetic re-identification/linkage tests; before/after field inventory; key-separation/access tests; public API/search/cache/export checks; small-cohort/differencing tests; downstream provider/backup propagation; independent review where risk warrants. |
| Unresolved | Final physical data map; per-category treatment decisions; re-identification threat model and acceptance threshold; key management; legal basis/retention; attribution/copyright rules; approved tools; reviewer/accountable role; execution evidence and periodic reassessment trigger. |

**Cross-profile rule:** Consent withdrawal, a data-protection request and account deletion are separate triggers with different consequences. The platform must not use “anonymized” to describe merely hidden, masked or pseudonymized data. No category may be released as anonymous or retained under an anonymization claim until its method and residual risk have been reviewed and approved.


## 3.6 Category-level governance profiles — PRIV-19 to PRIV-20

These profiles close the source-document review sequence for export/deletion concurrency and retention-policy governance. They define required arbitration, versioning and approval evidence without selecting an unapproved operational outcome, legal deadline or named approver. Both remain OPEN.

### PRIV-DATA-020A — Export/deletion race arbitration and request prioritization (PRIV-19)

**Canonical owners:** TDOC-03 (account lifecycle, deletion authorization and state transitions); TDOC-10 (data-category deletion, storage and provider propagation); TDOC-12 (API idempotency, concurrency and request contracts); TDOC-02 (request records, timestamps, uniqueness and audit); TDOC-11 (privacy operations visibility); TDOC-13 (race-condition and acceptance tests); TDOC-14 (backup/restore reconciliation).

| Element | Required profile |
|---|---|
| In-scope operations | User data export request, export generation, package delivery/download/revocation, account deletion request/confirmation/cancellation, scheduled deletion claim/execution, consent withdrawal, privacy-rights request and legal-hold evaluation where these overlap. |
| Authoritative ordering | Use server-recorded UTC timestamps and authoritative request/state transitions. Client timestamps are informational. Serialize or otherwise deterministically coordinate conflicting per-account operations; use idempotency keys and concurrency controls bound to actor, operation and request semantics. Do not infer ordering from email arrival or UI state. |
| Required decision matrix | Define outcomes for: (1) export requested before deletion; (2) export requested during the 30-day cancellation window; (3) deletion requested while export is queued/running; (4) deletion worker claims while export package is ready/downloading; (5) export requested after deletion reaches terminal state; (6) export and deletion retried with duplicate/conflicting idempotency keys; (7) legal hold or provider cleanup is pending. |
| Safe invariants | Never expose a partial or cross-user export. Never mark export complete before package integrity and ownership checks pass. Never mark deletion complete while required deletion tasks remain unresolved. Never allow a late export job to recreate or disclose data after deletion/anonymization. Revoke or deny access to packages when requester authorization is no longer valid under the approved rule. Keep deletion cancellation governed by the exact server-side 30-day deadline; export handling must not extend or silently cancel that deadline. |
| Candidate arbitration to approve | Define whether a valid export requested before deletion may complete during the cancellation window; whether an in-progress export is paused/cancelled/restarted if deletion is confirmed; whether a ready package is revoked when deletion execution begins; and how the user is notified of a cancelled/deferred request. Prefer a consistent per-account queue/lock or versioned snapshot strategy with an auditable terminal outcome. These are decision points, not pre-approved behavior. |
| Request prioritization | Security containment and valid legal holds are evaluated first within their lawful scope; account deletion deadline/state transitions must not be delayed by ordinary export retries; user-requested export must not be silently discarded; provider cleanup and backup expiry remain separately tracked. Define a priority order and conflict policy with qualified legal/privacy review, preserving the user's ability to cancel deletion strictly before the exact deadline. |
| Artifact controls | Every export package references the originating request, account, data snapshot/version, schema version, creation/completion/expiry, integrity result and authorization state. Package download is account-bound or otherwise securely re-verified. A deletion transition that invalidates access must revoke/deny the package where provider capability allows and record any residual provider expiry. |
| Failure handling | Use idempotent job creation, bounded retries, visible in-progress/failed states, sanitized errors and dead-letter/manual-review paths. A failed export does not block unrelated deletion work indefinitely; a failed deletion task prevents false completion and escalates. Reconciliation must detect orphaned packages and late-arriving worker results. |
| Verification | Deterministic tests with frozen server clock for every ordering in the decision matrix; simultaneous requests; duplicate/replayed commands; worker crash/retry; stale package link; deletion deadline boundary; partial export failure; provider delay; legal hold; restore/replay; proof that no late job reintroduces or exposes deleted data. |
| Unresolved | Approved arbitration matrix and priority order; snapshot consistency model; per-account locking/serialization strategy; exact idempotency scope/retention; package revocation behavior; user notification wording; export/deletion legal interaction; provider-specific cleanup semantics; operational owner and acceptance evidence. |

### PRIV-DATA-021A — Retention policy versioning, approval authority and change control (PRIV-20)

**Canonical owners:** TDOC-02 (policy metadata/version references and audit); TDOC-03 (canonical permission mapping and sensitive approval authorization); this Privacy Data Retention Register (consolidated policy governance artifact); domain TDOCs 04–14 (data inventory and execution requirements); TDOC-13 (approval/change-control tests); Owner governance and qualified legal/privacy/security/accounting reviewers as applicable.

| Element | Required profile |
|---|---|
| Policy identity/version | Each processing/retention policy has a stable policy ID, immutable version, scope/category, owner, purpose, classification, applicable jurisdiction, legal-basis/consent reference, systems/processors, trigger, approved duration or review criterion, disposition, exceptions/hold rules, propagation, verification, effective-from/effective-to, approval records and next-review date. A changed rule creates a new version; do not overwrite the historical version. |
| Lifecycle | Proposed lifecycle: DRAFT → DOMAIN_REVIEW → PRIVACY/LEGAL_REVIEW (where applicable) → SECURITY/FINANCE_REVIEW (where applicable) → OWNER_APPROVED → SCHEDULED → EFFECTIVE → SUPERSEDED/RETIRED. Rejected or withdrawn drafts remain auditable but never become effective. Exact state names and transition permissions remain subject to the canonical governance design. |
| Approval separation | Domain owner confirms data inventory, purpose and execution feasibility; qualified legal/privacy reviewer confirms jurisdictional basis, rights, contractual/statutory retention and transfer interpretations; security reviewer confirms classification, access, deletion and recovery controls; finance/accounting reviewer confirms financial-record obligations; operational owner confirms jobs, providers, evidence and failure monitoring; Owner approves product/governance policy within lawful authority. No single technical author may self-approve legal basis, provider terms and production activation. |
| Permission and evidence | Map create/edit/review/approve/effective-date/retire permissions to TDOC-03. Record reviewer identity/role, decision, timestamp, policy version, rationale, conditions, conflicts/recusals and linked evidence. Approvals must be attributable and append-only/auditable. A dashboard status or chat acknowledgement is not a substitute for the required formal approval record. |
| Change impact | Before a policy version becomes effective, identify affected data, tables, objects, caches, search projections, analytics, jobs, exports, processors, backups, user notices and in-flight requests. Assess whether the change is prospective or requires a separately approved migration. Do not retroactively delete, reclassify or expand retention solely because a new draft was saved. |
| Effective-date controls | No retention worker or collection/processing feature may use a draft/unapproved policy as an executable rule. The runtime must reference the effective approved policy version. If no approved policy exists, the relevant processing must remain blocked or follow a separately approved minimal safe interim control; it must not invent a duration. |
| Review and retirement | Trigger review on law/jurisdiction change, new data purpose, new provider/region/subprocessor, incident, material schema/workflow change, user-rights change or scheduled review date. Superseded policies remain discoverable for audit; retirement does not erase historical approvals or execution evidence. |
| Verification | Permission tests preventing self-approval/unauthorized activation; immutable version/history tests; effective-date selection tests; no execution from draft state; change-impact and migration approval tests; evidence completeness; reviewer conflict/recusal; policy rollback/supersession; audit and retention of approval records. |
| Unresolved | Named accountable owner for the consolidated register (PDR-01); approved reviewer/approver roles and deputies; legal entity and authority to sign/approve; exact TDOC-03 permission codes; policy lifecycle state machine; approval quorum/thresholds; effective-date and emergency-change rules; review cadence; evidence repository and legal/privacy sign-off. |

**Cross-profile rule:** A retention-policy document version, a consent-purpose version and an executable runtime policy version must be traceably linked but must not be conflated. Drafting or updating this register does not approve a policy, authorize collection, trigger deletion or permit a production job to execute.
