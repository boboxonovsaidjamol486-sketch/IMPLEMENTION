# M1 Source-Clause Reconciliation and G2 Evidence Checklist

**Task:** WIF-M1-READINESS-01  
**Status:** DRAFT — Owner review required  
**Baseline:** WIF-M1-READINESS-01 task start commit ddee3583a0092e5d0dd254647ec95f590048dc1e  
**Updated:** 2026-12-27  
**Decision basis:** Owner-approved D1–D5 are recorded in M1_PREPARATION_DECISION_REGISTER.md.

**Basis:** R = destination text read for this clause. S = outline or keyword check only; confirm before closing.  
**Limit:** Dispositions are per requirement ID, not per paragraph. PRD Sections 01 and 04–10 have no paragraph-level pass here.

**Totals (2026-12-27):** FULL 36, PARTIAL 25, GAP 0, NOT_APPLICABLE 6 — 67 rows: 60 requirement IDs and 7 design items. Dispositions measure documentation coverage only.

## 1. Canonical crosswalk (CR-037 §7, OD-04)

| ID | Subject | Canonical path under docs/ | Preserved source |
|---|---|---|---|
| TDOC-01 | Technical Architecture | TECHNICAL_DOCUMENTATION/01_TECHNICAL_ARCHITECTURE_SPECIFICATION.md | — |
| TDOC-02 | Database Schema | TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md | — |
| TDOC-03 | Authentication & Authorization | TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md | 03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md; 04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md |
| TDOC-04 | Content Management | TECHNICAL_DOCUMENTATION/04_CONTENT_MANAGEMENT_SPECIFICATION.md | 06_CONTENT_LIFECYCLE_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md; relevant workflow portions of 05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md |
| TDOC-05 | Knowledge Graph & What If | TECHNICAL_DOCUMENTATION/05_KNOWLEDGE_GRAPH_WHAT_IF_SPECIFICATION.md | 05_CONTENT_MODEL_AND_VERSIONING_SPECIFICATION.md |
| TDOC-06 | Billing & Entitlements | TECHNICAL_DOCUMENTATION/06_BILLING_ENTITLEMENT_SPECIFICATION.md | PRD Section 09 |
| TDOC-07 | Community Moderation | TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_SPECIFICATION.md | 07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md; 08_COMMUNITY_INTERACTION_AND_DISCUSSION_SPECIFICATION.md |
| TDOC-08 | Search & Recommendations | TECHNICAL_DOCUMENTATION/08_SEARCH_RECOMMENDATIONS_SPECIFICATION.md | PRD Section 08 |
| TDOC-09 | Notifications & Background Jobs | TECHNICAL_DOCUMENTATION/09_NOTIFICATIONS_BACKGROUND_JOBS_SPECIFICATION.md | 09_NOTIFICATION_SYSTEM_SPECIFICATION.md |
| TDOC-10 | Storage & Media Security | TECHNICAL_DOCUMENTATION/10_STORAGE_MEDIA_SECURITY_SPECIFICATION.md | 10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md; scoped parts of 11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md |
| TDOC-11 | Admin & Team Dashboard | TECHNICAL_DOCUMENTATION/11_ADMIN_TEAM_DASHBOARD_SPECIFICATION.md | PRD Section 10 |
| TDOC-12 | API & Integration | TECHNICAL_DOCUMENTATION/12_API_INTEGRATION_SPECIFICATION.md | PRD Section 12 |
| TDOC-13 | Testing & Acceptance | TECHNICAL_DOCUMENTATION/13_TESTING_ACCEPTANCE_SPECIFICATION.md | PRD Sections 11 and 12 |
| TDOC-14 | Deployment, Backup & Recovery | TECHNICAL_DOCUMENTATION/14_DEPLOYMENT_BACKUP_RECOVERY_SPECIFICATION.md | PRD Sections 11 and 12 |

Supplementary controlled documents: docs/DESIGN_SYSTEM.md and docs/CLAUDE_PROJECT_RULES.md. Historical source drafts retain their historical filenames and must not be deleted, renamed or retired until requirement-level traceability and Owner review are complete.

## 2. Disposition method

- FULL means the requirement's substantive behavior is represented in the destination text reviewed. It does not mean implementation, provider capability, numeric configuration, legal review or testing is complete.
- PARTIAL means the destination is incomplete, conditional, conflicting, or only outline/keyword-checked; the stated dependency must be resolved before closure.
- GAP means no adequate destination requirement was identified in this pass.
- NOT_APPLICABLE means the requirement is explicitly outside M1 or is handled at a later gate/phase; it is not a claim that the requirement is unnecessary.

## 3. Authentication (PRD 02)

| Clause | Disposition | Basis | Destination | Evidence / gap | Unresolved dependency |
|---|---|---|---|---|---|
| AUTH-001 | FULL | R | TDOC-03 §§5.1–5.3 | Mandatory verification and safe failure; 1-hour link and 60-second resend defaults | Verify on hosted Supabase |
| AUTH-002 | FULL | R | TDOC-03 §§5.4, 9 | Secure provider-managed sessions represented; Remember Me is optional in PRD and not specified | None required for source coverage |
| AUTH-003 | FULL | R | TDOC-03 §6 | Safe identity linking; no email-only account merge | Provider edge cases |
| AUTH-004 | FULL | R | TDOC-03 §7.2 | Single-use recovery link; password minimum 15 (approved) | Not built; hosted test |
| AUTH-005 | FULL | R | TDOC-03 §§9, 16.3, 19.1 | Session changes, sign-out-all, events and rate-limit controls represented | Numeric limits and provider capability |
| AUTH-006 | FULL | R | TDOC-03 §8 | D1 applied: MFA mandatory for Owner and every Admin | Supabase MFA capability and recovery configuration |
| AUTH-007 | PARTIAL | R | TDOC-03 §9 | Session listing/termination is conditional on provider support | Supabase capability check |
| AUTH-008 | FULL | R | TDOC-03 §§7–12; TDOC-10 §9.1; TDOC-12 §13 | Account update, own export and security management represented | Export categories tracked under 11.007 |
| AUTH-009 | PARTIAL | R | TDOC-03 §18 | 30-day UTC rule represented; contribution treatment remains open | Legal review and retention |
| AUTH-010 | PARTIAL | R | TDOC-03 §17 | Suspicious-attempt email is limited to actionable events | Threshold definition |

## 4. Roles and database authorization (PRD 03)

| Clause | Disposition | Basis | Destination | Evidence / gap | Unresolved dependency |
|---|---|---|---|---|---|
| ROLE-001 | FULL | R | TDOC-03 §§8, 12, 13.3 | Owner protection, MFA and safeguards represented | None for source coverage |
| ROLE-002 | FULL | R | TDOC-03 §12.2 | Explicit grants only; no self-elevation | Seed catalog |
| ROLE-003 | FULL | R | TDOC-03 §12.2 | No finance or role governance by default | Seed catalog |
| ROLE-004 | FULL | R | TDOC-03 §12.2 | D2 applied: Content Editor does not receive content.review by default; explicit scoped grant required | Permission seed catalog must reflect this rule |
| ROLE-005 | FULL | R | TDOC-03 §12.2 | Registered User default grants represented | Feature restrictions |
| ROLE-006 | FULL | R | TDOC-03 §12.2 | Guest public-read-only baseline represented | None |
| ROLE-007 | FULL | R | TDOC-03 §§10, 16.1, 17 | Role-change email notification made mandatory | TDOC-09 delivery mechanics |
| ROLE-008 | FULL | R | TDOC-03 §16.1; TDOC-02 §12.3 | Audit value columns added; sensitive values remain allowlisted | Audit hashing and access separation |
| ROLE-009 | FULL | R | TDOC-03 §§11, 15 | Granular permission codes, server checks and RLS principles represented | Policy SQL and tests |
| ROLE-010 | PARTIAL | R | TDOC-03 §14 | Sensitive actions listed; reversal mechanisms not fully specified | Freshness window and reversal model |
| ROLE-011 | FULL | R | TDOC-03 §§13, 23.8 | Owner-approved deny-first scoped override precedence; ambiguous states fail closed | Feature-specific permission seed crosswalk |
| ROLE-012 | FULL | R | TDOC-03 §13.4 | Expiry enforced at authorization time | None for source coverage |

