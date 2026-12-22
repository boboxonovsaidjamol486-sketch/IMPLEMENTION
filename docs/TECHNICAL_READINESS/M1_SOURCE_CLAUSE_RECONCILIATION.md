# M1 Source-Clause Reconciliation and G2 Evidence Checklist

**Task:** WIF-M1-READINESS-01  
**Status:** DRAFT — Owner review required  
**Baseline:** WIF-M1-READINESS-01 task start commit ddee3583a0092e5d0dd254647ec95f590048dc1e  
**Updated:** 2026-12-22  
**Decision basis:** Owner-approved D1–D5 are recorded in M1_PREPARATION_DECISION_REGISTER.md.

**Basis:** R = destination text read for this clause. S = outline or keyword check only; confirm before closing.  
**Limit:** Dispositions are per requirement ID, not per paragraph. PRD Sections 01 and 04–10 have no paragraph-level pass here.

**Revised totals after applying D1–D5 and the current evidence pass:** FULL 31, PARTIAL 29, GAP 0, NOT_APPLICABLE 7 (67 requirement IDs total).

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
- S entries are not eligible for closure without reading the destination text and verifying the source requirement.

## 3. Authentication (PRD 02)

| Clause | Disposition | Basis | Destination | Evidence / gap | Unresolved dependency |
|---|---|---|---|---|---|
| AUTH-001 | FULL | R | TDOC-03 §§5.1–5.3 | Mandatory verification, pre-verification limits and safe failure behavior represented | Exact challenge format, expiry, resend cooldown and attempt limits remain open |
| AUTH-002 | FULL | R | TDOC-03 §§5.4, 9 | Secure provider-managed sessions represented; Remember Me is optional in PRD and not specified | None required for source coverage |
| AUTH-003 | FULL | R | TDOC-03 §6 | Safe identity linking; no email-only account merge | Provider edge cases |
| AUTH-004 | FULL | R | TDOC-03 §7.2 | Generic response; time-limited, single-use recovery link and notification | Exact password policy and provider settings |
| AUTH-005 | FULL | R | TDOC-03 §§9, 16.3, 19.1 | Session changes, sign-out-all, events and rate-limit controls represented | Numeric limits and provider capability |
| AUTH-006 | FULL | R | TDOC-03 §8 | D1 applied: MFA mandatory for Owner and every Admin | Supabase MFA capability and recovery configuration |
| AUTH-007 | PARTIAL | R | TDOC-03 §9 | Session listing/termination is conditional on provider support | Supabase capability check |
| AUTH-008 | PARTIAL | S | TDOC-03 §§3, 11, 20 | Self permissions exist; export categories not fully reconciled | SEC/PRIV export items |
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
| ROLE-011 | PARTIAL | R | TDOC-03 §13 | Deny-overrides present; multi-override precedence open | Decision table |
| ROLE-012 | FULL | R | TDOC-03 §13.4 | Expiry enforced at authorization time | None for source coverage |

## 5. Security (PRD 11)

