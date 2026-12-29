# M1 semantic reconciliation matrix

**Task:** WIF-M1-SEMANTIC-RECONCILIATION-01\
**Date:** 2026-12-27\
**Base commit:** `6265d1a44ecde3f7d6384cbdc98e60a0103a97a6`\
**Author:** Claude, which also wrote earlier code and documents. Not an independent review. G2 is **NOT PASSED**.

## Scope

**Task 03 (Batch C):** TDOC-01, 02, 03, 13, 14, `DESIGN_SYSTEM.md` and `CLAUDE_PROJECT_RULES.md` have now been read end to end; rows affected were reclassified. This supersedes the statements below about selected-section reading for those seven documents. Rows are clause groups from PRDs and CR-037, not an inventory of every TDOC clause.

Examined against the text: PRD Sections 01, 02, 03, 11, 12 and CR-037, read in full (01 and CR-037 added by task 02). **Not examined:** PRD Sections 04–10, IP documents, and the preserved source-draft TDOCs (the privacy draft was only searched). Canonical coverage was checked by reading selected TDOC-03 sections and by text search elsewhere, not by reading all 14 TDOCs. This is therefore a partial reconciliation.

Status describes **documentation preservation only**. It says nothing about implementation, which has its own column. Rows group closely related sentences; they are not one row per sentence. Implementation claims about security headers and authentication were re-checked against the files in task 02; other "not found" entries rest on a search.

## PRD Section 02

Source: `docs/PRD/Section 02 — Authentication & User Accounts.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| AUTH-001 | Email registration, mandatory verification | TDOC-03 §5 | FULL | Yes | e2e/auth | Hosted email |
| AUTH-001 | Restricted access until verified | TDOC-03 §5.3 | FULL | Yes | unit/policy | - |
| AUTH-002 | Email sign-in, secure sessions | TDOC-03 §5.4, §9 | FULL | Yes | e2e/auth | Hosted |
| AUTH-002 | Remember Me (optional, "may") | no clause found by search | PARTIAL | No | None | Optional in source |
| AUTH-003 | Google OAuth and safe linking | TDOC-03 §6, §22 TD03-OPEN-06 | PARTIAL | No | None | Disabled by a default not individually approved |
| AUTH-004 | Single-use time-limited reset; change notice | TDOC-03 §7 | FULL | Not found in src | None | Email provider |
| AUTH-005 | Change password, sign out all, suspicious activity, rate limits | TDOC-03 §7, §9, §16.3, §19.1 | FULL | Partial: sign-out-all only after MFA recovery (mfa/actions.ts:119) | Partial | Thresholds, hosted settings |
| AUTH-006 | MFA optional for users, mandatory Owner and Admin, app and recovery codes | TDOC-03 §8 | FULL | Yes (recovery codes on local stack only) | integration/mfa, e2e | D1; hosted |
| AUTH-007 | Session list, device, activity, location, per-session end | TDOC-03 §9.1, §22 TD03-OPEN-05 | PARTIAL | No (IMP-01) | None | Deferred from M1 by a default not individually approved |
| AUTH-007 | Tokens never displayed or stored in plaintext | TDOC-03 §9.1 | FULL | Provider-held | None | Independent review |
| AUTH-008 | Update account, export data, manage security | TDOC-03 §11.1, A.9 item 01 | FULL | Export: permission only, no route | Policy only | Privacy review |
| AUTH-009 | Deletion with confirmation, 30 days, reversal | TDOC-03 §18 | FULL | Return-state rule in database only | db | Legal |
| AUTH-009 | Delete or anonymise; explain public contributions | TDOC-03 §18.1, §18.4; TDOC-02 §14 | FULL | No | None | Contribution treatment needs legal review |
| AUTH-010 | Security emails; cannot be disabled | TDOC-03 §17 | FULL | Partial: MFA add/remove notices configured (config.toml:25-33) | None | Email provider |
| S.5 | Email private; data minimisation | TDOC-03 §19.2 | FULL | Partial | db RLS | Privacy review |
| S.5 | Age and parental consent after legal review; no bypass | TDOC-03 §5.1, §19.4 | FULL | No | None | Legal |
| S.6 | Supabase Auth, server checks, secure cookies, audit, no client secrets | TDOC-01, TDOC-03 §15-16 | FULL | Yes | CI bundle check, db | Hosted |
| S.7 | Acceptance criteria 1-12 | TDOC-03 §21 | FULL | Partial | M1_REQUIREMENT_TEST_TRACEABILITY | - |

## PRD Section 03

Source: `docs/PRD/SECTION 03 — USER ROLES & PERMISSIONS.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| ROLE-001 | Owner full control, mandatory MFA | TDOC-03 §8.1, §12.2 | FULL | Yes | unit, db | - |
| ROLE-002 | Admin explicit grants only, no self-elevation, no default finance | TDOC-03 §12.2 | FULL | Yes | unit, db/governance | - |
| ROLE-003 | Moderator scope | TDOC-03 §12.2 | FULL | Seed and policy | unit | Later phase features |
| ROLE-004 | Editor scope; publish needs Owner authorisation | TDOC-03 §12.2 | FULL | Seed and policy | unit | D2 |
| ROLE-005 | Registered user capabilities | TDOC-03 §12.2 | FULL | Seed | unit | Later phases |
| ROLE-006 | Guest public read, including profiles and collections | TDOC-03 §12.2; TDOC-02 RLS table | FULL | Policy | unit | Public projection later |
| ROLE-007 | Owner-only assignment, audit, email to affected user | TDOC-03 §11.2, §16.1, §17 | FULL | Assignment and audit; email not found | db/governance | Email provider |
| ROLE-008 | Audit actor, target, previous and new, time, reason | TDOC-03 §16.1 | FULL | Yes | db/audit | - |
| ROLE-009 | Granular permissions; server and database enforcement | TDOC-03 §11, §15 | FULL | Yes | db/schema | A.9 item 08: feature TDOCs not reconciled |
| ROLE-010 | Extra verification, reason, audit, reversal | TDOC-03 §14, A.9 item 04 | PARTIAL | Database governance only | db/governance | Reversal mechanisms not found in §14 |
| ROLE-011 | Multiple roles; deny overrides; Owner protected | TDOC-03 §13 | FULL | Yes | unit/policy | CON-01, CON-02 resolved (register §19) |
| ROLE-012 | Temporary roles, expiry, early revoke, logged | TDOC-03 §13.4; TDOC-02 | FULL | Schema and policy | Partial | - |
| S.7 | Initial team; no shared Owner credentials | TDOC-03 §10.1 | FULL | Operational | None | Operational |
| S.8-9 | Tamper-resistant audit, automatic expiry, conflict tests | TDOC-02, TDOC-03 §15-16, §21 | FULL | Yes | db/audit | Independent review |

