# WHAT IF LAB — Project Documentation

This repository contains the controlled product and technical documentation for WHAT IF LAB.

> **Documentation status:** The presence of a document in this repository does not mean it is approved. Draft, open, proposed, and undecided items remain subject to review and Owner approval.

## Repository structure

| Directory | Contents |
|---|---|
| `docs/PRD/` | Product Requirements Documents, Sections 01–12 |
| `docs/CONSISTENCY_REVIEW/` | Product consistency review and technical cross-review records |
| `docs/TECHNICAL_READINESS/` | Repository migration, documentation integrity, M1 decisions, TDOC inventory reconciliation, readiness procedures, and Claude audit handoff |
| `docs/TECHNICAL_DOCUMENTATION/` | Working technical specification drafts; presence does not imply approval |

## Product Requirements

The PRD is organized into twelve sections:

1. Product Vision and Scope
2. Authentication and User Accounts
3. User Roles and Permissions
4. Discover and Content System
5. Connections and What If
6. Community and Moderation
7. User Profiles and Collections
8. Search, Recommendations and Notifications
9. Subscription, Billing and Refunds
10. Owner Control Center and Analytics
11. Security, Privacy and Legal Requirements
12. Technical Architecture and Acceptance Criteria

See [docs/PRD](docs/PRD/).

## Consistency Reviews

- [CR-037 — Final Cross-Check Report](docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md)

Technical cross-reviews CR-040–052 are planned/drafted separately and must not be considered closed or approved unless their individual records are present and explicitly approved.

## Technical Readiness

- [TR-003 — Documentation Migration and GitHub Organization Plan](docs/TECHNICAL_READINESS/TR-003_DOCUMENTATION_MIGRATION_GITHUB_ORGANIZATION_PLAN.md)
- [TR-004 — Documentation Integrity and Cross-Reference Audit](docs/TECHNICAL_READINESS/TR-004_DOCUMENTATION_INTEGRITY_AND_CROSS_REFERENCE_AUDIT.md)
- [TR-005 — Documentation Integrity Audit Execution Checklist](docs/TECHNICAL_READINESS/TR-005_DOCUMENTATION_INTEGRITY_AUDIT_EXECUTION_CHECKLIST.md)
- [Claude M0 — Read-Only Audit Handoff Prompt](docs/TECHNICAL_READINESS/CLAUDE_M0_READ_ONLY_AUDIT_HANDOFF.md)
- [M1 Preparation — Owner Decision Register](docs/TECHNICAL_READINESS/M1_PREPARATION_DECISION_REGISTER.md)
- [M1 TDOC Inventory and Numbering Reconciliation](docs/TECHNICAL_READINESS/M1_TDOC_INVENTORY_RECONCILIATION.md)

The Claude prompt authorizes repository inspection and reporting only. It does not authorize code changes, implementation, deployment, or production actions.

These documents define procedures and checklists. They do not claim that the full migration or repository-wide audit has been completed.


## Implementation Planning

The eight implementation-planning documents are available under [docs/IMPLEMENTATION_PLANNING](docs/IMPLEMENTATION_PLANNING/):

- [IP-001 — MVP Scope & Feature Breakdown](docs/IMPLEMENTATION_PLANNING/IP-001_MVP_SCOPE_FEATURE_BREAKDOWN.md)
- [IP-002 — Dependency Map & Implementation Order](docs/IMPLEMENTATION_PLANNING/IP-002_DEPENDENCY_MAP_IMPLEMENTATION_ORDER.md)
- [IP-003 — Implementation Roadmap](docs/IMPLEMENTATION_PLANNING/IP-003_IMPLEMENTATION_ROADMAP.md)
- [IP-004 — Release Plan](docs/IMPLEMENTATION_PLANNING/IP-004_RELEASE_PLAN.md)
- [IP-005 — Team Responsibilities & Ownership](docs/IMPLEMENTATION_PLANNING/IP-005_TEAM_RESPONSIBILITIES_OWNERSHIP.md)
- [IP-006 — GitHub Projects & Issues Structure](docs/IMPLEMENTATION_PLANNING/IP-006_GITHUB_PROJECTS_ISSUES_STRUCTURE.md)
- [IP-007 — Definition of Done & Quality Gates](docs/IMPLEMENTATION_PLANNING/IP-007_DEFINITION_OF_DONE_QUALITY_GATES.md)
- [IP-008 — Development Handoff Package](docs/IMPLEMENTATION_PLANNING/IP-008_DEVELOPMENT_HANDOFF_PACKAGE.md)

All eight are Working Draft 0.1 and require final Owner review. IP-008 is **NOT HANDED OFF**; its presence is not an implementation authorization or stage-gate approval.

## Current Repository Scope

