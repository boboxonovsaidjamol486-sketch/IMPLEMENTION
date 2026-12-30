# TDOC-13 — Testing & Acceptance Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-13  
**Version:** Working Draft 0.3  
**Status:** M1 FOUNDATION BASELINE — approved 2026-12-27 (register §16) and amended afterwards. The Owner approved the document at commit `ad6352c` and authorized G2 for M1 Foundation on 2026-12-29 (register §22); later edits are record updates. Later-phase content is draft.  
**Canonical subject:** Quality strategy, verification levels, test architecture, security/performance/accessibility testing, acceptance evidence and release quality gates  
**Authority:** CR-037; PRD Section 12 TECH-016/017/020; PRD Section 11 SECURITY-001–018; TDOC-01 through TDOC-12/14; OD-06/OD-07/OD-08.

---

## 1. Purpose and scope

This document defines how WHAT IF LAB requirements and implementation are verified. It establishes test levels, quality gates, test data principles, security and privacy verification, performance/accessibility evaluation, acceptance evidence and defect governance.

Testing is not considered complete merely because a build succeeds or a happy-path demonstration works. Critical business logic, authorization boundaries, financial calculations, data integrity, failure handling and user journeys require explicit evidence.

### 1.1 In scope

- Testing principles and quality objectives.
- Unit, integration, end-to-end and acceptance testing.
- Test architecture, environments and test data.
- Authentication, authorization and RLS testing.
- Domain-specific business logic and cross-module workflows.
- Payment, refund, entitlement and webhook testing.
- Security, privacy and abuse testing.
- Performance, load and resilience testing.
- Accessibility, responsive and internationalization testing.
- CI quality gates, defect severity and release evidence.
- M1 Foundation and G1/G2/G3 verification boundaries.

### 1.2 Out of scope

- Domain requirements and implementation behavior: owning TDOC-02 through TDOC-12.
- Production deployment and recovery runbooks: TDOC-14.
- Legal interpretation or certification: qualified legal review.
- A claim that any test has already passed: evidence must come from executed tests in the relevant environment.

## 2. Governing requirements and principles

### 2.1 Primary sources

- PRD Section 12 TECH-016 — Testing & Quality Assurance.
- PRD Section 12 TECH-017 — Performance, Accessibility & SEO.
- PRD Section 12 TECH-020 — Final Acceptance Criteria & Release Roadmap.
- PRD Section 11 — Security, Privacy & Legal Requirements, especially security testing, vulnerability disclosure and release gates.
- CR-037 approved baseline.
- TDOC-01 architecture, TDOC-02 database, TDOC-03 authentication/authorization and all domain TDOCs.
- OD-06 performance budgets, OD-07 phase-gated documentation and OD-08 M1 Foundation scope.

### 2.2 Testing principles

- Test requirements, not merely code paths.
- Verify negative and unauthorized paths, not only successful flows.
- Test critical invariants at the layer where they are enforced.
- Use deterministic, isolated and reproducible tests.
- Never use production personal data in ordinary development/test environments unless specifically protected and approved.
- Avoid flaky tests and uncontrolled dependencies.
- Keep test results linked to code revision, environment and test-data version.
- Security-critical and financial logic receive priority.
- A failed mandatory check blocks merge/release.
- A passing test suite does not replace Owner acceptance or legal/provider review.
- No numeric performance target is treated as achieved until measured.

## 3. Test levels and responsibilities

### 3.1 Unit testing

Unit tests verify isolated business logic and pure functions, including:
- plan/price and calendar-period calculations;
- entitlement evaluation;
- refund calculation and money rounding;
- role/permission resolution;
- account lifecycle transitions;
- quota calculations and concurrency decision logic;
- content validation and version transitions;
- notification preference decisions;
- search/recommendation ranking rules;
- moderation decision eligibility;
- data transformation and provider payload mapping.

Unit tests should avoid network access and real provider calls. Time-dependent logic must use controlled clocks/frozen time rather than relying on the machine's current time.

### 3.2 Integration testing

Integration tests verify interactions between components:
- application services and PostgreSQL;
- transaction and Outbox atomicity;
- RLS and trusted authentication context;
- Supabase Auth integration;
- Storage policies and metadata;
- background workers, leases, retries and DLQ;
- payment/email provider adapters using sandbox or controlled fakes;
- webhook signature validation and deduplication;
- API validation and response mapping;
- cross-domain events and reconciliation.

Use isolated test resources. Integration tests must not mutate production systems or real customer accounts.

### 3.3 End-to-end testing

E2E tests verify critical user/admin journeys through the deployed application in a controlled environment.

