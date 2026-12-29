# TDOC-10 — Storage & Media Security Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-10  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** Object storage, media assets, file handling, secure access, lifecycle and storage-specific privacy/security  
**Authority:** CR-037; PRD Sections 04, 05, 11 and 12; CR-032 and CR-036; TDOC-02/03/04/07/09/13/14; OD-07 and OD-08.

---

> **Coverage note (2026-12-27):** this document does not itself cover the general data-processing registry, retention schedule or account import of PRD 11.005 and 11.007. TDOC-02 §14 carries the retention and processing register contract; account import is still unassigned; see `../TECHNICAL_READINESS/M1_SEMANTIC_GAP_REGISTER.md` GAP-01.

## 1. Purpose and canonical scope

This specification defines the secure storage and media architecture for WHAT IF LAB. It covers object storage, media assets, storage metadata, access control, file validation, media processing, private artifacts, cache/CDN behavior, storage lifecycle, deletion propagation and storage-specific security verification.

The canonical TDOC-10 subject is **Storage & Media Security**. It is not a second general Privacy Policy or a duplicate platform-wide Security Architecture document.

### 1.1 In scope

- Supabase Storage / object storage architecture and database metadata ownership;
- public, private and restricted object access patterns;
- bucket/object classification and access policies;
- content illustrations, diagrams, approved media and curated avatar assets;
- secure media ingestion by authorized staff/services;
- prohibition of user-uploaded images/media in the MVP;
- file validation, type/size limits, malware/content scanning where supported;
- safe image processing, metadata stripping, optimization and accessibility metadata;
- private export/import artifacts and temporary object handling;
- signed URL and CDN/cache security;
- storage object naming, ownership, versioning and lifecycle;
- deletion/anonymization propagation to storage and providers;
- encryption, secrets and storage-provider security requirements;
- storage threat model, audit, monitoring, failure/recovery and acceptance criteria.

### 1.2 Explicitly out of scope / canonical routing

- General authentication, session, MFA and account lifecycle: TDOC-03.
- General RBAC, permission catalog and RLS semantics: TDOC-03; physical RLS/schema: TDOC-02.
- Platform-wide threat model, browser/API/edge/CI security and incident response: TDOC-01/03/12/13/14 and the preserved security source requirements.
- Account deletion state machine and exact 30-day cancellation deadline: TDOC-03.
- General data subject export/import workflows and retention schedule: privacy requirements routed to TDOC-03/12/14 as appropriate; TDOC-10 owns the storage-artifact portion only.
- Backup/restore architecture and recovery objectives: TDOC-14; TDOC-10 defines storage-object participation and deletion reconciliation.
- Notification delivery and attachment policy: TDOC-09.
- Moderation reports/evidence state machine: TDOC-07; TDOC-10 owns secure object storage of restricted evidence where such evidence is approved.
- Editorial workflow and publication: TDOC-04; content identity/versioning: TDOC-05.

The current privacy and security drafts remain preserved as source documents. Their requirements must be routed to the correct canonical owners in the reconciliation register; they must not be treated as wholly absorbed by this storage-specific document.

## 2. Governing requirements and architecture principles

### 2.1 Product and consistency requirements

PRD Section 11 requires:
- data minimization and classification;
- secure storage and access controls;
- encryption in transit and at rest where supported;
- protected secrets and keys;
- secure file/import handling;
- backups and disaster recovery;
- storage deletion as part of account/data deletion;
- third-party processor review and international-transfer assessment;
- security monitoring and incident response.

PRD Sections 04/05 require structured content, illustrations, diagrams, formulas and selected media presentation. The product decision prohibits user-uploaded images/media in the MVP; avatar choices are selected from an admin-defined clean hand-drawn 2D science-illustration library.

Governing consistency decisions:
- CR-032: Supabase Storage with database metadata and controlled access.
- CR-036: multi-layer backups, restore tests and recovery targets.
- CR-017/018: immutable content history and safe deletion/archive integrity.
- CR-031: shared append-only, tamper-evident audit.
- OD-08: M1 Foundation only; storage/media product implementation remains phase-gated.

### 2.2 Principles

