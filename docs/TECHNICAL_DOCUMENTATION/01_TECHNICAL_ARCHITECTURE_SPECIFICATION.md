# TDOC-01 — Technical Architecture Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-01  
**Version:** Working Draft 0.1  
**Status:** M1 FOUNDATION BASELINE — approved 2026-12-27 (register §16) and amended afterwards. The Owner approved the document at commit `ad6352c` and authorized G2 for M1 Foundation on 2026-12-29 (register §22); later edits are record updates. Later-phase content is draft.  
**Canonical subject:** System architecture, application structure, domain boundaries, technology stack, integration patterns and infrastructure topology  
**Authority:** CR-037; PRD Section 12 TECH-001–TECH-020; PRD Section 11; CR-021–CR-036; OD-07/OD-08.

---

## 1. Purpose and scope

This document defines the target technical architecture for WHAT IF LAB. It translates the approved product and consistency baseline into a coherent system structure while preserving unresolved implementation choices as explicit open items.

The initial platform is an English-language intellectual discovery and community product with Topics, Connections and What If content; editorial Lab Originals and community-originated content; Discover, search, community, account, billing, notification and Owner operations domains.

### 1.1 In scope

- Architecture style and system boundaries.
- Approved technology stack and infrastructure responsibilities.
- Presentation, application, business-logic, data and background-processing layers.
- Modular monolith boundaries and dependency rules.
- Identity, authorization and database integration principles.
- API, external integration and event-processing patterns.
- Caching, search and media integration boundaries.
- Security, privacy, observability and operational principles.
- Environment separation, source control and CI/CD architecture.
- Performance, capacity and scalability strategy.
- M1 Foundation architecture deliverables and stage-gate dependencies.
- Cross-document contracts and architecture decisions.

### 1.2 Out of scope

- Physical database schema, fields and migration scripts: TDOC-02.
- Authentication flows, account status, RBAC catalog and RLS authorization semantics: TDOC-03.
- Editorial workflow and publication state machine: TDOC-04.
- Content identity, types, provenance, versioning, Connections and knowledge graph: TDOC-05.
- Billing, payment provider selection, refunds, discounts and entitlements: TDOC-06.
- Community and moderation workflows: TDOC-07.
- Search/recommendation product behavior and ranking: TDOC-08.
- Notification templates, delivery and job execution details: TDOC-09.
- Storage/media object policies and storage-specific privacy: TDOC-10.
- Owner dashboard feature behavior: TDOC-11.
- Detailed API endpoint/request/response schemas: TDOC-12.
- Test strategy and acceptance evidence: TDOC-13.
- Detailed deployment, backup, restore and disaster-recovery runbooks: TDOC-14.
- Design tokens, typography and component specifications: supplementary DESIGN_SYSTEM document.

This document defines architectural contracts and cross-cutting rules. It does not duplicate detailed domain specifications.

## 2. Governing baseline and architecture decisions

### 2.1 Primary sources

- PRD Section 12 — Technical Architecture & Acceptance Criteria, TECH-001 through TECH-020.
- PRD Section 11 — Security, Privacy & Legal Requirements.
- CR-037 — final cross-check and approved PRD baseline.
- CR-021 — one Supabase PostgreSQL database organized into logical modules.
- CR-022 — Supabase Auth identity separated from application profile data.
- CR-023 — granular RBAC and temporary permission grants.
- CR-024 — content/version integrity.
- CR-025 — PostgreSQL Knowledge Graph for MVP; no Neo4j initially.
- CR-026 — versioned What If scenario architecture.
- CR-030 — Transactional Outbox and event-driven notifications.
- CR-031 — append-only, tamper-evident audit architecture.
- CR-032 — Supabase Storage with database metadata and controlled access.
- CR-034 — PostgreSQL Full-Text Search for MVP.
- CR-035 — PostgreSQL-based job queue with leases, retries and DLQ.
- CR-036 — multi-layer backups, restore tests and recovery targets.
- M1 Owner Decision Register OD-07/OD-08.

### 2.2 Architecture pattern

WHAT IF LAB uses a **Modular Monolith** for the initial implementation.

The application is deployed as a cohesive product with clearly separated internal domain modules, explicit contracts and independently testable business logic. Domain boundaries are logical/code boundaries, not separate microservices.

Microservices are not part of the initial MVP architecture. A future extraction requires measurable technical or operational evidence, a documented migration path and explicit Owner approval. Kubernetes, Kafka, Elasticsearch and Neo4j are not required for MVP.

### 2.3 Single source of truth

