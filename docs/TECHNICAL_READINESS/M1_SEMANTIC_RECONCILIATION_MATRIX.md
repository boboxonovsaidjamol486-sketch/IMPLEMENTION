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
| 11.015 | Copyright report and takedown | TDOC-07 (not read in this task) | PARTIAL | No | None | D3; verify TDOC-07 |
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
| CR-009, 014, 015, 028 | No auto-renewal; refund, payment and entitlement rules | TDOC-06 (not read) | NOT APPLICABLE | No | None | Later phase |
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

## Counts

Counts cover only the sources listed above, not the whole requirement set.

| Source | Rows | FULL | PARTIAL | MISSING | CONFLICTING | NOT APPLICABLE |
|---|---|---|---|---|---|---|
| PRD Section 02 | 18 | 15 | 3 | 0 | 0 | 0 |
| PRD Section 03 | 14 | 13 | 1 | 0 | 0 | 0 |
| PRD Section 11 | 27 | 18 | 9 | 0 | 0 | 0 |
| PRD Section 12 | 24 | 13 | 4 | 0 | 0 | 7 |
| CR-037 | 14 | 11 | 2 | 0 | 0 | 1 |
| PRD Section 01 | 10 | 2 | 4 | 1 | 0 | 3 |
| Total | 107 | 72 | 23 | 1 | 0 | 11 |

## Evidence outside documentation

CI run 52106471815 on the base commit, as reported by the Owner: unit 32, integration 16, database 78, E2E 6, audit chain 23 records, 0 audit vulnerabilities, build, format, lint and typecheck passed. Hosted environment, independent security review and legal or privacy review: none.