## 5. Security (PRD 11)

| Clause | Disposition | Basis | Destination | Evidence / gap | Unresolved dependency |
|---|---|---|---|---|---|
| 11.001 | PARTIAL | R | TDOC-01 §12; TDOC-13 §9 | No per-feature threat assessment rule in a canonical specification | Security risk register |
| 11.002 | PARTIAL | R | TDOC-03 §§5–9, 14 | Authentication/MFA/session requirements represented but provider-dependent details remain | D1 applied; provider verification |
| 11.003 | PARTIAL | R | TDOC-03 §§12–15 | RLS principles only; no policy matrix | SEC-04, SEC-05 |
| 11.004 | PARTIAL | R | TDOC-02 §14; TDOC-01 §12.3 | Privacy-default matrix missing | PRIV-10 |
| 11.005 | PARTIAL | R | Privacy retention register | Register fields exist; entries open | PRIV-03, legal review |
| 11.006 | PARTIAL | R | TDOC-03 §19.2 | Safeguard duties present; no approved age or consent rule | Legal review |
| 11.007 | PARTIAL | R | TDOC-03 §18; TDOC-10 | Deletion and export handling present; retention periods open | PRIV-04–15, legal |
| 11.008 | FULL | R | TDOC-01 §12; TDOC-13 §9; TDOC-14 §8 | Encryption, secrets, separation, rotation duty and secret scanning represented | Secret scan not yet in CI; hosted verification |
| 11.009 | PARTIAL | R | TDOC-01 §12; TDOC-12 §14 | SSRF and open-redirect rules present; header and CORS values verified at build | SEC-06 |
| 11.010 | FULL | R | TDOC-10; TDOC-14 §§9–12 | Backup, storage-security and restore requirements are represented; restore execution evidence is a later test gate | Provider capability and restore testing |
| 11.011 | FULL | R | TDOC-01 §13; TDOC-11 §16; TDOC-14 §11 | Monitoring, incident lifecycle, Owner incident workflow and recovery linkage are represented | Response targets and named on-call assignments remain open |
| 11.012 | PARTIAL | R | Privacy retention register §2.1 | No verified provider entries | PRIV-14 |
| 11.013 | PARTIAL | R | LEGAL_POLICY_READINESS_REGISTER.md | Required policy set and review obligations are now tracked; actual policy texts and approvals do not yet exist | D3 placement applied; qualified legal and jurisdiction review |
| 11.014 | PARTIAL | R | TDOC-02 §13; TDOC-03 §19.4 | Cookie categories and Accept/Reject controls not found | PRIV-16 |
| 11.015 | PARTIAL | R | TDOC-07 §13.5; TDOC-10 | Copyright notice, takedown and counter-notice workflow boundary is represented; statutory details remain open | D3 applied; qualified legal review and retention rules |
| 11.016 | PARTIAL | R | TDOC-13 §§9, 14–16; LEGAL_POLICY_READINESS_REGISTER.md | Responsible disclosure requirement and tracking item are represented; actual monitored contact channel is not configured | SEC-16; accountable responder and contact channel |
| 11.017 | PARTIAL | R | TDOC-02 §§3.4, 12.3; TDOC-03 §16 | Audit storage access separation not designed | SEC-08 |
| 11.018 | NOT_APPLICABLE | R | TDOC-13 gate criteria | Release acceptance is evaluated at later testing/release gate | G3 and release |

## 6. Architecture and database (PRD 12)

| Clause | Disposition | Basis | Destination | Evidence / gap | Unresolved dependency |
|---|---|---|---|---|---|
| TECH-001 | FULL | R | TDOC-01 §§2.2, 5, 6 | Modular monolith, layers and 15 modules represented | None for source coverage |
| TECH-002 | FULL | R | TDOC-01 §4 | Stack and engineering standards represented | None for source coverage |
| TECH-003 | FULL | R | TDOC-01 §5.1 | Structure, routes and state separation present | None for source coverage |
| TECH-004 | PARTIAL | R | TDOC-01 §§5.2–5.4, 8 | Rolling 72-hour quota not found in technical documents | M2 content specification |
| TECH-005 | FULL | R | TDOC-02 §§3, 17, 18 | 13 Foundation entities approved (register §§9, 14) | New G2 |
| TECH-006 | FULL | R | TDOC-03 §§3, 13, 15 | Canonical account statuses supersede older PRD state list under OD-03 | None for source coverage |
| TECH-007 | PARTIAL | R | TDOC-01 §8; TDOC-12 | API standards and endpoint-inventory governance are represented; concrete endpoint inventory remains open | Endpoint inventory and per-domain ownership |
| TECH-008 | NOT_APPLICABLE | R | TDOC-04, TDOC-05, TDOC-08 | Later phase under PRD 12.20 phase order | IP-003 M2 |
| TECH-009 | NOT_APPLICABLE | R | TDOC-05 | Later phase under PRD 12.20 phase order | IP-003 M2 |
| TECH-010 | NOT_APPLICABLE | R | TDOC-06 | Later phase under PRD 12.20 phase order | IP-003 M4 |
| TECH-011 | PARTIAL | R | TDOC-01 §9; TDOC-02 §12.5 | Queue foundation is M1; values verified at build | TDOC-02 O-09 |
| TECH-012 | PARTIAL | R | TDOC-01 §7.6; TDOC-10 | M1 security contract present; storage is later | TDOC-10 |
| TECH-013 | NOT_APPLICABLE | R | TDOC-08 | Later phase under PRD 12.20 phase order | IP-003 M4 |
| TECH-014 | NOT_APPLICABLE | R | TDOC-11 | Later phase under PRD 12.20 phase order | IP-003 M4 |
| TECH-015 | PARTIAL | R | TDOC-01 §12 | Depends on open security requirements | SEC items |
| TECH-016 | FULL | R | TDOC-13 §§3–9, 13–16 | Testing levels, toolchain, critical business/security coverage, CI and D4 defect exception boundary represented | Test execution and evidence are later gates |
| TECH-017 | FULL | R | TDOC-01 §15; TDOC-13 §§10–12 | Performance, Core Web Vitals, responsive design, WCAG, SEO and internationalization requirements represented | Measurement, accessibility audit and OD-06 baseline/budgets |
| TECH-018 | FULL | R | TDOC-14 §§3–8 | Environment separation, Git workflow, CI/CD, migrations, release controls and secret handling represented | Verify actual provider plans/settings before production |
| TECH-019 | FULL | R | TDOC-14 §§9–12 | Monitoring, backup, restore lifecycle, RPO/RTO and restore-test requirements represented | Actual restore test and provider capability evidence |
| TECH-020 | PARTIAL | R | PRD 12.20; IP-007; TDOC-13 §20.3 | PRD 12.20 Phase 1 lists the same five areas as OD-08 and applies to M1; its Definition of Done applies to M1; release approval is later | Definition of Done evidence; release gate |

## 7. Design System