Test at minimum:
- registration, verification, sign-in and sign-out;
- public Discover browsing and search;
- content creation/review/publication;
- Connections and What If exploration;
- community discussion, report and moderation;
- profile/collection privacy;
- Pro checkout, verified activation, manual renewal and expiry;
- refund request/calculation/provider outcome;
- Owner dashboard permission boundaries;
- support/feedback and Owner response;
- export/deletion flows where enabled.

E2E tests must use dedicated synthetic accounts and controlled test data. Avoid brittle dependence on third-party live services.

### 3.4 Acceptance testing

Acceptance tests map approved PRD/TDOC requirements to observable outcomes and evidence. Owner acceptance is a governance decision, not an automated CI status.

Each acceptance item must identify:
- requirement ID;
- expected behavior;
- test method;
- environment;
- evidence artifact;
- result;
- defect/deviation reference;
- reviewer/approver;
- date and code revision.

## 4. Tooling and CI pipeline

### 4.1 Approved baseline tools

- Vitest — unit tests.
- Playwright — browser E2E tests.
- TypeScript — static type checking.
- ESLint — linting.
- Prettier — formatting.
- GitHub Actions — CI workflow.

Additional tools may be adopted only where needed and approved through dependency/security review.

### 4.2 CI stages

The PRD baseline CI pipeline:
1. Install dependencies from committed lockfile.
2. Run TypeScript type checking.
3. Run ESLint.
4. Run unit tests.
5. Run integration tests.
6. Build production application.
7. Run E2E tests in the appropriate environment.
8. Run security and dependency checks.

Mandatory failed checks block merge. The exact ordering, parallelization and environment-specific gates are implementation choices, but no required check may be silently skipped.

### 4.3 Pull request requirements

A pull request should include:
- linked requirement/issue;
- concise change summary;
- migration impact;
- authorization/privacy impact;
- tests added/updated;
- test results;
- screenshots or recordings for material UI changes where appropriate;
- operational/configuration impact;
- rollback/recovery considerations.

Code review and branch protection rules are governed by repository policy and TDOC-14.

## 5. Test environments and data

### 5.1 Environment separation

Development, Staging and Production are separate. Automated tests must run against dedicated development/test resources or approved staging resources.

Production credentials and provider secrets must not be copied into test environments. Test environments must use sandbox/fake provider integrations.

### 5.2 Synthetic test data

Use synthetic users, content, transactions and moderation cases. Test datasets should cover:
- anonymous and authenticated users;
- all six platform roles;
- multiple roles and explicit DENY overrides;
- active, pending verification, restricted, suspended, banned and deletion lifecycle states;
- Basic and each Pro entitlement source;
- public/private/restricted content;
- normal, boundary and malformed inputs;
- successful, failed, delayed and duplicated provider events;
- timezone/calendar boundaries;
- large but controlled datasets for pagination/performance tests.

### 5.3 Data cleanup

Test setup/teardown must be deterministic. Cleanup must not rely on deleting shared or production records. Sensitive test artifacts, exports and temporary storage objects must be removed according to the test environment's retention policy.

### 5.4 Test accounts and secrets

Use least-privilege test accounts. Never store passwords, OTPs, recovery codes, payment credentials or real user data in test fixtures or repository history. Secrets are injected through the approved environment secret mechanism.

## 6. Authentication, authorization and database security testing

### 6.1 Authentication tests

Verify:
- email/password registration and verification;
- Google OAuth flow and state validation where enabled;
- password recovery/change;
- MFA enrollment, challenge, recovery and privileged-account safeguards;
- session refresh, sign-out and revocation behavior supported by the configured provider;
- account status restrictions;
- deletion request confirmation/cancellation and exact deadline logic.

Provider-specific behavior must be tested against the actual selected configuration, not assumed from documentation alone.

### 6.2 RBAC tests

Test all six roles: Owner, Admin, Moderator, Content Editor, Registered User and Guest.

Verify:
- Owner-only role assignment;
- Admin cannot elevate their own privilege;
- Moderator cannot access Finance/Billing by default;
- Content Editor cannot change roles or access Finance;
- Content Editor cannot publish without explicit permission;
- multiple roles combine ordinary grants;
- explicit DENY overrides ordinary ALLOW;
- expired temporary role/permission grants stop authorizing at expiry;
- revoked permissions take effect on subsequent requests;
- Pro entitlement never grants staff privileges;
- account status and resource scope remain enforced after permission resolution.

### 6.3 RLS and cross-user isolation

Test RLS independently of frontend visibility. Attempt direct API/database access across:
- user-owned profile and collection records;
- private content and unpublished versions;
- moderation reports and appeals;
- support tickets;
- billing/payment/refund records;
- export artifacts;
- audit/security records;
- administrative settings.

Verify no cross-user access, privilege escalation or service-role exposure. Test both allowed and denied paths.

### 6.4 Security-sensitive actions

