# IP-002 — Dependency Map & Implementation Order

**Project:** WHAT IF LAB  
**Document ID:** IP-002  
**Version:** Working Draft 0.1  
**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; OD-01–OD-08; canonical TDOC-01–TDOC-14; IP-001  
**Purpose:** Identify prerequisite relationships and a safe, phase-gated implementation order.

---

## 1. Governing rules

1. This is a dependency plan, not implementation authorization.
2. M1 is Foundation only: Architecture, Database, Authentication, Security and Design System (OD-08).
3. M1-relevant specifications must be reviewed and approved before G2. Later TDOCs must be approved before their dependent implementation phase (OD-07).
4. No implementation begins before explicit Owner G2 authorization.
5. A dependency may be satisfied by an approved contract, verified external capability or completed implementation evidence, as appropriate. A draft document alone does not satisfy an implementation dependency.
6. Shared contracts must be agreed before parallel module work begins. Avoid parallel changes to the same schema, permission catalog, event contract or API surface without an integration owner.
7. Critical/High security issues block release; they are not waived by schedule pressure.
8. Where a provider, legal, account-plan or staffing dependency is unresolved, record it as a blocker rather than assuming availability.

## 2. Dependency layers

| Layer | Prerequisite | Enables |
|---|---|---|
| L0 — Product authority | CR-037 baseline, Owner decisions, scope and source precedence | All downstream planning |
| L1 — Architecture foundation | TDOC-01, approved system boundaries, environment/topology and integration patterns | Database, identity, API and deployment contracts |
| L2 — Data foundation | TDOC-02 logical model, integrity, audit/outbox/job contracts and migration governance | Identity, content, billing, community and operational records |
| L3 — Identity/security foundation | TDOC-03 roles, permissions, account lifecycle, RLS semantics, MFA and server-side authorization; security controls and evidence | Every authenticated/private/privileged module |
| L4 — Design foundation | DESIGN_SYSTEM tokens, typography, accessibility and component contracts | Consistent UI implementation |
| L5 — Shared application contracts | TDOC-12 API conventions; TDOC-09 events/jobs; TDOC-10 storage/object contracts | Product module integration |
| L6 — Domain modules | TDOC-04–08 and TDOC-11 | User-facing product capabilities |
| L7 — Verification and operations | TDOC-13 test/acceptance; TDOC-14 deployment/backup/recovery; monitoring and evidence | G3 and production release assessment |

The layers are conceptual. Some design, documentation and test planning can proceed in parallel; implementation dependencies remain binding.

## 3. M1 Foundation dependency graph

```mermaid
flowchart TD
  A[CR-037 + OD-01–08 + IP-001 scope] --> B[TDOC-01 Architecture]
  B --> C[TDOC-02 Database]
  B --> D[TDOC-03 Authentication and Authorization]
  C --> D
  B --> E[Security and Privacy Control Contracts]
  C --> E
  D --> E
  B --> F[DESIGN_SYSTEM]
  F --> G[G1 Design Start evidence]
  C --> G
  D --> G
  E --> G
  G --> H[Owner G1 review]
  H --> I[M1 specification approval]
  I --> J[G2 readiness evidence]
  J --> K[Explicit Owner G2 authorization]
  K --> L[M1 Foundation implementation]
  L --> M[TDOC-13 verification + TDOC-14 operational evidence]
  M --> N[G3 acceptance evidence]
  N --> O[Explicit Owner G3 acceptance]
```

### 3.1 M1 prerequisites before G2

- Canonical TDOC-01, TDOC-02 and TDOC-03 reviewed and explicitly approved for M1 implementation.
- Security and privacy requirements mapped to controls, owners, evidence and unresolved decisions.
- Database/auth/RLS/authorization contracts internally consistent.
- Design System baseline approved for the M1 UI foundation.
- Test strategy, synthetic-data plan, environment strategy and CI mandatory checks defined.
- External dependencies affecting M1 verified or explicitly excluded from M1.
- G1 evidence recorded and reviewed.
- Owner explicitly authorizes G2.

No current document status or prior chat approval substitutes for the formal repository approval record and G2 authorization.

## 4. Domain dependency matrix