| Clause | Disposition | Basis | Destination | Evidence / gap | Unresolved dependency |
|---|---|---|---|---|---|
| Brand colors (PRD 07, 08, 10) | PARTIAL | R | DESIGN_SYSTEM §§2–3 | Direction set; exact values open | DS-01, DS-02 |
| Heading/UI type (OD-05) | FULL | R | DESIGN_SYSTEM §4 | Playfair Display, Roboto and Roboto Slab roles represented | Exact type scale remains open |
| Metadata type (PRD 05, 07, 08; D5) | FULL | R | DESIGN_SYSTEM §4.1 | IBM Plex Mono retained for monospace metadata/formula use alongside OD-05 | Font licensing/hosting |
| Light/Dark | FULL | R | DESIGN_SYSTEM §11.2 | Both modes required | DS-06 |
| Sepia and text size (PRD 05, 10) | FULL | R | DESIGN_SYSTEM §5.4 | Sepia mode and adjustable text size now represented | DS-06 |
| Accessibility WCAG 2.2 AA | FULL | R | DESIGN_SYSTEM §9 | Requirement present; not yet tested | Accessibility testing |
| Avatar library | FULL | R | DESIGN_SYSTEM §8.1 | Admin-managed library; no user uploads | DS-09 |

## 8. Owner decisions (all approved 2026-12-22)

| ID | Owner-approved decision | Status |
|---|---|---|
| D1 | MFA is mandatory for every Admin, not only privileged Admins. | OWNER-APPROVED |
| D2 | Content Editor does not receive content.review by default; the permission requires an explicit scoped grant. | OWNER-APPROVED |
| D3 | Legal policy requirements are tracked in a readiness register; copyright takedown and counter-notice workflow belongs in TDOC-07. Legal substance and jurisdiction-specific wording still require review. | OWNER-APPROVED — placement only |
| D4 | Owner may approve a documented exception for a Critical or High non-security bug. No security bug or security acceptance requirement may be waived. | OWNER-APPROVED |
| D5 | Retain IBM Plex Mono for monospace metadata and formulas alongside OD-05 typography. | OWNER-APPROVED |

## 9. G2 evidence checklist (G2: NOT PASSED)

### Satisfied by repository evidence
- The 14 canonical TDOC paths and two supplementary documents exist.
- OD-01–OD-08 and D1–D5 are recorded in M1_PREPARATION_DECISION_REGISTER.md.
- M1 scope and G1/G2/G3 gate criteria are written.
- D1–D5 have been reflected in the relevant draft documents in this update: TDOC-03, TDOC-13, DESIGN_SYSTEM and CLAUDE_PROJECT_RULES.
- TDOC-02 audit value columns and proposed idempotency-key fields are present in the draft.

### Requires Owner review or approval
- Review and approval of TDOC-01, TDOC-02, TDOC-03, DESIGN_SYSTEM and the M1-relevant portions of TDOC-10, TDOC-12, TDOC-13 and TDOC-14.
- O-01 is closed: 13 Foundation entities are approved for the M1 logical schema scope (register §§9, 14).
- Assign an accountable owner for the privacy retention register (PDR-01).
- Review this clause reconciliation.
- Explicit G2 authorization after all G2 conditions are evidenced.

### Requires external, legal or operational evidence
- Jurisdiction, age and consent review.
- Supabase session/MFA capability and configuration evidence.
- Cloudflare and Vercel plan/capability verification.
- Actual processor names, processing regions and DPAs.
- Security/privacy contact channel and operational ownership.

### Requires later implementation or testing
- RLS policy implementation and tests.
- Authentication and security tests.
- WCAG 2.2 AA accessibility checks.
- Backup restore and deletion-reconciliation test.
- Navigation performance baseline and Owner-approved budgets under OD-06.

## 10. Limitations and next work

1. This is requirement-ID-level reconciliation, not exhaustive paragraph-by-paragraph verification of all PRD sections.
2. No S-basis rows remain. R means the source and destination text for that row were read, not a full audit of each specification.
3. The FULL disposition indicates text coverage only; it does not indicate implementation readiness, provider support, test success or legal compliance.
4. PRD 11.013 remains PARTIAL, not GAP: the required policy set is tracked in LEGAL_POLICY_READINESS_REGISTER.md, but the policy texts and qualified legal approvals are not complete. D3 determines document placement, not legal content or legal approval.
5. G2 is NOT PASSED. No implementation authorization is granted by this document.

**END — M1 SOURCE-CLAUSE RECONCILIATION — DRAFT / OWNER REVIEW REQUIRED**

## 10A. Evidence state by requirement — 2026-12-27

Documentation coverage is in the tables above. This table keeps the other states separate. *Implemented* and *Tested* refer to the pre-G2 code at `6d1c320`, which is reference only (register §17); they are Claude's assessment from `M1_REQUIREMENT_TEST_TRACEABILITY.md` and the test suites, not an independent review. *Externally verified* means on a hosted provider or by an independent reviewer. *Legally reviewed* is shown only where review is relevant.

| Requirement | Implemented | Tested | Externally verified | Legally reviewed |
|---|---|---|---|---|
| AUTH-001 | Partial | Partial | No | — |
| AUTH-002 | Partial | Partial | No | — |
| AUTH-003 | No | No | No | — |
| AUTH-004 | No | No | No | — |
| AUTH-005 | No | No | No | — |
| AUTH-006 | Yes | Partial | No | — |
| AUTH-007 | No | No | No | — |
| AUTH-008 | No | No | No | No |
| AUTH-009 | No | No | No | No |
| AUTH-010 | Partial | Partial | No | — |
| ROLE-001 | Yes | Yes | No | — |
| ROLE-002 | Yes | Yes | No | — |
| ROLE-003 | Partial | Partial | No | — |
| ROLE-004 | Partial | Partial | No | — |
| ROLE-005 | Partial | Partial | No | — |
| ROLE-006 | Partial | Partial | No | — |
| ROLE-007 | No | No | No | — |
| ROLE-008 | Partial | Partial | No | — |
| ROLE-009 | Yes | Yes | No | — |
| ROLE-010 | Partial | Partial | No | — |
| ROLE-011 | Yes | Yes | No | — |
| ROLE-012 | Yes | Yes | No | — |
| 11.001 | No | No | No | No |
| 11.002 | Partial | Partial | No | — |
| 11.003 | Partial | Partial | No | — |
| 11.004 | No | No | No | No |
| 11.005 | No | No | No | No |
| 11.006 | No | No | No | No |
| 11.007 | No | No | No | No |
| 11.008 | Partial | Partial | No | — |
| 11.009 | Partial | Partial | No | — |
| 11.010 | No | No | No | — |
| 11.011 | No | No | No | No |
| 11.012 | No | No | No | No |
| 11.013 | No | No | No | No |
| 11.014 | No | No | No | No |
| 11.015 | No | No | No | No |
| 11.016 | No | No | No | No |
| 11.017 | Partial | Partial | No | — |
| 11.018 | — | — | — | — |
| TECH-001 | Partial | Partial | No | — |
| TECH-002 | Partial | Partial | No | — |
| TECH-003 | Partial | Partial | No | — |
| TECH-004 | Partial | Partial | No | — |
| TECH-005 | Partial | Partial | No | — |
| TECH-006 | Partial | Partial | No | — |
| TECH-007 | Partial | Partial | No | — |
| TECH-008 | — | — | — | — |
| TECH-009 | — | — | — | — |
| TECH-010 | — | — | — | — |
| TECH-011 | Partial | Partial | No | — |
| TECH-012 | Partial | Partial | No | — |
| TECH-013 | — | — | — | — |
| TECH-014 | — | — | — | — |
| TECH-015 | Partial | Partial | No | — |
| TECH-016 | Partial | Partial | No | — |
| TECH-017 | Partial | Partial | No | — |
| TECH-018 | Partial | Partial | No | — |
| TECH-019 | No | No | No | — |
| TECH-020 | Partial | Partial | No | — |

**History:** the sections from §11 onward are point-in-time records from 2026-12-22. Their statements about CI, workflows, entity counts and approvals are superseded.

## 11. WIF-M1-READINESS-02 — consolidated evidence disposition