Verify additional authentication/MFA and audit requirements for privileged role changes, sensitive finance/refund operations, security settings, bulk exports, account bans/deletion and Owner recovery actions.

## 7. Domain and business-logic test coverage

### 7.1 Accounts and profiles

- Registration idempotency and duplicate identity handling.
- Verification challenge purpose, expiry, single-use and attempt limits.
- Account status transition authorization.
- Restriction scope and overlapping restrictions.
- Exact deletion deadline and cancellation boundary.
- Deleted/anonymized identity terminal behavior.
- Profile field allowlisting and privacy visibility.

### 7.2 Content and editorial

- Content type/origin constraints.
- Topic, Connection and What If validation.
- Version creation and immutable published versions.
- Provenance/source validation.
- Draft/review/revision/approval/publication transitions.
- Owner publication authority.
- Archive, restore, unpublish and correction behavior.
- Duplicate detection and quality workflow.
- Discover visibility and feed grouping consistency.

### 7.3 Community and moderation

- Comment/discussion permissions.
- Report creation and reporter confidentiality.
- Case assignment and reassignment.
- Moderation action eligibility.
- Appeal independence where practical.
- Serious sanction escalation and Owner oversight.
- Restricted evidence access and audit.
- One-month pause or other approved sanctions only as defined by canonical moderation policy; tests must use exact approved rules, not infer policy.

### 7.4 Search and recommendations

- Search result visibility and RLS.
- Filtering, sorting and pagination.
- Index update and stale-index behavior.
- No Pro ranking advantage.
- Discover diversity/ranking rules and feedback.
- No leakage of private/restricted content through snippets or suggestions.

### 7.5 Notifications and jobs

- Preference and Quiet Hours evaluation.
- Essential security/transactional messages remain separate from marketing preferences.
- Outbox atomicity with source transaction.
- Worker leases and expired-lease recovery.
- Retry/backoff and max attempts.
- DLQ and audited replay.
- Idempotent email/in-app delivery.
- Duplicate webhook/job suppression.
- Provider bounce/suppression handling.
- Delivery failure does not alter source business state incorrectly.

### 7.6 Storage and media

- User media upload prohibition in MVP.
- Authorized staff ingestion.
- File signature/MIME mismatch rejection.
- Size/type/dimension limits once approved.
- Active-content sanitization/rejection.
- Private bucket/object access and signed URL expiry.
- Cache isolation for private objects.
- Export artifact ownership and expiry.
- Deletion propagation and restore reconciliation.
- Orphan cleanup safety.

### 7.7 Billing and entitlements

- No automatic renewal or charge.
- Explicit checkout confirmation.
- Payment state transitions and provider signature verification.
- Duplicate/out-of-order webhook handling.
- Pro activation only after verified payment.
- Calendar-month period boundaries.
- Early renewal preserves remaining time.
- Paid/Gift/Award entitlement separation.
- Multiple active entitlement overlap.
- Gift acceptance and no duplicate Pro time.
- Gift expiry/revocation.
- Discount eligibility, no stacking by default and reuse restrictions.
- Refund calculation using exact UTC timestamps and seconds.
- Decimal-safe money calculation and rounding boundaries.
- Refund and entitlement state independence.
- Failed refund does not restore Pro automatically.
- Expiration reminder scheduling and exact downgrade behavior.
- Provider reconciliation and uncertain payment recovery.

### 7.8 Owner and team operations

- Role-scoped dashboard visibility.
- Finance/Owner Settings boundaries.
- User administration sensitive-action confirmation.
- Task assignment, state transitions and timestamps.
- Audit search and export authorization.
- Analytics metric correctness and freshness.
- Export permission checks and private storage.
- Configuration history and rollback behavior.
- Failure isolation between widgets/modules.

## 8. API and integration testing

Test every protected API operation for:
- authentication requirements;
- permission and scope enforcement;
- runtime validation;
- safe response envelope;
- correct HTTP status;
- pagination/filter/sort bounds;
- rate limits;
- idempotency and conflicting key behavior;
- request-size limits;
- sanitized errors;
- audit/Outbox side effects.

Webhook tests must include invalid signature, expired/replayed event, duplicate event ID, wrong provider environment, amount/currency mismatch, unknown transaction, out-of-order event, provider timeout and database interruption.

## 9. Security testing and vulnerability management

### 9.1 Required security test types

PRD Section 11 requires:
- Unit Security Testing.
- Integration Security Testing.
- API Security Testing.
- Database RLS Testing.
- Static Application Security Testing (SAST).
- Dynamic Application Security Testing (DAST).
- Pre-release Security Review.

Dependency and secret scanning should be integrated into CI. Exact products/tools remain an implementation choice.

### 9.2 Threat coverage

