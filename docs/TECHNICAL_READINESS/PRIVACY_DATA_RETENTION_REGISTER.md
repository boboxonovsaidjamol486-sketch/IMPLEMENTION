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