**Recorded:** 2026-12-22  
**Working branch:** docs/ar-01-schema-union  
**Readiness status:** PRE-G2 DOCUMENTATION ADVANCED; G2 NOT PASSED; M1 IMPLEMENTATION NOT AUTHORIZED.

### 11.1 Work completed in the current evidence pass

| Work item | Result | Evidence / remaining boundary |
|---|---|---|
| TDOC-03 §§13–15 comparison | Completed at specification level | Conservative deny-first scoped-override precedence and trusted identity-context baseline are Owner-approved for M1 specification purposes in TDOC-03 Appendix A.8; account-state behavior follows TDOC-04 with legal/exception edge cases still open. No SQL or tests. |
| Phase-1 schema scope | Owner-approved | All 12 existing foundation entities retained in M1 logical schema scope under Decision Register §9. Consent-choice events and policy acknowledgements remain separate logical models in TDOC-02 §13; physical schema and legal treatment remain open. |
| Account-state/action matrix | Conservative M1 baseline Owner-approved | TDOC-03 Appendix A.8 adopts TDOC-04 canonical states and cumulative restrictions; legal holds, jurisdiction-specific retention and unusual deletion/appeal cases remain subject to TDOC-07/10 and qualified review. |
| Permission conflict rules | Owner-approved design baseline | TDOC-03 Appendix A.8; DENY vetoes, unknown scope fails closed. Feature-specific permission seed mapping remains open for reconciliation. |
| RLS and trusted identity context | Logical matrix completed | TDOC-03 Appendix A.3–A.4 covers all 12 tables, guest/public profile exposure, anonymous Auth users, service-role boundary, column restrictions and trusted context. SQL remains prohibited before G2. |
| Authorization/RLS tests | Planned cases recorded | TDOC-03 Appendix A.5 and TDOC-13 §19. All are NOT RUN; no passing test is claimed. |
| Audit tamper-evidence | Provider-neutral proposal completed | TDOC-02 §15.3 specifies canonical serialization, HMAC-SHA-256 chain proposal, key custody/rotation, verification, independent anchoring, failure handling and retention boundary. Owner/security approval and actual key-service selection remain open. |
| Design System tokens | Candidate proposal advanced | DESIGN_SYSTEM §16 adds semantic status colors, calculated contrast ratios and provisional spacing/type/radius scales. Full component-state, theme and manual WCAG verification has not run. |
| CI, environment and synthetic data | Requirements consolidated | TDOC-13 §19 and TDOC-14 §18. Actual workflows, branch protection, environments and test projects are not verified. |
| Public provider capability review | Completed from public documentation | Supabase Auth/RLS, Vercel environment behavior and Cloudflare proxy/origin guidance are documented in TDOC-03/14. This is not evidence of project-account settings or entitlements. |

### 11.2 M1 flow trace

1. **Auth:** Supabase Auth owns credentials and identity; profile creation begins at PENDING_VERIFICATION; trusted verification changes the account to ACTIVE through an audited, idempotent transition.
2. **Authorization:** trusted identity → account status → MFA → active roles and overrides → resource ownership/visibility/lifecycle → RLS.
3. **Audit:** privileged/account-state changes require an append-only audit event; protected state change and audit insertion must be atomic.
4. **Security events:** sanitized authentication/security events are recorded without credentials, OTPs, recovery codes or tokens.
5. **Essential notification:** event → transactional outbox → dispatcher/job retry/DLQ → TDOC-09 delivery. M1 establishes reliable-processing primitives only; it does not implement the full notification product.
6. **Consent:** optional purpose-specific consent events, policy acknowledgement and notification preferences remain distinct. Withdrawal creates an idempotent downstream task.
7. **Deletion:** secure request/confirmation → exact UTC 30-day cancellation deadline → cancellation or TDOC-10 deletion/anonymization; audit and reliable job processing preserve state.

### 11.3 Remaining blockers — exact disposition

| Blocker | Why it remains open | Responsible evidence / decision |
|---|---|---|
| M1 specification approval | Owner has authorized automatic approval of routine M1-scope decisions; complete technical QA and document-by-document acceptance evidence are not yet recorded | Complete the consolidated M1 specification review, traceability and acceptance evidence; do not ask for repeated minor approvals |
| O-01 Phase-1 subset | CLOSED — Owner-approved logical schema scope | 12 foundation entities approved; production migration remains gated by G2 |
| Scoped override precedence | CLOSED — Owner-approved M1 design baseline | TDOC-03 Appendix A.8; implementation and test evidence remain gated by G2 |
| Account-state edge cases | Some cases depend on moderation, deletion, public-contribution and legal rules | TDOC-07/10 plus qualified legal/privacy review |
| Permission seed mapping | Full operation-to-permission mapping across all feature TDOCs is not complete | Complete feature TDOC crosswalk and reconcile missing/duplicate permissions |
| Audit key custody | Cryptographic design is proposed; no key service/account configuration verified | Security review and approved key-service/account evidence |
| Design acceptance | Candidate ratios are calculated, but rendered components/themes and manual review are not tested | Owner token review plus automated/manual accessibility evidence |
| CI and environment | Required checks and isolation strategy are specified; actual workflow/settings/projects not inspected | Repository settings and Development/Staging project evidence |
| Provider accounts | Public docs do not prove account plans, settings, regions, backups or capabilities in the connected projects | Authorized Supabase, Vercel and Cloudflare account evidence |
| Legal/privacy | Jurisdiction, age, consent purpose/legal basis, policy wording, retention and processor/DPA details require qualified review | Legal/privacy reviewer and accountable register owner |
| G2 authorization | Owner has granted standing authorization for routine M1 decisions; formal G2 gate has not been passed | Complete all IP-007 §8 evidence, then record the gate result; standing authorization does not waive technical gates |

### 11.4 Overall conclusion

The documentation-level design gaps have been reduced and the proposed matrices/flows are now recorded in the canonical drafts. The remaining items are not safely closable by inventing configuration, legal conclusions, tests or Owner decisions. G2 therefore remains **NOT PASSED**. The next valid action is to resolve the listed Owner and external evidence blockers, then perform a fresh gate review. No implementation, migration, deployment, merge or main-branch change was performed.

**END — WIF-M1-READINESS-02 CONSOLIDATED EVIDENCE DISPOSITION**
## 12. WIF-M1-READINESS-03 — direct GitHub repository-control evidence

**Recorded:** 2026-12-22  
**Verified branch:** `docs/ar-01-schema-union`  
**Verified HEAD before this addendum:** `26266b1049c6ebcff9ad344e6522250452714292`  
**Result:** G2 remains NOT PASSED.

### 12.1 Directly verified repository facts

The GitHub API and recursive Git tree were queried for the repository at the verified working-branch commit.

| Check | Observed result | G2 implication |
|---|---|---|
| Working branch ref | Resolves to `26266b1049c6ebcff9ad344e6522250452714292` | Baseline identified |
| Recursive repository tree | 68 entries; not truncated | Inventory snapshot available |
| `.github/` directory | Absent from the inspected tree | No repository-local GitHub Actions workflow files are present at this revision |
| Actions workflow runs | 0 runs returned | No CI run evidence |
| Commit check runs | 0 check runs | No required check evidence |
| Commit statuses | 0 status contexts; aggregate state reports pending | No passing CI status evidence |
| Repository rulesets | Empty list | No repository rulesets were returned |
| `main` branch protection | `protected=false`; required status checks disabled/empty | Main has no active branch-protection required-check gate in the returned API evidence |
| `main` HEAD | `1d077ad67cc2c45bfa30992b4e45218e8767e665` | Main was not changed by this audit |

These are point-in-time GitHub API observations. They do not establish the absence of every possible external CI system, but they do establish that this repository revision has no `.github` workflow directory, no GitHub Actions runs/checks and no returned rulesets. The `main` branch protection response explicitly reports disabled protection.

### 12.2 Required corrective work before implementation