- Private by default unless an object is intentionally public.
- Database metadata is authoritative for object ownership, purpose, classification, lifecycle and visibility.
- Object paths and filenames are not authorization.
- Server-side authorization and storage policy/RLS must both apply.
- Least privilege for users, staff, workers and providers.
- Validate file content, not just extension or client MIME type.
- Never execute uploaded/imported content.
- Avoid public exposure of private objects through predictable URLs or cache behavior.
- Minimize metadata and personal information stored in objects.
- Storage deletion, backup restoration and provider lifecycle must be reconciled.
- Fail closed when object classification, ownership or visibility is uncertain.

## 3. Storage architecture and trust boundaries

### 3.1 Logical architecture

- Supabase Storage is the planned object-storage layer for the MVP.
- PostgreSQL stores authoritative object metadata and relationships.
- Application services authorize upload, read, update, delete and signed-URL issuance.
- Storage policies enforce the corresponding object-level access boundary.
- CDN/cache is used only where the object visibility and cache policy permit it.
- Temporary export/import artifacts are isolated from public content assets.
- Workers perform approved asynchronous processing and cleanup using scoped server credentials.

Do not treat a storage bucket as the full source of truth for business ownership or publication state. Do not create a second media database or microservice for MVP without measured need and Owner approval.

### 3.2 Trust boundaries

| Boundary | Untrusted input | Required control |
|---|---|---|
| Browser → upload endpoint | File bytes, filename, extension, MIME type, claimed owner/path | Authenticated server authorization, size/type validation, generated object key |
| Application → Storage | Object key, requested operation and metadata | Server derives scope, storage policy, least-privilege credentials |
| Storage → browser | Object URL, signed URL and cached response | Public/private classification, expiry, recipient/permission validation, safe cache headers |
| Worker → media processor | Object reference and file contents | Allowlisted bucket/key, sandboxed processing, resource limits, idempotency |
| Provider → webhook | Event body and headers | Signature verification, replay protection and idempotency |
| Backup → restore | Snapshot/object versions and deletion state | Controlled restore, access restriction, deletion/consent reconciliation before public traffic |

### 3.3 Object identity and metadata

Every managed object must have a stable object ID and database metadata sufficient to determine:
- owning domain/entity and entity ID;
- object purpose and media category;
- classification (PUBLIC, INTERNAL, CONFIDENTIAL or RESTRICTED);
- bucket and generated storage key;
- uploader/creating service and timestamp;
- content type detected by server;
- file size and integrity digest where appropriate;
- lifecycle state;
- visibility/access policy reference;
- version/derivative relationship where applicable;
- retention/deletion status;
- scan/processing status and audit/correlation references.

Exact table and field names are TDOC-02 decisions. Do not rely on a client-supplied path, filename or metadata as authoritative ownership.

## 4. Storage classification and bucket policy

### 4.1 Data classification

Use the platform's four data classes:

| Class | Meaning | Storage posture |
|---|---|---|
| PUBLIC | Approved for public access, such as published public illustrations or public content media | Public access only after publication/visibility approval; cache policy controlled |
| INTERNAL | Operational assets and non-public internal materials | Authenticated staff/service access only |
| CONFIDENTIAL | User-linked or sensitive operational material | Private storage; explicit scoped authorization |
| RESTRICTED | Highly sensitive records such as security evidence, private exports or legally protected material | Private, narrowly scoped, audited access; short-lived delivery where applicable |

Classification follows the data, not merely the bucket name. A public bucket must never be used for confidential or restricted content.

### 4.2 Logical storage areas

The implementation may use separate buckets or clearly isolated prefixes/policies for:
- approved public content media;
- approved avatar/illustration library;
- internal editorial working assets;
- confidential moderation evidence where storage is required;
- private user export artifacts;
- temporary import artifacts;
- restricted operational/security artifacts if object storage is justified.

The final bucket count/names are not approved here. Separate buckets are preferred where they materially reduce policy complexity and blast radius. Do not create a bucket for every content type without a demonstrated need.

### 4.3 Public-object eligibility

An object is publicly readable only when:
- its metadata classification is PUBLIC;
- the owning content/resource is currently public and published;
- editorial and moderation visibility allow it;
- the object is approved for public use;
- no account, legal, copyright or takedown restriction blocks it.

Public object URLs must not bypass a content hide/remove/unpublish decision. If the owning resource becomes private, hidden, removed, archived or deleted, the object access/projection must be updated according to policy.

### 4.4 Private-object eligibility