The currently verified working branch contains the twelve PRD files, CR-037, the TR/Claude readiness records, the M1 Owner Decision Register, the TDOC inventory reconciliation, all eight implementation-planning Drafts (IP-001–IP-008), all fourteen canonical technical-documentation Drafts (TDOC-01–TDOC-14), and the two supplementary Drafts.

The canonical technical specifications are tracked in [docs/TECHNICAL_DOCUMENTATION](docs/TECHNICAL_DOCUMENTATION/). The supplementary documents are [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md) and [CLAUDE_PROJECT_RULES](docs/CLAUDE_PROJECT_RULES.md). All sixteen documents remain Drafts and do not establish implementation approval. Requirement-level traceability, privacy/security source redistribution, cross-reference normalization, semantic verification and Owner approval remain outstanding.

## Governance and Approval

- Drafting is not approval.
- A proposed architecture is not an implemented architecture.
- An unresolved cross-review is not a closed issue.
- A read-only audit is not authorization to implement.
- A development handoff must be based on verified repository contents and explicit Owner authorization.
- Production readiness must be supported by implementation and test evidence.

## Repository

GitHub: https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION

## Canonical Technical Documentation

The 14 canonical TDOC paths are listed in [M1 TDOC Inventory and Numbering Reconciliation §59](docs/TECHNICAL_READINESS/M1_TDOC_INVENTORY_RECONCILIATION.md). Nine earlier subject drafts remain preserved as source history; their overlapping numeric filename prefixes do not make them canonical. New links and handoff references must use the canonical paths in that inventory.

The M1 Owner Decision Register records OD-01–OD-08, D1–D5, O-01 and the standing Owner authorization. Routine/recommended decisions within the approved M1 Foundation scope may proceed without repeated per-item confirmation. This does not waive technical gate evidence or authorize production deployment, spending, legal commitments, publishing, real-user data deletion, merging to `main`, production provider/account setting changes or implementation outside M1.

The current feature-to-permission crosswalk is in [TDOC-03 §25](docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md). Missing permission identifiers are explicitly marked; unknown or unmapped operations fail closed.

**Current gate:** G2 **NOT AUTHORIZED**. The Owner's 2026-12-27 G2 (register §16) was put on hold the same day (register §17); a new explicit Owner G2 is required ([authorization package §6](docs/TECHNICAL_READINESS/M1_G2_AUTHORIZATION_PACKAGE.md)). G3 NOT PASSED. The presence of canonical documents and approved specification-level decisions does not mean runtime controls, CI, provider configuration, tests or legal/privacy reviews have been completed.

## Application (M1 Foundation)

Implementation started on this branch on the Owner's instruction of 2026-12-23 (see the M1 Owner Decision Register §10). That code predates G2. The Owner's G2 of 2026-12-27 was put on hold (register §17); the code is reference only until a new G2 is given (TDOC-13 §20).

    nvm use && npm ci
    npx supabase start          # needs Docker
    cp .env.example .env.local  # paste the anon key from `npx supabase status`
    npm run dev

Set `site_url` in `supabase/config.toml` to your app's URL so email links open the right port.

| Check | Command | Needs |
|---|---|---|
| Format, lint, types | `npm run format:check && npm run lint && npm run typecheck` | nothing |
| Unit tests | `npm test` | nothing |
| Schema and RLS tests | `npm run test:db` | PostgreSQL 16+ superuser in `TEST_DATABASE_URL`; creates and drops `wil_m1_test` |
| Browser tests | `npm run build && npm run test:e2e` | Chromium; set `E2E_SUPABASE=1` with `SUPABASE_URL` and `SUPABASE_ANON_KEY` for the auth flow |

### Audit chain

Set the three `AUDIT_*` variables from `.env.example`, then enable the writer login once per local database
(`alter role wil_audit_writer login password '...';`). Guarantees, limitations and key rotation:
[M1 audit writer record](docs/TECHNICAL_READINESS/M1_AUDIT_WRITER_IMPLEMENTATION.md).

### Owner, roles and two-step verification

See [the governance and MFA record](docs/TECHNICAL_READINESS/M1_GOVERNANCE_MFA_IMPLEMENTATION.md) for the bootstrap procedure, the rules and the limitations. Local Supabase needs CLI 3.8.0 or later.

## Current gate (2026-12-27)

M1 documentation is being finalized. New Development is **not authorized** until the Owner gives a new G2 (decision register §17). This supersedes earlier gate statements above, which are kept as history.

M1 build references: TDOC-02 §18 (schema), TDOC-12 §21 (interfaces), TDOC-13 §20 (sequence and acceptance), TDOC-14 §19 (configuration), DESIGN_SYSTEM §17 (tokens).

## Current status (2026-12-27)

The documentation baseline is complete with external and build-time items listed in each document. New Development is not authorized; see `docs/IMPLEMENTATION_PLANNING/IP-008_DEVELOPMENT_HANDOFF_PACKAGE.md`.