## PRD Section 11

Source: `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| 11.001 | Layered architecture, threat coverage, severity | Supplementary security reference; TDOC-01 | PARTIAL | Partial | Partial | Per-feature threat assessment |
| 11.001 | Critical or High block release | TDOC-13 §9 | FULL | Process | None | - |
| 11.002 | Auth, MFA, sessions, re-verification | TDOC-03 §5-9, §14 | FULL | Partial | Partial | D1 supersedes "privileged Admin" |
| 11.003 | RBAC, deny rules, Owner protection, RLS, server keys | TDOC-03 §13, §15; TDOC-02 | FULL | Yes | db, unit | CON-01 |
| 11.003 | Isolate collections, billing, moderation, support records | Feature TDOCs (not read) | PARTIAL | No | None | Later phases |
| 11.004 | Four data classes; minimisation; need-to-know | Supplementary security reference; TDOC-03 §13.5 | PARTIAL | Partial | None | GAP-02 |
| 11.005 | Data-processing registry, purposes, legal basis, processors | TDOC-02 §14; privacy register | FULL | No | None | Durations and lawful basis need legal review |
| 11.005 | Separate marketing consent; withdrawal | TDOC-03 §19.4; TDOC-02 | FULL | No | None | Legal |
| 11.006 | Age, parental consent, minor safety, jurisdiction review | TDOC-03 §5.1, §19.4 | PARTIAL | No | None | Legal; minor-safety list not traced |
| 11.007 | Separate retention rule per data category | TDOC-02 §14; TDOC-02 §18.9 | FULL | No | None | Periods need legal review |
| 11.007 | 30-day deletion | TDOC-03 §18 | FULL | Partial | db | Legal |
| 11.007 | Export and import with preview, validation, duplicates | TDOC-10 §(import limits only); privacy draft | PARTIAL | No | None | GAP-01 |
| 11.007 | Deletion across backups, caches, processors | TDOC-13 §9.5; TDOC-14 §11.7; TDOC-03 §18.4 | FULL | No | None | No implementation |
| 11.008 | TLS, encryption, secrets, environment separation, rotation, scanning | TDOC-14; supplementary reference | FULL | Partial; no secret scan in CI | Bundle check | Hosted |
| 11.009 | Input, API, XSS, CSRF, SSRF, redirects | TDOC-01, TDOC-12, TDOC-13 | FULL | Partial | Partial | Independent review |
| 11.009 | CSP, security headers, clickjacking protection | TDOC-01; TDOC-13 §9.5 | FULL | Yes: CSP with frame-ancestors (src/proxy.ts:9-20) | e2e/public.spec.ts:3-10 | IMP-06 |
| 11.010 | Infrastructure, backups, DR, RPO and RTO | TDOC-14 | FULL | No | None | Providers |
| 11.011 | Monitoring, incident lifecycle | TDOC-14; supplementary reference | FULL | Log alert only | None | Operational |
| 11.011 | Owner Security Incidents module fields and statuses | TDOC-01 §13.4; TDOC-14 §13.4; TDOC-11 not read | PARTIAL | No | None | Dashboard statuses not traced |
| 11.012 | Provider review, transfers, registry, exit plan | Supplementary reference; privacy draft | PARTIAL | No | None | Legal; GAP-01 |
| 11.013 | Seven policies; policy manager | LEGAL_POLICY_READINESS_REGISTER | PARTIAL | No | None | Legal; canonical owner not traced |
| 11.014 | Cookie categories, consent manager and records | TDOC-03 §19.4; TDOC-02 | FULL | No | None | Legal |
| 11.015 | Copyright report and takedown | TDOC-07 §13.5 (read, RECON-03) | FULL | No | None | D3; legal parameters external |
| 11.016 | Test types including SAST and DAST | TDOC-13 §9 | FULL | Partial; no SAST or DAST in CI | None | Tooling |
| 11.016 | Security Contact and disclosure process | TDOC-13 §9.3; supplementary reference | FULL | No | None | Channel not set up |
| 11.017 | Admin MFA, re-auth, audit coverage and protection | TDOC-03 §14-16; TDOC-02 | FULL | Yes for M1 actions | db/audit | Independent review |
| 11.018 | Release acceptance gate | TDOC-13, TDOC-14 | FULL | No | None | G3 and release |

## PRD Section 12

Source: `docs/PRD/SECTION 12 — TECHNICAL ARCHITECTURE & ACCEPTANCE CRITERIA.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| TECH-001 | Modular monolith, layers, modules | TDOC-01 | FULL | Yes | CI | - |
| TECH-002 | Approved stack and engineering standards | TDOC-01 | FULL | Yes | CI | Environments not provisioned |
| TECH-003 | Frontend structure, states, routes | TDOC-01; DESIGN_SYSTEM | PARTIAL | Partial | e2e | Route list not traced |
| TECH-004 | Backend layers and server-side rules | TDOC-01 | FULL | Partial | Partial | - |
| TECH-005 | Database standards and migrations | TDOC-02 | FULL | Yes | db | Later-phase tables not assessed |
| TECH-005 | sessions table listed | TDOC-02 row S12 | FULL | Supabase Auth | - | Superseded: Auth is session authority |
| TECH-006 | Authorisation flow with account status and RLS | TDOC-03 §13, §15 | FULL | Yes | unit, db | - |
| TECH-006 | Permission example names | TDOC-03 §11 | PARTIAL | Catalogue differs | unit | Alias note added (COR-05) |
| TECH-006 | Five account states | TDOC-03 §4 | FULL | Yes | db | Superseded by OD-03 (eight) |
| TECH-007 | /api/v1, envelope, status codes | TDOC-12 §7 | FULL | health and me routes | Partial | - |
| TECH-008 | Content and discovery | TDOC-04, 05, 08 | NOT APPLICABLE | No | None | Phase 2+; not assessed |
| TECH-009 | Knowledge graph | TDOC-05 | NOT APPLICABLE | No | None | Later phase; not assessed |
| TECH-010 | Billing | TDOC-06 | NOT APPLICABLE | No | None | Later phase; not assessed |
| TECH-011 | Notifications and jobs | TDOC-09 | NOT APPLICABLE | No product features | None | Later phase; job tables are Foundation |
| TECH-012 | Storage and media | TDOC-10 | NOT APPLICABLE | No | None | Later phase |
| TECH-013 | Search | TDOC-08 search | NOT APPLICABLE | No | None | Later phase |
| TECH-014 | Owner Control Center | TDOC-11 | NOT APPLICABLE | Access page only | e2e | Later phase |
| TECH-015 | Security integration; protected main branch | TDOC-01, 13, 14 | FULL | Branch not protected | None | IMP-04 |
| TECH-016 | Test levels, CI, failed checks block merge | TDOC-13 | FULL | CI yes; merge blocking no | CI | IMP-04 |
| TECH-016 | Owner exception for Critical and High bugs | TDOC-13 §9 | FULL | Process | - | D4 excludes security |
| TECH-017 | Performance, WCAG 2.2 AA, SEO, i18n | TDOC-01, TDOC-13 | PARTIAL | Not measured | None | OD-06; SEO and i18n not traced |
| TECH-018 | Environments, workflow, releases | TDOC-14 | FULL | No | None | Providers |
| TECH-019 | Monitoring, backup, recovery targets | TDOC-14 | FULL | No | None | Providers |
| TECH-020 | Release roadmap, acceptance, definition of done | TDOC-13; IP documents | PARTIAL | No | None | IPs not read |