Private objects require server-side authorization for every read/write. A guessed object ID or URL must not provide access. Private buckets must not expose directory listing or broad prefix access to ordinary users.

## 5. MVP media policy and supported asset types

### 5.1 No user-uploaded images/media

The MVP does not allow ordinary users to upload images, videos, files, stickers or GIFs to profiles, comments or Community posts. This is a product safety and moderation boundary, not merely a UI limitation. The server and storage policies must reject unauthorized user media upload even if a client calls the storage API directly.

### 5.2 Curated avatar library

- Avatar options are admin-defined, clean hand-drawn 2D science illustrations.
- Users select an existing approved avatar ID; they do not upload or replace avatar image files.
- The avatar catalog is centrally managed and versioned.
- Only authorized Owner/Content Editor/asset administrators may add, replace or retire avatar assets under explicit permissions.
- Public avatar asset files must contain no private metadata.
- User selection is stored as a reference to the approved asset, not a user-controlled file path.

### 5.3 Content illustrations and diagrams

PRD content formats include structured text, images/illustrations, diagrams, formulas and simple 2D interactive content. For MVP:
- media is supplied by the platform/editorial team or an explicitly approved trusted workflow;
- content assets are linked to the relevant content/version metadata;
- source/licensing/attribution is recorded where applicable;
- user-supplied arbitrary files are not accepted;
- SVG or other active formats require strict sanitization or safe rasterization before public delivery;
- mathematical notation should use a controlled text/rendering path rather than arbitrary executable embeds.

The exact supported media formats and asset workflow require approval before implementation.

## 6. Secure ingestion and file validation

### 6.1 Authorized ingestion

Any media ingestion endpoint is restricted to approved staff or trusted server-side services. The server:
1. authenticates the actor/service;
2. checks explicit permission and resource scope;
3. generates the storage key;
4. validates file size and detected content type;
5. inspects file structure;
6. performs approved malware/content scanning where supported;
7. strips unnecessary metadata;
8. creates safe derivatives where needed;
9. stores the object in the correct classified area;
10. writes metadata and audit/outbox events transactionally where possible.

A file is not public merely because upload succeeded. Publication/visibility is a separate authorized operation under TDOC-04.

### 6.2 Validation requirements

- Do not trust filename extensions or client-supplied MIME type alone.
- Detect actual file format server-side.
- Enforce approved size, dimension, page-count and processing limits; numeric limits remain open until UX/capacity testing.
- Reject malformed, unsupported or unexpectedly active file types.
- Reject executable content, scripts, macros and arbitrary HTML/JavaScript.
- Treat imported text/markup as untrusted data.
- Prevent archive/path traversal and unsafe decompression.
- Avoid processing files with unbounded resource consumption.
- Use allowlists rather than broad accept-all rules.
- Record safe validation outcome and reason without logging file contents.

### 6.3 Malware scanning and sandboxing

Use approved scanning controls where supported and proportionate. Media processors must run with least privilege, bounded CPU/memory/time and no unnecessary network access. A failed or unavailable scanner must not silently convert an untrusted file into an approved public asset; use an explicit fail-closed or approved manual-review fallback.

Exact scanner/provider and quarantine process remain open.

### 6.4 Safe transformations

Where transformations are required:
- process only allowlisted formats;
- strip EXIF/location/device metadata unless explicitly required and approved;
- generate derivatives from the validated original;
- preserve source-object identity and transformation provenance;
- validate output format and size;
- prevent metadata or embedded payloads from surviving transformation unexpectedly;
- do not overwrite an immutable content version's referenced asset silently;
- record transformation version/tool and result metadata.

## 7. Object keys, versioning and metadata integrity

- Storage keys are generated by the server and must not include raw email, display name, access token or unnecessary personal data.
- User-supplied filenames are display metadata only; normalize and escape them.
- Prevent path traversal, prefix confusion and cross-tenant key collisions.
- Object ownership is resolved through database metadata and authorization, not key structure alone.
- Replacing an asset creates a new object/version or derivative; it must not silently mutate an object referenced by an immutable published content version.
- Content version metadata must reference the exact object/version needed to reconstruct the published presentation.
- Hashes/digests may support integrity checks but do not replace access control or backups.
- Orphaned objects are reconciled through safe inventory jobs; never delete based solely on a stale client reference.
- Metadata changes and object lifecycle transitions are audited.

Exact object versioning and digest algorithm are open implementation decisions.