Security tests must address:
- broken access control and privilege escalation;
- account enumeration and brute force;
- injection and unsafe deserialization;
- XSS, CSRF and CORS misconfiguration;
- SSRF and unsafe URL/provider callbacks where relevant;
- insecure direct object references;
- data leakage through caches, logs, analytics and exports;
- webhook forgery/replay;
- secrets exposure;
- dependency/supply-chain vulnerabilities;
- rate-limit bypass and resource exhaustion;
- backup/restore reintroducing deleted or restricted data.

### 9.3 Severity and release blockers

Security severity levels are Critical, High, Medium and Low.

Unresolved Critical or High security issues block release and cannot be waived through risk acceptance. A severity may be reclassified only when documented evidence demonstrates that the original assessment was incorrect or material conditions changed, with the authorized security/Owner review recorded. Medium/Low risks may require scoped, time-bounded acceptance under the approved governance process. No risk acceptance may override legal or provider requirements. Vulnerability disclosure must provide a responsible reporting channel consistent with PRD Section 11.

### 9.4 Security evidence

Record test scope, environment, code revision, tools/version, findings, severity, remediation, retest and reviewer. Do not store exploit payloads that contain real secrets or personal data in ordinary issue trackers.


### 9.5 Privacy, browser configuration and incident-evidence tests

The security/privacy test plan must include the following when the corresponding feature/configuration enters its implementation phase:

**Consent and policy records**
- Consent purpose and notice version are explicit and versioned.
- Optional purposes are not preselected where affirmative consent is required.
- Essential service processing and notification preferences are not misrepresented as optional consent.
- Refusal and withdrawal are persisted as append-only choice events.
- Staff/admin APIs cannot grant optional consent on a user's behalf.
- Stale updates and duplicate requests cannot overwrite a newer choice or create inconsistent state.
- Withdrawal triggers the required idempotent downstream suppression/update work; provider failure remains visible and retryable.
- Policy acknowledgement does not imply unrelated optional consent.

**Retention and deletion**
- Each production processing category has an approved retention-register entry before collection/processing begins.
- Retention trigger, duration, lawful exception, disposition and accountable role are present.
- Legal holds are scoped, authorized, audited and releasable.
- Deletion/anonymization reaches database records, objects/derivatives, caches, search projections, exports and processors where applicable.
- Backup restore reapplies deletion/anonymization tombstones before public relaunch.
- Failed deletion or processor steps cannot be reported as completed.

**Browser security configuration**
- Required response headers are present in Staging and match the approved configuration.
- CSP does not rely on broad wildcard/unsafe directives without a documented exception.
- Auth, OAuth, verification/recovery links, payment flows and required assets function under the deployed CSP.
- HSTS and subdomain behavior match the approved domain topology.
- Cookie Secure/HttpOnly/SameSite attributes and CSRF/session behavior are verified in supported browsers.
- Private responses cannot be shared-cached.

**Secrets and incident evidence**
- CI secret scanning detects seeded test secrets without exposing the value in logs.
- Production secrets are isolated from non-production credentials.
- Rotation/revocation is rehearsed in a safe environment; affected services recover without disclosing values.
- Unauthorized roles cannot read/export restricted incident evidence.
- Evidence access, export and change events are recorded with actor and UTC timestamp.
- Evidence provenance/integrity references remain verifiable after controlled transfer or restore.
- External incident reports are sanitized and do not disclose unrelated personal data or secrets.

The exact scanner, header directives, retention values, provider behavior and test-environment configuration remain OPEN until the relevant providers and implementation are selected and verified.

## 10. Performance, load and resilience testing

### 10.1 Core Web Vitals

PRD targets:
- LCP ≤ 2.5 seconds.
- INP ≤ 200 ms.
- CLS ≤ 0.1.

Measure in representative lab and real-user conditions where available. Report sample size, device/network profile, geographic region, cache state and percentile. These are targets, not assumed achieved values.

### 10.2 Critical journeys

Measure:
- registration/sign-in;
- Discover initial load and feed pagination;
- search and filter;
- Topic/Connection/What If detail;
- content creation/review;
- community discussion/report;
- Pro checkout return/reconciliation;
- Owner dashboard and analytics;
- export generation/download.

### 10.3 Load and stress testing

Model realistic mixes of reads, writes, authentication, search, background jobs, payment webhooks and administrative reporting.

Planning assumptions such as registered-user count and concurrent-user load targets must be treated as test inputs, not guaranteed system capacity. Load tests must document:
- workload profile and ramp-up;
- concurrent users/requests;
- test data volume;
- latency percentiles;
- error and timeout rates;
- database CPU/connection/query pressure;
- worker backlog/throughput;
- provider limits;
- resource cost;
- bottlenecks and recovery behavior.

Do not run destructive/high-volume load tests against production or real provider accounts without explicit controlled approval.