1. Define the minimal M1 GitHub Actions workflow corresponding to TDOC-13 §19.2 (lockfile install, type check, lint, unit/integration tests, production build, appropriate E2E, dependency/security checks).
2. Add the workflow on the controlled development branch and validate it without deploying or changing production.
3. Configure required status checks and appropriate branch protection/rulesets for the protected integration branch; verify the effective settings from GitHub after configuration.
4. Confirm the intended pull-request review and merge policy.
5. Record successful workflow runs against the exact candidate commit before any merge to the integration branch.

No workflow or branch protection was created in this readiness pass. This addendum records verified gaps and a safe remediation plan; it does not change repository administration settings.

### 12.3 Gate impact

The CI check set is described in TDOC-13, but it is not operationally evidenced in this repository. The lack of repository-local workflow files, zero GitHub Actions runs/checks, and disabled `main` branch protection are material G2 readiness blockers. Do not claim CI is configured or passing.

**END — WIF-M1-READINESS-03 REPOSITORY-CONTROL EVIDENCE**


## 13. Owner automatic-approval update — 2026-12-22

The Product Owner explicitly instructed that routine and recommended decisions within the approved M1 Foundation scope be automatically approved and that repeated per-item confirmation requests stop.

This resolves the remaining routine M1 design approvals as follows:
- O-01: CLOSED; all 12 TDOC-02 §3 foundation entities are approved for the M1 logical schema scope. No production migration is authorized.
- Scoped permission override precedence: CLOSED; the conservative deny-first matrix in TDOC-03 Appendix A.8 is Owner-approved as the M1 specification baseline.
- Trusted identity context: CLOSED at architecture-baseline level under TDOC-03 Appendix A.8. Actual Supabase configuration, SQL helpers, grants, RLS and secret controls still require verification and tests.
- Account-state defaults: use canonical TDOC-04 statuses and conservative postures, including cumulative restrictions. Jurisdiction-specific legal holds, age/consent rules, retention and unusual deletion/moderation edge cases remain external review items, not assumed resolved.

Routine documentation decisions within the approved M1 scope no longer require repeated confirmation. Production deployment, spending, legal commitments, publishing, real-user data deletion, merging to `main`, production provider/account setting changes and work outside M1 remain separately gated.

This update closes the listed routine Owner-decision blockers only. It does not close legal, provider, operational, CI, test or implementation evidence requirements. G2 remains **NOT PASSED**.

**END — OWNER AUTOMATIC-APPROVAL UPDATE**

## 14. WIF-M1-READINESS-04 — feature permission mapping disposition

The canonical permission-to-feature crosswalk is recorded in TDOC-03 §25. It maps existing catalog identifiers to the operations described by canonical feature TDOCs and explicitly lists operations for which no distinct permission identifier exists yet.

**Owner-approved M1 documentation baseline:** use existing catalog identifiers only; never infer permission from a role name, UI route, subscription tier or adjacent feature. Any missing/unknown mapping fails closed. Existing role defaults remain governed by TDOC-03 §12 and D1–D5; in particular, Content Editor does not receive `content.review` by default and publication remains explicitly Owner-authorized.

The crosswalk identifies later-phase gaps for search/recommendation administration, notification preferences/operations, consent and legal-hold administration, storage/media administration, support access and event/challenge administration. These gaps must be resolved before their dependent feature phases. They do not automatically expand M1 Foundation or authorize additional permissions.

**G2 evidence status:** documentation-level crosswalk added; actual database seed rows, RLS policies, server-side enforcement and positive/negative authorization tests remain unimplemented and unverified. G2 remains NOT PASSED.

## 15. WIF-M1-READINESS-06 — M1 document integrity and permission-catalog verification

**Verified:** 2026-12-22  
**Scope:** TDOC-02, TDOC-03, TDOC-13, TDOC-14, this reconciliation report and IP-008. This was a targeted structural and reference audit, not a complete semantic audit of every PRD clause.

### 15.1 Structural corrections

- TDOC-02: removed the premature END marker before its M1 addendum; changed the stale O-01 status from OPEN/provisional to CLOSED — OWNER-APPROVED; clarified that approval covers the 12-table logical M1 scope only, not physical schema or migration execution; advanced to Working Draft 0.4.
- TDOC-03: removed duplicate top-level Section 23 numbering by identifying the M1 decision tables as Appendix A (A.1–A.8); retained canonical Section 25 for the feature permission crosswalk; moved the document END marker to the actual end; advanced to Working Draft 0.4.
- TDOC-13: moved the M1 security test register to Section 19, avoiding the duplicate Section 17 heading; moved the END marker to the actual end; advanced to Working Draft 0.3.
- TDOC-14: moved the environment/CI/provider evidence register to Section 18, avoiding the duplicate Section 15 heading; moved the END marker to the actual end; advanced to Working Draft 0.2.
- Updated cross-references in this report, TDOC-14 and IP-008 to the corrected Appendix A / Sections 18–19 locations.

### 15.2 Permission catalog completeness check

A programmatic comparison was run between the permission identifiers in TDOC-03 §11 and the identifiers used by TDOC-03 §25:
- **Canonical catalog identifiers missing from the crosswalk: 0.**
- **Unknown identifiers used by the crosswalk: 0.**
- All catalog identifiers, including the three self-collection permissions, are mapped.
- The crosswalk separately identifies operations that do not yet have a dedicated catalog permission and must fail closed until their dependent phase defines one.

This verifies identifier coverage only. It does not verify role seed assignments, database grants, RLS, server-side enforcement or runtime behavior.

### 15.3 Current disposition

The targeted structural defects and stale cross-references listed above are corrected and re-fetched from the working branch. Canonical TDOCs remain Draft / NOT APPROVED FOR IMPLEMENTATION. All planned tests remain NOT RUN. The full source-clause and package-wide semantic audit remains OPEN.

**G2: NOT PASSED.**  
**M1 implementation: NOT AUTHORIZED.**  
No application code, SQL, migration, provider setting, workflow, deployment, merge or `main` change was made.

**END — WIF-M1-READINESS-06 TARGETED DOCUMENT INTEGRITY RESULT**

### 15.4 Additional M1 status and artifact checks

- TDOC-02 §9 and §10: the remaining stale O-01 open-item row and unchecked Owner-approval criterion were corrected. O-01 is closed for the 12-table logical scope; physical DDL/migration details remain gated.
- DESIGN_SYSTEM: removed the premature base-document END marker; the combined document/addendum now has one final END marker.
- CLAUDE_PROJECT_RULES: aligned the final END marker with Working Draft 0.2 metadata.
- Architecture baseline spot-check: TDOC-01 and CLAUDE_PROJECT_RULES consistently identify Supabase Auth/PostgreSQL/Storage, Vercel hosting and Cloudflare DNS/CDN. DESIGN_SYSTEM typography is consistent with OD-05 and D5 (Playfair Display, Roboto, Roboto Slab, IBM Plex Mono).
- These checks establish documentary consistency only. They do not validate actual provider accounts/configuration or rendered UI/accessibility. A fresh tree inspection also confirmed this is currently a documentation-only repository snapshot: root entries are README.md and docs; no package manifest/lockfile, application source, test or E2E directory, or repository-local workflow is present. Therefore, application build/test CI cannot be made meaningful until the application scaffold and its actual commands exist. A documentation-only check would not satisfy the full TDOC-13 M1 CI requirement.


## 60. WIF-M1-READINESS-07 — canonical permission-baseline and feature-operation cross-check

**Recorded:** 2026-12-22  
**Inspected ref:** `docs/ar-01-schema-union` at `9958fe3aef5b9047ccccbba3efb1306f24deb52d`.  
**Scope:** source PRD Section 03 and the canonical role/permission contract plus feature specifications with explicit permission-mapping open items. This is a documentation-level traceability check, not runtime verification.

### 60.1 Sources re-fetched

