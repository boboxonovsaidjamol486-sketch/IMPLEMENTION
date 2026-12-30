# TDOC-02 — DATABASE SCHEMA SPECIFICATION

**Project:** WHAT IF LAB  
**Document ID:** TDOC-02  
**Version:** 0.4 — Working Draft  
**Status:** M1 FOUNDATION BASELINE — approved 2026-12-27 (register §16) and amended afterwards. The Owner approved the document at commit `ad6352c` and authorized G2 for M1 Foundation on 2026-12-29 (register §22); later edits are record updates. Later-phase content is draft.  
**Work item:** AR-01 — Schema Union  
**Target branch:** `docs/ar-01-schema-union`  
**Baseline:** `main` @ `1d077ad67cc2c45bfa30992b4e45218e8767e665`  
**Owner:** Saidjamol

> This document consolidates the database entities explicitly named or required by the approved PRD baseline and CR-037. It is an architecture proposal, not an approved implementation schema. No SQL migrations, database changes, or application code are included.

---

## 1. Purpose and scope

This document is the single working location for the WHAT IF LAB database schema design. It resolves AR-01 / INC-04 by reconciling:

- PRD Section 12, TECH-005 — illustrative core domain table inventory.
- PRD Section 09, BILL-015 — billing-specific entities.
- CR-037 — approved cross-module architecture, including content versioning, entitlements, outbox, job queue, audit, storage metadata, and recovery.
- Owner decisions OD-01, OD-02, OD-03 and OD-08.

The design must be extensible. Later-phase specifications may add module-specific fields and tables without changing the foundational identity, content identity, audit, or event contracts unnecessarily.

### 1.1 M1 boundary

OD-08 defines M1 as Foundation only:

1. Architecture.
2. Database.
3. Authentication.
4. Security.
5. Design System.

This is not authorization to implement all product modules. The table inventory below distinguishes the proposed Phase-1 foundation from later module scope.

### 1.2 Status language

- **Source-backed:** directly named or required by PRD / CR-037.
- **Proposed union:** normalized name or relationship proposed to reconcile multiple source lists.
- **Later:** required by the approved product baseline but not part of the Phase-1 schema implementation.
- **Open:** needs a later module specification or decision before implementation.

---

## 2. Governing architecture rules

1. Supabase PostgreSQL is the primary relational database.
2. Supabase Auth owns authentication identities and provider-managed sessions. The application must not create a second password or token store.
3. Platform profile data is separate from the Supabase Auth identity.
4. UUID primary keys, foreign keys, UTC timestamps, appropriate indexes, and reviewed version-controlled migrations are required.
5. Many-to-many relationships use junction tables.
6. Protected tables use PostgreSQL Row Level Security (RLS) where applicable, in addition to server-side authorization.
7. Critical multi-record operations use database transactions.
8. Published content versions are immutable; edits create a new draft/version.
9. Payment, refund, and entitlement are separate state machines.
10. Background processing uses transactional outbox, idempotency, leases, retries, backoff, and a Dead Letter Queue (DLQ).
11. Audit records are append-only and tamper-evident. Ordinary application roles must not update or delete them.
12. Secrets, passwords, authentication tokens, and unnecessary personal data must never be written into audit records or logs.

Sources: PRD S02, S03, S09, S11, S12; CR-021–CR-036.

---

## 3. Phase-1 foundation schema — proposed

The following is the Owner-approved Phase-1 logical entity scope for M1 Foundation. Field definitions and physical schema remain a draft for G2 review; no DDL or migration is authorized.

| Proposed table | Purpose | Source / rationale |
|---|---|---|
| `profiles` | Platform profile linked one-to-one to `auth.users`; holds platform account status and permitted profile metadata. | S12 TECH-005; S02 AUTH-008; S07 PROF-001; CR-022 |
| `roles` | Canonical platform role definitions. | S03 ROLE-001…012; CR-023 |
| `permissions` | Canonical permission identifiers and descriptions. | S03 ROLE-009; CR-023 |
| `role_permissions` | Many-to-many role-to-permission grants. | S03 ROLE-009, ROLE-011 |
| `user_roles` | User role assignments, including grantor, start and optional expiry. | S12 TECH-005; S03 ROLE-007, ROLE-012 |
| `user_permission_overrides` | Explicit user-level allow/deny overrides, with deny-overrides semantics. | S03 ROLE-011; CR-023 |
| `audit_logs` | Append-only, tamper-evident record of security-sensitive and Owner/team actions. | S12 TECH-005; S10 OWN-016; CR-031 |
| `platform_settings` | Controlled platform configuration with actor, version and audit linkage. | S12 TECH-005; S10; CR-031 |
| `outbox_events` | Transactionally recorded events awaiting reliable dispatch. | CR-030 |
| `background_jobs` | Durable jobs with status, scheduling, lease and retry metadata. | CR-030, CR-035 |
| `job_attempts` | Execution-attempt history for diagnosis and retry accountability. | Proposed support entity for CR-035 |
| `dead_letter_jobs` | Jobs that exhausted retry policy and require controlled inspection/replay. | CR-035 |

### 3.1 Identity boundary

- `auth.users` remains managed by Supabase Auth and is not recreated in the public application schema.
- `profiles.id` references the Auth user ID.
- Email credentials, password hashes, OAuth secrets and session tokens remain under Supabase Auth control.
- Supabase-managed session data must be accessed through supported Auth interfaces. Do not couple application migrations directly to undocumented Auth internal tables.
- If the product requires a device/session management view beyond supported Auth APIs, define a separate metadata-only session projection in TDOC-03. Never persist bearer tokens or refresh tokens in it.

### 3.2 Account status

The `profiles` record is the platform account-status authority. Apply the Owner-selected OD-03 enum:

- `ACTIVE`
- `PENDING_VERIFICATION`
- `RESTRICTED`
- `SUSPENDED`
- `BANNED`
- `DELETION_REQUESTED`
- `DELETION_SCHEDULED`
- `DELETED_ANONYMIZED`

`RESTORED` is an audited transition, not a stored status. Do not introduce a second competing account-status field in role, subscription, or profile tables.

### 3.3 RBAC structure

- A user may hold multiple roles simultaneously.
- Permissions are derived from role grants plus explicit user overrides.
- Explicit deny overrides grant.
- Temporary role assignments require an expiry timestamp and automated revocation.
- Owner-only role assignment and sensitive actions require server-side verification and audit events.
- Role membership does not imply subscription tier; Pro does not grant staff privileges.

The exact permission catalog is delivered by AR-02 / TDOC-03. This document defines the relational entities only.

### 3.4 Audit integrity

The proposed `audit_logs` entity must support at least:

- Unique event ID.
- Actor and actor type.
- Action and target type/ID.
- Timestamp in UTC.
- Previous/new values where safe and relevant.
- Reason and outcome.
- Correlation/request ID.
- Previous-record hash and current-record hash, or an equivalently reviewed tamper-evidence mechanism.

Hash construction, key management, retention, partitioning, and verification procedure require detailed TDOC-03 / security design. Audit data must exclude secrets and unnecessary personal data.

### 3.5 Outbox and job processing

M1 should establish the reliable-processing foundation because CR-030 and CR-035 are approved architecture decisions. This does not mean notification or billing business workflows are implemented in M1.

- `outbox_events` is written in the same transaction as the business change that emits the event.
- A dispatcher claims and publishes eligible outbox records idempotently.
- `background_jobs` supports scheduled execution, leases, retry count, next-run time, and terminal status.
- `job_attempts` records attempt outcome and safe diagnostic metadata.
- `dead_letter_jobs` holds exhausted jobs for authorized inspection and controlled replay.
- Workers must tolerate duplicate delivery, process restarts, and expired leases.

Exact status enums, lease duration, retry/backoff values, queue concurrency and operational dashboards remain for TDOC-09 / TDOC-14. Do not invent numeric production settings here.

---

## 4. Full product-domain entity union — later phases

These entities are part of the reconciled product schema inventory but are not all Phase-1 implementation scope.

### 4.1 Content, versions and provenance

| Canonical entity | Source names / requirements | Phase |
|---|---|---|
| `contents` | Unified content identity required by CR-024 and OD-02. | Later module; foundational contract specified now |
| `content_versions` | Immutable version history required by CR-024 and CR-017. | Later |
| `content_sources` | S12 TECH-005; provenance/source records. | Later |
| `topics` | S12 TECH-005; Topic-specific extension data. | Later |
| `connections` | S12 TECH-005; Connection-specific extension data. | Later |
| `connection_nodes` | S12 TECH-005; links Connections to knowledge nodes. | Later |
| `what_if_scenarios` | S12 TECH-005; What If-specific extension data. | Later |
| `scenario_outcomes` | S12 TECH-005; scenario outcome records. | Later |

The common content identity must implement the Owner-selected dimensions:

- `content_type`: `TOPIC`, `CONNECTION`, `WHAT_IF`.
- `content_origin`: `LAB_ORIGINAL`, `COMMUNITY`.
- `quality_label`: preserve the independent classification described in CR-037.

“Unexpected Connections” is a Discover/feed grouping, not a stored content type. It is represented as a qualifying/flagged `CONNECTION`. “Lab Originals” and “Community Creations” are derived from `content_origin`, not separate content types.

**Normalization decision:** S12's illustrative `lab_originals` table is not carried forward as a separate canonical content type/table. Its meaning is represented by `contents.content_origin = LAB_ORIGINAL`, unless a later specification demonstrates a distinct relational need.

Content workflow states, publication transitions, moderation states, and version-state transitions remain subject to DD-02 and the relevant later TDOCs. Do not invent them in Phase 1.

### 4.2 Knowledge Graph

| Canonical entity | Source | Phase |
|---|---|---|
| `knowledge_nodes` | S12 TECH-005 graph strategy. | Later |
| `knowledge_edges` | S12 TECH-005 graph strategy. | Later |
| `node_categories` | S12 TECH-005. | Later |
| `edge_sources` | S12 TECH-005. | Later |
| `node_relationships` | S12 TECH-005. | Later |