### 10.4 Resilience and failure injection

Test recoverability for:
- database connection interruption;
- worker crash and expired lease;
- provider timeout/outage;
- duplicate webhook;
- partial transaction failure;
- queue backlog/DLQ;
- storage unavailable;
- cache invalidation failure;
- email delivery failure;
- backup restore and deletion reconciliation.

A test must verify both user-facing outcome and data integrity after recovery.

### 10.5 Navigation performance budgets

Under OD-06, measure the baseline first. The Owner approves evidence-based navigation budgets before G3. This Draft does not assign numeric navigation budgets.

## 11. Accessibility, responsive design and internationalization

### 11.1 Accessibility target

WCAG 2.2 AA is the PRD target. Test:
- keyboard-only navigation;
- visible focus;
- screen-reader labels and semantics;
- headings/landmarks;
- form labels and error associations;
- color contrast;
- accessible dialogs/menus;
- reduced motion;
- zoom and text resizing;
- status announcements;
- accessible alternatives for graph visualization and complex diagrams.

### 11.2 Responsive behavior

Test desktop, laptop, tablet and mobile viewport classes. Verify navigation, content layout, forms, tables, charts, media, modals and administrative workflows without loss of essential functionality.

### 11.3 Internationalization

Test Unicode input/output, English-first content, locale-aware dates/numbers, selected timezone display, UTC persistence and long text expansion. User-visible dates must not change the authoritative financial/security timestamp.

## 12. SEO and public rendering tests

Public content pages should be tested for server rendering, unique titles, metadata, canonical URLs, Open Graph, sitemap and robots behavior. Private profiles, Owner Dashboard, private collections and sensitive information must not be indexed or exposed in public HTML/metadata.

## 13. Test architecture and evidence management

### 13.1 Test pyramid

Maintain a broad base of fast unit tests, a focused set of integration tests for database/provider/security contracts, and a smaller set of stable E2E tests for critical user journeys.

Avoid using E2E tests as the only verification of business rules.

### 13.2 Determinism

- Control clocks for date/expiry/refund tests.
- Use stable synthetic identifiers where helpful.
- Reset test state between runs.
- Mock/fake external providers in unit tests.
- Use sandbox provider environments for integration tests.
- Avoid dependence on production data or public third-party uptime.
- Record flaky tests and remediate them; do not normalize repeated reruns until green.

### 13.3 Evidence record

Each test run should capture:
- code commit/revision;
- branch/build identifier;
- environment;
- test suite and version;
- timestamp;
- result and summary;
- failure details;
- linked requirement IDs;
- artifacts/logs with secrets and personal data redacted.

Acceptance evidence must be retained in the approved project record system. Exact retention and artifact storage are governed by TDOC-10/14.

## 14. Defect management and quality policy

Defects must be categorized by severity, affected requirement, security/privacy impact, reproducibility and release impact.

Critical and High security issues block release and cannot be waived. Critical and High non-security functionality defects also block release by default; the Owner may approve a narrow, documented exception for a specific non-security defect under D4. The record must state the affected requirement, rationale, impact, compensating controls, accountable risk owner, expiry/review point and explicit Owner acceptance. This exception cannot waive a security finding, legal/provider requirement, mandatory gate evidence or a failed security acceptance criterion. Medium/Low defects require documented prioritization and Owner acceptance where they affect the approved acceptance scope.

A defect is not closed merely because a workaround exists. Closure requires a verified fix or an explicitly accepted documented exception within the D4 boundary, regression coverage where appropriate and updated requirement traceability.

## 15. Stage gates and release acceptance

### 15.1 G1 — Design Start

G1 evidence:
- approved baseline and requirements identified;
- test strategy and verification ownership drafted;
- critical risks and dependencies identified;
- M1 test scope and non-goals recorded;
- test environments/data strategy defined at design level.

G1 is not claimed as passed.

### 15.2 G2 — Development / Implementation Start

Before M1 implementation:
- M1-relevant specifications are reviewed and approved.
- Acceptance criteria are testable.
- Database/RLS/auth/security contracts are consistent.
- Test environment and synthetic-data strategy are defined.
- CI mandatory checks are agreed.
- Critical security test coverage is planned.
- External dependencies affecting M1 are validated.
- Owner explicitly authorizes G2.

Later-phase TDOCs are approved before their dependent implementation phases under OD-07.

### 15.3 G3 — Acceptance / Final Verification

G3 evidence includes:
- requirement-to-test traceability;
- passing mandatory unit/integration/E2E tests;
- RLS and authorization verification;
- security review with no unresolved Critical/High blockers;
- financial and data-integrity verification where in scope;
- performance/accessibility results;
- backup/restore evidence where required;
- defect disposition and exceptions;
- Owner-approved evidence-based navigation budgets;
- explicit Owner acceptance.

