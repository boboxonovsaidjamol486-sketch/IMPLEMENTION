# IP-003 — Implementation Roadmap

**Project:** WHAT IF LAB  
**Document ID:** IP-003  
**Version:** Working Draft 0.2  
**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; OD-01–OD-08; IP-001; IP-002; TDOC-01–14

---

## 1. Roadmap principles

- Roadmap phases are dependency- and evidence-driven, not date-driven.
- No calendar dates, sprint lengths or velocity assumptions are invented here.
- M1 is Foundation only (OD-08). Product MVP work follows the relevant specification approvals.
- OD-07 requires M1-relevant specifications approved before G2 and later TDOCs approved before their dependent implementation phases.
- No implementation starts before explicit Owner G2 authorization.
- A milestone is complete only when its exit evidence is recorded and reviewed.
- Scope changes require Owner decision and updates to IP-001/IP-002 and affected specifications.

## 2. Roadmap at a glance

| Milestone | Workstream | Main outputs | Exit evidence |
|---|---|---|---|
| M0 | Governance and baseline | CR-037 baseline, Owner decisions, IP-001/IP-002, source/TDOC reconciliation | Traceable scope and dependency baseline |
| M1-A | Foundation design readiness | TDOC-01/02/03, Security and Privacy registers, Design System | M1 specifications reviewed; G1 evidence |
| M1-B | Foundation implementation | Architecture skeleton, database foundation, identity/auth, security controls, design foundation | Reproducible tests and implementation evidence |
| M1-C | Foundation acceptance | Cross-module tests, RLS/auth tests, browser/security verification, performance baseline | G3 evidence and Owner acceptance |
| M2 | Core content and discovery | Content model, editorial workflow, seed library, Discover, Topics/Connections/What If | End-to-end discovery and editorial acceptance |
| M3 | Personal knowledge and community | Profiles, collections, community contributions, discussions, moderation and appeals | Privacy, safety and moderation acceptance |
| M4 | Search, notifications and monetization | Search, notifications/jobs, Basic/Pro billing and Owner operations | Provider, financial-integrity and operational evidence |
| M5 | MVP stabilization and release | Security, accessibility, performance, recovery, monitoring and release checks | Final release evidence and Owner decision |

M2–M5 labels are planning identifiers, not approved calendar milestones or commitments.

## 3. Milestone detail

### M0 — Governance and planning baseline
**Prerequisites:** CR-037 and Owner decisions OD-01–OD-08.

Deliverables:
- IP-001 MVP scope and feature breakdown.
- IP-002 dependency map and implementation order.
- IP-003 roadmap.
- IP-004 release plan.
- IP-005 responsibility/ownership matrix.
- IP-006 GitHub planning structure.
- IP-007 Definition of Done and quality gates.
- Reconciled canonical TDOC inventory and source traceability.

Exit:
- Scope, dependencies, release strategy, ownership, repository workflow and quality gates are internally consistent.
- Drafts are explicitly distinguished from Owner-approved decisions.

### M1 — Foundation
**Scope:** Architecture, Database, Authentication, Security, Design System only.

Deliverables:
- Approved M1 specifications and cross-document contracts.
- Environment and synthetic-data strategy.
- Reviewed database migration plan.
- Server-side authorization/RLS plan and verification cases.
- Security control/evidence plan.
- Design System baseline.
- CI mandatory checks and test strategy.

Gates:
- G1 Design Start: baseline, test strategy, critical risks/dependencies, M1 scope and environment/data strategy documented.
- G2 Development/Implementation Start: M1 specifications approved, acceptance criteria testable, database/auth/security consistent, CI and test plans agreed, external dependencies validated, explicit Owner authorization.
- G3 Acceptance/Final Verification: requirement-to-test traceability, passing mandatory tests, RLS/auth verification, security review, performance/accessibility evidence, defects dispositioned, navigation budgets approved from measured baseline, explicit Owner acceptance.

No gate is passed by document creation alone.

### M2 — Core content and discovery
Deliverables:
- Shared content identity, type/origin, immutable versions and provenance.
- Editorial states, review, approval, publishing, correction and archive.
- Initial 200–300 manually curated content entries as a launch content target.
- Discover feed with editorial-first mixed discovery.
- Topic, Connection and What If read journeys.
- Basic search integration sufficient for core content discovery; this is the first usable search slice, not the complete global search/filter capability.

Exit:
- Users can discover and explore content end-to-end.
- Content attribution, sources, visibility and editorial status are correct.
- Human editorial authority is preserved.

### M3 — Personal knowledge and community
Deliverables:
- User profiles, privacy controls and platform-defined avatars.
- Collections with public/private access boundaries.
- Community submissions and content-centered discussions.
- Reporting, moderation, restrictions and appeals.
- Notification events for relevant user journeys.

Exit:
- Cross-user isolation is verified.
- Moderation and appeal paths are testable.
- No user-uploaded avatar images, stickers or general community media upload is introduced without a formal scope change.

### M4 — Search, notifications, billing and operations
Deliverables:
- Complete the global search and basic-filter capability beyond the basic discovery search slice delivered in M2.
- Idempotent notification/background-job workflows.
- Basic/Pro entitlement and manual purchase flows.
- Expiry, downgrade, refund and reconciliation behavior.
- Owner/Admin/Moderator/Content Editor operational dashboards within their permission scopes.
- Feedback and Support intake/tracking workflows and their authorized operational ownership, as defined by the approved PRD and relevant specifications.

Exit:
- Payment provider eligibility and legal review are complete before activation.
- No auto-renewal or automatic recurring charge exists.
- Billing state, webhook processing and financial records pass integration/reconciliation tests.
- Sensitive Owner finance/security permissions are verified.

### M5 — Stabilization and release
Deliverables:
- Security and privacy verification.
- Accessibility and responsive testing.
- Performance baseline and Owner-approved budgets.
- Backup/restore and incident-response exercises.
- Monitoring, alert routing and operational runbooks.
- Release notes, rollback plan and final acceptance package.

Exit:
- No unresolved Critical/High security blocker.
- Required tests and recovery evidence pass.
- All exceptions are scoped, attributable and time-bounded where permitted.
- Owner explicitly accepts the release.

## 4. Scheduling model

Dates must be added only after IP-005 staffing/capacity and IP-002 dependency readiness are validated. The roadmap intentionally uses milestone completion criteria rather than fabricated dates.

Before scheduling a milestone, record:
- accountable owner role;
- available contributors and realistic capacity;
- upstream milestone completion;
- external-provider/legal dependencies;
- test and review effort;
- acceptance evidence and approver.

## 5. Roadmap change control

A milestone may be resequenced only after dependency impact is reviewed. Scope reductions must preserve security, privacy, accessibility and data-integrity requirements. Any change affecting M1 or G1/G2/G3 requires an updated decision record and explicit Owner approval.

## 6. Traceability

- IP-001: MVP scope and exclusions.
- IP-002: dependency graph and implementation order.
- IP-004: release/version and launch strategy.
- IP-005: accountability and capacity.
- IP-007: Definition of Done and gate evidence.
- TDOC-13: testing and acceptance.
- TDOC-14: deployment, backup, recovery and operations.
- OD-06: measured navigation baseline and Owner-approved budgets before G3.
- OD-07/OD-08: phase-gated documentation and M1 boundary.

## 7. Status

Working Draft 0.1 — Owner review required. No schedule dates, implementation authorization, stage-gate passage, production deployment or release approval is established by this document.

**END — IP-003 WORKING DRAFT 0.2**