## 8. Access control, signed URLs and caching

### 8.1 Authorization

Every object operation checks:
- verified actor/service identity;
- account status and applicable restrictions;
- explicit permission and resource scope;
- object classification;
- owning entity visibility;
- object lifecycle/scan status;
- applicable moderation/legal hold;
- requested operation (read/write/delete/share).

RLS and Storage policies complement application authorization. Service-role keys remain server-side and are used only in narrowly scoped trusted services. No public API accepts a raw arbitrary object path as sufficient authority.

### 8.2 Signed URLs

For private objects:
- issue only after server-side authorization;
- bind to one exact object/key and intended operation;
- use the shortest practical expiry supported by the product flow;
- do not log full signed URLs or tokens;
- do not embed signed URLs in public content, analytics or long-lived notifications;
- revoke/replace access where provider capabilities allow;
- re-check access when a new URL is requested.

Exact expiry durations are not set in this draft. Signed URL expiry is not a substitute for deleting an object or revoking underlying authorization.

### 8.3 CDN and cache behavior

- Cache public approved assets according to an explicit versioned cache policy.
- Private/authenticated responses must not be stored in shared public caches.
- Do not cache private export/import/evidence artifacts publicly.
- Cache keys must not accidentally collapse authenticated and anonymous responses.
- Hide/remove/unpublish/deletion events must invalidate or make inaccessible relevant public derivatives.
- If cache invalidation is delayed, authoritative access checks must prevent exposure.
- Object URL guessing must not reveal private object existence through materially different responses.

## 9. Import/export and temporary storage artifacts

### 9.1 Export artifacts

Large data exports may be generated asynchronously. Export packages:
- are restricted to the authenticated requester;
- use private storage;
- have database metadata for request, owner, scope, status, creation and expiry;
- are delivered through an authenticated or short-lived account-bound download path;
- are integrity-checkable;
- do not use public/guessable URLs;
- are encrypted at rest where supported;
- are deleted/expired according to an approved retention policy;
- log request/completion/download/failure metadata, not package contents.

Export content categories, authorization and format are owned by privacy/API specs; TDOC-10 owns safe artifact storage.

### 9.2 Import artifacts

Temporary import files:
- are private and isolated from public content buckets;
- are type/size/schema validated;
- are malware/content checked where supported;
- are not executed;
- undergo preview and explicit confirmation;
- are deleted after completion/failure according to an approved retention period;
- cannot import passwords, sessions, tokens, payment secrets, privileged roles, account status, moderation evidence or another user's data.

Import business workflow is owned by the privacy/API specs; TDOC-10 owns secure temporary object handling.

### 9.3 Moderation evidence

Where moderation evidence must be stored as an object:
- classify as CONFIDENTIAL or RESTRICTED;
- link to a TDOC-07 evidence record through database metadata;
- restrict access to explicitly authorized moderation/legal staff;
- audit read/download/export access;
- never use a public bucket or public URL;
- preserve under approved retention/legal-hold policy;
- avoid duplicating evidence into general logs.

TDOC-07 remains the authority for evidence meaning and moderation workflow.

## 10. Storage deletion, retention and legal holds

### 10.1 Single lifecycle authority

Account deletion and user-data lifecycle are governed by TDOC-03 and the privacy requirements routed to TDOC-14/10 as appropriate. TDOC-10 defines how storage objects participate; it does not create a second account deletion state machine.

### 10.2 Deletion propagation

When an authorized deletion/retention workflow requires object removal or anonymization:
1. resolve affected objects through authoritative metadata;
2. check legal holds and lawful retention exceptions;
3. create idempotent deletion tasks through the shared outbox/job system;
4. remove or anonymize object and derivatives where permitted;
5. invalidate CDN/cache references;
6. record provider result/confirmation where supported;
7. reconcile object inventory against metadata;
8. preserve a minimal audit event without unnecessary personal data.

Do not mark the overall account/data deletion complete while required storage steps remain unresolved. Distinguish primary object deletion, derivative/cache invalidation, third-party processing and backup expiry where needed.

### 10.3 Legal holds

A legal hold must:
- have an authorized basis, scope, actor and creation timestamp;
- identify exact objects/records affected;
- prevent only the scoped deletion actions that must be paused;
- have a review/expiry or release process;
- be access-restricted and audited;
- not become a broad indefinite hold by default.