## CR-037

Source: `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` (read in full; canonical side by section reference or search as marked)

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| CR §2 | All 12 PRD sections approved | OD-01; document headers | PARTIAL | - | - | PRD 01, 11, 12 headers still say draft or pending; superseded by this approval |
| CR-002, 004 | Age by legal review; unified 30-day deletion | TDOC-03 §18, §19.4 | FULL | Partial | db | Legal |
| CR-009, 014, 015, 028 | No auto-renewal; refund, payment and entitlement rules | TDOC-06 §4, §5.1, §8 (read in part) | FULL | No | None | Later phase |
| CR-013 | Vercel, Cloudflare, Supabase | TDOC-01, 14 | FULL | Not deployed | None | Provider accounts |
| CR-016, 023 | RBAC, server and RLS together; temporary grants | TDOC-02, TDOC-03 §13, §15 | FULL | Yes | db, unit | - |
| CR-021, 022 | One database; Auth separate from profile | TDOC-01, 02, 03 §3 | FULL | Yes | db | - |
| CR-030, 035 | Outbox, job queue, leases, retries, DLQ | TDOC-02, 09 | FULL | Tables only; no worker found by search | db/schema | - |
| CR-031 | Append-only tamper-evident audit | TDOC-02 §15 | FULL | Yes | db/audit, unit/audit | Independent review |
| CR-033 | UTC timestamps and event ordering | TDOC-02 | FULL | Yes | db | - |
| CR-036 | Backups, restore tests, targets | TDOC-14 | FULL | No | None | Providers |
| CR §4.2 | Content type, origin and quality label | TDOC-02, 04, 08 (search hits) | FULL | No | None | Phase 2 |
| CR §4.3 | Role, account status and tier independent; Pro gives no staff rights | TDOC-03 §13.2, §25.3 | FULL | Yes | unit | - |
| CR §6 | External reviews outstanding | Readiness registers | FULL | - | - | External |
| CR §7 | 14 specifications before implementation | TDOC-01 to 14 exist | PARTIAL | - | - | Existence checked, not approval or content |

