# IP-001 — MVP Scope & Feature Breakdown

**Project:** WHAT IF LAB  
**Document ID:** IP-001  
**Version:** Working Draft 0.2  
**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037 approved PRD baseline; M1 Owner Decision Register OD-01–OD-08; canonical TDOC-01–TDOC-14 (all currently Draft)  
**Purpose:** Define a traceable, phase-aware MVP scope without implying implementation approval.

---

## 1. Scope authority and interpretation

This document translates the product baseline into a feature-level delivery scope. It does not replace the PRD, change CR-037, approve any TDOC, pass a stage gate, or authorize implementation.

Where older PRD section headers retain stale Draft/Pending labels, OD-01 records that CR-037 is the controlling approved baseline. This document must not silently alter source PRD content.

The platform is an international, English-first multidisciplinary discovery and community product. Its central product loop is:

**Discover an idea → explore its context → follow a meaningful connection or What If → save/organize knowledge → contribute or discuss → return to discover more.**

MVP scope is divided into:
- **M1 Foundation:** architecture, database, authentication, security and design system only (OD-08).
- **MVP product delivery:** the user-facing capabilities required to deliver the first coherent product after their dependencies and specifications are approved.
- **Post-MVP expansion:** advanced capabilities that are not required to validate the core product loop.

M1 is not synonymous with the entire MVP. No M1 or later implementation is authorized by this planning draft.

## 2. Product invariants

The following are scope constraints, not optional implementation suggestions:

1. The product is multidisciplinary; it must not be limited to science, physics or game development.
2. Discover is the primary entry point and must support cross-disciplinary discovery.
3. Editorial/Lab-original content receives deliberate prominence while the feed retains a mix of relevant community content.
4. The initial editorial seed library is planned at approximately 200–300 manually curated topics/content entries. AI must not replace editorial ownership or publish unsupported content autonomously.
5. The canonical stored content types are `TOPIC`, `CONNECTION` and `WHAT_IF`; content origin is separate (`LAB_ORIGINAL`, `COMMUNITY`) (OD-02).
6. “Unexpected Connections” is a discovery/UI grouping for qualifying `CONNECTION` records, not a fourth database content type (OD-02).
7. Account state uses the canonical `account_status` enum in TDOC-03; restoration is an audited transition (OD-03).
8. The initial architecture is a modular monolith. Microservices, a separate graph database and distributed search infrastructure are not MVP prerequisites unless measured requirements later justify them.
9. Community media uploads are excluded from the initial product scope. Avatars use the platform-defined illustration library; no user-uploaded avatar images or stickers.
10. Basic and Pro must not use automatic renewal or automatic recurring charges. Every new Pro purchase is explicitly initiated by the user.
11. Security, privacy, accessibility and moderation are cross-cutting release requirements, not optional polish.
12. Owner retains final authority over product scope, permissions, finance and release decisions.

## 3. MVP capability map

The following is the proposed first coherent product scope. Detailed acceptance criteria and technical contracts remain owned by the relevant PRD sections and canonical TDOCs.