Legal hold authority and review intervals require qualified legal review. TDOC-10 must follow the central retention/legal-hold policy.

### 10.4 No invented retention periods

No numeric retention period is approved here for original media, derivatives, exports, imports, moderation evidence, logs or backups. Each category requires a documented purpose, approved duration/review trigger, disposition, legal-hold rule, owner and verification method.

## 11. Encryption, secrets and provider controls

- Use HTTPS/TLS for browser, application, worker and provider transfers.
- Encrypt object storage at rest where supported by the selected provider.
- Protect encryption keys separately from the data; use provider-supported reviewed mechanisms.
- Define key access, rotation, backup and recovery before production.
- Do not implement custom cryptography.
- Store storage/provider credentials only in approved server-side secret management.
- Use separate credentials/configuration for Development, Staging and Production.
- Scope credentials to required buckets/operations where provider supports it.
- Never expose service-role, storage-admin, encryption or provider credentials in browser bundles, source maps, logs, public repositories or issue comments.
- Rotate/revoke exposed credentials and investigate access history.
- Document provider region, subprocessors, data-processing terms, international transfer mechanism, availability, deletion and exit plan.
- Verify provider webhook signatures for storage-related callbacks where applicable.

Exact encryption algorithms, key sizes, rotation periods, provider region and storage service configuration require current provider documentation and security review.

## 12. Storage security monitoring and incident handling

Monitor:
- denied/failed object access by classification and reason;
- unusual object download or signed-URL issuance patterns;
- unauthorized upload attempts;
- validation/scanning failures;
- orphaned object count and reconciliation outcomes;
- deletion tasks pending/failed;
- cache invalidation failures;
- provider errors and unusual egress;
- privileged asset/evidence access;
- storage policy changes and credential use.

Logs must be sanitized: no signed URL tokens, secrets, file contents or unnecessary personal data. Sensitive object reads/downloads, policy changes, export access, legal-hold changes and manual deletion/replay are audited.

A suspected storage/privacy incident follows the platform incident process: detection, triage, containment, investigation, recovery and post-incident review. Potential incidents include public exposure of private objects, cross-account export access, leaked signed URLs, provider breach, unauthorized staff access, failed deletion or backup restore reintroducing deleted objects. Legal notification obligations are assessed with qualified counsel; no universal deadline is invented here.

## 13. Logical data responsibilities

TDOC-02 owns physical schema. Logical metadata must support:
- stable object ID and storage key;
- owner/domain/entity references;
- classification and purpose;
- content type detected server-side;
- size and digest where appropriate;
- original/derivative/version relationship;
- scan/validation status;
- lifecycle and retention state;
- upload/create actor and timestamps;
- signed-link issuance audit references where required;
- deletion/hold/cleanup task references;
- provider/bucket metadata without secrets.

Do not create duplicate audit, outbox, job, account-status or permission systems. Use shared `audit_logs`, `outbox_events`, background jobs and DLQ as defined by TDOC-02/03/09.

## 14. API and transaction requirements

TDOC-12 owns endpoint routes and request/response schemas. Logical operations include:
- authorized staff asset upload/initiation;
- server validation and scan status retrieval;
- approved asset association with content/version;
- user avatar selection from approved catalog;
- public asset retrieval;
- authorized private object retrieval/download;
- export artifact generation/status/download;
- import artifact upload/preview/confirmation/cleanup;
- moderation evidence access;
- object deletion/retention/legal-hold processing.

The server derives actor and object scope from trusted state. A client cannot select arbitrary bucket, owner ID, classification, public visibility, object key or legal-hold status.

Object metadata and database references must be committed consistently. If object storage and PostgreSQL cannot share a transaction, use staged upload states, idempotent finalize/cleanup jobs and reconciliation; never publish an object whose metadata/validation is incomplete.

## 15. Failure handling and recovery

- Storage provider unavailable: fail closed for protected reads/writes; do not fall back to public access.
- Validation/scanning failure: quarantine/reject according to approved policy; do not publish.
- Database metadata write failure after object upload: mark object as staged/orphan candidate and clean up idempotently; do not expose.
- Object upload failure: do not create a public metadata record.
- Signed URL generation failure: return safe error; do not expose bucket credentials.
- Cache invalidation failure: authoritative visibility check blocks access while retry proceeds.
- Deletion failure: keep task incomplete, retry safely and alert operators.
- Legal hold conflict: pause only scoped object deletion.
- Backup restore: reconcile storage objects with metadata and replay deletion/retention tombstones before public traffic.
- Worker lease expiry: allow safe reclaim without duplicate destructive side effects.
- Provider webhook timeout/duplication: verify, deduplicate and reconcile before action.
- Orphan cleanup must use authoritative metadata and age/policy checks; never delete an object merely because a client reference is missing.