## PRD Section 01

Source: `docs/PRD/01_PRODUCT_VISION_AND_SCOPE.md` (read in full; canonical side by section reference or search as marked)

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| §1 | Vision, mission, principles, audience | TDOC-01 (not traced clause by clause) | PARTIAL | - | - | Product context |
| §3.2 | Five primary navigation sections | Not traced | PARTIAL | No | None | Later phase |
| §4.1 | Initial category and subcategory list, Owner-managed | List not found in the 16 documents (text search) | MISSING | No | None | GAP-03; Phase 2 |
| §4.2, §6.1 | Four content types | TDOC-02, 04: three types plus origin | NOT APPLICABLE | No | None | Superseded by CR-037 §4.2 and OD-02 |
| §6.3-6.4 | Non-AI ranking; content actions | TDOC-08 (not read) | NOT APPLICABLE | No | None | Later phase |
| §7 | English-only MVP | TDOC-01, 13 | FULL | Yes for existing pages | None | - |
| §8.3 | No private messaging | TDOC-07 (search hits) | FULL | None built | None | Other exclusions not traced |
| §9 | Facts separated from speculation; no invented sources | Not traced | PARTIAL | No | None | Phase 2 |
| §10 | Tiers, price, no paywalled participation | TDOC-06 (not read) | NOT APPLICABLE | No | None | Later phase |
| §12 | Owner final authority | CLAUDE_PROJECT_RULES (not re-read) | PARTIAL | - | - | - |

## RECON-03 scope (2026-12-29)