- Supabase Auth is authoritative for identity credentials and provider-managed authentication.
- Supabase PostgreSQL is the primary relational data store and source of truth for application-domain records.
- Domain services own their business state and invariants.
- PostgreSQL transactions protect critical state changes.
- Transactional Outbox records reliable downstream work alongside the originating database transaction.
- Derived analytics/search/cache projections are rebuildable and must not become competing authorities.
- Supabase Storage stores objects; PostgreSQL metadata owns their application identity, ownership and classification.
- GitHub is the source-control and reviewed change history for code, migrations and technical documentation.

## 3. System context and high-level topology

### 3.1 Logical request path

Typical authenticated request:

1. Browser requests the WHAT IF LAB application.
2. Cloudflare provides DNS/CDN and approved edge security controls.
3. Vercel serves the Next.js application and server-side application endpoints.
4. Supabase Auth validates the user's session/identity through supported interfaces.
5. Application authorization resolves account status, roles, permissions and resource scope using TDOC-03 contracts.
6. Domain service validates the command and enforces business invariants.
7. Data access layer interacts with Supabase PostgreSQL using the approved trusted execution context.
8. RLS and database constraints provide defense-in-depth.
9. Critical state changes and corresponding Outbox events are committed transactionally.
10. Background workers process asynchronous work idempotently.
11. External provider integrations use server-side credentials and verified webhooks.
12. Sanitized telemetry and audit events are recorded through approved mechanisms.

The precise network topology, origin protection, Supabase connection method and deployment configuration must be verified against actual Vercel, Cloudflare and Supabase capabilities before production.

### 3.2 System components

| Component | Primary responsibility | Authority/ownership |
|---|---|---|
| Next.js web application | Public product UI and administrative interfaces | Presentation |
| Next.js server/API | Request handling, validation and application orchestration | Application layer |
| Domain modules | Product rules and state transitions | Domain-specific |
| Supabase Auth | Credentials, provider identities and managed sessions | Identity authority |
| Supabase PostgreSQL | Application records, transactions, RLS and projections | Data authority |
| Supabase Storage | Object persistence | Object bytes; metadata owned by DB |
| Background worker | Outbox dispatch, jobs and scheduled work | Async execution |
| Cloudflare | DNS, CDN and configured edge protection | Edge/infrastructure |
| Vercel | Next.js hosting/deployment | Application hosting |
| GitHub | Version control, reviews and source history | Source control |
| GitHub Actions | Automated CI checks and approved deployment workflow | CI/CD |
| External providers | Payments, email and other integrations | Provider records reconciled locally |

### 3.3 Trust boundaries

The architecture must distinguish:
- Anonymous browser from authenticated browser.
- Browser/client from trusted server runtime.
- Application runtime from database.
- Application runtime from privileged database credentials.
- Domain modules from one another.
- Internal services/workers from external providers.
- Public assets from private/restricted assets.
- Development, Staging and Production environments.
- Ordinary users from privileged team/admin identities.

No trust boundary may be inferred from a frontend route, client-supplied role, hidden button, URL obscurity or unverified webhook payload.

## 4. Approved technology stack

### 4.1 Baseline stack

| Layer | Approved baseline |
|---|---|
| Frontend framework | Next.js App Router |
| UI library | React |
| Language | TypeScript, strict mode |
| Styling | Tailwind CSS |
| UI primitives | Radix UI and shadcn/ui |
| Backend | Next.js Server Components, Route Handlers and application services |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Object storage | Supabase Storage |
| Search | PostgreSQL Full-Text Search |
| Hosting | Vercel |
| DNS/CDN | Cloudflare |
| Source control | GitHub |
| CI/CD | GitHub Actions |
| Unit testing | Vitest |
| End-to-end testing | Playwright |
| Runtime validation | Zod |
| Lint/format | ESLint and Prettier |

The stack is inherited from PRD Section 12 and CR-037. This document does not silently replace an approved technology.

### 4.2 Engineering standards

- TypeScript strict mode enabled.
- Avoid any; exceptions require a reason and narrow scope.
- Validate all external input at runtime.
- Keep dependencies minimal and review them.
- Commit lockfiles.
- Keep business logic out of presentation components.
- Avoid duplicated business rules across routes and modules.
- Use reviewed/version-controlled database migrations.
- Keep secrets out of source control and client bundles.
- Maintain Development, Staging and Production separation.
- Document important modules and integration contracts.
- Use structured, sanitized logging and request correlation IDs.
- Prefer accessible and responsive UI patterns.

### 4.3 Technology selection constraints

Do not introduce additional databases, brokers, search engines, graph engines or orchestration platforms for speculative future scale. Evaluate any proposed addition against measurable need, operational cost, failure modes, migration complexity and Owner approval.

## 5. Application layers and dependency rules

### 5.1 Presentation layer

Next.js App Router and React render public and administrative interfaces.