## 16. Acceptance criteria

### Storage architecture and access
- [ ] Supabase Storage/object storage uses database metadata as authoritative ownership/purpose/classification record.
- [ ] Public, internal, confidential and restricted objects have explicit access policies.
- [ ] Object paths/filenames are not authorization.
- [ ] Private buckets do not permit public listing or guessed-ID access.
- [ ] Server-side authorization and storage policies both enforce access.
- [ ] Private signed URLs are exact-object scoped and time-limited.
- [ ] Private responses are not shared-cached.
- [ ] Hide/remove/unpublish/deletion cannot be bypassed through stale media URLs.

### MVP media controls
- [ ] Ordinary users cannot upload images, videos, files, stickers or GIFs.
- [ ] Users select only approved admin-defined hand-drawn science avatars.
- [ ] Content media is ingested only through authorized staff/trusted workflows.
- [ ] Media formats and limits are allowlisted and validated server-side.
- [ ] Unsafe active content is rejected or safely transformed.
- [ ] Unnecessary metadata is stripped from public derivatives.
- [ ] Content media preserves source/licensing/attribution metadata where required.

### Lifecycle and privacy
- [ ] Export/import artifacts are private, owner-bound and expire under approved policy.
- [ ] Moderation evidence is restricted and audited.
- [ ] Deletion propagates to originals, derivatives, caches and applicable providers.
- [ ] Legal holds are scoped and audited.
- [ ] Retention periods are documented and legally reviewed; none are invented here.
- [ ] Backup restore reconciles deletion state before public traffic.

### Security and reliability
- [ ] Provider secrets are never exposed to clients/logs.
- [ ] Encryption in transit and at rest is enabled where supported.
- [ ] Upload/processing workers use least privilege and bounded resources.
- [ ] Orphan cleanup and deletion jobs are idempotent.
- [ ] Storage access, policy changes, sensitive downloads and manual replay are audited.
- [ ] Storage incident response and recovery are tested.

## 17. Open decisions and dependencies

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| ST10-01 | Final bucket names/count and prefix policy. | Default adopted | Two buckets: public-media and private-files. | — | Closed |
| ST10-02 | Exact supported media formats and SVG/rasterization policy. | Default adopted | No user uploads; team uploads PNG, JPEG or WebP; no SVG. | — | Closed |
| ST10-03 | File size, dimensions, page-count and processing limits. | Verify at build | 5 MB and 4096x4096 pixels. | Development agent | Processing tests pass |
| ST10-04 | Malware/content scanning provider and quarantine workflow. | Verify at build | Only trusted team uploads are accepted, with type and content checks and image re-encoding. | Independent security reviewer (engaged by Owner) | Scanning need assessed before any wider upload |
| ST10-05 | Exact staff roles/permissions allowed to ingest/replace assets. | Default adopted | Owner, and Content Editor with an explicit grant. | — | Closed |
| ST10-06 | Signed URL expiry and revocation strategy. | Verify at build | Signed URLs expire in 5 minutes. | Development agent | Expiry test passes |
| ST10-07 | Public cache headers, versioned URL and invalidation objective. | Default adopted | Versioned public URLs, cached for one year; a replacement gets a new URL. | — | Closed |
| ST10-08 | Object versioning and digest/hash algorithm. | Default adopted | Immutable objects with SHA-256 digest. | — | Closed |
| ST10-09 | Storage region, processor/subprocessor and international-transfer terms. | External | Region recorded when projects are created; no transfer claim made. | Qualified legal reviewer (engaged by Owner) | Processor and transfer terms reviewed |
| ST10-10 | Retention duration for original media and derivatives. | External | Keep while referenced. | Qualified legal reviewer (engaged by Owner) | Retention period approved |
| ST10-11 | Export/import temporary artifact expiry and download-link lifetime. | Default adopted | Export files and links expire after 24 hours. | — | Closed |
| ST10-12 | Moderation evidence object-storage need and classification details. | Default adopted | No evidence object storage; store references to reported items. | — | Closed |
| ST10-13 | Legal-hold authority, scope and review interval. | External | Only the Owner may record a hold. | Qualified legal reviewer (engaged by Owner) | Authority and review interval advised |
| ST10-14 | Backup object-version retention and deletion reconciliation. | External | Deletions are re-applied after any restore. | Qualified legal reviewer (engaged by Owner) | Backup retention approved |
| ST10-15 | Exact metadata required for public content media licensing and attribution. | Default adopted | Creator, source, licence and attribution text are required. | — | Closed |
| ST10-16 | Whether additional trusted content partners may ingest assets. | Default adopted | No external partners. | — | Closed |