| Domain / canonical spec | Required upstream contracts | Downstream consumers / integration points | Earliest implementation phase |
|---|---|---|---|
| TDOC-04 Editorial & Content Management | TDOC-02 content identity/version records; TDOC-03 permissions/RLS; TDOC-05 content model; TDOC-12 API; TDOC-13 tests | Discover, community submissions, Owner editorial tools, notifications | After M1 foundation and TDOC-04/05 approval |
| TDOC-05 Knowledge Graph & What If | TDOC-02 schema/integrity; TDOC-03 access rules; TDOC-01 architecture; provenance and version contracts | TDOC-04 editorial, TDOC-08 search, Discover, API and collections | After M1 foundation and TDOC-05 approval |
| TDOC-06 Billing & Entitlements | TDOC-02 financial records; TDOC-03 privileged permissions; TDOC-09 jobs; TDOC-12 API/webhooks; TDOC-13 tests; provider/legal eligibility | User plan access, Owner finance dashboard, notifications, reconciliation | After provider/legal gate and TDOC-06 approval |
| TDOC-07 Community Moderation | TDOC-02 records; TDOC-03 roles/RLS; TDOC-04/05 content identity; TDOC-09 notifications; TDOC-10 evidence/storage; TDOC-12 API; TDOC-13 tests | Discussions, reports, moderation dashboards, appeals, notifications | After M1 foundation and TDOC-07 approval |
| TDOC-08 Search & Recommendations | TDOC-02 data contracts; TDOC-03 visibility rules; TDOC-04/05 published content; TDOC-12 API; TDOC-13 privacy tests | Discover, global search, collections/profile discovery | After core content contracts and TDOC-08 approval |
| TDOC-09 Notifications & Background Jobs | TDOC-02 outbox/job/idempotency contracts; TDOC-03 recipient privacy; TDOC-12 API/provider boundaries; TDOC-14 operations | Accounts, content, community, billing, moderation and Owner events | Shared infrastructure phase after foundation contracts |
| TDOC-10 Storage & Media Security | TDOC-01 infrastructure; TDOC-02 metadata; TDOC-03 object authorization; privacy/retention; TDOC-13 tests; TDOC-14 backup/recovery | Avatars/approved assets, exports, restricted evidence and future media | After M1 security/storage contracts; feature use gated by approved policy |
| TDOC-11 Admin & Team Dashboard | TDOC-03 permission catalog; TDOC-02 audit/operational records; TDOC-04/06/07 domain APIs; TDOC-12/13 | Owner, Admin, Moderator and Content Editor operational workflows | After the relevant domain APIs and role permissions are approved |
| TDOC-12 API & Integrations | TDOC-01 architecture; TDOC-02 schema; TDOC-03 authorization; domain contracts; idempotency and audit rules | All frontend and external-provider integrations | Foundation contract before dependent module implementation |
| TDOC-13 Testing & Acceptance | Requirements and contracts from all relevant TDOCs; test environment/data strategy | G1/G2/G3 evidence and release decisions | Test planning begins in M1; module suites evolve with each phase |
| TDOC-14 Deployment, Backup & Recovery | TDOC-01 topology; TDOC-02 migrations/data; TDOC-03 secrets/auth; TDOC-09 jobs; TDOC-10 storage; TDOC-13 verification | Every staging and production release | Operational design in M1; execution per environment/release gate |

## 5. Recommended implementation order

This is a dependency order, not a calendar commitment.

### Phase A — Governance and foundation readiness
1. Confirm IP-001 scope and this dependency map.
2. Complete M1 cross-document consistency and source-to-destination traceability.
3. Review and approve M1 TDOCs and supplementary Design System.
4. Record G1 evidence and Owner review.
5. Prepare G2 checklist, environments, synthetic data, CI checks and external dependency evidence.
6. Obtain explicit Owner G2 authorization.

### Phase B — M1 Foundation implementation
1. Architecture and environment skeleton.
2. Database baseline and reviewed migration process.
3. Authentication/account lifecycle and server-side authorization.
4. RLS, security controls, audit and operational evidence.
5. Design System foundation and accessible application shell.
6. Unit/integration/security verification and G3 evidence.

The exact order of parallel work within this phase must respect shared contracts and migration sequencing.

### Phase C — Core knowledge and editorial product
1. Content identity, type/origin and version contracts.
2. Editorial workflow and publication controls.
3. Topic, Connection and What If read experiences.
4. Discover feed and initial curated content library.
5. Search indexing/projection and basic filtering.
6. Verification of provenance, visibility and editorial permissions.