- Server Components are the default.
- Client Components are used only where interactivity/browser state requires them.
- UI components call authorized server/API operations; they do not implement privileged business rules.
- Loading, empty, error, retry, not-found and permission-denied states are required.
- Public and private route layouts must be separated appropriately.
- No service-role key, provider secret or privileged credential is included in browser code, source maps or client-visible configuration.

**Project structure and main routes (PRD Section 12.3, TECH-003).** Folders: `app/`, `components/`, `features/`, `hooks/`, `lib/`, `services/`, `types/`, `styles/` (under `src/` if the toolchain uses it). Routes: `/discover`, `/connections`, `/what-if`, `/community`, `/create`, `/topics/[slug]`, `/connections/[slug]`, `/what-if/[slug]`, `/profile/[username]`, `/collections/[id]`, `/settings`, `/owner`. URL, component, server and persisted-preference state stay separate. M1 does not build later-phase features behind these routes.

### 5.2 Application/API layer

The application layer parses and validates requests, derives identity from trusted authentication context, calls authorization/resource-scope checks, orchestrates domain use cases, manages transaction boundaries and idempotency, maps domain outcomes to stable API responses, applies request IDs/rate limits/safe error handling, and emits approved events/outbox records.

It does not own domain rules that belong in domain services.

### 5.3 Domain/business layer

Domain modules contain business rules and state transitions. Domain logic should be testable without requiring a browser or live external provider wherever practical.

The domain layer must not depend on Next.js UI components. It should depend on explicit interfaces for persistence, time, external providers and event publication where isolation is needed.

### 5.4 Data access layer

The data access layer encapsulates database queries and transactions, uses parameterized queries/approved query tooling, applies tenant/user/resource scope, respects RLS and trusted server context, avoids exposing raw database objects as public API contracts, supports pagination and query performance review, and does not bypass domain validation through arbitrary direct writes.

### 5.5 External integration layer

Provider adapters isolate payment, email and other third-party APIs from domain logic. They must support secure secret injection, timeouts, bounded retries, signature verification, idempotency and reconciliation where relevant.

Provider-specific behavior must be represented behind stable internal interfaces. If a provider lacks a required capability, document the limitation and revise the product/API contract through controlled review rather than claiming unsupported behavior.

### 5.6 Dependency direction

Preferred dependency direction:

Presentation → Application → Domain → Interfaces/Ports. Infrastructure adapters implement the interfaces used by Application/Domain.

Domain modules must not import one another's private database implementation or reach into another module's tables to mutate state. Cross-domain operations use documented contracts and transactional events where appropriate.

## 6. Logical domain module boundaries

The initial modular monolith contains the following logical modules. Names are conceptual boundaries; final folder names and code organization are determined in implementation planning.

| Module | Responsibility | Canonical specification |
|---|---|---|
| Identity & Accounts | Identity integration, account lifecycle and access | TDOC-03 |
| Users & Profiles | Profile/preferences and account-owned data | TDOC-02/03 and feature specs |
| Content Management | Editorial lifecycle, review and publication | TDOC-04 |
| Content Model & Knowledge Graph | Content identity/types/versioning, Connections and What If relationships | TDOC-05 |
| Discover | Feed assembly and editorial/community discovery presentation | TDOC-04/05/08 |
| Community | Discussions and community interaction | TDOC-07 |
| Moderation | Reports, cases, actions, appeals and safety escalation | TDOC-07 |
| Collections | User-owned collections and access rules | TDOC-02 and feature specs |
| Search | Search indexing and query behavior | TDOC-08 |
| Recommendations | Rule-based discovery ranking and feedback | TDOC-08 |
| Billing & Entitlements | Checkout, payments, Pro, gifts, discounts and refunds | TDOC-06 |
| Notifications | In-app/email notification behavior and delivery integration | TDOC-09 |
| Background Processing | Outbox dispatch, jobs, schedules, retries and DLQ | TDOC-02/09 |
| Storage & Media | Object metadata, media policy and secure delivery | TDOC-10 |
| Analytics | Metric definitions, aggregation and reporting data | TDOC-11/12/13 |
| Owner Control Center | Administrative workflows and team dashboards | TDOC-11 |
| Audit & Security | Shared audit and security event contracts | TDOC-02/03/10/13 |

### 6.1 Module ownership

Each module must document its authoritative records, public commands and queries, events emitted/consumed, authorization requirements, transaction boundaries, failure/retry behavior, data retention/privacy classification, and tests/acceptance evidence.

### 6.2 Cross-module operations

A use case spanning multiple domains must have one orchestration owner. It must not create a distributed transaction across independent databases because the initial architecture uses one PostgreSQL database. Where a single database transaction is appropriate, use it; where external providers are involved, use an explicit state machine, Outbox, idempotency and reconciliation.