## 18. Cross-document requirement routing and source traceability

The former privacy/security drafts contain requirements broader than storage/media. Their content must be preserved and routed as follows; this document does not claim to absorb all of it.

| Source requirement area | Canonical destination |
|---|---|
| Privacy principles, data classification and processing registry | TDOC-01 governance architecture and relevant domain TDOCs; privacy governance/processing register |
| Authentication, MFA, sessions and account deletion state | TDOC-03 |
| RBAC, permission catalog and RLS semantics | TDOC-03; physical RLS/schema in TDOC-02 |
| Comments, moderation evidence, reporter confidentiality and appeals | TDOC-07 |
| Notifications, consent-aware delivery and provider webhook processing | TDOC-09 |
| Storage objects, media access, secure ingestion, signed URLs, file handling, storage deletion | TDOC-10 |
| General data export/import APIs and request authorization | TDOC-03/12; temporary artifact storage in TDOC-10 |
| Retention schedule, legal holds, anonymization, subject rights and provider deletion registry | TDOC-03/14 and applicable domain specs; storage-object execution in TDOC-10 |
| Platform-wide threat model and security severity/release gates | TDOC-01/13 |
| Browser/API security, SSRF, rate limiting and application input validation | TDOC-03/12/13 |
| Cloudflare edge, origin protection, environment separation and deployment security | TDOC-01/14 |
| Secrets inventory, key rotation and platform cryptographic policy | TDOC-01/14; storage-specific application in TDOC-10 |
| Shared Outbox/job security and DLQ controls | TDOC-02/09/14 |
| Incident response, security monitoring and audit architecture | TDOC-01/13/14; domain-specific evidence in TDOC-07/10 |
| Software supply-chain, dependency and CI/CD security | TDOC-01/13/14 |
| Backup/restore and disaster recovery | TDOC-14; object-storage participation in TDOC-10 |
| Legal policies, age/minor obligations and jurisdiction launch approval | Qualified legal review and relevant product/domain specs |
| Copyright/takedown evidence and media licensing | TDOC-04/07/10; legal policy and Owner governance |

### Source documents

- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` — 11.004, 11.005, 11.007, 11.008, 11.009, 11.010 and 11.012, storage-relevant requirements.
- `docs/PRD/SECTION 04 — DISCOVER & CONTENT SYSTEM.md` — supported content formats and media presentation.
- `docs/PRD/SECTION 05 — CONNECTIONS & WHAT IF.md` — diagrams, formulas and content media context.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — approved baseline and architecture decisions.
- CR-032 — Supabase Storage with database metadata and controlled access.
- CR-036 — multi-layer backups, restore tests and recovery targets.
- Former source `10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md`.
- Former source `11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md`.
- TDOC-02/03/04/07/09/12/13/14.

The two source drafts remain unchanged and are retained as controlled source material until a separate requirement-level traceability audit confirms every requirement has a canonical destination. This TDOC-10 is a new Draft, not a blanket replacement for either source.

---

**Document status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Implementation authorization:** None. No storage buckets, policies, migrations, scanning providers, retention schedules, production secrets or infrastructure have been configured.

**END — TDOC-10 WORKING DRAFT 0.1**

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

The avatar library (40–60 original platform avatars, no user uploads; PRD-07 PROF-005) is stored as platform assets; its selection, entitlement and catalogue rules have no canonical owner (GAP-04).

---

## Ownership note (register §21)

Avatar selection, entitlement and catalogue rules are owned by TDOC-04 §19.1; this specification keeps asset storage. Collection covers are platform illustrations. Social preview images are public assets generated only for public content.