Base commit `9f152cb`. This supersedes earlier “not examined” statements for PRD 04–10. PRD Sections 04–10 were read (07 and 10 in compact form). TDOC-04 was read in full; TDOC-05, 07 in most sections; TDOC-06, 08, 09, 10, 11, 12 in selected sections, their open-item tables and text searches. A row that says “not read” or “text search” is weaker evidence. Source drafts and IP documents were **not** reviewed. Reconciliation is **not complete**. Status is documentation coverage only.

## PRD Section 04

Source: `docs/PRD/04_DISCOVER_AND_CONTENT_SYSTEM.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| CONTENT-001 | Content kinds and attribution | TDOC-05 §2.3, §3.2 | FULL | No | None | Four kinds superseded by OD-02: three types plus origin |
| CONTENT-002 | Topic fields | TDOC-05 §6 | FULL | No | None | - |
| CONTENT-003 | Quality criteria, checklist, knowledge classes | TDOC-04 §5.2; TDOC-05 §8.2 | FULL | No | None | - |
| CONTENT-004 | Discover sections and user actions | TDOC-08 §8, §9 (not read in full) | PARTIAL | No | None | Sections and actions not traced one by one |
| CONTENT-005 | Non-AI ranking, inputs, fairness | TDOC-08 §7, §8, S08-05 | PARTIAL | No | None | Signal definitions and weights open |
| CONTENT-006 | Topic library, 200-300 at launch, Owner actions | TDOC-05 §6; TDOC-04 §5 | FULL | No | None | - |
| CONTENT-007 | Editorial workflow and permissions | TDOC-04 §4, §8 | FULL | No | None | D2 |
| CONTENT-008 | Three labels shown consistently | TDOC-04 §10; TDOC-05 C-07 | FULL | No | None | C-07 corrected |
| CONTENT-009 | Revisions, corrections, hide, attribution | TDOC-04 §9; TDOC-05 §5 | FULL | No | None | - |
| CONTENT-010 | Future AI workflow with human review | TDOC-04 §5.3 | FULL | No | None | Internal identification and flow added |
| CONTENT-011 | Text, images, diagrams, formulas, simple 2D | TDOC-10 §5.3; TDOC-05 §12 | PARTIAL | No | None | Formula and 2D interaction rendering not specified |
| CONTENT-012 | Related content; PostgreSQL relationships | TDOC-05 §9 | FULL | No | None | - |

## PRD Section 05

Source: `docs/PRD/SECTION 05 — CONNECTIONS & WHAT IF.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| CONNECTION-001 | Connection structure and classification rules | TDOC-05 §7 | FULL | No | None | Two endpoints in MVP (C-12) |
| CONNECTION-002 | Three discovery mechanisms, explanation of relevance | TDOC-05 §10; TDOC-08 §8 | PARTIAL | No | None | “Curated” mechanism not traced |
| CONNECTION-003 | Classification, evidence levels, sources, review | TDOC-05 §5.4, §7.2; TDOC-04 §4 | FULL | No | None | - |
| CONNECTION-004 | Creation Studio | TDOC-05 RECON-03 note | PARTIAL | No | None | Listed only; no design |
| CONNECTION-004 quota | Basic 2 per rolling 72 h; failed uses none | TDOC-06 RECON-03 list | PARTIAL | No | None | Was absent from every canonical TDOC; no enforcement design |
| CONNECTION-005 | Relationship types, map, paths | TDOC-05 §9, C-10 | PARTIAL | No | None | Path query not specified |
| CONNECTION-006 | Community improvements, attribution, rollback | TDOC-04 §6.2; TDOC-05 §5.5, §8.4 | FULL | No | None | - |
| CONNECTION-007 | Exploration modes, filters, history, journeys | TDOC-08 §10; TDOC-05 note | PARTIAL | No | None | Modes, complexity and journeys not specified |
| CONNECTION-008 | Challenges and events (MVP) | None (text search) | MISSING | No | None | GAP-04 |
| CONNECTION-009 | Quality scoring, reactions, badges, disputes | TDOC-07 §6 (reactions only) | PARTIAL | No | None | M07-19 reopened |
| CONNECTION-009A, 015 | Awards, trophies, archive | No specification; TDOC-06 §10.4 entitlement only | MISSING | No | None | GAP-04 |
| CONNECTION-010 | What If structure and categories | TDOC-05 §8 | FULL | No | None | - |
| CONNECTION-011 | Branching outcomes and comparison | TDOC-05 §8.3 | FULL | No | None | - |
| OWNER-REWARD-001 | Offers, Inbox, activation, revocation | TDOC-06 §9, §10; TDOC-11 §9 | PARTIAL | No | None | Inbox and offer lifecycle not specified |
| CONNECTION-012 | What If review and publication | TDOC-04 §4, §5.2 | FULL | No | None | - |
| CONNECTION-013 | Discussions, alternatives, showcase | TDOC-07 §5; TDOC-05 §8.4 | PARTIAL | No | None | Showcase and recognition not specified |
| CONNECTION-014 | Discovery feed, filters, weekly, controls | TDOC-08 §8-10; TDOC-09 §9.3 | PARTIAL | No | None | Not traced one by one |
| CONNECTION-016 | Unified ecosystem | TDOC-05 §3, §9 | FULL | No | None | - |
| CONNECTION-017 | Creator analytics for every creator | No specification (text search) | MISSING | No | None | GAP-04 |
| CONNECTION-018 | Sharing, embeds, SEO, citation | No specification (text search) | MISSING | No | None | GAP-04 |
| CONNECTION-019 | Reading modes, typography, WCAG 2.2 AA | DESIGN_SYSTEM §5.4, §6 | PARTIAL | No | None | Dark and Sepia values open (DS-06) |
| CONNECTION-020 | Integration and acceptance | TDOC-13 | PARTIAL | No | None | Cross-feature journey not traced |