## 7. Data and persistence architecture

### 7.1 Primary database

Supabase PostgreSQL is the only primary application relational database for MVP. Organize data into logical domain areas while retaining one managed database.

- UUID primary keys where appropriate.
- Foreign keys and constraints for referential integrity.
- UTC timestamps.
- created_at/updated_at where applicable.
- Explicit status and ownership fields where relevant.
- Indexes based on measured query and RLS access patterns.
- Atomic transactions for critical operations.
- Version-controlled, reviewed migrations.

Physical schema belongs to TDOC-02.

### 7.2 Identity/profile separation

Supabase Auth owns authentication identity and credential/session management. Application profile, role, permission, preferences and account-domain data remain separate application records.

Do not create a second password store or duplicate credential authority. Do not depend on undocumented Supabase Auth internal tables.

### 7.3 RLS and authorization

RLS is defense in depth, not a substitute for server-side authorization. Protected operations must enforce identity, account status, role, permission, resource ownership and scope through TDOC-03 contracts.

- Enable RLS on applicable private/user-owned tables.
- Never expose Supabase service-role credentials to the browser.
- Do not trust user-editable JWT metadata for staff permissions.
- Test cross-user and privilege boundaries.
- Fail closed if authorization context is missing or stale.

Exact policy SQL and helper functions are TDOC-02/03 implementation work.

### 7.4 Search and derived projections

PostgreSQL Full-Text Search is the MVP search baseline. Search indexes, recommendation projections and analytics aggregates are derived data. They must be rebuildable from canonical records/events where feasible.

Do not introduce Elasticsearch or a separate search service for MVP without measured evidence and Owner approval.

### 7.5 Knowledge graph

PostgreSQL is the initial Knowledge Graph store. No Neo4j dependency is required for MVP. Graph nodes/edges and relationship semantics are owned by TDOC-05.

### 7.6 Object storage

Supabase Storage is the initial object storage. PostgreSQL metadata owns object identity, ownership, classification, access scope and lifecycle. Object paths are not authorization. Storage policies and application authorization must align. Detailed media and privacy rules belong to TDOC-10.

## 8. API and application communication

### 8.1 API style

The MVP uses Next.js Route Handlers and REST-style JSON APIs. API paths begin with /api/v1/ as stated in PRD Section 12.

TDOC-12 defines the endpoint inventory and exact request/response contracts.

### 8.2 API requirements

- Runtime schema validation (Zod baseline).
- Stable success/error response envelopes.
- Correct HTTP status codes.
- Pagination, filtering and sorting.
- Cursor/keyset pagination for large datasets where appropriate.
- Authentication and authorization on every protected operation.
- Rate limiting and request-size limits.
- Safe errors without stack traces or secrets.
- Request IDs and structured correlation.
- Idempotency for sensitive/retryable commands.
- CORS and CSRF protections where applicable.
- API documentation and integration tests.

### 8.3 Client trust

The server derives actor identity from trusted authentication context. Client-provided user IDs, roles, permissions, account status, prices, refund values, entitlement state, object ownership and publication status are untrusted.

### 8.4 Versioning and compatibility

The API version is explicit. Breaking changes require a controlled versioning/deprecation plan. Internal module refactors must not silently change public behavior.

## 9. Asynchronous processing and event architecture

### 9.1 Approved processing pattern

The MVP uses a PostgreSQL-based job queue and background worker. CR-030 and CR-035 require a Transactional Outbox, idempotent processing, leases, retries/backoff and Dead Letter Queue.

Do not introduce Kafka or a separate message broker for MVP.

### 9.2 Transactional Outbox

When a committed business operation requires asynchronous work, write the business state change and its Outbox event in the same PostgreSQL transaction.

A dispatcher claims eligible events safely, uses leases/ownership to coordinate workers, publishes/dispatches idempotently, records processing outcome, safely releases/reclaims expired leases, and avoids losing events after process interruption.

### 9.3 Job processing

Jobs support unique IDs, type, payload, scheduled time, status, attempt count, error metadata and completion timestamps. Workers must support:
- Idempotency and deduplication.
- Bounded retries and exponential backoff.
- Maximum attempts.
- Lease expiry/recovery.
- Dead Letter Queue.
- Monitoring and alerting.
- Audited manual replay where permitted.

Exact retry intervals, lease duration, queue throughput and numeric limits are not approved by this document.

### 9.4 Scheduled work

Examples include notification delivery, expiry reminders, temporary permission expiry, retention cleanup, analytics aggregation and scheduled publication. Each job's domain rules and idempotency key are owned by the relevant TDOC.

### 9.5 Failure isolation

Background worker failure must not corrupt committed domain state. Jobs that cannot be processed must be visible, retryable under policy and escalated when necessary. Duplicate delivery or duplicate financial actions must be prevented through idempotency and provider reconciliation.