| Capability | MVP scope | Primary owner |
|---|---|---|
| Identity and accounts | Email registration/verification, sign-in, Google OAuth where validated, password recovery, session/account lifecycle and profile bootstrap | TDOC-03 |
| Roles and permissions | Owner, Admin, Moderator, Content Editor, Registered User and Guest; server-side authorization and least privilege | TDOC-03 |
| Discover | Editorial-first mixed discovery feed, content cards, categories/tags, content detail and navigation between related items | TDOC-04/05/08 |
| Topics | Read and explore structured topic content, sources, key takeaways and related concepts | TDOC-05 |
| Connections | Explore meaningful relationships between concepts, with explanation and provenance | TDOC-05 |
| What If | Structured hypothetical scenarios that distinguish facts, assumptions, hypotheses and speculation | TDOC-05 |
| Editorial operations | Draft, review, approve, publish, schedule where supported, correct, unpublish and archive Lab content | TDOC-04 |
| Community contributions | User-created Topics/Connections/What If submissions within defined limits and moderation/editorial controls | TDOC-04/05/07 |
| Discussions | Content-centered comments, replies, reactions, reports, moderation decisions and appeals within the approved MVP safety scope | TDOC-07 |
| Profiles | Public/private profile boundaries, interests, platform-defined avatars and creator attribution | TDOC-03/07/11 |
| Collections | Create, organize and manage personal collections with explicit public/private visibility and access control | TDOC-02/03; later module TDOC-08/10 |
| Search | PostgreSQL-first search across public/authorized content, with basic filters and privacy-safe results | TDOC-08/12 |
| Notifications | Essential account, content, community and billing notifications through an idempotent background-job pattern | TDOC-09 |
| Basic/Pro access | Basic and Pro entitlements, manual purchase/renewal, expiry and downgrade behavior; no auto-renewal | TDOC-06 |
| Billing operations | Payment verification, receipts/history, refunds, discount/gift grants and reconciliation controls as provider/legal eligibility permits | TDOC-06/09/12 |
| Owner operations | Role-scoped operational dashboards for users, content, moderation, billing/finance, audit and platform health | TDOC-11 |\n| Feedback and Support | User feedback/support intake and operational tracking within the approved PRD scope; detailed workflow and permissions must be specified before implementation | TDOC-11/12; TDOC-09 where notifications are required |
| Security and privacy | RLS, server-side authorization, MFA for privileged roles, audit, retention, consent, abuse protection, incident readiness and secure deployment | TDOC-01/02/03/10/12/13/14 |
| Design system | Responsive accessible UI, approved typography, tokens, component rules and illustration direction | DESIGN_SYSTEM |

### 3.1 Content supply and editorial launch baseline

- Prepare an initial curated library of approximately 200–300 high-quality entries.
- Ensure the seed library spans multiple disciplines and does not over-concentrate on one subject pair.
- Each published item must have a clear type, origin, author/editorial attribution, source/provenance and publication status.
- Lab Originals require editorial review and fact-checking before publication.
- Community-originated material must remain visibly distinguishable from Lab Originals.
- AI-assisted workflows, if introduced later, must preserve human editorial authority, provenance and review.

### 3.2 Initial access model

- Basic: free access with the quotas and capabilities defined by the approved billing baseline.
- Pro: proposed $4.99 monthly access period, manually purchased and not automatically renewed.
- Exact purchase, entitlement, expiry, refund and reconciliation behavior is governed by TDOC-06.
- Payment-provider eligibility, merchant-of-record arrangements, payout availability and legal/tax obligations remain external validation dependencies; no provider is selected or approved by this document.

## 4. M1 Foundation boundary

M1 is restricted to the following five foundation domains:

1. **Architecture:** modular monolith boundaries, layers, integration contracts, environments and infrastructure topology.
2. **Database:** foundational logical model, identity/content/audit/event contracts, data integrity and migration governance.
3. **Authentication:** identity/profile boundary, account lifecycle, role/permission model, session controls and RLS semantics.
4. **Security:** threat model, secure defaults, browser/edge controls, secret handling, audit/incident contracts and verification strategy.
5. **Design System:** visual tokens, typography, component foundations, responsive behavior and accessibility rules.

M1 does not implement the full Discover experience, community, billing, search/recommendations or Owner dashboards. Those product modules may be specified and planned, but their implementation must follow OD-07 phase-gated approval.

## 5. Proposed release grouping

The following sequence is a planning proposal to be refined by IP-002 (dependencies) and IP-003 (roadmap).

| Release group | Included capability groups | Exit intent |
|---|---|---|
| Foundation / M1 | Architecture, database, authentication, security, design system | G1/G2/G3 evidence for the foundation; no gate is presumed passed |
| Core discovery | Seed content, Topics, Connections, What If reading, Discover feed, taxonomy and editorial publishing | Users can reliably discover and explore high-quality content |
| Identity and personal library | Profiles, interests, platform avatars, collections and privacy settings | Users can establish an identity and organize knowledge |
| Community | Submissions, content-centered discussions, reactions, reports, moderation and appeals | Safe, governed user participation |
| Find and return | Search, basic filters, essential notifications and discovery history | Users can find relevant content and continue exploration |
| Monetization and operations | Basic/Pro entitlements, manual payments, expiry/refunds, Owner operations and finance controls | Monetization and operations are auditable and user-controlled |
| Stabilization | Accessibility, security, performance, recovery, observability and release acceptance | Evidence-backed MVP release decision |