## PRD Section 06

Source: `docs/PRD/SECTION 06 — COMMUNITY & MODERATION.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| COMM-001 | Content-centred community; no private messaging | TDOC-07 §5.1 | FULL | No | None | - |
| COMM-002 | Threads, depth 3, sorting, preview, formulas | TDOC-07 §5, M07-15 | PARTIAL | No | None | Most Relevant formula open |
| COMM-003 | Three reactions, one per user, anti-manipulation | TDOC-07 §6 | FULL | No | None | - |
| COMM-004 | Guidelines and prohibited behaviour | TDOC-07 §4 (not read) | PARTIAL | No | None | Owner editing not specified |
| COMM-005 | Targets, categories, statuses, confidentiality | TDOC-07 §9, §10 | FULL | No | None | - |
| COMM-006 | Moderation Center | TDOC-07 §11.2, §14 | FULL | No | None | - |
| COMM-007 | Progression, restrictions, record, notice | TDOC-07 §12 | FULL | No | None | - |
| COMM-008 | Appeals and independent review | TDOC-07 §13 | FULL | No | None | - |
| COMM-009 | Reputation and recognition (MVP) | TDOC-07 M07-19 | MISSING | No | None | Reopened; GAP-04 |
| COMM-010 | Spam and abuse protection, block | TDOC-07 §7, §15 | FULL | No | None | Thresholds verified at build |
| COMM-011 | Events and challenges (MVP) | TDOC-07 §17 defers to a specification that does not exist | MISSING | No | None | GAP-04 |
| COMM-012 | Community notifications and controls | TDOC-07 §17; TDOC-09 §4-8 | PARTIAL | No | None | Event-by-event trace not done |
| COMM-013 | Owner and moderator controls | TDOC-07 §14.2; TDOC-03 §12 | FULL | No | None | - |
| COMM-014 | Privacy, visibility, RLS | TDOC-07 §16; TDOC-03 §15 | FULL | No | None | Retention external |
| COMM-015 | Acceptance and release conditions | TDOC-07 §20 (not read) | PARTIAL | No | None | - |

## PRD Section 07

Source: `docs/PRD/Section 07 — User Profiles & Collections.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| PROF-001, 002, 003 | Profile fields, tabs, visibility, public URL | TDOC-02 §4.4; TDOC-03 public projection | PARTIAL | No | None | No profile specification (GAP-04) |
| PROF-004 | Editing, username rules, 30-day change, redirects | None (text search) | MISSING | No | None | M1 has format and uniqueness only |
| PROF-005 | Avatar library, Basic and Pro | DESIGN_SYSTEM §8.1; TDOC-10 | PARTIAL | No | None | Catalogue and entitlement not specified |
| PROF-006 | Interests, categories, priorities | TDOC-08 §11 | PARTIAL | No | None | Eight-category list not found |
| COLL-001 | Collections and management | TDOC-02 §4.4; TDOC-05 §3.1 | PARTIAL | No | None | No behaviour specification |
| COLL-002 | Sharing, revocable links | None (text search) | MISSING | No | None | GAP-04 |
| COLL-003 | Explore Collections | TDOC-08 §3 (resource model only) | PARTIAL | No | None | - |
| COLL-004 | Folders, bulk actions, health | None (text search) | MISSING | No | None | MVP |
| COLL-005 | Templates | None (text search) | MISSING | No | None | MVP |
| COLL-006, 007 | Activity history, personal analytics | None (text search) | MISSING | No | None | MVP |
| COLL-008 | JSON and PDF export, JSON import | TDOC-10 §9 (artifacts only) | PARTIAL | No | None | GAP-01 |
| COLL-009 | Integration | TDOC-05; TDOC-08 | PARTIAL | No | None | - |