## 10. External integrations

### 10.1 Integration principles

Use server-side adapters, environment-specific secret management, provider webhook/signature validation, idempotency keys for sensitive provider operations, timeouts and bounded retries, provider-state reconciliation, sanitized request IDs/outcomes, and provider security/data-processing/availability/fees/jurisdiction review before production.

### 10.2 Payment provider

PRD Section 12 lists Paddle as primary candidate, Dodo Payments as backup candidate and FastSpring as alternative. Final provider selection is not asserted by this architecture Draft. Provider eligibility, supported seller jurisdiction, payout availability, fees, contract and compliance must be validated under TDOC-06 before implementation.

No payment credentials or card data are stored by WHAT IF LAB. Hosted checkout is preferred where supported. Webhooks require signature verification, replay protection, idempotency and reconciliation.

### 10.3 Transactional email

Email delivery uses a trusted provider integrated through TDOC-09 and compatible with Supabase Auth. The product requires WHAT IF LAB-branded verification/transactional email. Provider, sender-domain verification, SMTP configuration, SPF, DKIM, DMARC and delivery monitoring must be completed before production.

Do not create a parallel password or verification authority merely to customize email branding.

### 10.4 Provider independence

Provider adapters must reduce provider-specific coupling, but not hide provider limitations. If a provider lacks a required capability, document the limitation and revise the product/API contract through controlled review rather than claiming unsupported behavior.

## 11. Caching and content delivery

### 11.1 Public content

Approved public content and media may use CDN caching with explicit cache-control and versioning. Content publication, unpublication, visibility changes and takedowns must propagate to relevant cache projections.

### 11.2 Private data

Private profiles, billing data, support tickets, moderation evidence, exports, user-specific Discover data and administrative records must not be exposed through shared public cache entries.

Cache keys must not collapse authenticated and anonymous responses. Authorization must remain authoritative even when a cached projection exists.

### 11.3 Cache invalidation

Cache invalidation and stale-content behavior must be defined per domain. A cache failure must not bypass visibility or permission checks. Exact TTLs and invalidation objectives require measurement and approval; this Draft sets no numeric values.

## 12. Security and privacy architecture

### 12.1 Defense in depth

Security controls span browser/presentation, application/API, authentication/authorization, PostgreSQL/RLS, storage/media, infrastructure/deployment, third-party providers, monitoring, audit and incident response.

### 12.2 Core controls

- HTTPS/TLS in transit.
- Encryption at rest where supported by selected providers.
- Server-side secret management.
- Runtime input validation.
- SQL injection/XSS protections.
- CSRF protections where applicable.
- Rate limiting and request-size limits.
- Safe error handling.
- Dependency vulnerability checks.
- Least-privilege service credentials.
- Environment separation.
- Append-only/tamper-evident audit.
- Sensitive-action verification and Owner MFA.
- Security monitoring and incident response.

Detailed threat model and controls are governed by PRD Section 11 and the relevant canonical security/auth/storage TDOCs. This architecture Draft does not claim an independent security review has passed.

### 12.3 Privacy and minors

The platform must apply data minimization, public/private separation, consent and retention controls, data export/deletion workflows and safeguards for minors in accordance with PRD Section 11. Launch jurisdiction, age requirements, parental consent and legal policy require qualified legal review. This technical architecture is not a legal compliance certification.

### 12.4 Secrets

Never commit or expose Supabase service-role keys, payment secrets, email credentials, signing keys, deployment tokens or other secrets. Do not include secrets in logs, analytics, error reports, client bundles or issue comments. Rotation and incident response must be documented.


### 12.5 Browser security baseline

The browser-facing deployment must define and validate, at minimum:
- Content-Security-Policy (CSP), with explicit source directives for required scripts, styles, connections, images, fonts, frames, base URI and form actions;
- Strict-Transport-Security (HSTS), after domain/subdomain readiness is confirmed;
- frame-ancestors or equivalent clickjacking protection;
- X-Content-Type-Options;
- Referrer-Policy;
- Permissions-Policy;
- Secure, HttpOnly and SameSite cookie attributes for cookies actually used.

Exact directives/values must be validated against the final frontend, Supabase Auth, Google OAuth callbacks, email verification/recovery links, payment checkout/return flows, Cloudflare proxy behavior and required third-party assets. Do not use broad wildcard sources or unsafe directives merely to silence browser errors. Test in Staging, record the response-header evidence and verify critical user journeys before production. CSP reporting endpoints and report-data retention require privacy review.

The detailed header-by-header evidence checklist is maintained in the Security Configuration Register under Technical Readiness. This architecture requirement does not approve any exact header value.

## 13. Observability, audit and incident architecture