PostgreSQL is the initial graph store; Neo4j is not required for MVP (CR-025).

### 4.3 Community and moderation

- `comments`
- `reactions`
- `reports`
- `moderation_cases`
- `moderation_actions`
- `appeals`

Source: S12 TECH-005; S06; CR-029. Detailed report, moderation, appeal and incident state machines are later work.

### 4.4 Profiles, interests and Collections

- `user_preferences`
- `user_interests`
- `collections`
- `collection_items`

Source: S12 TECH-005; S07; CR-027. Collection items must reference the common content identity so one Collection can contain Topics, Connections and What If scenarios. Visibility and ownership must be enforced through RLS and server-side checks.

### 4.5 Search, recommendations and notifications

- `search_history`
- `search_events`
- `notifications`
- `notification_preferences`

Source: S12 TECH-005; S08; CR-019 and CR-034. Search indexes must respect current visibility and authorization. Notification delivery state and retry semantics belong to TDOC-09.

### 4.6 Billing, payments and entitlements

Canonical billing entity inventory from S09 BILL-015:

- `subscription_plans`
- `subscriptions`
- `entitlements`
- `payments`
- `refunds`
- `payment_events`
- `discount_campaigns`
- `discount_redemptions`
- `pro_gifts`
- `invoices`
- `billing_audit_logs`

S12's illustrative `plans` name maps to `subscription_plans`; do not create both tables for the same concept. CR-028 requires a centralized entitlement engine. Payment, refund and entitlement remain separate state machines (CR-014, CR-028).

Detailed billing schema is later-phase work and depends on DD-01. Provider-specific fields must remain provider-neutral until EXT-01 and provider eligibility review are closed.

### 4.7 Analytics and Owner operations

- `analytics_events`
- `daily_metrics`
- `team_tasks`

Source: S12 TECH-005; S10. Financial accounting entities and ledger requirements require the later billing/finance specification; do not treat aggregate analytics as an accounting ledger.

---

## 5. Naming and reconciliation decisions

| Conflict / overlap | Proposed canonical treatment |
|---|---|
| S12 `plans` vs S09 `subscription_plans` | Use `subscription_plans`; `plans` is a source alias, not a second table. |
| S12 `lab_originals` vs OD-02 origin dimension | Use `contents.content_origin`; do not create a duplicate content type. |
| S12 `sessions` vs Supabase Auth | Supabase Auth remains session authority; app-level metadata only if supported API gaps require it. |
| S12 `audit_logs` vs S09 `billing_audit_logs` | Keep one global append-only audit stream for platform/security actions; retain a billing-specific audit entity only if finance access, retention or reconciliation requirements justify a separate restricted projection. Avoid duplicate canonical events. |
| `search_history` vs `search_events` | Treat as distinct only if one stores user-visible history and the other immutable analytical/event telemetry; exact boundary is TDOC-08. |
| `contents` vs type-specific content tables | Use one common content identity with type-specific extension tables; all Collections and graph references point to common content IDs. |

These are proposed normalization rules, not approved physical table definitions.

---

## 6. Cross-cutting column and relationship standards

The detailed physical schema must define, where applicable:

- Primary key: UUID.
- Foreign keys with explicit delete/update behavior.
- `created_at` and `updated_at` in UTC.
- `created_by` / `updated_by` for attributable records where relevant.
- Explicit status fields only where the relevant state machine is defined.
- Unique constraints for identity and natural-key requirements.
- Check constraints for bounded values.
- Indexes based on query and RLS access patterns.
- Soft-delete / anonymization behavior only where required by retention rules.
- Transaction boundaries for multi-table critical operations.

Do not add generic columns mechanically to append-only, event, junction, or provider-managed tables when they conflict with the entity's semantics.

---

## 7. Security and RLS design requirements

1. Enable RLS on all applicable user-owned, private, billing, moderation, support, and security-sensitive tables.
2. Deny access by default; add narrowly scoped policies.
3. RLS policies must use the canonical account status and authorization model.
4. Never rely on frontend route visibility as a security boundary.
5. Service-role credentials remain server-side and are never exposed to the client.
6. Role and permission revocation must take effect immediately for subsequent authorized operations.
7. Private Collections, private profile fields, moderation records, billing data and audit data require separate access paths.
8. Audit records are not editable/deletable by ordinary application roles.
9. Background workers use narrowly scoped service identities and log safe correlation metadata.
10. Data export, deletion, anonymization and retention must preserve legal obligations and referential integrity.

Detailed policy SQL and threat-model verification belong in TDOC-03 and the security review, not in this architecture inventory.

---

## 8. Explicitly out of Phase 1

Unless a later approved decision changes scope, the following are not Phase-1 schema implementation:

- Content authoring and publishing workflows.
- Knowledge Graph feature tables.
- Community comments, reactions and moderation workflows.
- Collections.
- Search and recommendation data.
- Notification delivery.
- Subscription, payment, refund, discount, gift and invoice workflows.
- Product analytics and finance reporting.
- Provider-specific payment schema.
- Storage/media domain tables beyond the foundational security and metadata contract.

Their entities remain inventoried in Section 4 so later TDOCs can extend the model without duplicating concepts.

---

## 9. Open items and dependencies

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| O-01 | M1 Foundation entity scope. | Owner-approved | Closed: 13 M1 Foundation entities (register §§9 and 14). | — | Closed |
| O-02 | Finalize role and permission seed catalog, including aliases and deny semantics. | Owner-approved | M1 permission seed frozen (TDOC-03 A.9, item 08); any matching DENY wins. | — | Closed |
| O-03 | Define exact audit hash mechanism, key management, retention and verification. | Default adopted | HMAC-SHA-256 chain per §15.3; audit rows are kept with no automatic deletion until Legal sets a period. | — | Closed |
| O-04 | Define content subtype constraints and version foreign-key strategy. | Default adopted | Each content type has a subtype table keyed to an immutable version row (normalized, one source of truth). | — | Closed |
| O-05 | Define lifecycle/status enums for content, moderation, notifications, payment and refund. | Default adopted | Content and moderation states follow TDOC-04 and TDOC-07; payment states are defined in TDOC-06 before billing is built. Unknown states are rejected. | — | Closed |
| O-06 | Resolve provider-neutral payment fields after provider eligibility and DD-01. | External | No provider-specific payment columns until a provider is approved. | Owner with Qualified legal reviewer (engaged by Owner) | Provider approved (ARC01-05) |
| O-07 | Define exact RLS policy matrix and automated policy tests. | Default adopted | The M1 matrix is TDOC-03 A.3 and A.8 with TDOC-02 §18; every later table adds its rows and tests in the same change. | — | Closed |
| O-08 | Define retention, deletion and anonymization behavior per entity. | External | Delete or anonymize personal data on account deletion; keep audit evidence; no automatic purge of other records without an approved period. | Qualified legal reviewer (engaged by Owner) | Retention schedule approved per entity in PRIVACY_DATA_RETENTION_REGISTER.md |
| O-09 | Define job lease, retry/backoff and DLQ operational values from load and failure testing. | Verify at build | Lease 5 minutes; 5 attempts; exponential backoff from 1 minute, capped at 1 hour; then dead letter. | Development agent | Failure and duplicate-delivery tests pass |

No numeric queue, performance, retention, or retry values are approved by this draft unless explicitly specified in a governing source.

---

## 10. Acceptance criteria for this design artifact

- [x] PRD S12 TECH-005 table inventory reconciled.
- [x] PRD S09 BILL-015 billing entities reconciled.
- [x] CR-024/028/030/031/035 architecture implications represented.
- [x] OD-02 content type/origin/grouping decision represented.
- [x] OD-03 account-status decision represented.
- [x] OD-08 M1 Foundation boundary represented.
- [x] Phase-1 subset separated from later product-domain tables.
- [x] Exact Phase-1 logical table scope approved by Owner (O-01); physical schema and migration remain gated by G2.
- [ ] Field-level schema, constraints, indexes and FK delete rules completed.
- [ ] RLS policy matrix and security review completed.
- [ ] Cross-reference validation against all relevant TDOCs completed.
- [ ] TDOC-02 approved for G2.

---

## 11. Source references