## PRD Section 08

Source: `docs/PRD/SECTION 08 — SEARCH, RECOMMENDATIONS & NOTIFICATIONS.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| 08.001 | Global search, history, popular, typo, highlight | TDOC-08 §4, S08-03, 08, 15 | PARTIAL | No | None | History and popular gated on privacy review |
| 08.002 | Advanced filters, Basic and Pro | TDOC-08 §5 | FULL | No | None | - |
| 08.003 | Suggestions, correction, related terms | TDOC-08 §6 | FULL | No | None | - |
| 08.004 | Ranking inputs and fairness | TDOC-08 §7, S08-04, 05 | PARTIAL | No | None | S08-05 corrected; formula open |
| 08.005 | Recommendations and 60/25/15 | TDOC-08 §8 | FULL | No | None | - |
| 08.006 | Feedback, controls, reset, reasons | TDOC-08 §9 | FULL | No | None | - |
| 08.007 | History, pause, delete, 30 days Basic | TDOC-08 §10 | FULL | No | None | - |
| 08.008 | Notification Center | TDOC-09 §6 | FULL | No | None | - |
| 08.009 | Email and frequency | TDOC-09 §7, §9 | FULL | No | None | Provider external |
| 08.010 | Preferences, priorities, Quiet Hours | TDOC-09 §5, §8 | PARTIAL | No | None | Days-of-week setting not found |
| 08.011 | Weekly Discovery and archive | TDOC-09 §9.3; TDOC-04 | PARTIAL | No | None | Edition data model not specified |
| 08.012 | Templates and Owner controls | TDOC-09 §10 | FULL | No | None | - |
| 08.013 | Statuses, backoff, idempotency | TDOC-09 §11, §12 | FULL | No | None | Numbers verified at build |
| 08.014 | Interest Nodes and visual graph | TDOC-08 §11 | FULL | No | None | - |
| 08.015 | Integration acceptance | TDOC-08 §17; TDOC-09 §20 (not read) | PARTIAL | No | None | - |

## PRD Section 09

Source: `docs/PRD/SECTION 09 — SUBSCRIPTION, BILLING & REFUNDS.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| BILL-001 | Plans, price, quotas, Collection allowance | TDOC-06 §3 and RECON-03 list | PARTIAL | No | None | Basic Collection number undefined (GAP-05) |
| BILL-002 | Central entitlements, three sources | TDOC-06 §4 | FULL | No | None | - |
| BILL-003 | No automatic renewal | TDOC-06 §5.1 | FULL | No | None | - |
| BILL-004 | Provider adapter and candidates | TDOC-06 §6 (not read; names present) | PARTIAL | No | None | Provider external |
| BILL-005 | Activation, calendar month, reminders | TDOC-06 §5.3, §5.4 and list | FULL | No | None | - |
| BILL-006 | Proportional refund, nearest cent | TDOC-06 §8, BILL06-06 | FULL | No | None | Legal external |
| BILL-007 | Discounts, no stacking | TDOC-06 §9 | FULL | No | None | - |
| BILL-008 | Gifts and lifecycle | TDOC-06 §10 and list | PARTIAL | No | None | States restored; transitions not specified |
| BILL-009 | History, statuses, receipts | TDOC-06 §7 and list | PARTIAL | No | None | State mapping undefined |
| BILL-010 | Failed payments, no automatic retry | TDOC-06 §12 (not read) | PARTIAL | No | None | - |
| BILL-011 | Expiry, downgrade, statuses | TDOC-06 §11 and list | PARTIAL | No | None | Status mapping undefined |
| BILL-012 | Security and fraud | TDOC-06 §13 (not read) | PARTIAL | No | None | - |
| BILL-013, 014 | Dashboard, analytics, exports | TDOC-06 §14, §15; TDOC-11 §8 | PARTIAL | No | None | Metric definitions external |
| BILL-015 | Entities and release gates | TDOC-02 §4.6; TDOC-06 §18 | PARTIAL | No | None | No physical schema |

## PRD Section 10