### 13.1 Structured observability

Operational telemetry should include timestamp, environment, service/module, severity, request/correlation ID, event/error category, sanitized outcome and duration/latency where appropriate.

Do not log passwords, OTPs, recovery codes, bearer/refresh tokens, payment credentials, signed URL tokens or unnecessary personal data.

### 13.2 Health monitoring

Monitor application availability, APIs, database, Auth, Storage, background jobs, email delivery, payment integration, deployments and backups. The Owner receives alerts for critical production incidents and security/recovery failures through approved notification channels.

### 13.3 Audit

Privileged role/permission changes, account restrictions, sensitive finance actions, content publication, moderation decisions, configuration changes, exports and security actions must emit audit events.

Audit is append-only/tamper-evident under CR-031. Physical schema and hash/key/retention design are governed by TDOC-02/03 and security review.

### 13.4 Incident lifecycle and evidence

The platform-wide security incident lifecycle is Detection → Triage/Classification → Containment → Investigation → Recovery → Post-Incident Review. TDOC-11 may expose a dashboard workflow projection, but it must not redefine or omit these security-response phases.

Every material security incident record must be able to reference:
- unique incident ID and UTC detection/record timestamps;
- reporter/source and detection channel;
- affected service, feature, trust boundary and data classification;
- severity, rationale, confidence and current status;
- incident commander/response role and assigned responders;
- containment, credential revocation and recovery actions;
- affected users, providers and jurisdictions where known;
- linked evidence references, access history and integrity checks;
- communication/legal assessment status without recording privileged legal advice in general dashboard notes;
- corrective actions, accountable roles, target dates and closure evidence.

Evidence must be restricted to authorized responders, minimized to relevant material, and protected against silent alteration. Preserve provenance and UTC timestamps; record who collected, viewed, exported or changed evidence. Do not alter canonical audit records. Sanitize logs/screenshots before external sharing. Legal holds and retention follow the approved privacy governance policy. Evidence handling must not become a reason to collect unrelated personal data.

Critical and High security issues block release. They may be reclassified only when documented evidence demonstrates that the original severity assessment was incorrect or material conditions changed; a risk-acceptance exception must not waive this release blocker. Detailed severity definitions and release blockers are owned by TDOC-13 and the security baseline; operational runbooks and recovery actions are owned by TDOC-14. Severity response targets, on-call coverage and named operational assignments remain OPEN until approved.

## 14. Environment, source control and CI/CD architecture

### 14.1 Environment separation

Development, Staging and Production must be separate environments with distinct configuration, credentials and appropriate database resources. Production personal data must not be copied into Development unless specifically protected and approved.

### 14.2 Source control

GitHub is the source-control authority. Use feature branches and reviewed pull requests. Protect production branches, require relevant checks and keep database migrations/documentation under version control.

The current documentation work branch does not itself authorize production implementation or a merge.

### 14.3 CI pipeline

GitHub Actions should execute:
1. Dependency installation from lockfile.
2. Type checking.
3. ESLint.
4. Unit tests.
5. Integration tests.
6. Production build.
7. E2E tests in an appropriate environment.
8. Security/dependency checks.

Mandatory failed checks block merging. Exact branch protection settings and workflow permissions are implementation details requiring verification.

### 14.4 Deployment controls

Production deployment follows a controlled release process with release version, notes, migration status, test results, deployment status and rollback/recovery plan. Destructive migrations require review and backup verification. Detailed deployment workflows belong to TDOC-14.

## 15. Performance and capacity architecture

### 15.1 Performance principles

- Server Components by default.
- Minimize client-side JavaScript.
- Code splitting and lazy loading.
- Image optimization.
- Database query/index optimization.
- Pagination and bounded result sets.
- CDN delivery for approved public assets.
- Efficient caching with strict privacy boundaries.
- Background processing for non-interactive tasks.
- Measure real-user performance and critical journey latency.

### 15.2 PRD performance targets

The PRD lists Core Web Vitals targets:
- LCP ≤ 2.5 seconds.
- INP ≤ 200 ms.
- CLS ≤ 0.1.

These are targets to be measured with laboratory tests and real-user monitoring where available. They are not a guarantee that the current system meets them.

### 15.3 Capacity validation

Capacity must be established through workload modelling and repeatable load/stress tests, including normal browsing/Discover, search/filtering, concurrent content creation/quota enforcement, authentication bursts, background queue throughput, Owner analytics/reporting, payment/webhook bursts, storage/media delivery, and database connection/query pressure.

The planning assumption is an initial target of 10,000 registered users, with 500 concurrent users used as a load-test target. These are planning/test inputs, not verified capacity claims or service-level guarantees. Actual safe capacity must be demonstrated with measured results and provider limits.