No gate is passed merely by creating this document.

### 15.4 Production release gate

Production release requires critical functionality complete, critical security issues resolved, reviewed migrations, verified backups/restoration, tested payment/refund workflows where enabled, legal/age/jurisdiction review, monitoring readiness and final Owner approval.

## 16. Acceptance criteria

- [ ] Unit, integration, E2E and acceptance levels are defined and traceable.
- [ ] Vitest, Playwright, TypeScript, ESLint, Prettier and GitHub Actions baseline is represented.
- [ ] Critical business logic has deterministic tests.
- [ ] Authentication, RBAC, account lifecycle and RLS are tested independently of UI.
- [ ] All six platform roles and permission conflicts are covered.
- [ ] Cross-user/private-data isolation is verified.
- [ ] Payment, refund, entitlement, webhook and no-auto-renewal rules are tested.
- [ ] Outbox, jobs, retries, leases and DLQ behavior are tested.
- [ ] Storage, export, deletion and cache privacy are tested.
- [ ] Consent purpose/version, refusal, withdrawal and downstream suppression are tested.
- [ ] Retention-register completeness, legal-hold scope and backup deletion reconciliation are tested.
- [ ] Browser security headers, CSP, HSTS, cookie attributes and critical integration flows are tested.
- [ ] Secret scanning, rotation/revocation and restricted incident-evidence access are tested.
- [ ] Critical user journeys and role-specific dashboards are tested.
- [ ] Security test types from PRD Section 11 are integrated into release process.
- [ ] Critical/High vulnerabilities block release.
- [ ] Performance tests report reproducible workload and measurements.
- [ ] WCAG 2.2 AA target is evaluated.
- [ ] Public SEO and private no-index boundaries are verified.
- [ ] G1/G2/G3 evidence and Owner approvals are recorded separately.
- [ ] No test pass or release approval is inferred from documentation creation.

## 17. Open decisions and dependencies

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| TEST13-01 | Exact unit/integration/E2E coverage thresholds by module. | Default adopted | No percentage target; every acceptance criterion, permission and denial has a test. | — | Closed |
| TEST13-02 | Test database/project topology and reset strategy. | Default adopted | Disposable local database rebuilt from migrations; Staging holds synthetic data only. | — | Closed |
| TEST13-03 | SAST/DAST/dependency/secret scanning tools. | Verify at build | CI must run a dependency audit and a secret scan; a failing High or Critical finding blocks. Today only the dependency audit and a browser-bundle secret check run. | Development agent | Repository secret scan runs in CI |
| TEST13-04 | Exact severity definitions and defect SLA. | Default adopted | Critical: data exposure, auth bypass or loss. High: privilege or core flow broken. Both fixed before release; security ones cannot be waived. | — | Closed |
| TEST13-05 | Performance workload profiles and load-test tooling. | Verify at build | Profiles for 500 concurrent readers and 50 writers. | Development agent | Load report before release |
| TEST13-06 | Real-user monitoring provider and privacy settings. | Default adopted | No real-user monitoring until privacy review. | — | Closed |
| TEST13-07 | Accessibility audit tooling and manual review process. | Default adopted | Automated checks plus manual keyboard, contrast and screen-reader pass. | — | Closed |
| TEST13-08 | Test evidence storage and retention. | External | Keep evidence in CI artifacts and the repository without personal data. | Qualified legal reviewer (engaged by Owner) | Retention period confirmed |
| TEST13-09 | Provider sandbox accounts and test credentials. | External | Synthetic accounts only. | Owner | Eligible provider accounts exist |
| TEST13-10 | Exact acceptance owner/reviewer for each requirement group. | Default adopted | The Owner accepts every requirement group. | — | Closed |
| TEST13-11 | Navigation measurement methodology and Owner budget approval record. | Verify at build | Median and 75th percentile navigation timing on Staging (OD-06). | Development agent then Owner | Budget approved before G3 |
| TEST13-12 | CI branch protection and mandatory check configuration. | External | Required checks are checks and end-to-end. | Owner | Branch protection enabled, or explicitly accepted as open |
| TEST13-13 | Test-data anonymization policy for any approved production-derived dataset. | Default adopted | Production data is never copied to test environments. | — | Closed |

## 18. Source traceability

| PRD source | TDOC-13 coverage |
|---|---|
| TECH-016 Testing & Quality Assurance | Sections 3–9, 13–16 |
| TECH-017 Performance, Accessibility & SEO | Sections 10–12 |
| TECH-020 Final Acceptance & Release Roadmap | Sections 15–16 |
| PRD Section 11 security testing/vulnerability disclosure | Sections 6, 9, 14–16 |
| CR-037 release/readiness conditions | Sections 15–16 |
| OD-06 performance budgets | Sections 10 and 15 |
| OD-07 phase-gated documentation | Sections 15 |
| OD-08 M1 Foundation and gates | Sections 1, 15 |