This is a dependency-aware planning order, not a promise that each group will be a separate public release.

## 6. Explicitly deferred or excluded from initial MVP

Unless a later Owner-approved scope change is recorded, the following are not initial MVP commitments:

- Microservices and event-streaming infrastructure such as Kafka.
- Dedicated graph database; use the approved PostgreSQL-first relationship model.
- Elasticsearch or a separate search cluster before measured need.
- AI autonomously authoring, approving or publishing canonical content.
- Unmoderated public chat or unrestricted social-network features.
- User-uploaded avatar images, user-uploaded stickers or general community media uploads.
- Automatic subscription renewal or automatic recurring charges.
- Advanced personalization/ML ranking beyond a transparent, testable initial discovery mix.
- Large-scale collaborative editing and advanced community event systems.
- Native mobile applications unless separately approved.
- Any feature requiring an unvalidated payment, legal, provider or infrastructure capability.

Deferred does not mean permanently rejected. It means excluded from the initial delivery commitment until an explicit scope decision is recorded.

## 7. Cross-cutting quality requirements

Every MVP capability must satisfy applicable requirements for:

- Server-side authorization, deny-by-default behavior and least privilege.
- PostgreSQL RLS and cross-user/private-data isolation.
- Auditability for sensitive administrative, security, billing and moderation actions.
- Privacy consent, retention, export/deletion and data-minimization requirements.
- Input validation, abuse prevention, rate limiting and secure error handling.
- Accessible keyboard interaction, focus, contrast, semantics and responsive layouts (WCAG 2.2 AA target).
- Deterministic unit/integration tests and critical E2E coverage.
- Observability, safe background-job retries, idempotency and recovery.
- Performance measurement with evidence-based budgets; numeric navigation budgets require later Owner approval under OD-06.
- Documentation, traceability and explicit Owner gate decisions.

Critical and High security findings block release. They cannot be silently waived; only evidence-based severity reclassification is permitted under the governing security policy.

## 8. Scope change control

Any proposed addition, removal or material change to MVP scope must record:

- Change ID and requestor.
- User/problem value and affected persona.
- Affected PRD requirements and TDOCs.
- Security, privacy, legal, accessibility and operational impact.
- Dependencies, cost/capacity impact and release impact.
- Alternatives considered and recommendation.
- Owner decision, date and resulting document updates.

No scope change is effective solely because it appears in an implementation prompt, issue, branch or draft.

## 9. Traceability

| Source | Scope coverage |
|---|---|
| CR-037 | Controlling approved PRD baseline and cross-module consistency constraints |
| PRD Sections 01–12 | Product vision, accounts, roles, Discover/content, Connections/What If, community, profiles/collections, search/notifications, billing, Owner operations, security/legal and technical acceptance |
| OD-01–OD-08 | Baseline authority, content model, account status, document inventory, typography, performance-budget method, phase-gated approvals and M1 boundary |
| TDOC-01–03 | Architecture, database, identity/authentication/authorization/security foundation |
| TDOC-04–08 | Editorial, content model, billing, community and search/recommendation product modules |
| TDOC-09–14 | Notifications/jobs, storage, Owner dashboard, API, testing and deployment/recovery |
| DESIGN_SYSTEM | Visual and interaction foundation |
| CLAUDE_PROJECT_RULES | Execution boundaries, source precedence, branch safety, approval and reporting rules |

## 10. Open items carried forward

The following are intentionally not decided by IP-001:

- Exact feature-by-feature MVP release acceptance criteria: IP-007.
- Dependency graph and critical path: IP-002.
- Milestone dates, sequencing and capacity assumptions: IP-003.
- Release/version policy and launch criteria: IP-004.
- Named responsibilities and coverage: IP-005.
- GitHub Projects/Issues conventions and automation: IP-006.
- Provider eligibility, final payment provider, legal/tax review and production account entitlements.
- M1 TDOC approval and G1/G2/G3 passage.
- Final Owner acceptance of this scope document.

## 11. Approval and implementation status

- Document status: Working Draft 0.1.
- Owner review: required.
- Implementation authorization: none.
- G1/G2/G3: not claimed as passed.
- No code, database migration, provider activation, deployment or production configuration is authorized by this document.

**END — IP-001 WORKING DRAFT 0.2**