### 15.4 Scaling strategy

First optimize queries, indexes, pagination, caching, job throughput, resource configuration and measured hot paths within the modular monolith. Consider separate workers or isolated deployments where supported and justified while retaining one logical product architecture.

Any future service extraction or additional infrastructure requires evidence, cost/operational analysis, migration plan, security review and Owner approval.

## 16. Reliability and recovery principles

- Critical business state changes use database transactions.
- Sensitive operations use idempotency and concurrency-safe checks.
- Asynchronous side effects use Outbox/jobs.
- Provider callbacks are authenticated and deduplicated.
- Failures are observable and recoverable.
- Backups are monitored and restoration is tested.
- Restored systems reconcile storage, provider state, deletion tombstones and outbox/job state before normal public operation.
- No backup is considered valid solely because a backup job reported success; restore tests are required.

Detailed backup frequency, retention, RPO/RTO validation, restore procedures and provider-specific limitations belong to TDOC-14. PRD Section 12 contains initial recovery targets, but those targets must be validated against actual provider capabilities and restoration tests.

## 17. M1 Foundation architecture and stage gates

### 17.1 M1 scope

Under OD-08, M1 Foundation covers Architecture, Database, Authentication, Security and Design System.

This TDOC-01 is an M1-relevant specification. Its approval is a prerequisite to the G2 implementation decision only after cross-document consistency, dependencies and open items are resolved or explicitly accepted.

### 17.2 G1 — Design Start

G1 requires sufficient approved baseline inputs to begin detailed design. Evidence should include:
- Controlling PRD/CR-037 baseline identified.
- Architecture style and approved stack recorded.
- Domain boundaries and trust boundaries documented.
- M1 scope and non-goals clear.
- Critical architecture dependencies identified.
- Unresolved decisions explicitly tracked.

This document does not claim G1 has passed.

### 17.3 G2 — Development / Implementation Start

G2 requires:
- M1-relevant TDOCs reviewed and explicitly approved.
- TDOC-02/03 and security contracts mutually consistent.
- Phase-1 schema subset and migration strategy approved.
- RLS/auth execution context and permission boundaries designed.
- Audit and Outbox/job foundation decisions resolved for M1.
- Environment/secrets/source-control controls specified.
- Design System approved.
- Required external provider capability checks completed where they affect M1.
- Tests and acceptance evidence defined.
- Owner explicitly authorizes M1 implementation.

Later-phase TDOCs do not block unrelated M1 Foundation work where their requirements are not in the M1 scope, consistent with OD-07. This does not waive G2.

### 17.4 G3 — Acceptance / Final Verification

G3 requires implementation evidence, architecture conformance, automated test results, security/RLS checks, operational verification and Owner-approved acceptance. Performance budgets are approved by Owner only after baseline measurement under OD-06. No numeric navigation budget is approved by this document.

### 17.5 No implementation authorization

This Draft does not authorize code, schema migration, infrastructure configuration, provider activation or production deployment. Approval status must be recorded explicitly in applicable readiness/decision records.