| Clause | Disposition | Basis | Destination | Evidence / gap | Unresolved dependency |
|---|---|---|---|---|---|
| 11.001 | PARTIAL | S | TDOC-01 §12; TDOC-13 §9 | Per-feature threat assessment not operational | Security risk register |
| 11.002 | PARTIAL | R | TDOC-03 §§5–9, 14 | Authentication/MFA/session requirements represented but provider-dependent details remain | D1 applied; provider verification |
| 11.003 | PARTIAL | R | TDOC-03 §§12–15 | RLS principles only; no policy matrix | SEC-04, SEC-05 |
| 11.004 | PARTIAL | S | TDOC-02 §14; TDOC-01 §12.3 | Privacy-default matrix missing | PRIV-10 |
| 11.005 | PARTIAL | S | Privacy retention register | Inventory rows open | PRIV-03 and legal review |
| 11.006 | PARTIAL | S | TDOC-03 §19.2 | No approved age/consent rule | Legal review |
| 11.007 | PARTIAL | S | TDOC-03 §18; TDOC-10 | Retention durations open | PRIV-04–15 |
| 11.008 | PARTIAL | S | TDOC-01 §12; TDOC-14 §8.3 | Secret manager and rotation details open | SEC-07 |
| 11.009 | PARTIAL | S | TDOC-01 §§12, 12.5; TDOC-12 | Header values and deployed configuration open | SEC-06 |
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
| TECH-003 | PARTIAL | R | TDOC-01 §5.1 | Project structure and main route list absent | Add before implementation |
| TECH-004 | PARTIAL | R | TDOC-01 §§5.2–5.4, 8 | Rolling 72-hour quota not found in technical documents | M2 content specification |
| TECH-005 | PARTIAL | R | TDOC-01 §7; TDOC-02 | Phase-1 table subset not approved | O-01 |
| TECH-006 | FULL | R | TDOC-03 §§3, 13, 15 | Canonical account statuses supersede older PRD state list under OD-03 | None for source coverage |
| TECH-007 | PARTIAL | R | TDOC-01 §8; TDOC-12 | API standards and endpoint-inventory governance are represented; concrete endpoint inventory remains open | Endpoint inventory and per-domain ownership |
| TECH-008 | NOT_APPLICABLE | S | TDOC-04, TDOC-05, TDOC-08 | Later phase; type list superseded by OD-02 | M2 |
| TECH-009 | NOT_APPLICABLE | S | TDOC-05 | Later phase | M2 |
| TECH-010 | NOT_APPLICABLE | S | TDOC-06 | Later phase | M5 |
| TECH-011 | PARTIAL | S | TDOC-01 §9; TDOC-02 §12.5 | Only queue foundation is M1; operational values are later-phase detail | TDOC-09 values |
| TECH-012 | PARTIAL | S | TDOC-01 §7.6; TDOC-10 | M1 security contract only; storage detail remains elsewhere | TDOC-10 |
| TECH-013 | NOT_APPLICABLE | S | TDOC-08 | Later phase | M4 |
| TECH-014 | NOT_APPLICABLE | S | TDOC-11 | Later phase | M5 |
| TECH-015 | PARTIAL | R | TDOC-01 §12 | Depends on open security requirements | SEC items |
| TECH-016 | FULL | R | TDOC-13 §§3–9, 13–16 | Testing levels, toolchain, critical business/security coverage, CI and D4 defect exception boundary represented | Test execution and evidence are later gates |
| TECH-017 | FULL | R | TDOC-01 §15; TDOC-13 §§10–12 | Performance, Core Web Vitals, responsive design, WCAG, SEO and internationalization requirements represented | Measurement, accessibility audit and OD-06 baseline/budgets |
| TECH-018 | FULL | R | TDOC-14 §§3–8 | Environment separation, Git workflow, CI/CD, migrations, release controls and secret handling represented | Verify actual provider plans/settings before production |
| TECH-019 | FULL | R | TDOC-14 §§9–12 | Monitoring, backup, restore lifecycle, RPO/RTO and restore-test requirements represented | Actual restore test and provider capability evidence |
| TECH-020 | NOT_APPLICABLE | R | TDOC-13/14 | Release criteria are later phase | M6–M7 |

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
- Approve the Phase-1 table subset in TDOC-02 (O-01), including whether consent tables belong in it.
- Assign an accountable owner for the privacy retention register (PDR-01).
- Review this clause reconciliation and its S-basis rows.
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
2. Every remaining S row remains provisional until destination text is read and source wording is checked. In this pass, PRD 11.012 and 11.014 source clauses and their destination requirements were read; both remain PARTIAL because provider/legal evidence and jurisdiction-dependent implementation details remain open.
3. The FULL disposition indicates text coverage only; it does not indicate implementation readiness, provider support, test success or legal compliance.
4. PRD 11.013 remains PARTIAL, not GAP: the required policy set is tracked in LEGAL_POLICY_READINESS_REGISTER.md, but the policy texts and qualified legal approvals are not complete. D3 determines document placement, not legal content or legal approval.
5. G2 is NOT PASSED. No implementation authorization is granted by this document.

**END — M1 SOURCE-CLAUSE RECONCILIATION — DRAFT / OWNER REVIEW REQUIRED**