- `docs/PRD/SECTION 12 — TECHNICAL ARCHITECTURE & ACCEPTANCE CRITERIA.md` — TECH-005, database architecture and Knowledge Graph strategy.
- `docs/PRD/SECTION 09 — SUBSCRIPTION, BILLING & REFUNDS.md` — BILL-015 and centralized entitlement rules.
- `docs/PRD/Section 02 — Authentication & User Accounts.md` — Supabase Auth and account lifecycle.
- `docs/PRD/SECTION 03 — USER ROLES & PERMISSIONS.md` — RBAC, multiple roles, temporary roles and deny-overrides.
- `docs/PRD/Section 07 — User Profiles & Collections.md` — profile and Collection entities.
- `docs/PRD/SECTION 10 — OWNER CONTROL CENTER & ANALYTICS.md` — administrative audit requirements.
- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` — RLS, data minimization, audit and security requirements.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — CR-021–CR-036 and consolidated architecture.
- Owner decisions OD-01 = A, OD-02 = C, OD-03 = A, OD-08 = A; OD-07 = B for phase-gated documentation.

---

## 12. Phase-1 logical data dictionary — proposed

This section advances the Phase-1 foundation entities from a table inventory to a logical field-level proposal. Names and types are PostgreSQL-oriented, but this is not executable DDL. Fields marked optional or proposed require validation against the complete TDOC-03 security model before G2.

### 12.1 `profiles`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `id` | `uuid` | PK; references `auth.users(id)`; one profile per Auth identity. |
| `username` | `text` | Unique normalized public handle; exact normalization and change policy remain TDOC-03 / profile-spec work. |
| `display_name` | `text` | Public display label; length bounds required. |
| `account_status` | enum | OD-03 values only; default for newly created accounts must follow verification flow. |
| `created_at` | `timestamptz` | UTC instant; set by database. |
| `updated_at` | `timestamptz` | UTC instant; maintained consistently. |
| `status_before_deletion` | enum null | Status held when deletion was requested; set only by the database. Cancellation returns to exactly this status (TDOC-03 A.9). |
| `deletion_requested_at` | `timestamptz null` | Set when deletion is requested. |
| `deletion_scheduled_at` | `timestamptz null` | Set when the 30-day cancellation period has been calculated. |
| `anonymized_at` | `timestamptz null` | Set when anonymization is completed, not merely requested. |

**Constraints:** PK/FK to Auth identity; unique normalized username; check that deletion timestamps are logically ordered; account status constrained to the OD-03 enum. Do not duplicate email, password, verification secrets, or session tokens in this table. Whether display/profile fields need additional columns must be settled against Section 07.

### 12.2 RBAC tables

#### `roles`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `id` | `uuid` | PK. |
| `code` | `text` | Unique stable identifier, e.g. OWNER, ADMIN, MODERATOR, CONTENT_EDITOR, REGISTERED_USER, GUEST. |
| `name` | `text` | Display name. |
| `description` | `text` | Human-readable scope. |
| `is_system_role` | `boolean` | Prevents ordinary role-management flows from deleting canonical roles. |
| `created_at` | `timestamptz` | UTC creation time. |

#### `permissions`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `id` | `uuid` | PK. |
| `code` | `text` | Unique permission key, e.g. `users.view`, `content.publish`, `finance.view`. |
| `description` | `text` | Meaning and protected operation. |
| `created_at` | `timestamptz` | UTC creation time. |

#### `role_permissions`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `role_id` | `uuid` | FK to `roles.id`. |
| `permission_id` | `uuid` | FK to `permissions.id`. |
| `created_at` | `timestamptz` | UTC grant time. |

**Constraints:** composite PK (`role_id`, `permission_id`); FK delete behavior must prevent accidental loss of referenced authorization definitions.

#### `user_roles`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `id` | `uuid` | PK. |
| `user_id` | `uuid` | FK to `profiles.id`. |
| `role_id` | `uuid` | FK to `roles.id`. |
| `granted_by` | `uuid` | FK to granting profile; system actor requires a documented representation. |
| `granted_at` | `timestamptz` | UTC grant time. |
| `expires_at` | `timestamptz null` | Required for temporary role assignments; null means no scheduled expiry. |
| `revoked_at` | `timestamptz null` | Set on revocation; preserve assignment history. |
| `revoked_by` | `uuid null` | Actor who revoked the assignment. |
| `reason` | `text null` | Required for sensitive or temporary administrative grants as defined by TDOC-03. |

**Constraints:** indexes on active user-role lookup and expiry processing; prevent duplicate simultaneously active assignments; never hard-delete role history as an ordinary revocation operation.

#### `user_permission_overrides`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `id` | `uuid` | PK. |
| `user_id` | `uuid` | FK to `profiles.id`. |
| `permission_id` | `uuid` | FK to `permissions.id`. |
| `effect` | enum | `ALLOW` or `DENY`; explicit DENY overrides role grants. |
| `granted_by` | `uuid` | Actor who created the override. |
| `created_at` | `timestamptz` | UTC creation time. |
| `expires_at` | `timestamptz null` | Optional expiry for temporary overrides. |
| `revoked_at` | `timestamptz null` | Preserve revocation history. |
| `reason` | `text` | Required explanation for the override. |

**Open:** Owner decision and Section 03 define deny-overrides and Owner protection, but exact conflict handling for multiple active overrides and Owner bypass protection must be specified in TDOC-03 before policy SQL is written.

### 12.3 `audit_logs`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `id` | `uuid` | PK / immutable event identifier. |
| `actor_user_id` | `uuid null` | FK to profile where an authenticated human actor exists. |
| `actor_type` | `text` | Controlled actor class, e.g. USER, SYSTEM, WORKER. |
| `action` | `text` | Stable action identifier. |
| `target_type` | `text` | Target entity type. |
| `target_id` | `text null` | Target identifier; text allows non-UUID external identifiers where justified. |
| `occurred_at` | `timestamptz` | UTC event time. |
| `reason` | `text null` | Required for specified sensitive operations. |
| `previous_value` | `jsonb null` | Allowlisted prior state, where safe and relevant (§3.4; PRD 11.017; ROLE-008). |
| `new_value` | `jsonb null` | Allowlisted resulting state, under the same restrictions. |
| `outcome` | `text` | Controlled result such as SUCCESS or DENIED. |
| `request_id` | `text null` | Correlation ID for request tracing. |
| `metadata` | `jsonb` | Allowlisted non-secret context only; schema and size limits required. |
| `previous_hash` | `text null` | Prior event hash / chain anchor. |
| `record_hash` | `text` | Tamper-evidence digest; algorithm and key strategy remain security-design work. |

Audit entries are append-only. Application roles must not update or delete records. The final design must specify canonical serialization, hash verification, partitioning, retention, and a trusted timestamp strategy. Do not store passwords, tokens, payment credentials, or unnecessary personal data in `metadata`.

### 12.4 `platform_settings`

| Field | Logical type | Rules / purpose |
|---|---|---|
| `key` | `text` | PK; stable setting identifier. |
| `value` | `jsonb` | Non-secret setting value, validated against a setting-specific schema. |
| `version` | `integer` | Monotonic configuration version. |
| `updated_by` | `uuid null` | Actor who changed the setting. |
| `updated_at` | `timestamptz` | UTC update time. |

Secrets and provider credentials must remain in an appropriate secrets manager, not in this table. Sensitive changes require re-authentication, reason capture, and an audit event.

### 12.5 Reliable-processing foundation

The following field lists are minimum logical proposals; exact status enums, retry values, lease durations, and worker concurrency remain TDOC-09 / TDOC-14 decisions.

**`outbox_events`**
- `id uuid PK`
- `aggregate_type text`, `aggregate_id text`
- `event_type text`
- `idempotency_key text` (proposed; uniqueness scope open)
- `payload jsonb` (allowlisted event data; no secrets)
- `occurred_at timestamptz`, `created_at timestamptz`
- `published_at timestamptz null`
- `status text`, `attempt_count integer`
- `next_attempt_at timestamptz null`
- `last_error_code text null` (sanitized, no secrets)

**`background_jobs`**
- `id uuid PK`
- `job_type text`, `payload jsonb`
- `idempotency_key text` (proposed; uniqueness scope open)
- `status text`
- `scheduled_at timestamptz`
- `attempt_count integer`, `max_attempts integer`
- `lease_owner text null`, `lease_expires_at timestamptz null`
- `last_error_code text null`
- `created_at timestamptz`, `updated_at timestamptz`

**`job_attempts`**
- `id uuid PK`
- `job_id uuid FK`
- `attempt_number integer`
- `started_at timestamptz`, `finished_at timestamptz null`
- `outcome text`
- `error_code text null`
- `diagnostic_metadata jsonb` (sanitized)

**`dead_letter_jobs`**
- `id uuid PK`
- `job_id uuid FK`
- `dead_lettered_at timestamptz`
- `reason_code text`
- `reviewed_by uuid null`
- `reviewed_at timestamptz null`
- `resolution text null`

The relationship between a failed job and its dead-letter record must prevent duplicate DLQ entries. Replay must be an audited, authorized action.

### 12.6 Required Phase-1 constraints and indexes

The final SQL design must include, at minimum:
- PK and FK constraints for every relationship listed above.
- Unique index on normalized `profiles.username`.
- Unique index on `roles.code` and `permissions.code`.
- Composite uniqueness for `role_permissions(role_id, permission_id)`.
- Indexes supporting active role lookup by `user_id`, role expiry scans by `expires_at`, and audit chronology by `occurred_at`.
- Partial indexes for pending outbox events and runnable/expired-lease jobs.
- Check constraints for non-negative retry counters and valid timestamp ordering.
- Explicit FK deletion behavior for users, roles, permissions, audit, jobs, and settings; cascade deletion must not erase required audit evidence.

All index definitions must be validated with representative query plans before acceptance.

### 12.7 Field-level design status

This is a logical proposal for review, not final DDL. Before G2:
- [ ] Confirm exact Phase-1 table set (especially outbox/jobs/DLQ).
- [ ] Confirm profile fields against Section 07.
- [ ] Confirm the full permission catalog and override precedence in TDOC-03.
- [ ] Approve audit integrity and retention design.
- [ ] Approve all FK delete/update actions.
- [ ] Approve exact enum values and check constraints.
- [ ] Produce ERD and migration ordering.
- [ ] Test RLS and authorization boundaries.

---

## 13. Privacy consent and policy-acceptance records — proposed logical model

Consent must not be treated as a universal legal basis for all account/service processing. Record a user's choice only for purposes where consent is the applicable and required basis. Essential service processing, contract necessity, legal obligations and other lawful bases must not be mislabeled as consent. Notification delivery preferences are separate from legal consent.

The logical model must distinguish the controlled purpose/notice catalogue from immutable user-choice evidence:

**Consent purpose catalogue (logical entity; final physical name open)**
- Stable purpose code and human-readable purpose description.
- Purpose category and whether the purpose is optional.
- Jurisdiction/eligibility scope where the rule differs.
- Applicable notice/policy version reference.
- Whether affirmative consent is required before processing.
- Owning module and accountable policy owner.
- Effective-from / effective-to timestamps and active state.
- Version/change history; do not overwrite historical purpose definitions in place.

**Consent choice events (append-only logical entity)**
- Unique event ID and subject/profile reference.
- Stable purpose code and purpose-catalogue version.
- Choice/action: GRANTED, REFUSED, WITHDRAWN or RECONFIRMED (final enum to be reviewed).
- UTC event timestamp.
- Notice/policy version shown to the user.
- Collection channel/source and application context/version.
- Jurisdiction reference only where required and justified.
- Correlation/request ID and minimal evidence reference sufficient to demonstrate the choice.
- Actor/source classification; a staff actor must not be able to grant optional consent on a user's behalf.
- No raw identity documents, passwords, OTPs, access tokens, refresh tokens or unnecessary personal data.

**Policy acknowledgement records** must be logically distinct from optional-consent events. They record the relevant policy/terms version, acknowledgement action, timestamp, channel and subject reference. Acknowledgement does not imply consent to unrelated optional purposes.

**Current consent state** may be derived from the append-only events or maintained as a rebuildable projection. If a projection is stored, it must reference the latest authoritative event and must not replace the immutable history. Withdrawal must remain provable after the current state changes.

**Integrity and access requirements**
- Enforce uniqueness/idempotency for repeated submissions using a stable request/event key.
- Prevent a stale client from overwriting a newer choice.
- Restrict read access to the subject and specifically authorized privacy/operations roles.
- Audit privileged access and policy-catalogue changes.
- Do not place detailed consent evidence in general application logs.
- Define foreign-key deletion/anonymization behavior with TDOC-03 and the approved retention/legal-hold policy.
- Keep consent and policy-acknowledgement records separate from notification channel/frequency preferences in TDOC-09.

This is a logical design requirement, not final SQL. Exact physical table names, enums, retention periods, evidence granularity and jurisdiction rules remain OPEN for the privacy/legal design review.

## 14. Cross-domain retention register — required logical contract

A controlled retention register must be maintained for each personal-data and sensitive-operational-data category before the relevant production processing begins. The register is a governance artifact; it does not require a generic retention-duration column to be added mechanically to every database table.

Each register entry must identify:
- stable category/record ID and canonical owning module;
- data category, classification and data subjects affected;
- processing purpose and applicable lawful basis/consent reference;
- systems, tables, object stores, caches, indexes, backups, jobs and processors that hold or derive the data;
- retention trigger (for example, account closure, event creation, contract end or case closure);
- approved duration or event-based review rule, with legal reviewer/status where applicable;
- legal-hold or other lawful-retention exception and its authorized scope;
- disposition method (delete, anonymize, aggregate, archive or restrict);
- propagation requirements to processors, backups, caches, search projections and exports;
- verification evidence, failure/alert behavior and responsible operational role;
- policy version, approval date, effective date and next review date.

No duration is inferred by this schema draft. Until a category has an approved retention entry, the system must not invent a silent expiry period; the relevant processing owner must resolve the lifecycle before production use. Any lawful retention exception must be narrowly scoped, access-restricted, reviewed and audited.

**Ownership boundary:** domain TDOCs define the data they create and consume; the cross-domain privacy governance artifact maintains the consolidated register; TDOC-10 specifies storage-object enforcement; TDOC-14 specifies backup/restore reconciliation; TDOC-03 specifies account-state and user-request authorization. A single authoritative retention-register owner and artifact location must be confirmed before G2.

## 15. WIF-M1-READINESS-02 — Phase-1 scope, audit and consent disposition

**Count:** M1 has 13 Foundation entities: the 12 in §3 plus `privileged_factor_approvals` (§17). The build reference is §18.

### 15.1 Phase-1 table set — Owner-approved logical scope

The M1 logical Foundation scope includes all 13 entities (12 in §3 and `privileged_factor_approvals` in §17), as approved in M1_PREPARATION_DECISION_REGISTER.md §9:

1. profiles
2. roles
3. permissions
4. role_permissions
5. user_roles
6. user_permission_overrides
7. audit_logs
8. platform_settings
9. outbox_events
10. background_jobs
11. job_attempts
12. dead_letter_jobs

The first eight support identity/profile, RBAC, audit and controlled settings. The final four establish the approved CR-030/CR-035 reliable-processing foundation. This does not authorize notification delivery, billing, content, or other later-phase business workflows.

**O-01: CLOSED — OWNER-APPROVED.** All 13 entities are accepted in the M1 logical schema scope (12 in §3, the 13th in §17). This decision approves the documentation-level scope only; physical schema details, SQL, migration design and execution remain subject to the G2 gate and subsequent implementation authorization.

### 15.2 Consent and policy-acknowledgement entity boundary

Section 13 defines two separate logical evidence models:
- append-only, purpose-specific consent-choice events; and
- policy/terms acknowledgement records tied to the exact policy version.

Neither is the same as notification preferences or essential service processing. These logical models are not included in the 13-entity Foundation set. Their physical table names, enum values, purpose catalogue, foreign keys, access rules, retention and migration phase remain OPEN. The privacy/consent schema decision must be made only after qualified jurisdictional review and the owning policy/retention design.

### 15.3 Audit tamper-evidence — recommended design for review

> Note (2026-12-27): the HMAC-SHA-256 chain was later approved (§9, O-03). "Recommendation", "not yet approved" and "blocked" wording below about the chain itself is historical. Key custody, independent anchoring and security review remain open (TDOC-14 §19.4).

The current audit field inventory in §3.4 is necessary but not sufficient. The following is a concrete, provider-neutral proposal; it is not yet approved or configured.

1. **Canonical event representation:** serialize an allowlisted audit envelope using RFC 8785 JSON Canonicalization Scheme (JCS), UTF-8, stable field names, normalized numeric representation and UTC timestamps. Exclude credentials, tokens, OTPs, recovery codes and unnecessary personal data.
2. **Chain construction:** maintain an ordered hash chain per defined audit stream. Each event includes stream identifier, monotonic sequence, event identifier, previous hash, algorithm identifier and key version. Candidate construction: HMAC-SHA-256 over a domain separator, stream identifier, sequence, previous hash and canonical event bytes.
3. **Key custody:** signing keys must be held outside PostgreSQL in an approved managed secret/key service. They must never be stored beside audit rows or exposed to browsers, ordinary workers or logs. Only the trusted audit-writing component may request signatures; verification access is separate and read-only.
4. **Rotation:** each record stores a key-version identifier. Rotation creates a new key version and a verifiable chain transition/checkpoint; old verification material is retained for the approved evidence-retention period. Suspected compromise triggers key revocation, incident handling and a new independently verifiable checkpoint.
5. **Verification:** verify sequence continuity, previous-hash linkage, event canonicalization and HMAC using the recorded key version. Provide an auditable verifier and periodic integrity scans. A successful insert alone is not proof that the full chain remains intact.
6. **Independent anchoring:** periodically export a signed chain checkpoint to a separately controlled, append-only or immutable evidence location. The provider and storage configuration are intentionally unspecified pending security/account review.
7. **Failure handling:** privileged/sensitive business changes and their audit event must commit atomically. If the audit write/signature cannot be completed, roll back the protected state change and fail closed. Never silently continue and enqueue the only audit record after the fact.
8. **Retention and access:** retention duration, legal holds, partitioning, reviewer access and destruction rules are defined by the approved privacy-retention register and qualified legal review. Do not invent a numeric duration.

The HMAC-SHA-256 chain is a recommendation for Owner/security review, not an approved cryptographic configuration. The selected key service, custody roles, independent anchor and operational rotation procedure remain blocked pending provider and security review.

### 15.4 M1 data-flow boundary

- Auth identity is owned by Supabase Auth; profiles link to the Auth UUID.
- Account-state and RBAC changes are server-authorized and audited.
- Security-sensitive state changes write the audit event in the same transaction.
- Essential security notification work is emitted through the transactional outbox; delivery and notification preferences remain TDOC-09.
- Consent-choice events and policy acknowledgements remain logically separate from notification preferences.
- Background jobs, attempts and dead-letter records provide reliable execution primitives; they do not imply that later notification or billing workflows are implemented in M1.

**END — TDOC-02 WORKING DRAFT 0.4 (BASE SPECIFICATION + M1 READINESS ADDENDUM)**


## 16. M1 physical-schema contract — consolidated proposal

**Status:** Technical-preparation proposal under the Owner's standing authorization for routine M1 design work. TDOC-02 remains a draft; this section does not authorize SQL execution, migrations, provider changes or production data operations.

### 16.1 Canonical key and timestamp conventions

- Use PostgreSQL `uuid` primary keys generated by the database (UUIDv4 or UUIDv7 only after the selected Supabase/PostgreSQL version is verified). Do not use client-generated identifiers as an authorization signal.
- Store instants as `timestamptz`; write UTC instants and render local time only at the presentation boundary.
- Use `created_at` / `updated_at` only on mutable domain/configuration rows. Append-only event rows use their event timestamp and must not receive a misleading mutable `updated_at`.
- Foreign keys default to `ON UPDATE RESTRICT`. Use `ON DELETE RESTRICT` for identity, authorization, audit and job history references. Anonymization is an explicit workflow, not a cascade-delete shortcut.
- Text identifiers and codes use lowercase snake_case where they are machine keys. Role codes remain the exact canonical uppercase values in TDOC-03; permission codes remain lowercase dotted identifiers.

### 16.2 Entity relationships and deletion behavior

| Relationship | Cardinality | Proposed FK behavior |
|---|---|---|
| `auth.users.id` → `profiles.id` | 1:1 | Profile identity is linked to Auth identity; deletion is controlled by the account-deletion workflow, not an uncontrolled cascade. |
| `profiles.id` → `user_roles.user_id` | 1:N | RESTRICT; revoke and preserve assignment history. |
| `roles.id` → `user_roles.role_id` | 1:N | RESTRICT; canonical role definitions are not hard-deleted. |
| `profiles.id` → `user_roles.granted_by/revoked_by` | 1:N | SET NULL only for a formally anonymized actor where legally approved; otherwise RESTRICT. Preserve actor snapshot/type in audit evidence. |
| `roles.id` → `role_permissions.role_id` | 1:N | RESTRICT; permission mapping changes are audited. |
| `permissions.id` → `role_permissions.permission_id` | 1:N | RESTRICT; permission codes are stable and not hard-deleted while referenced. |
| `profiles.id` → `user_permission_overrides.user_id` | 1:N | RESTRICT; revoke rather than delete. |
| `permissions.id` → `user_permission_overrides.permission_id` | 1:N | RESTRICT. |
| `profiles.id` → `audit_logs.actor_user_id` | 1:N | SET NULL only as part of approved anonymization; immutable actor type/identifier snapshot remains. Audit row itself is never cascaded. |
| `profiles.id` → `platform_settings.updated_by` | 1:N | SET NULL after approved anonymization; setting history remains in audit. |
| `background_jobs.id` → `job_attempts.job_id` | 1:N | RESTRICT; attempt history is preserved. |
| `background_jobs.id` → `dead_letter_jobs.job_id` | 1:0..1 | RESTRICT; unique `job_id` prevents duplicate dead-letter records. |

The exact profile-to-Auth deletion behavior must be reconciled with Supabase Auth constraints and the approved deletion/anonymization workflow before migration design.

### 16.3 Table-level required constraints

| Table | Required uniqueness / checks |
|---|---|
| `profiles` | PK/FK on `id`; unique normalized username; username normalization must be deterministic and case-insensitive; account status limited to OD-03's eight values; deletion timestamps ordered and status-consistent. |
| `roles` | Unique `code`; code restricted to the six TDOC-03 role codes; system roles cannot be removed by ordinary application operations. |
| `permissions` | Unique `code`; non-empty code and description; unknown codes fail closed in authorization. |
| `role_permissions` | Composite PK (`role_id`, `permission_id`); both FKs RESTRICT. |
| `user_roles` | PK `id`; valid FKs; `expires_at > granted_at` when present; `revoked_at >= granted_at` when present; prevent duplicate active assignment for same user/role. |
| `user_permission_overrides` | PK `id`; effect restricted to ALLOW/DENY; non-empty reason; expiry after creation; revoked timestamp not earlier than creation; overlapping override resolution remains fail-closed per TDOC-03. |
| `audit_logs` | Unique event ID; non-null actor type/action/target type/outcome/occurred_at/record hash; outcome from controlled values; append-only enforcement; hash-chain uniqueness on (stream, sequence) once stream fields are finalized. |
| `platform_settings` | PK `key`; non-empty key; version >= 1; setting-specific JSON schema validation in trusted server code; no secrets. |
| `outbox_events` | Unique idempotency key within a documented producer/aggregate scope; attempt_count >= 0; published_at only when status is published; payload allowlist. |
| `background_jobs` | Unique idempotency key within job_type scope; attempt_count >= 0; max_attempts > 0; lease owner and expiry either both null or both present; scheduled_at required. |
| `job_attempts` | Unique (job_id, attempt_number); attempt_number > 0; finished_at >= started_at; outcome from controlled values. |
| `dead_letter_jobs` | Unique job_id; reviewed_at requires reviewed_by or an explicit system-review actor; resolution required when marked resolved. |

### 16.4 Required indexes

The following are logical index requirements; exact names and query plans are finalized with migration review:

- `profiles`: unique index on normalized username; index on account_status only if measured status queries justify it.
- `user_roles`: partial index on (user_id, role_id) for rows where revoked_at IS NULL; partial index on expires_at for non-revoked temporary assignments.
- `user_permission_overrides`: partial index on (user_id, permission_id) for non-revoked rows; expiry index for non-revoked expiring overrides.
- `role_permissions`: composite PK index; reverse lookup index on (permission_id, role_id) for permission-to-role evaluation.
- `audit_logs`: index on (occurred_at DESC, id); index on (actor_user_id, occurred_at DESC); unique (stream_id, sequence_no) when chain partitioning is approved.
- `outbox_events`: partial index on (next_attempt_at, created_at) for pending/retryable rows; unique idempotency scope.
- `background_jobs`: partial index on (scheduled_at, id) for queued rows; partial index on lease_expires_at for leased rows; unique idempotency scope.
- `job_attempts`: index on (job_id, attempt_number DESC).
- `dead_letter_jobs`: unique index on job_id; index on (reviewed_at, dead_lettered_at) for operational review.

Do not add broad indexes speculatively. Validate representative queries with EXPLAIN (ANALYZE, BUFFERS) in a non-production environment and retain the plan evidence for G2/G3.

### 16.5 RLS ownership and policy matrix — contract for TDOC-03

RLS must be enabled on every exposed application table. The following is the minimum policy contract; it is not executable SQL and must be converted into tested policies in the implementation phase.

| Table | Anonymous / Guest | Authenticated user | Staff / Owner | Trusted server / worker |
|---|---|---|---|---|
| `profiles` | No direct table access; public profile projection only | Read/update own allowlisted fields; cannot update status or staff metadata | Read only with explicit permission and field minimization | Server controls account status and profile lifecycle |
| `roles`, `permissions` | No direct table access | No direct writes; limited read through safe effective-permission view if needed | Read per scope; governance writes Owner-only | Trusted seed/migration path only |
| `role_permissions` | No access | No direct access | Read; changes Owner-only and audited | Trusted authorization administration only |
| `user_roles` | No access | No access to other users; own effective role summary only | Read per permission; assignment/revocation Owner-only | Trusted server evaluates current active assignments |
| `user_permission_overrides` | No access | No direct access | Read per permission; create/revoke Owner-only | Trusted server evaluates exact scope and expiry |
| `audit_logs` | No access | No direct access | Read only with `audit_logs.view` and scope; no mutation | Append through trusted audit writer; separate verifier read path |
| `platform_settings` | No direct access | No direct access | Non-secret read by permission; writes require `settings.manage`, re-auth and audit | Trusted server only; secrets remain outside DB |
| `outbox_events` | No access | No access | No routine direct access | Dispatcher/service identity only; transactional insert and controlled status update |
| `background_jobs` | No access | No access | Operational read/action only with `system.jobs.manage` | Worker claims and updates only its authorized job types |
| `job_attempts` | No access | No access | Read with job-management scope; no mutation | Worker inserts attempt records; append-only history |
| `dead_letter_jobs` | No access | No access | Read/replay only with `system.jobs.manage`, reason and audit | Worker may dead-letter; replay is a separate trusted operation |
| `privileged_factor_approvals` | No access | No direct access | No direct table access; Owner approves through governance functions | Trusted governance and operator functions only; audited (§17, §18) |

Additional enforcement rules:
- Browser clients must never receive service-role credentials or direct broad write access to authorization, audit, settings or worker tables.
- RLS is defense in depth, not a substitute for server-side permission, account-status, resource-scope and recent-MFA checks.
- Use a non-owner database role for ordinary application access; do not rely on table ownership or BYPASSRLS behavior as an application authorization mechanism.
- SECURITY DEFINER functions, if any, require fixed search_path, minimal grants, explicit actor derivation and dedicated security review.
- Every policy must have positive and negative tests for anonymous, own-user, other-user, each staff role, expired grants, explicit DENY, suspended/banned accounts and missing/stale auth context.
- If trusted actor context cannot be established, deny. Never infer staff identity from client-supplied metadata or editable user claims.

### 16.6 Authorization lookup consistency

TDOC-03 is authoritative for permission semantics. TDOC-02 only provides the relational storage contract. The implementation must resolve, in one trusted authorization path, current account status, active roles, permission grants, explicit overrides, expiry, Owner invariants and resource scope. Any unresolved override collision or missing permission definition returns deny. Permission caches, if later introduced, must be invalidated on role/override/account-state changes and must not outlive the approved freshness bound.

### 16.7 M1 data-integrity acceptance checklist

- [ ] Every one of the 13 Owner-approved logical entities has a reviewed physical field list and key strategy.
- [ ] All FK delete/update actions are explicit and tested against anonymization and audit retention.
- [ ] Unique/check constraints are mapped to migrations and negative tests.
- [ ] Indexes are justified by representative access paths and query-plan evidence.
- [ ] RLS matrix is translated into SQL policies and automated positive/negative tests.
- [ ] Audit append-only and tamper-evidence design is independently reviewed, including key custody and failure atomicity.
- [ ] Outbox/job idempotency, lease recovery and DLQ replay are tested without enabling later-phase business workflows.
- [ ] ERD, migration ordering and rollback/forward-fix strategy are reviewed.
- [ ] TDOC-03 and TDOC-13 cross-references are reconciled; no contradictory authorization contract remains.

**Gate note:** completing this documentation section does not pass G2. Provider capability checks, operational CI evidence, executed critical security tests, external dependency validation and explicit G2 authorization remain separate requirements.


## 17. Owner-approved privileged factor approval entity — 2026-12-26

**Status:** OWNER-APPROVED logical Foundation entity; physical implementation exists on the M1 working branch. This section supersedes the 12-entity count in §§3 and 10. It does not pass G2 or authorize production migration/deployment.

The Owner approved adding `privileged_factor_approvals` as the 13th logical M1 Foundation entity, in addition to the 12 entities listed in §3. The approval resolves the scope question recorded in the M1 governance/MFA implementation note and decision register.

| Entity | Purpose | Key relationships and constraints |
|---|---|---|
| `privileged_factor_approvals` | Records which exact verified TOTP factor has been independently approved for privileged Owner/Admin authorization. | `user_id` references `profiles.id` with delete restricted; `factor_id` identifies the Supabase Auth factor; nullable `approved_by` references `profiles.id` (NULL denotes operator approval); `approved_at`, nullable `revoked_at`, and mandatory `reason`; at most one unrevoked approval per user. |

Security contract:
- This is a metadata/approval record, not a second MFA credential store. TOTP secrets, recovery codes, passwords and session tokens remain exclusively under Supabase Auth control.
- A privileged session is trusted only when the live Supabase session belongs to the user, is at AAL2, and was opened using the exact still-verified TOTP factor referenced by an active approval.
- Admin factor approval is performed by the Owner; initial/replacement Owner factor approval is performed by a trusted operator procedure. A newly assigned Admin starts pending until the exact factor is approved.
- Revoking the Admin role revokes the active factor approval. Approval/revocation mutations must be paired with the append-only audit mechanism; direct browser access is denied and RLS remains enabled.
- The database implementation currently reads Supabase Auth internal session/factor/AMR tables. This dependency is explicitly documented as a compatibility risk and must remain in the security review; it is not a public Auth API contract.

Implementation reference: `supabase/migrations/20261224000003_mfa_approval.sql` and `docs/TECHNICAL_READINESS/M1_GOVERNANCE_MFA_IMPLEMENTATION.md`.

**Revised Phase-1 logical entity count: 13.** Field-level physical review, constraints/indexes, RLS/security review, migration verification and G2 evidence remain required. This Owner decision approves the logical entity's inclusion only; it does not waive those checks.

**END — OWNER-APPROVED 13TH FOUNDATION ENTITY**

## 18. M1 physical schema — build reference (2026-12-27)

Generated from the PostgreSQL catalog after applying all seven files in `supabase/migrations/` (code at `9440e2d`) on PostgreSQL 16 with `tests/db/supabase-shim.sql` standing in for Supabase Auth. CI uses PostgreSQL 17. This section is the M1 target for a rebuild. Where §§3, 12 or 16 differ from it, this section governs for M1. It has not been checked on a hosted Supabase project.

### 18.1 Entity relationships

```mermaid
erDiagram
  auth_users ||--|| profiles : identifies
  profiles ||--o{ audit_logs : actor_user_id
  background_jobs ||--o{ dead_letter_jobs : job_id
  profiles ||--o{ dead_letter_jobs : reviewed_by
  background_jobs ||--o{ job_attempts : job_id
  profiles ||--o{ platform_settings : updated_by
  profiles ||--o{ privileged_factor_approvals : approved_by
  profiles ||--o{ privileged_factor_approvals : user_id
  permissions ||--o{ role_permissions : permission_id
  roles ||--o{ role_permissions : role_id
  profiles ||--o{ user_permission_overrides : granted_by
  permissions ||--o{ user_permission_overrides : permission_id
  profiles ||--o{ user_permission_overrides : user_id
  profiles ||--o{ user_roles : granted_by
  profiles ||--o{ user_roles : revoked_by
  roles ||--o{ user_roles : role_id
  profiles ||--o{ user_roles : user_id
```

`platform_settings` and `outbox_events` have no child tables; `outbox_events` has no foreign key. `privileged_factor_approvals.factor_id` refers to a Supabase Auth factor without a foreign key.

### 18.2 Enumerated types

- `account_status`: ACTIVE, PENDING_VERIFICATION, RESTRICTED, SUSPENDED, BANNED, DELETION_REQUESTED, DELETION_SCHEDULED, DELETED_ANONYMIZED
- `override_effect`: ALLOW, DENY

### 18.3 Tables

#### `audit_logs`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `actor_user_id` | uuid | yes | — |
| `actor_type` | text | no | — |
| `action` | text | no | — |
| `target_type` | text | no | — |
| `target_id` | text | yes | — |
| `occurred_at` | timestamp with time zone | no | `now()` |
| `reason` | text | yes | — |
| `previous_value` | jsonb | yes | — |
| `new_value` | jsonb | yes | — |
| `outcome` | text | no | — |
| `request_id` | text | yes | — |
| `metadata` | jsonb | no | `'{}'::jsonb` |
| `previous_hash` | text | yes | — |
| `record_hash` | text | no | — |
| `stream_id` | text | no | — |
| `sequence_no` | bigint | no | — |
| `algorithm` | text | no | — |
| `key_version` | integer | no | — |
| `db_txid` | xid8 | no | — |

Constraints:

- `audit_logs_stream_sequence`: `UNIQUE (stream_id, sequence_no)`
- `audit_logs_pkey`: `PRIMARY KEY (id)`
- `audit_logs_actor_user_id_fkey`: `FOREIGN KEY (actor_user_id) REFERENCES profiles(id) ON DELETE RESTRICT`
- `audit_logs_actor_type_check`: `CHECK ((actor_type = ANY (ARRAY['USER'::text, 'SYSTEM'::text, 'WORKER'::text])))`
- `audit_logs_algorithm_check`: `CHECK ((algorithm = 'HMAC-SHA-256'::text))`
- `audit_logs_hash_format`: `CHECK ((record_hash ~ '^[0-9a-f]{64}$'::text))`
- `audit_logs_key_version_check`: `CHECK ((key_version >= 1))`
- `audit_logs_ms_precision`: `CHECK ((occurred_at = date_trunc('milliseconds'::text, occurred_at)))`
- `audit_logs_outcome_check`: `CHECK ((outcome = ANY (ARRAY['SUCCESS'::text, 'DENIED'::text, 'FAILED'::text])))`
- `audit_logs_sequence_no_check`: `CHECK ((sequence_no >= 1))`
- `audit_logs_single_stream`: `CHECK ((stream_id = 'platform'::text))`

Indexes:

- `audit_logs_actor_idx`: `btree (actor_user_id, occurred_at DESC)`
- `audit_logs_time_idx`: `btree (occurred_at DESC, id)`
- `audit_logs_txid_idx`: `btree (db_txid)`

#### `background_jobs`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `job_type` | text | no | — |
| `payload` | jsonb | no | — |
| `idempotency_key` | text | no | — |
| `status` | text | no | `'queued'::text` |
| `scheduled_at` | timestamp with time zone | no | `now()` |
| `attempt_count` | integer | no | `0` |
| `max_attempts` | integer | no | — |
| `lease_owner` | text | yes | — |
| `lease_expires_at` | timestamp with time zone | yes | — |
| `last_error_code` | text | yes | — |
| `created_at` | timestamp with time zone | no | `now()` |
| `updated_at` | timestamp with time zone | no | `now()` |

Constraints:

- `background_jobs_job_type_idempotency_key_key`: `UNIQUE (job_type, idempotency_key)`
- `background_jobs_pkey`: `PRIMARY KEY (id)`
- `background_jobs_attempt_count_check`: `CHECK ((attempt_count >= 0))`
- `background_jobs_check`: `CHECK (((lease_owner IS NULL) = (lease_expires_at IS NULL)))`
- `background_jobs_max_attempts_check`: `CHECK ((max_attempts > 0))`
- `background_jobs_status_check`: `CHECK ((status = ANY (ARRAY['queued'::text, 'leased'::text, 'succeeded'::text, 'dead'::text])))`

Indexes:

- `jobs_lease_idx`: `btree (lease_expires_at) WHERE (status = 'leased'::text)`
- `jobs_queued_idx`: `btree (scheduled_at, id) WHERE (status = 'queued'::text)`

#### `dead_letter_jobs`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `job_id` | uuid | no | — |
| `dead_lettered_at` | timestamp with time zone | no | `now()` |
| `reason_code` | text | no | — |
| `reviewed_by` | uuid | yes | — |
| `reviewed_at` | timestamp with time zone | yes | — |
| `resolution` | text | yes | — |

Constraints:

- `dead_letter_jobs_job_id_key`: `UNIQUE (job_id)`
- `dead_letter_jobs_pkey`: `PRIMARY KEY (id)`
- `dead_letter_jobs_job_id_fkey`: `FOREIGN KEY (job_id) REFERENCES background_jobs(id) ON DELETE RESTRICT`
- `dead_letter_jobs_reviewed_by_fkey`: `FOREIGN KEY (reviewed_by) REFERENCES profiles(id) ON DELETE RESTRICT`
- `dead_letter_jobs_check`: `CHECK (((reviewed_at IS NULL) OR (reviewed_by IS NOT NULL)))`

Indexes:

- `dead_letter_review_idx`: `btree (reviewed_at, dead_lettered_at)`

#### `job_attempts`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `job_id` | uuid | no | — |
| `attempt_number` | integer | no | — |
| `started_at` | timestamp with time zone | no | `now()` |
| `finished_at` | timestamp with time zone | yes | — |
| `outcome` | text | no | — |
| `error_code` | text | yes | — |
| `diagnostic_metadata` | jsonb | no | `'{}'::jsonb` |

Constraints:

- `job_attempts_job_id_attempt_number_key`: `UNIQUE (job_id, attempt_number)`
- `job_attempts_pkey`: `PRIMARY KEY (id)`
- `job_attempts_job_id_fkey`: `FOREIGN KEY (job_id) REFERENCES background_jobs(id) ON DELETE RESTRICT`
- `job_attempts_attempt_number_check`: `CHECK ((attempt_number > 0))`
- `job_attempts_check`: `CHECK ((finished_at >= started_at))`
- `job_attempts_outcome_check`: `CHECK ((outcome = ANY (ARRAY['running'::text, 'succeeded'::text, 'failed'::text, 'lease_expired'::text])))`

#### `outbox_events`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `aggregate_type` | text | no | — |
| `aggregate_id` | text | no | — |
| `event_type` | text | no | — |
| `idempotency_key` | text | no | — |
| `payload` | jsonb | no | — |
| `occurred_at` | timestamp with time zone | no | `now()` |
| `created_at` | timestamp with time zone | no | `now()` |
| `published_at` | timestamp with time zone | yes | — |
| `status` | text | no | `'pending'::text` |
| `attempt_count` | integer | no | `0` |
| `next_attempt_at` | timestamp with time zone | yes | — |
| `last_error_code` | text | yes | — |

Constraints:

- `outbox_events_aggregate_type_idempotency_key_key`: `UNIQUE (aggregate_type, idempotency_key)`
- `outbox_events_pkey`: `PRIMARY KEY (id)`
- `outbox_events_attempt_count_check`: `CHECK ((attempt_count >= 0))`
- `outbox_events_check`: `CHECK (((published_at IS NULL) OR (status = 'published'::text)))`
- `outbox_events_status_check`: `CHECK ((status = ANY (ARRAY['pending'::text, 'published'::text, 'failed'::text])))`

Indexes:

- `outbox_pending_idx`: `btree (next_attempt_at, created_at) WHERE (status <> 'published'::text)`

#### `permissions`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `code` | text | no | — |
| `description` | text | no | — |
| `created_at` | timestamp with time zone | no | `now()` |

Constraints:

- `permissions_code_key`: `UNIQUE (code)`
- `permissions_pkey`: `PRIMARY KEY (id)`
- `permissions_code_check`: `CHECK ((code ~ '^[a-z_]+(\.[a-z_]+)+$'::text))`
- `permissions_description_check`: `CHECK ((btrim(description) <> ''::text))`

#### `platform_settings`

| Column | Type | Null | Default |
|---|---|---|---|
| `key` | text | no | — |
| `value` | jsonb | no | — |
| `version` | integer | no | `1` |
| `updated_by` | uuid | yes | — |
| `updated_at` | timestamp with time zone | no | `now()` |

Constraints:

- `platform_settings_pkey`: `PRIMARY KEY (key)`
- `platform_settings_updated_by_fkey`: `FOREIGN KEY (updated_by) REFERENCES profiles(id) ON DELETE RESTRICT`
- `platform_settings_key_check`: `CHECK ((btrim(key) <> ''::text))`
- `platform_settings_version_check`: `CHECK ((version >= 1))`

#### `privileged_factor_approvals`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `user_id` | uuid | no | — |
| `factor_id` | uuid | no | — |
| `approved_by` | uuid | yes | — |
| `approved_at` | timestamp with time zone | no | `now()` |
| `revoked_at` | timestamp with time zone | yes | — |
| `reason` | text | no | — |

Constraints:

- `privileged_factor_approvals_pkey`: `PRIMARY KEY (id)`
- `privileged_factor_approvals_approved_by_fkey`: `FOREIGN KEY (approved_by) REFERENCES profiles(id) ON DELETE RESTRICT`
- `privileged_factor_approvals_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT`

Indexes:

- `privileged_factor_approvals_active`: `UNIQUE btree (user_id) WHERE (revoked_at IS NULL)`

#### `profiles`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | — |
| `username` | text | yes | — |
| `display_name` | text | no | — |
| `account_status` | account_status | no | `'PENDING_VERIFICATION'::account_status` |
| `created_at` | timestamp with time zone | no | `now()` |
| `updated_at` | timestamp with time zone | no | `now()` |
| `deletion_requested_at` | timestamp with time zone | yes | — |
| `deletion_scheduled_at` | timestamp with time zone | yes | — |
| `anonymized_at` | timestamp with time zone | yes | — |
| `status_before_deletion` | account_status | yes | — |

Constraints:

- `profiles_username_key`: `UNIQUE (username)`
- `profiles_pkey`: `PRIMARY KEY (id)`
- `profiles_id_fkey`: `FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE RESTRICT`
- `profiles_check`: `CHECK (((deletion_scheduled_at IS NULL) OR ((deletion_requested_at IS NOT NULL) AND (deletion_scheduled_at >= deletion_requested_at))))`
- `profiles_check1`: `CHECK (((account_status <> ALL (ARRAY['DELETION_REQUESTED'::account_status, 'DELETION_SCHEDULED'::account_status])) OR (deletion_requested_at IS NOT NULL)))`
- `profiles_check2`: `CHECK (((account_status <> 'DELETION_SCHEDULED'::account_status) OR (deletion_scheduled_at IS NOT NULL)))`
- `profiles_check3`: `CHECK (((account_status <> 'DELETED_ANONYMIZED'::account_status) OR (anonymized_at IS NOT NULL)))`
- `profiles_display_name_check`: `CHECK (((char_length(btrim(display_name)) >= 1) AND (char_length(btrim(display_name)) <= 50)))`
- `profiles_username_check`: `CHECK ((username ~ '^[a-z0-9_]{3,30}$'::text))`

#### `role_permissions`

| Column | Type | Null | Default |
|---|---|---|---|
| `role_id` | uuid | no | — |
| `permission_id` | uuid | no | — |
| `created_at` | timestamp with time zone | no | `now()` |

Constraints:

- `role_permissions_pkey`: `PRIMARY KEY (role_id, permission_id)`
- `role_permissions_permission_id_fkey`: `FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE RESTRICT`
- `role_permissions_role_id_fkey`: `FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT`

Indexes:

- `role_permissions_reverse_idx`: `btree (permission_id, role_id)`

#### `roles`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `code` | text | no | — |
| `name` | text | no | — |
| `description` | text | no | — |
| `is_system_role` | boolean | no | `true` |
| `created_at` | timestamp with time zone | no | `now()` |

Constraints:

- `roles_code_key`: `UNIQUE (code)`
- `roles_pkey`: `PRIMARY KEY (id)`
- `roles_code_check`: `CHECK ((code = ANY (ARRAY['OWNER'::text, 'ADMIN'::text, 'MODERATOR'::text, 'CONTENT_EDITOR'::text, 'REGISTERED_USER'::text, 'GUEST'::text])))`

#### `user_permission_overrides`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `user_id` | uuid | no | — |
| `permission_id` | uuid | no | — |
| `effect` | override_effect | no | — |
| `granted_by` | uuid | no | — |
| `created_at` | timestamp with time zone | no | `now()` |
| `expires_at` | timestamp with time zone | yes | — |
| `revoked_at` | timestamp with time zone | yes | — |
| `reason` | text | no | — |

Constraints:

- `user_permission_overrides_pkey`: `PRIMARY KEY (id)`
- `user_permission_overrides_granted_by_fkey`: `FOREIGN KEY (granted_by) REFERENCES profiles(id) ON DELETE RESTRICT`
- `user_permission_overrides_permission_id_fkey`: `FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE RESTRICT`
- `user_permission_overrides_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT`
- `user_permission_overrides_check`: `CHECK ((expires_at > created_at))`
- `user_permission_overrides_check1`: `CHECK ((revoked_at >= created_at))`
- `user_permission_overrides_reason_check`: `CHECK ((btrim(reason) <> ''::text))`

Indexes:

- `overrides_active_idx`: `btree (user_id, permission_id) WHERE (revoked_at IS NULL)`
- `overrides_expiry_idx`: `btree (expires_at) WHERE ((revoked_at IS NULL) AND (expires_at IS NOT NULL))`

#### `user_roles`

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` |
| `user_id` | uuid | no | — |
| `role_id` | uuid | no | — |
| `granted_by` | uuid | yes | — |
| `granted_at` | timestamp with time zone | no | `now()` |
| `expires_at` | timestamp with time zone | yes | — |
| `revoked_at` | timestamp with time zone | yes | — |
| `revoked_by` | uuid | yes | — |
| `reason` | text | yes | — |

Constraints:

- `user_roles_pkey`: `PRIMARY KEY (id)`
- `user_roles_granted_by_fkey`: `FOREIGN KEY (granted_by) REFERENCES profiles(id) ON DELETE RESTRICT`
- `user_roles_revoked_by_fkey`: `FOREIGN KEY (revoked_by) REFERENCES profiles(id) ON DELETE RESTRICT`
- `user_roles_role_id_fkey`: `FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT`
- `user_roles_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT`
- `user_roles_check`: `CHECK ((expires_at > granted_at))`
- `user_roles_check1`: `CHECK ((revoked_at >= granted_at))`

Indexes:

- `user_roles_active_idx`: `UNIQUE btree (user_id, role_id) WHERE (revoked_at IS NULL)`
- `user_roles_expiry_idx`: `btree (expires_at) WHERE ((revoked_at IS NULL) AND (expires_at IS NOT NULL))`

Foreign keys use the default `NO ACTION` unless a constraint above states otherwise. Owner sign-off of foreign-key actions is still open.

### 18.4 Row-level security and grants

RLS is enabled, not forced, on all 13 tables. A table with no policy for a role is closed to that role unless the role bypasses RLS. There are no staff RLS policies in M1: staff changes go through the functions in §18.6.

| Table | Policy | Command | Role | USING | WITH CHECK |
|---|---|---|---|---|---|
| `audit_logs` | `audit_bootstrap_append` | INSERT | `wil_owner_bootstrap` | — | `true` |
| `audit_logs` | `audit_bootstrap_read` | SELECT | `wil_owner_bootstrap` | `true` | — |
| `audit_logs` | `audit_verifier_read` | SELECT | `wil_audit_verifier` | `true` | — |
| `audit_logs` | `audit_writer_append` | INSERT | `wil_audit_writer` | — | `true` |
| `audit_logs` | `audit_writer_read` | SELECT | `wil_audit_writer` | `true` | — |
| `profiles` | `profiles_select_own` | SELECT | `authenticated` | `((id = ( SELECT auth.uid() AS uid)) AND (account_status <> 'DELETED_ANONYMIZED'::account_status))` | — |
| `profiles` | `profiles_update_own` | UPDATE | `authenticated` | `((id = ( SELECT auth.uid() AS uid)) AND (account_status = 'ACTIVE'::account_status))` | `((id = ( SELECT auth.uid() AS uid)) AND (account_status = 'ACTIVE'::account_status))` |

| Role | Table access |
|---|---|
| `anon` | None |
| `authenticated` | `SELECT` on `profiles`; `UPDATE` of `username` and `display_name` only; both limited by the policies above |
| `service_role` (bypasses RLS; not used by the application) | All privileges on the foundation tables except `audit_logs` (`SELECT` only) and `privileged_factor_approvals` (none) |
| `wil_audit_writer` | `SELECT`, `INSERT` on `audit_logs`; execute on governance and activation functions |
| `wil_audit_verifier` | `SELECT` on `audit_logs` |
| `wil_owner_bootstrap` | `SELECT`, `INSERT` on `audit_logs`; execute on operator functions |

The three `wil_*` roles are created `NOLOGIN`. Each environment enables login separately; disable the bootstrap login after use.

### 18.5 Triggers

- `CREATE CONSTRAINT TRIGGER approvals_audited AFTER INSERT OR UPDATE ON public.privileged_factor_approvals DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION require_audit_record()`
- `CREATE CONSTRAINT TRIGGER overrides_audited AFTER INSERT OR UPDATE ON public.user_permission_overrides DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION require_audit_record()`
- `CREATE CONSTRAINT TRIGGER profiles_status_audited AFTER UPDATE OF account_status ON public.profiles DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN ((old.account_status IS DISTINCT FROM new.account_status)) EXECUTE FUNCTION require_audit_record()`
- `CREATE CONSTRAINT TRIGGER user_roles_audited AFTER INSERT OR UPDATE ON public.user_roles DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION require_audit_record()`
- `CREATE TRIGGER audit_chain BEFORE INSERT ON public.audit_logs FOR EACH ROW EXECUTE FUNCTION enforce_audit_chain()`
- `CREATE TRIGGER audit_no_change BEFORE DELETE OR UPDATE ON public.audit_logs FOR EACH ROW EXECUTE FUNCTION reject_change()`
- `CREATE TRIGGER audit_no_truncate BEFORE TRUNCATE ON public.audit_logs FOR EACH STATEMENT EXECUTE FUNCTION reject_change()`
- `CREATE TRIGGER jobs_touch BEFORE UPDATE ON public.background_jobs FOR EACH ROW EXECUTE FUNCTION touch_updated_at()`
- `CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_auth_user()`
- `CREATE TRIGGER overrides_protect_owner BEFORE INSERT OR UPDATE ON public.user_permission_overrides FOR EACH ROW EXECUTE FUNCTION protect_owner_override()`
- `CREATE TRIGGER profiles_deletion_return BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION enforce_deletion_return()`
- `CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION touch_updated_at()`
- `CREATE TRIGGER profiles_transition BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION enforce_account_transition()`
- `CREATE TRIGGER user_roles_protect_owner BEFORE DELETE OR UPDATE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION protect_owner_role()`
- `CREATE TRIGGER user_roles_single_owner BEFORE INSERT ON public.user_roles FOR EACH ROW EXECUTE FUNCTION single_owner()`

**Added at SEQ-05 exit (migration `20261230000006`, register §26).** On `user_roles`, `user_permission_overrides` and `privileged_factor_approvals`: triggers `*_no_delete` and `*_no_truncate` (`reject_history_removal`) and `*_identity` (`keep_history_identity`; only `revoked_at` and `revoked_by` can change, once). Migration `20261230000007` (register §27) adds `profiles_keep` (an activated profile cannot be deleted and no profile ID can change) and `overrides_single_live` (one live override per account, permission and effect).

### 18.6 Functions

All functions set an empty `search_path`. `definer` means `SECURITY DEFINER`.

| Function | Definer | Application or operator role with EXECUTE |
|---|---|---|
| `activate_account(uuid)` | yes | `wil_audit_writer` |
| `active_role_codes(uuid)` | no | none (internal) |
| `approve_factor(uuid,uuid,uuid,text,text)` | yes | `wil_audit_writer` |
| `approve_owner_factor(uuid,text)` | yes | `wil_owner_bootstrap` |
| `assign_role(uuid,uuid,uuid,text,timestamp with time zone,text)` | yes | `wil_audit_writer` |
| `bootstrap_owner(uuid,text)` | yes | `wil_owner_bootstrap` |
| `factor_code(uuid)` | no | none (internal) |
| `find_account_id(text)` | yes | `wil_owner_bootstrap`, `wil_audit_writer` |
| `governance_account(uuid,uuid,uuid)` | yes | `wil_audit_writer` |
| `governance_refusal(uuid,uuid,uuid)` | yes | none (internal) |
| `has_fresh_code(uuid)` | yes | none (internal) |
| `has_trusted_mfa(uuid,uuid)` | yes | none (internal) |
| `is_active_owner(uuid)` | yes | none (internal) |
| `is_elevated(text)` | no | none (internal) |
| `matching_factor(uuid,text)` | yes | none (internal) |
| `my_authorization_context()` | yes | `authenticated` |
| `revoke_approvals(uuid)` | yes | none (internal) |
| `revoke_override(uuid,uuid,uuid,uuid)` | yes | `wil_audit_writer` |
| `revoke_role(uuid,uuid,uuid,text)` | yes | `wil_audit_writer` |
| `set_override(uuid,uuid,uuid,text,text,timestamp with time zone,text)` | yes | `wil_audit_writer` |

Behavior contract:

- Sign-up: the `auth.users` insert trigger creates a `PENDING_VERIFICATION` profile. The display name is the trimmed user value cut to 50 characters, or `Member`. No role comes from user metadata.
- `activate_account(target)`: only a pending profile with a confirmed email becomes `ACTIVE` and receives `REGISTERED_USER`. It returns true only when it activated; the caller appends the audit record before commit.
- `my_authorization_context()`: returns the caller’s own status, roles, grants and overrides, with expiry evaluated at request time. Owner and Admin grants are omitted unless the MFA is trusted. `DENY` overrides always apply. An elevated `ALLOW` needs an Owner or Admin role and trusted MFA.
- Note (M1-SEQ-06, register §28): “elevated” means a code in none of the Moderator, Content Editor or Registered User baselines (S6-01). The policy drops every team-role grant for an Owner or Admin without trusted MFA (S6-02); `my_authorization_context()` must agree when M1-SEQ-08 builds it.
- Trusted MFA: a live `aal2` session of that user, opened with the exact verified TOTP factor that has an unrevoked approval.
- Role and override changes check, in order: `not_owner`, `mfa_not_trusted`, `verification_required` (no TOTP claim in the last 2 minutes), `self_change`, `target_not_eligible`, `target_is_owner`. Each returns `{"result": code}`; success returns `ok`.
- Assignable roles are `ADMIN`, `MODERATOR` and `CONTENT_EDITOR` (`role_not_assignable` otherwise). The target must be `ACTIVE`. Other results: `bad_expiry`, `already_assigned`, `not_assigned`. Assigning or revoking `ADMIN` revokes factor approvals, so a new Admin starts pending.
- Overrides: `ALLOW` of role or permission governance codes returns `owner_only`; `ALLOW` of an elevated code to a non-Admin returns `admin_role_required`; an unknown code returns `unknown_permission`. A new override replaces only an earlier one with the same effect. An ordinary DENY does not apply to the Owner, including one created before the account became Owner (register §19); the current context function does not yet make this exception.
- `approve_factor`: the Owner approves an `ACTIVE` Admin using the factor confirmation code (first 10 hex characters of SHA-256 of the factor ID, upper case); a wrong code returns `code_mismatch`.
- `bootstrap_owner`: once only (`owner_exists`), for an `ACTIVE`, email-confirmed account (`target_not_eligible`) with a verified TOTP factor (`mfa_required`) whose code matches. `approve_owner_factor` re-approves the Owner after a lost authenticator.
- A status change, role row or override row, and a factor approval, cannot commit without an audit record in the same transaction that states that change: same account, matching action and matching values (status; role and expiry; permission, effect and expiry; factor ID). Activation is the only status change with a defined event; any other is refused until TDOC-12 §21.4 defines one. A recorded expiry must equal the stored one exactly. `audit_logs` rejects update, delete and truncate, and enforces sequence, previous-hash and non-decreasing key version per stream. The hashing contract is in §15.3 and `M1_AUDIT_WRITER_IMPLEMENTATION.md`.
- A cancelled deletion returns only to `status_before_deletion`.

### 18.7 Seed data

| Role | Seeded grants |
|---|---|
| `OWNER` | 57 |
| `REGISTERED_USER` | 13 |
| `MODERATOR` | 8 |
| `CONTENT_EDITOR` | 6 |
| `GUEST` | 3 |
| `ADMIN` | 0 |

The catalog holds 57 permissions. Codes and defaults are defined in TDOC-03 §§11–12.

### 18.8 Migration order

1. `20261223000001_foundation_schema.sql`
2. `20261223000002_rbac_seed.sql`
3. `20261223000003_security.sql`
4. `20261224000001_audit_chain.sql`
5. `20261224000002_governance.sql`
6. `20261224000003_mfa_approval.sql`
7. `20261227000001_deletion_return_state.sql`

Migrations are forward-only. A rebuild may consolidate them only if the resulting catalog matches this section.

**Fresh build (M1-SEQ-04, 2026-12-30).** The list above is the old build. The new branch uses `20261230000001_foundation_schema.sql`, `…0002_rbac_seed.sql`, `…0003_rls_and_grants.sql`, `…0004_triggers.sql`. It has the tables, types, policies and triggers of §§18.2–18.5; the functions of §18.6 arrive with M1-SEQ-07 and 08. M1-SEQ-05 adds `…0005_audit_match.sql`: the audit record required by a protected change must be successful and about the same account, with a matching action for role, override and approval rows. Behavior made explicit (register §24): a profile can only be inserted as `PENDING_VERIFICATION`; `status_before_deletion` is set by the database; the Owner account cannot leave `ACTIVE`; a DENY override cannot be written for the current Owner; the Owner role assignment cannot expire, change or be deleted.

**M1-SEQ-07 (2026-12-30).** Migration `20261230000008_activation.sql` adds `activate_account(uuid)` of §18.6. The other §18.6 functions arrive with M1-SEQ-08.

### 18.9 Personal data held in M1

| Data | Location | Retention |
|---|---|---|
| Email, password hash, sessions, MFA factors | Supabase Auth | Not decided |
| Username, display name, account status, lifecycle times | `profiles` | Not decided |
| Actor and target IDs, reasons, change values | `audit_logs` | Not decided; append-only |
| Role, override and factor-approval history | RBAC tables | Not decided; history preserved |

No retention job and no account deletion or anonymization workflow exists in M1. Retention periods need qualified privacy review (TDOC-10) and must be set before real user data is collected.

---

## Logical data for the MVP features of register §21

Later phases; candidates only, not approved tables, and outside the 13 M1 entities.

- Profiles and Collections: `collections`, `collection_items` (§4.4), plus folders, templates, share links, activity history, avatar catalogue.
- Community: events, event submissions, badges, awards, reputation records, reports and their history.
- Analytics and sharing: aggregated view, share and referral counters without visitor identity.
- Report status is one of `SUBMITTED`, `UNDER_REVIEW`, `ACTION_TAKEN`, `NO_VIOLATION_FOUND`, `CLOSED` (TDOC-07 §10).
- Basic Collection limit (TDOC-04 §19.4): creation records need a server timestamp and must remain countable for the window even if the Collection is deleted, pending Q3. Store instants in UTC; the calendar-day time zone is undecided (Q1). Enforce transactionally with a per-user lock or equivalent.