## 18. Architecture risks and open decisions

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| ARC01-01 | Confirm exact deployment topology and Vercel/Cloudflare origin configuration. | Verify at build | Vercel hosts the app; Cloudflare provides DNS and edge security; HTTPS only; no origin bypass of server authorization. | Development agent | Topology verified in Staging before production |
| ARC01-02 | Confirm Supabase connection strategy, pooling and server runtime constraints. | Verify at build | Server-side Supabase clients; transaction pooling for serverless connections; no session state carried between requests. | Development agent | Pooled-connection isolation test passes on Staging |
| ARC01-03 | Define exact module/folder ownership and import boundaries. | Default adopted | Folders as in §5.1. UI calls application services; domain code imports no framework or provider SDK; adapters implement domain interfaces. | — | Closed |
| ARC01-04 | Define background worker hosting/runtime and deployment model. | Default adopted | M1 jobs live in PostgreSQL and run through a protected scheduled server route; a separate worker needs measured need and Owner approval. | — | Closed |
| ARC01-05 | Confirm final payment provider and legal/seller eligibility. | External | No payment provider is connected; billing stays disabled. | Owner with Qualified legal reviewer (engaged by Owner) | Seller and payout eligibility confirmed in writing and provider approved by Owner |
| ARC01-06 | Confirm transactional email provider, sender domain and Supabase Auth integration. | External | Supabase built-in mail for test projects only; custom SMTP required before real users. | Owner | Provider chosen, sender domain verified, delivery test passed |
| ARC01-07 | Confirm exact Development/Staging/Production resource topology. | Default adopted | Three isolated environments (Development, Staging, Production) with separate Supabase projects and secrets; synthetic data outside Production. | — | Closed |
| ARC01-08 | Define observability provider, alert routing and retention. | Verify at build | Structured, redacted server logs with platform logging; no third-party telemetry until privacy review. | Development agent with Owner | Alert route tested and retention recorded before production |
| ARC01-09 | Confirm actual capacity against planning and load-test assumptions. | Verify at build | 10,000 users and 500 concurrent are test targets, not guarantees. | Development agent | Load test report against Staging |
| ARC01-10 | Define cache invalidation and freshness objectives per public domain. | Default adopted | Private and permission-dependent responses are never cached publicly; public content revalidates within 60 seconds. | — | Closed |
| ARC01-11 | Define API versioning/deprecation policy and exact error envelope. | Default adopted | Path version /api/v1 and the envelope in TDOC-12 §7; breaking changes need a new version. | — | Closed |
| ARC01-12 | Confirm Outbox/job/DLQ Phase-1 schema and worker responsibilities. | Default adopted | Tables as in TDOC-02 §12 and §18; delivery is at-least-once with idempotent handlers. | — | Closed |
| ARC01-13 | Define audit integrity mechanism, key management and verification. | Default adopted | HMAC-SHA-256 hash chain as in TDOC-02 §15.3 (approved, register §11). | — | Closed |
| ARC01-14 | Validate backup and recovery targets against actual provider capabilities. | Verify at build | RPO 24 h and RTO 8 h are targets. | Development agent | Timed restore drill meets them on the selected plan |
| ARC01-15 | Confirm final accessibility and design token/component contracts. | Default adopted | DESIGN_SYSTEM.md, including its candidate palette, is the M1 contract. | — | Closed |
| ARC01-16 | Define architecture decision record format and change approval process. | Default adopted | Decisions are recorded in M1_PREPARATION_DECISION_REGISTER.md with date, source and effect. | — | Closed |

## 19. Source traceability

| PRD requirement | TDOC-01 coverage |
|---|---|
| TECH-001 Architecture overview/system design | Sections 2–3, 5–6 |
| TECH-002 Approved stack/engineering standards | Section 4 |
| TECH-003 Frontend architecture | Sections 3, 5 |
| TECH-004 Backend architecture | Sections 3, 5, 8 |
| TECH-005 Database architecture | Section 7 |
| TECH-006 Authentication/authorization integration | Sections 3, 7, 12 |
| TECH-007 API design | Section 8 |
| TECH-008 Content/Discover architecture | Sections 6–7, 11 |
| TECH-009 Connections/Knowledge Graph | Sections 6–7 |
| TECH-010 Billing/entitlements | Sections 6, 10 |
| TECH-011 Notifications/background jobs | Section 9 |
| TECH-012 File storage/media | Section 7 |
| TECH-013 Search/recommendations | Sections 6–7 |
| TECH-014 Owner Control Center | Sections 6, 13 |
| TECH-015 Security/privacy/infrastructure | Sections 12–14 |
| TECH-016 Testing/QA | Sections 14, 17 |
| TECH-017 Performance/accessibility/SEO | Section 15 and supplementary DESIGN_SYSTEM |
| TECH-018 Deployment/CI/CD/environments | Section 14 |
| TECH-019 Monitoring/backup/disaster recovery | Sections 13, 16 |
| TECH-020 Final acceptance/release roadmap | Sections 17–18 and TDOC-13/14 |

Additional sources:
- PRD Section 11 — Security, Privacy & Legal Requirements.
- CR-037 — final cross-check and consolidated architecture.
- CR-021 through CR-036 — architecture decisions listed in Section 2.
- TDOC-02 — database schema and M1 foundation data contract.
- TDOC-03 — identity, account lifecycle, RBAC and RLS authorization contract.
- TDOC-09 — notifications, Outbox and background processing.
- TDOC-10 — storage/media security.
- TDOC-11 — Owner Control Center and analytics.
- TDOC-12/13/14 — API, testing, deployment and recovery.

---

**Document status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No code, schema migration, infrastructure configuration, provider activation, production secret or deployment has been created or changed by this document.

> Note (2026-12-27): the status and authorization lines above record the original draft. The header status and decision register §§16-17 govern. Development still waits for a new G2.

**END — TDOC-01 WORKING DRAFT 0.1**

---

## Feature ownership (register §21)

| Feature group | Owning specification | Domain modules |
|---|---|---|
| Profiles and Collections | TDOC-04 §19 | Users, Collections |
| Challenges and events | TDOC-07 §23 | Community |
| Reputation and awards | TDOC-07 §23 | Community |
| Creator analytics | TDOC-11 §24 | Analytics |
| Sharing and SEO | TDOC-08 §21 | Discover, Search |

All are MVP and outside M1. The set of 14 canonical TDOCs is unchanged.