| Artifact | Verified blob SHA | Inspected portion |
|---|---|---|
| PRD Section 03 — User Roles & Permissions | `ee9cd1360e145273fac2321dba289203a2f4260d` | Full document |
| TDOC-03 — Authentication & Authorization | `6550330c215aec8d00119102a46d27127a618019` | §§10–12, especially §12.1–12.2 |
| TDOC-04 — Content Management | `11d5f50d8a0c1e0b48611ffe96e44de52eb10317` | §16 open issues |
| TDOC-07 — Community Moderation | `dcdc741dabaea16662ba2b36714beb6821449d5e` | §§14.2 and open-issue table |
| TDOC-09 — Notifications & Background Jobs | `1d9b333173656c01e8845e3970aae83dccfd5b7e` | Open issues and phase boundary |
| TDOC-11 — Admin & Team Dashboard | `f46eb6a07a55721c204de86426a5ef12ff8e128b` | Role-aware operations and §21 open issues |

### 60.2 Confirmed alignment

- PRD ROLE-001–ROLE-012 establish six roles, Owner-only role governance, least-privilege Admin delegation, Moderator restrictions, Content Editor publication limits, deny-overrides and temporary-role expiry.
- TDOC-03 §12.1–12.2 reflects those six roles and conservative defaults. Admin receives no broad implicit bundle; Moderator receives only its listed moderation grants; Content Editor does not receive `content.review` by default; `content.publish` requires explicit Owner authorization and audit; Registered User and Guest grants are constrained to their own/public scope.
- The Content Editor baseline and ROLE-004 are consistent on no independent publication. D2 is reflected in the canonical role baseline.
- Feature specifications consistently delegate permission semantics to TDOC-03 rather than creating independent role systems.

### 60.3 Remaining feature-level mapping blockers

The catalog and role defaults are not yet a complete executable permission-seed or operation-to-permission matrix:

| Canonical location | Open item | Required closure |
|---|---|---|
| TDOC-03 §12.2 | Exact permission seed rows and feature-specific operation mappings are expressly deferred until all canonical feature TDOCs are reconciled. | Produce one canonical operation-to-permission/scope crosswalk and verify every seed against it. |
| TDOC-04 §16 E-01 | Review, approval, publish, archive and schedule role-to-permission mapping remains open. | Resolve each action, scope, separation-of-duty and Owner-delegation condition. |
| TDOC-07 open issues M07-06 and M07-17 | Restriction authority and own-comment edit/delete, mentions, blocks and moderation permission mapping remain open. | Map each protected operation to a catalog permission, resource scope and required Owner/human-review condition. |
| TDOC-09 open issue N09-14 | Templates, test sends, overrides and DLQ permissions remain open. | Define staff permission codes, scopes, sensitive-action controls and audit requirements before that phase. |
| TDOC-11 §§21 ADM-02 and ADM-15 | Widget/action role matrix and audit search/export permissions remain open. | Map each dashboard action and export to the underlying domain permission; UI visibility must not grant access. |

**Disposition:** PRD role intent and TDOC-03 default role baselines are textually aligned in the inspected areas. The feature-level permission matrix and exact seed rows remain **PARTIAL / OPEN**. This is a genuine pre-G2 specification dependency because the M1 Foundation must establish the authorization contract, even though later-phase feature permissions may be finalized in their own phase.

### 60.4 Additional structural defect identified

The TDOC-07 open-issue table contains a duplicate identifier: `M07-16` is assigned both to the copyright takedown/counter-notice issue and to numeric spam/duplicate/link thresholds. The subsequent permission-mapping row is labelled `M07-17`. No renumbering was made in this pass because all repository references to these issue IDs must first be searched and reconciled to avoid silently changing an established reference.

### 60.5 Verification boundary and next action

- No runtime permission seed, SQL, RLS policy, API implementation or security test was inspected or executed.
- No role grants or permission defaults were changed.
- No legal, provider or operational assumption was promoted to an approved fact.
- Next documentation action: complete the repository-wide reference check for the duplicated TDOC-07 issue ID, then produce the consolidated operation-to-permission matrix for the M1 Foundation operations and clearly mark later-phase rows as deferred.
- G2 remains **NOT PASSED**; M1 implementation remains **NOT AUTHORIZED**.

**END — WIF-M1-READINESS-07 PERMISSION CROSS-CHECK**


## 61. WIF-M1-READINESS-08 — proposed M1 Foundation entity-to-permission crosswalk

**Recorded:** 2026-12-22  
**Basis:** TDOC-02 §3 (12 Owner-approved logical Foundation entities) and TDOC-03 §§11–12 (canonical permission catalog and role baselines).  
**Status:** PROPOSED DOCUMENTATION CROSSWALK — not a permission seed, SQL policy, runtime authorization implementation or G2 approval.

### 61.1 Proposed operation mapping

| M1 Foundation entity | Human/API operations | Candidate canonical permissions | Boundary / non-user operations |
|---|---|---|---|
| `profiles` | Read scoped user records; update own permitted profile; request own export/deletion; authorized staff account-state actions. | `users.view`, `users.view_sensitive`, `users.restrict`, `users.suspend`, `users.ban`, `users.restore`, `users.export`, `users.delete`, `profile.read_public`, `profile.update_self`, `profile.export_self`, `profile.delete_self`. | Self-service permissions apply only to the authenticated subject. Staff actions require exact scope, lifecycle preconditions, reason, audit and sensitive-action verification as applicable. |
| `roles` | View role definitions; Owner-controlled role governance. | `roles.view`, `roles.assign`, `roles.modify`, `roles.revoke`. | Assignment/modification/revocation remain Owner-only protected operations; no self-elevation. |
| `permissions` | View catalog/effective permission summary; create or revoke explicit grants/overrides. | `permissions.view`, `permissions.grant`, `permissions.revoke`. | Grant/revoke remain Owner-only protected operations; scope and expiry must be explicit; DENY vetoes applicable ALLOW. |
| `role_permissions` | View role-permission definitions; change role grants only through the Owner-controlled governance workflow. | `permissions.view`, `permissions.grant`, `permissions.revoke`. | No direct client writes. Changes must be audited and protected against accidental Owner lockout. |
| `user_roles` | View scoped assignments; assign, modify or revoke a user's role; process expiry. | `roles.view`, `roles.assign`, `roles.modify`, `roles.revoke`. | Expiry/revocation worker is a trusted system operation, not a user-grantable permission. Preserve grantor, target, scope, start, expiry and history. |
| `user_permission_overrides` | View effective overrides; create/revoke explicit scoped ALLOW or DENY. | `permissions.view`, `permissions.grant`, `permissions.revoke`. | Owner-only governance; explicit DENY precedence and expiry are evaluated at authorization time. |
| `audit_logs` | Search/read audit records within approved scope. | `audit_logs.view`. | Append is performed only by trusted application/system pathways. Ordinary roles must not update/delete audit records; no human-facing audit-write permission is proposed. |
| `platform_settings` | View non-secret settings; change authorized settings. | `settings.view`, `settings.manage`. | Secrets are never returned through these permissions. Critical settings changes require additional verification, reason and audit. |
| `outbox_events` | Operational inspection only where specifically authorized; no ordinary direct mutation. | `system.jobs.manage` for approved operational inspection/recovery actions, subject to a narrower action/scope policy. | Event creation is transactional with the originating domain write; dispatch is a trusted worker operation. |
| `background_jobs` | Inspect queue/job state; perform authorized retry, cancellation or operational intervention only where the job contract allows it. | `system.jobs.manage`. | Enqueue/claim/lease/execute transitions are system-worker operations. Human replay must be audited and idempotent. |
| `job_attempts` | Read diagnostic attempt history within operational scope. | `system.jobs.manage`. | Attempt creation is worker-only. Diagnostic payloads must be sanitized and must not expose secrets or unnecessary personal data. |
| `dead_letter_jobs` | Inspect and perform controlled replay/resolve actions. | `system.jobs.manage`. | Replay is privileged, audited, idempotent and subject to the owning job's authorization and safety checks. |