Source: `docs/PRD/SECTION 10 — OWNER CONTROL CENTER & ANALYTICS.md`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| OWN-001 | Modules, global search, layouts, MFA | TDOC-11 §2, ADM-01, 03 | PARTIAL | No | None | Search field policy open |
| OWN-002 | Overview and date filters | TDOC-11 §3 | PARTIAL | No | None | Metric definitions open |
| OWN-003 | User administration and bulk | TDOC-11 §4 | FULL | No | None | - |
| OWN-004 | Content Studio | TDOC-11 §5 | FULL | No | None | - |
| OWN-005 | Moderation center, report workflow, events | TDOC-11 §6; TDOC-07 §10 | CONFLICTING | No | None | CON-03: PRD-10 and PRD-06 lifecycles differ |
| OWN-006 | Three role dashboards | TDOC-11 §7 | FULL | No | None | - |
| OWN-007 | Finance and expenses | TDOC-11 §8 | PARTIAL | No | None | Accounting external |
| OWN-008 | Inbox, offers, attachments | TDOC-11 §9, ADM-07 | PARTIAL | No | None | Attachment rules open |
| OWN-009 | Curation center | TDOC-11 §10 | FULL | No | None | - |
| OWN-010 | Support and voting | TDOC-11 §11 | PARTIAL | No | None | Voting not designed; no permission code |
| OWN-011 | Settings, flags, appearance | TDOC-11 §12 | FULL | No | None | - |
| OWN-012 | Analytics and exports | TDOC-11 §13 | PARTIAL | No | None | Definitions open |
| OWN-013 | Communications | TDOC-11 §14; TDOC-09 | PARTIAL | No | None | Campaigns not designed |
| OWN-014 | Tasks and workload | TDOC-11 §15, ADM-13 | FULL | No | None | - |
| OWN-015 | Health and incidents | TDOC-11 §16 | FULL | No | None | - |
| OWN-016 | Audit center and export | TDOC-11 §17, ADM-15 | FULL | No | None | Corrected |
| OWN-017 | Personalization | TDOC-11 §18 | FULL | No | None | - |
| OWN-018 | Integration acceptance | TDOC-11 §20 | PARTIAL | No | None | Not read in full |

## Cross-document rules (RECON-03)

Source: `register §19, §20`

| Clause | Requirement | Canonical coverage | Status | Implementation | Tests | Dependency / note |
|---|---|---|---|---|---|---|
| CON-01 | Unvalidated scope is denied | TDOC-03 A.8; notes in TDOC-04-12; M1-AC-12 | FULL | No | None | M1 overrides have no scope |
| CON-02 | Narrow Owner DENY exception | TDOC-03 A.8.1; M1-AC-12 | FULL | No | None | Code and database function disagree |
| F-07 | Security notifications through outbox, async | TDOC-09 M1 section; TDOC-03; TDOC-14; M1-AC-13 | FULL | No | None | No writer or worker; email provider external |

## Counts

Counted by script from the rows above. They cover only the sources listed.

| Source | Rows | FULL | PARTIAL | MISSING | CONFLICTING | NOT APPLICABLE |
|---|---|---|---|---|---|---|
| PRD Section 02 | 18 | 15 | 3 | 0 | 0 | 0 |
| PRD Section 03 | 14 | 13 | 1 | 0 | 0 | 0 |
| PRD Section 11 | 27 | 19 | 8 | 0 | 0 | 0 |
| PRD Section 12 | 24 | 13 | 4 | 0 | 0 | 7 |
| CR-037 | 14 | 12 | 2 | 0 | 0 | 0 |
| PRD Section 01 | 10 | 2 | 4 | 1 | 0 | 3 |
| PRD Section 04 | 12 | 9 | 3 | 0 | 0 | 0 |
| PRD Section 05 | 22 | 7 | 11 | 4 | 0 | 0 |
| PRD Section 06 | 15 | 9 | 4 | 2 | 0 | 0 |
| PRD Section 07 | 12 | 0 | 7 | 5 | 0 | 0 |
| PRD Section 08 | 15 | 10 | 5 | 0 | 0 | 0 |
| PRD Section 09 | 14 | 5 | 9 | 0 | 0 | 0 |
| PRD Section 10 | 18 | 9 | 8 | 0 | 1 | 0 |
| Cross-document rules (RECON-03) | 3 | 3 | 0 | 0 | 0 | 0 |
| Total | 218 | 126 | 69 | 12 | 1 | 10 |

## Evidence outside documentation

CI run 52106471815 on the base commit, as reported by the Owner: unit 32, integration 16, database 78, E2E 6, audit chain 23 records, 0 audit vulnerabilities, build, format, lint and typecheck passed. Hosted environment, independent security review and legal or privacy review: none.