Additional sources:
- PRD Section 12 TECH-001–TECH-020.
- PRD Section 11 SECURITY-001–018.
- CR-037 and approved consistency decisions.
- TDOC-01 through TDOC-12 and TDOC-14.

---

**Document status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No test suite, CI workflow, security scan, load test, acceptance run or production release has been executed or approved by this document.

> Note (2026-12-27): the status and authorization lines above record the original draft. The header status and decision register §§16-17 govern. Development still waits for a new G2.

## 19. WIF-M1-READINESS-02 — M1 Foundation planned security test register

**Execution status:** All cases below are PLANNED / NOT RUN. This section is a test plan, not evidence of a passing implementation.

> **Status column note (2026-12-27):** "NOT RUN" records the state on 2026-12-22. Some of these cases are now exercised by tests of the pre-G2 code (reference only). Case-by-case mapping has not been done, so the column is not re-marked.

| ID | Area | Test | Expected result | Status |
|---|---|---|---|---|
| AZ-01 | Authorization | Broad DENY and narrower ALLOW both match | DENY | NOT RUN |
| AZ-02 | Authorization | Applicable DENY scope cannot be evaluated | DENY | NOT RUN |
| AZ-03 | Authorization | content.publish requested from a default role grant only | DENY | NOT RUN |
| AZ-04 | MFA | Admin attempts a sensitive action without required MFA | DENY | NOT RUN |
| AZ-05 | Authorization | Same-scope ALLOW and DENY both match | DENY | NOT RUN |
| AZ-06 | Authorization | Expired/revoked override is the only grant | DENY | NOT RUN |
| RLS-01 | RLS | anon reads any Phase-1 foundation table | No privilege / no rows | NOT RUN |
| RLS-02 | RLS | User reads another user's profile | No row | NOT RUN |
| RLS-03 | RLS | User updates own account_status | Rejected | NOT RUN |
| RLS-04 | RLS | Supabase Auth anonymous user uses a registered-only path | Rejected | NOT RUN |
| RLS-05 | RLS | Guest reads a public profile endpoint | Only allowlisted public fields | NOT RUN |
| RLS-06 | RLS | Client directly inserts/deletes RBAC, audit or job records | Rejected | NOT RUN |
| RLS-07 | Secrets | Browser bundle or client response contains a service-role/secret key | Test fails; no secret may be present | NOT RUN |
| AUTH-01 | Authentication | Registration creates a pending profile before verified activation | PENDING_VERIFICATION until trusted verification | NOT RUN |
| AUTH-02 | Authentication | Duplicate/replayed verification event | Idempotent; no duplicate profile or activation | NOT RUN |
| AUD-01 | Audit | Audit write/signing fails during privileged state change | Protected transaction rolls back | NOT RUN |
| AUD-02 | Audit | Stored event or chain link is modified | Integrity verifier detects mismatch | NOT RUN |
| FLOW-01 | Outbox | Same business event is retried or delivered twice | Idempotent processing; no duplicate effect | NOT RUN |
| FLOW-02 | Outbox | Essential security email delivery fails | Auth/account state remains correct; retry/DLQ is recorded | NOT RUN |
| CONS-01 | Consent | Optional purpose is refused | Refusal recorded; optional processing not activated | NOT RUN |
| CONS-02 | Consent | User withdraws a prior optional consent | Withdrawal event recorded; dependent suppression task queued | NOT RUN |
| CONS-03 | Consent | Policy acknowledgement is submitted | Exact policy version and timestamp recorded separately from consent | NOT RUN |

### 19.1 Test environment and synthetic-data controls

- Use isolated Development/Staging projects and synthetic accounts only.
- Include anon, Auth anonymous, permanent registered users and each of the six canonical roles.
- Include all eight account states, multiple-role combinations, overlapping scopes, expired/revoked grants and public/private/restricted resources.
- Use provider sandboxes or controlled fakes; no real user or payment data.
- Record branch/commit, environment, tool/version, UTC execution time, expected/actual result, artifacts, reviewer and defect reference for each executed test.
- No test in this register is considered passed until a reproducible result is attached to the exact revision.

### 19.2 Mandatory CI checks for M1

The agreed required check set is: dependency install from lockfile; type check; lint; unit tests; integration tests; production build; E2E tests in the appropriate isolated environment; dependency and security checks. A mandatory failed check blocks merge.

**Repository evidence status (2026-12-27):** run 52102858289 on `6d1c320` succeeded (`checks`, `end-to-end`). Not yet in CI: repository secret scan, static security analysis, documentation integrity, accessibility and migration rollback checks. Successful CI, branch protection (not verified) and hosted Supabase (not verified) are separate matters.

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**.