### 61.2 Role-seed interpretation

The following is the conservative interpretation of TDOC-03 §12.2 for the M1 foundation:

- **OWNER:** all catalog permissions, still subject to Owner invariants, sensitive-action controls, legal restrictions and audit.
- **ADMIN:** no implicit Foundation grant bundle. Each role/permission is explicitly delegated with scope; finance, role governance, Owner security settings and Owner succession remain excluded unless separately reviewed and narrowly authorized.
- **MODERATOR:** no role/permission governance, platform-settings, finance or job-operations grant by default. Any user-record access is limited to an explicitly defined moderation scope; the current default grant list does not independently enumerate `users.view`, so this must be reconciled before moderator-facing user lookup is implemented.
- **CONTENT_EDITOR:** no role/permission governance, platform-settings, audit, security or job-operations grant by default. Content permissions remain limited to the editorial baseline in TDOC-03.
- **REGISTERED_USER:** only self-profile operations already listed in the default baseline; no staff or Foundation administration permissions.
- **GUEST:** public-read-only; no Foundation entity access.

### 61.3 Items that remain unresolved

1. TDOC-03 §12.2 says exact permission seed rows remain to be reconciled against all canonical feature TDOCs. This crosswalk proposes entity-level coverage but does not close feature-specific action mapping.
2. `system.jobs.manage` currently groups inspection and controlled DLQ replay. Before implementation, split or constrain its action scopes if inspection and replay require different operators or risk levels.
3. Audit append authority is a trusted system invariant, not a permission granted to ordinary users. The implementation must establish a protected write path and integrity verification.
4. Moderator user-record visibility needs a precise mapping between the role-matrix phrase “Moderation scope only” and the explicit Moderator grant list.
5. The feature-specific gaps in §60.3 remain open: TDOC-04 E-01, TDOC-07 M07-06/M07-17, TDOC-09 N09-14 and TDOC-11 ADM-02/ADM-15.
6. This crosswalk does not define final RLS policies, SQL helper functions, trusted database context, service-role boundaries or test evidence.

**Disposition:** all 12 logical Foundation entities now have a proposed canonical permission/operation mapping. The mapping is suitable for focused TDOC-02/03 review, but remains **PROPOSED / PARTIAL** until operation scopes, role seeds, trusted worker identities and testable acceptance criteria are reconciled. G2 remains **NOT PASSED**; M1 implementation remains **NOT AUTHORIZED**.

**END — WIF-M1-READINESS-08 FOUNDATION PERMISSION CROSSWALK**


## 62. WIF-M1-READINESS-09 — conservative M1 authorization clarifications

**Recorded:** 2026-12-22  
**Basis:** TDOC-02 §3.5; TDOC-03 §§12.2–14, 15 and 25; existing Owner-approved least-privilege, deny-first and trusted-system boundaries.  
**Status:** Conservative documentation clarification within the approved M1 Foundation scope. This does not create permission identifiers, seed rows, SQL, RLS policies or runtime evidence.

### 62.1 Moderator user-record visibility

- Moderator access to user records is read-only and limited to the user records necessary for an explicitly assigned or open moderation case.
- The minimum case-scoped view may expose the user's platform nickname, account status and relevant moderation/case history.
- Email addresses, authentication identity details, credentials, session data, recovery information and unrelated sensitive profile fields are excluded.
- `reports.view` / `reports.manage` and moderation permissions do not imply a general user-directory grant.
- The existing `users.view` catalog identifier must not be added to the Moderator default seed merely to make a UI lookup work. Any implementation requiring it must first define a narrowly scoped case-bound authorization contract and field allowlist; otherwise access is denied.
- Access to the case and user record is itself auditable. This is consistent with TDOC-03 §25's assigned-case scope and no-broad-staff-access rule.

### 62.2 Role and permission governance

- Creating, modifying, assigning or revoking roles and permission grants/overrides is Owner-only under the current M1 baseline.
- Require Owner MFA/re-authentication appropriate to the sensitive action, a non-empty reason, and an append-only audit event containing actor, target, previous/new state, scope and expiry where applicable.
- No delegation of role/permission governance is introduced by this clarification. Admin's narrowly delegated operational permissions do not include authority to grant, modify or revoke roles or permissions.
- Prevent self-elevation and preserve Owner-protection invariants.

### 62.3 Background-job permissions and trusted operations

- `system.jobs.manage` is limited to operational metadata inspection within an explicitly authorized operational scope. It does not grant unrestricted access to job payloads, business records, secrets or unrelated personal data.
- Inspection does not imply retry, cancellation, replay, resolution or other state-changing authority.
- Dead-letter-queue replay remains Owner-only under this conservative M1 baseline, with MFA/re-authentication, reason, audit and idempotency safeguards. No other human role receives replay authority by default.
- Outbox dispatch, job claiming/lease transitions, worker execution/retry scheduling, attempt-record creation and audit appends are trusted application/system operations. They receive no human role-permission seed.
- Human inspection must use sanitized metadata. Any future payload inspection requires a separately defined purpose, data scope and authorization path; absent that contract, deny.

### 62.4 DENY and expiry semantics

- An applicable active explicit DENY overrides every matching ordinary role grant and direct ALLOW.
- Expired or revoked overrides are ignored as grants and cannot authorize a request. Expiry is checked at authorization time; a cleanup worker is not the enforcement boundary.
- Missing, stale, ambiguous or unresolvable scope/context fails closed.
- These rules clarify the existing TDOC-03 §§13 and 25 baseline; they do not alter the canonical permission catalog.

### 62.5 TDOC-07 identifier status

The duplicate identifier in the canonical TDOC-07 open-issue table has been disambiguated:
- Copyright takedown/counter-notice and jurisdiction-specific legal workflow retains `M07-16`.
- Numeric spam/duplicate/link thresholds and false-positive handling now use `M07-16B`.

The canonical table no longer assigns the same identifier to two different issues. This is a local canonical-table correction only. A complete repository-wide reference inventory has not been established, so historical references to the former duplicated `M07-16` must be interpreted using their source context; no claim of global reference normalization is made. No other issue IDs were renumbered.

### 62.6 Verification boundary

- These clarifications are documentation-level defaults only.
- No permission seed, SQL, RLS policy, application code, CI workflow or runtime test was created or executed.
- The IP-007 G2 requirements for approved M1 specifications, test environment/synthetic data, operational CI checks, external dependency validation and explicit Owner G2 authorization are not all evidenced by this document.
- G2 remains **NOT PASSED**; M1 implementation remains **NOT AUTHORIZED**.

**END — WIF-M1-READINESS-09 CONSERVATIVE AUTHORIZATION CLARIFICATIONS**

## 63. WIF-M1-READINESS-10 — TDOC-07 duplicate-ID correction and current G2 gate evidence

**Recorded:** 2026-12-22  
**Branch:** `docs/ar-01-schema-union`  
**Starting revision:** `fa31b66fa4eb1149a54417a7dee887ae392893ba`  
**Scope:** Canonical TDOC-07 duplicate-ID correction and a fresh documentation/repository evidence check against IP-007 §8. This is not a gate approval.

### 63.1 Completed documentation correction

The canonical TDOC-07 open-issue table previously assigned `M07-16` to two different issues. The numeric spam/duplicate/link-threshold issue now uses `M07-16B`; the copyright takedown/counter-notice issue retains `M07-16`. The canonical table is unambiguous. Repository-wide legacy-reference normalization remains unverified and is not claimed complete.

### 63.2 IP-007 §8 G2 evidence matrix