### Phase D — Personal and community participation
1. Profiles and privacy boundaries.
2. Collections and ownership/visibility.
3. Community submissions and content-centered discussions.
4. Reports, moderation actions, restrictions and appeals.
5. Notifications and background jobs integrated with domain events.
6. Cross-user isolation, abuse and moderation acceptance tests.

### Phase E — Billing and operational control
1. Confirm provider eligibility, legal/tax obligations, payout support and contract terms.
2. Implement payment adapter, manual purchase and verified entitlements.
3. Implement expiry, reminders, refunds, discounts/gifts and reconciliation.
4. Complete Owner finance and operational dashboards with strict role separation.
5. Run payment/webhook/idempotency and financial-integrity tests.

Billing must not be enabled merely because its specification exists. Provider/legal prerequisites and sandbox evidence must be complete.

### Phase F — Release hardening
1. Complete security/privacy/accessibility/performance tests.
2. Complete backup/restore and incident-response exercises.
3. Resolve Critical/High findings and record Medium/Low disposition.
4. Verify monitoring, support ownership and operational runbooks.
5. Complete G3 evidence and obtain explicit Owner release acceptance.

## 6. Critical path and parallel work

### 6.1 Critical path

**CR-037/Owner scope → M1 TDOC approval → G1 review → G2 evidence and Owner authorization → M1 Foundation → G3 acceptance → dependent domain approvals → integrated MVP verification → final Owner release decision.**

### 6.2 Safe parallel work

The following may proceed in parallel as documentation or isolated implementation work after relevant approvals:
- Test case design alongside each domain specification.
- Design System component documentation alongside architecture review.
- Provider/legal due diligence alongside non-billing product work.
- Search contract planning alongside content model review.
- Deployment/backup runbook preparation alongside environment design.

Parallel execution must not bypass shared schema, permission, API, event or migration review.

## 7. Blockers and dependency owners

No individual is assigned by assumption. IP-005 must define accountable roles and coverage.

| Dependency | Current disposition | Required evidence / owner record |
|---|---|---|
| M1 TDOC approval | OPEN | Owner approval record for each M1 specification |
| G1/G2/G3 | Not passed | Gate evidence and explicit Owner decisions |
| Canonical TDOC subject/path reconciliation | OPEN | Closed crosswalk and source retirement decision |
| Privacy/security semantic gaps | PARTIAL | Decisions, legal/provider evidence, operational ownership and tests |
| Payment provider eligibility | OPEN | Provider terms, country eligibility, payout and legal review |
| Cloudflare/Supabase/Vercel account entitlements | OPEN | Actual account/plan capability verification |
| Test/Staging environment and synthetic data | OPEN | Environment plan and reproducible evidence |
| Named operational roles/on-call | OPEN | IP-005 and incident-readiness register |
| CI branch protection and mandatory checks | OPEN | Repository configuration and verified checks |
| Performance budgets | OPEN | Baseline measurement and Owner approval before G3 (OD-06) |

## 8. Change control and dependency drift

Any change to a prerequisite, canonical interface, provider, schema, role/permission model or release order must:
1. Identify affected downstream domains.
2. Update the dependency matrix and relevant TDOCs.
3. Record the decision and evidence.
4. Re-run impacted tests/reviews.
5. Obtain required Owner approval before implementation proceeds.

## 9. Traceability

- CR-037: approved product baseline and readiness conditions.
- OD-01–OD-08: M1 boundary, content/account models and phase-gated documentation.
- IP-001: MVP scope and explicit exclusions.
- TDOC-01–14: canonical technical ownership.
- TDOC-13: test strategy and G1/G2/G3 evidence.
- TDOC-14: deployment, backup, recovery and release operations.
- Security Configuration Register, Privacy Data Retention Register and Security Risk & Incident Readiness Register: unresolved control/evidence dependencies.

## 10. Approval and implementation status

- Document status: Working Draft 0.1.
- Owner review: required.
- Implementation authorization: none.
- G1/G2/G3: not claimed as passed.
- No code, migration, provider activation, deployment or production configuration is authorized by this document.

**END — IP-002 WORKING DRAFT 0.1**