**END — TDOC-13 WORKING DRAFT 0.3 (BASE SPECIFICATION + M1 READINESS ADDENDUM)**

## 20. M1 fresh Development phase (2026-12-27)

This phase started on 2026-12-29 after the Owner gave a new G2 authorization at commit `ad6352c` (decision register §22; it replaces the hold in §17). Application code is written from zero against the specification; existing code is kept in history as reference and is not copied forward.

### 20.1 Sequence

| Step | Work | Exit check |
|---|---|---|
| M1-SEQ-01 | New branch from the final documentation commit with application code, migrations and tests removed | Only documentation remains; `main` untouched |
| M1-SEQ-02 | Toolchain, configuration validation, CI skeleton (TDOC-14 §19) | Both CI jobs run |
| M1-SEQ-03 | Hosted Supabase compatibility probe (M1-DEP-01) | Results recorded; blockers decided by Owner. **Hosted part DEFERRED by the Owner on 2026-12-30 (register §23); the local probe is done; the hosted probe resumes under the §23 conditions and is not passed** |
| M1-SEQ-04 | Schema, seed, RLS, triggers (TDOC-02 §18) | M1-AC-01, 02, 03 |
| M1-SEQ-05 | Audit writer and verifier (TDOC-02 §15.3) | M1-AC-04 |
| M1-SEQ-06 | Authorization policy (TDOC-03 §§11–13, 25) | M1-AC-05, 11, 12 |
| M1-SEQ-07 | Sign-up, verification, sign-in (TDOC-12 §21) | M1-AC-06 |
| M1-SEQ-08 | MFA, factor approval, Owner bootstrap, governance | M1-AC-07, 08, 13 |
| M1-SEQ-09 | Design system screens and accessibility (DESIGN_SYSTEM §17) | M1-AC-09 |
| M1-SEQ-10 | Evidence, independent review, G3 request | M1-AC-10 |

### 20.2 Acceptance criteria

| ID | Criterion (all verified by automated test unless stated) |
|---|---|
| M1-AC-01 | Catalog has exactly the 13 tables, columns, constraints and indexes of TDOC-02 §18; 57 permissions and the §18.7 grant counts |
| M1-AC-02 | RLS is enabled on 13 of 13 tables; `anon` reads 0 of them; `authenticated` reads only its own profile and updates only `username` and `display_name` |
| M1-AC-03 | Every transition not listed in the account-transition rule fails, including cancelled deletion to a different status |
| M1-AC-04 | Update, delete and truncate of audit records fail; a tampered record is detected; an audited change rolls back if its record cannot be written |
| M1-AC-05 | Every permission is tested through the single policy path for each of the 8 account statuses; unknown codes deny |
| M1-AC-06 | Sign-up, confirmation and sign-in pass end to end; responses do not reveal registration; a 14-character password is refused and 15 is accepted |
| M1-AC-07 | Owner and Admin have no staff permission without an approved factor on the current `aal2` session |
| M1-AC-08 | Bootstrap succeeds once; each refusal code in TDOC-02 §18.6 has a test |
| M1-AC-09 | All M1 pages work by keyboard with visible focus, have no serious automated accessibility violation, and pass a recorded manual WCAG 2.2 AA review |
| M1-AC-10 | All TDOC-13 §19.2 checks pass on the reviewed commit; no unresolved security defect |
| M1-AC-11 | `CONTENT_EDITOR` holds neither `content.review` nor `content.publish` without an explicit scoped grant (D2) |
| M1-AC-12 | An override scope that cannot be validated is denied. An ordinary DENY does not block an Owner meeting TDOC-03 A.8.1, and does block when any one A.8.1 condition fails |
| M1-AC-13 | Each TDOC-09 M1 security event commits change, audit and outbox row together; a failed delivery leaves the change in place, retries, dead-letters and audits; replay sends no second notification |

### 20.3 Definition of Done

A step is done when its exit check passes in CI, its requirement IDs are traced to tests, any departure from the specification is recorded in the decision register and the affected document, and no secret is committed. M1 is done when M1-AC-01 to 13 pass and the Owner accepts G3. Merge and deployment need separate authorization.

---

## 21. Acceptance coverage for register §21 (later phases, not run)

Feature criteria: TDOC-04 §19.5, TDOC-07 §23.4, TDOC-08 §21.1, TDOC-11 §24.1. Also: every report transition not in TDOC-07 §10 is refused; Collection limit tests cover the day boundary (after Q1), month and year ends, daylight saving, concurrency, retries, deletion (after Q3) and Pro expiry. Release evidence for each requirement includes status, criteria, results, security review, known limitations and Owner approval (COMM-015).