| G2 requirement | Current evidence | Status |
|---|---|---|
| M1-relevant specifications reviewed and approved | Canonical M1 specifications remain Draft / not approved for implementation; full source-clause reconciliation remains partial. | OPEN |
| Acceptance criteria are testable | TDOC-02/03 and TDOC-13 contain acceptance/test requirements, but unresolved contracts and absent implementation/test harness prevent complete testability verification. | PARTIAL |
| Database, RLS, authentication and security contracts are consistent | Logical entity and permission crosswalks exist; physical schema, complete RLS policy matrix, trusted-context implementation and negative authorization evidence are absent. | PARTIAL |
| Test environment and synthetic-data strategy are defined | No executable test environment or verified provider project/configuration is evidenced in this repository. A concrete environment/data plan still needs to be recorded and provider access validated. | OPEN |
| Mandatory CI checks are agreed | IP-007/TDOC-13 describe required check categories, but the repository has no `.github` workflow, no GitHub Actions runs/checks and no verified passing required-check configuration at the inspected revision. | PARTIAL |
| Critical security test coverage is planned | TDOC-13 contains security test requirements/registers; test cases, fixtures, execution ownership and evidence are not yet complete. | PARTIAL |
| External dependencies affecting M1 are validated | Security Configuration Register and provider dependencies remain OPEN; Supabase Auth/MFA, database/RLS, email, Cloudflare and deployment capabilities/configurations have not been validated against actual project accounts. | OPEN |
| Explicit Owner G2 authorization is recorded | The Owner has approved M1 scope and routine Foundation design defaults; no explicit record states that all G2 criteria have passed and authorizes implementation start. | OPEN |

### 63.3 Gate disposition

The documentation correction in §63.1 is complete and re-fetched from the working branch. It does not close the remaining G2 requirements. No CI workflow, application code, SQL migration, provider configuration, deployment or runtime security test was created or executed in this update.

**G2: NOT PASSED.**  
**M1 implementation: NOT AUTHORIZED.**

The next work must close the OPEN/PARTIAL rows with actual artifacts and verification evidence, not status-only edits.

## 64. WIF-M1-READINESS-11 — M1 test-environment and synthetic-data strategy

**Status:** DOCUMENTED BASELINE — provisioning and provider validation remain OPEN.

### 64.1 Environment separation

| Environment | Purpose | Data | Credentials and external services |
|---|---|---|---|
| Local development | Developer implementation and deterministic tests | Generated synthetic fixtures only | Local Supabase or isolated test services; no production credentials; local email sink or test mail adapter. |
| CI test | Repeatable pull-request checks | Ephemeral synthetic dataset rebuilt per run | CI-scoped least-privilege secrets only where required; no production project or production data access. |
| Staging | Integrated auth, RLS, provider and end-to-end verification before release | Synthetic accounts and records; no copied production user data | Separate Supabase project, OAuth callback, email sender/test routing, Cloudflare/Vercel configuration and sandbox integrations. |
| Production | Real-user service after separate release approval | Production data only | Production-only secrets, access controls, monitoring, backup and incident controls. Never used as a test environment. |

Local, CI, Staging and Production must have separate project identifiers, credentials, callback URLs and storage boundaries. A missing or ambiguous environment identity must fail closed. Production secrets must never be copied into Local, CI or Staging.

### 64.2 Synthetic-data baseline

- Seed deterministic synthetic identities for Guest, Registered User, Content Editor, Moderator, Admin and Owner test personas; test personas must not correspond to real people.
- Cover all eight account statuses, verified/unverified identity states, MFA-enrolled/not-enrolled states, multiple-role combinations, scoped ALLOW/DENY overrides, active/expired/revoked grants and representative resource ownership/visibility states.
- Generate synthetic moderation cases, audit events, outbox events, background jobs, attempts and dead-letter records with non-sensitive payloads.
- Use reserved example domains and clearly synthetic names/addresses. Do not send messages to real recipients; route email to a local sink or controlled test inboxes.
- Never import production database snapshots, user exports, access logs, payment records or support tickets into test environments. If a future exception is considered, it requires a separate privacy/security approval and irreversible de-identification review.
- Make seed generation deterministic and resettable; tests must declare required fixtures and clean up after execution.
- Test secrets must be disposable, environment-scoped and least-privilege. No secret value may be committed to fixtures, logs or artifacts.

### 64.3 Verification still required

The strategy is now defined at the documentation level. Before G2, the team must provision or identify the isolated test project, verify environment separation, validate provider sandbox/callback/email behavior, confirm secret handling and demonstrate that synthetic fixtures can be created and reset. No such provisioning or provider verification is claimed by this section.

## 65. WIF-M1-READINESS-12 — mandatory CI baseline and critical security test plan

**Status:** CHECK SET DEFINED — CI implementation and test execution remain OPEN.

### 65.1 Mandatory CI check set

Every pull request targeting the controlled integration branch must eventually require these checks, with results tied to the exact commit:

1. Markdown/document integrity: canonical paths, required metadata, internal links, duplicate document/requirement IDs and unresolved placeholders in controlled documents.
2. Formatting and static analysis for every language/toolchain actually present in the repository.
3. Dependency installation from the committed lockfile and dependency vulnerability/license review.
4. Type checking and linting for application packages.
5. Unit tests for deterministic domain rules, authorization evaluation and state transitions.
6. Integration tests for database constraints, migrations, Supabase Auth contracts, RLS and trusted server authorization context.
7. Production build and configuration validation.
8. E2E tests for critical authentication, account lifecycle and role-specific workflows.
9. Secret scanning and repository security checks.
10. Migration/rollback validation against an ephemeral non-production database.

Checks that require application source or a database must be added when those components exist; a documentation-only workflow must not be represented as satisfying application, RLS or runtime checks. Required status checks and branch protection must be enabled and verified before relying on CI as a gate.

### 65.2 Critical M1 security test cases

| Test family | Required positive/negative cases |
|---|---|
| Authentication and identity | Unauthenticated request denied; forged client identity/role/status ignored; invalid or expired verification/recovery challenge rejected; MFA enforced for Owner and every Admin. |
| Account lifecycle | Each of the eight states enforces its allowlist; invalid transitions denied; restoration does not bypass overlapping restrictions; deletion state cannot be client-mutated. |
| RBAC and overrides | Least-privilege role defaults; multi-role behavior; explicit DENY overrides ALLOW; expired/revoked grants do not authorize; scope mismatch and missing/stale context deny. |
| Owner governance | Non-Owner cannot create/modify/assign/revoke roles or permission grants; self-elevation denied; sensitive actions require re-authentication, reason and audit. |
| RLS and isolation | Cross-user reads/writes denied; public/private visibility enforced; direct database access cannot bypass server authorization; service-role credentials never reach client context. |
| Moderator scope | Assigned/open-case-only access; read-only minimum fields; no general directory, email, credential, session or unrelated profile access. |
| Background jobs | Human inspection limited to sanitized metadata; no implied retry/cancel/replay; DLQ replay Owner-only, audited and idempotent; worker-only transitions cannot be forged by human roles. |
| Audit integrity | Ordinary application roles cannot update/delete audit records; required security actions append attributable records; secrets and unnecessary sensitive payloads are absent. |
| Abuse and operational controls | Rate limits and lockout/recovery behavior resist enumeration and abuse; webhook signatures and idempotency are verified where enabled. |

Each test must record commit, environment, tool/version, UTC time, test identifier, requirement link, expected/actual result, pass/fail and sanitized artifact location in accordance with IP-007 §7. No test in this table is claimed as executed.

### 65.3 Gate impact

The CI check set and critical security test plan are now defined at the documentation level. They are not operational: no workflow, application test harness, RLS test database, passing run or branch-protection requirement has been established. G2 remains NOT PASSED until the required implementation and evidence exist.


## Current evidence update — 2026-12-27 (WIF-M1-READINESS-14)

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**.
