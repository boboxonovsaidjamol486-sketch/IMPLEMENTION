# M1 TDOC-03 Authentication & Account Lifecycle Merge Map

**Project:** WHAT IF LAB  
**Artifact ID:** M1-TDOC03-MERGE-MAP  
**Status:** DRAFT — RECONCILIATION ARTIFACT; NOT APPROVED FOR IMPLEMENTATION  
**Branch:** `docs/ar-01-schema-union`  
**Canonical target:** TDOC-03 — Authentication & Authorization Specification  
**Source drafts:** Current TDOC-03 and current TDOC-04  
**Authority:** CR-037; approved PRD Sections 02, 03 and 11; Owner Decisions OD-01–OD-08

---

## 1. Purpose and constraints

This map defines how the two current drafts are to be consolidated into the single canonical TDOC-03 subject in the CR-037 / TR-003 inventory: **Authentication & Authorization**.

It is an additive planning artifact. It does not modify, rename, delete, or approve either source draft. It does not authorize schema migrations, Supabase configuration, application code, production email, OAuth, RLS policy deployment, or any other implementation.

The consolidation must preserve every source requirement. Repeated descriptions may be merged, but no unique requirement may be discarded. The canonical TDOC-03 must distinguish:
- authentication identity and credential authority;
- account lifecycle state and transition policy;
- authorization roles, permissions, scope and enforcement;
- user-facing authentication/security flows;
- audit, privacy and failure-handling requirements;
- Phase-1 Foundation design from later-phase product implementation.

## 2. Source inventory

| Source | Current file | Source SHA on audited branch | Canonical disposition |
|---|---|---|---|
| Current TDOC-03 | `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` | `0e68fd59b21563655094f47ca9ae3bccf6a805b2` | Primary authorization/authentication source; retain its role catalog, permission catalog, evaluation, enforcement, audit and acceptance material. |
| Current TDOC-04 | `docs/TECHNICAL_DOCUMENTATION/04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` | `1101e7c37c6c185883b041a90a1b665cc607bf98` | Merge its account-state model and authentication flows into canonical TDOC-03; preserve its detailed data-retention/deletion dependencies as cross-references to TDOC-10. |
| TDOC-02 | `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` | `edfa4cab2de30398d7791d12cab0e30df6d71a2d` | Schema authority for identity linkage, account status, RBAC entities, audit records and reliable-processing entities. |
| PRD Section 02 | `docs/PRD/Section 02 — Authentication & User Accounts.md` | `b8b22bd5a06e5cbbd7545a87d1035c720db27496` | Product requirement authority for AUTH-001 through AUTH-010. |
| PRD Section 03 | `docs/PRD/SECTION 03 — USER ROLES & PERMISSIONS.md` | `ee9cd1360e145273fac2321d1ba289203a2f4260d` | Product requirement authority for ROLE-001 through ROLE-012. |
| PRD Section 11 | `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` | `cb7d469b8e6bbb2e13415972275dc583ae5d2b71` | Cross-cutting security/privacy authority. TDOC-03 absorbs only authentication and authorization portions; other subjects remain owned by their corresponding canonical TDOCs. |

## 3. Canonical TDOC-03 target structure

The consolidated document should use this logical structure. Section numbering may be adjusted during final assembly, but the ownership boundaries must remain.

1. Purpose, scope, status language and M1 boundary.
2. Governing requirements and traceability.
3. Identity, authentication and credential authority.
   - Supabase Auth identity boundary and profile separation.
   - Email/password registration and mandatory verification.
   - Email/password sign-in and secure sessions.
   - Google OAuth and safe account linking.
   - Password change, reset and recovery.
   - MFA, recovery codes and privileged-account requirements.
4. Canonical account lifecycle.
   - The eight-value `account_status` enum.
   - Transition principles and transition matrix.
   - Pre-verification and restricted-state access.
   - Suspension, restriction, ban, restoration and deletion-request states.
   - Security-sensitive transition authorization and audit.
5. Session, authentication security and notifications.
   - Session listing, individual revocation and sign-out-all.
   - Suspicious/new-device events.
   - Essential security notifications.
   - Abuse controls, rate limits and generic responses.
6. Canonical role catalog and team baseline.
7. Permission catalog and role-to-permission policy.
8. Authorization evaluation, multiple roles, deny-overrides and resource scope.
9. Owner protection, temporary roles/grants and sensitive-action verification.
10. Server-side authorization, PostgreSQL RLS responsibilities and identity trust boundaries.
11. Audit, privacy and security requirements specific to authentication/account/authorization events.
12. Data contracts and schema ownership (cross-reference TDOC-02; no duplicate schema definition).
13. Failure handling, idempotency and operational dependencies (cross-reference TDOC-02 and TDOC-09).
14. Acceptance criteria, test scenarios and unresolved decisions.
15. Source references and traceability matrix.

## 4. Source-section to canonical-section merge map

### 4.1 Current TDOC-03

| Current source section | Canonical target | Action | Preservation notes |
|---|---|---|---|
| §1 Purpose and scope | §§1–2 | Retain and expand | Explicitly add account lifecycle flows now held in current TDOC-04. Keep design-only / no implementation authorization statement. |
| §2 Governing requirements | §2 | Merge | Preserve CR-022, CR-023, CR-031, OD-03 and OD-08; include both PRD Sections 02 and 03 plus relevant Section 11 clauses. |
| §3 Authentication model | §§3–5 | Merge | Retain identity authority, auth methods, MFA and account-status authorization checks. Expand with detailed flows from current TDOC-04. |
| §3.1 Identity authority | §3.1 | Retain | Supabase Auth owns credentials and provider-managed sessions; profile is separate and linked by Auth UUID; never duplicate secrets/tokens. |
| §3.2 Authentication methods and account security | §§3–5 | Merge | Preserve email/password, mandatory verification, Google OAuth, password reset, session revocation, suspicious-login notifications, rate limits and MFA policy. |
| §3.3 Account lifecycle | §4 | Replace partial summary with full merged model | Retain eight statuses and explicit separation from roles/entitlements; use current TDOC-04 transition matrix as the detailed source. |
| §4 Canonical role catalog | §6 | Retain | Preserve all six role codes, assignment authority and distinction from subscription/account status. |
| §4.1 Initial team role baseline | §6 | Retain | Preserve Founder/Owner, Moderator, Content Editor and reserved Admin baseline; no shared Owner credentials. Keep actual identity-to-role assignment in secured Owner workflow. |
| §5 Permission catalog | §7 | Retain | Preserve every permission code and domain grouping. Reconcile feature-specific permissions with canonical TDOCs before G2; do not silently remove or broaden grants. |
| §6 Default role-to-permission matrix | §7 | Retain | Preserve explicit grants, no implicit broad Admin permissions, Moderator financial exclusion, Content Editor publish restriction, self/public scope and Guest read-only scope. |
| §6.1 Explicit role baselines | §7 | Retain | Preserve all six role baselines. Verify consistency with the PRD and later content/community/billing/dashboard specifications. |
| §7 Authorization evaluation algorithm | §8 | Retain | Preserve ordered server-side evaluation, fail-closed behavior, resource ownership and transactional execution. |
| §7.1 Multi-role behavior | §8 | Retain | Preserve combined grants, deny-overrides, immediate effect of role revocation and separation from subscription entitlement. |
| §7.2 Owner protection | §9 | Retain | Preserve protection from ordinary demotion, suspension, lockout or override; succession/recovery remains separately controlled and audited. |
| §7.3 Temporary permissions and roles | §9 | Merge | Consolidate with ROLE-012 flow; retain expiry-at-authorization-time, early revoke/extend, scope, reason and historical audit. |
| §7.4 Scope and resource ownership | §8 | Retain | Preserve row/resource ownership, visibility, lifecycle, account status and data-classification checks. |
| §8 Sensitive action policy | §9 | Merge | Combine with ROLE-010 and authentication re-verification/MFA flow. Keep action-specific verification policy; do not invent a universal freshness window. |
| §9 Server enforcement and RLS | §10 | Retain | Preserve trusted Auth context, centralized authorization, least privilege, deny-by-default RLS, no service-role exposure and no trust in user-editable JWT metadata. |
| §10 Audit requirements | §11 | Merge | Combine with AUTH-005/AUTH-010, ROLE-007/008/010/012 and relevant Section 11.017 controls. Keep append-only/tamper-evident requirements and secret minimization. |
| §11 Acceptance criteria | §14 | Merge | Preserve all role, permission, authorization, revocation, Owner-protection, RLS and audit checks; add lifecycle/authentication tests from current TDOC-04. |
| §12 Open decisions and dependencies | §14 | Merge and reconcile | Preserve all unresolved permission catalog, Admin delegation, override conflict, restricted-state, MFA freshness, RLS and feature dependency items. Close only with evidence/approved decision. |
| §13 Source references | §15 | Merge | Include both current source drafts, PRD Sections 02/03/11, TDOC-02, CR-037 and owner decision register. |

### 4.2 Current TDOC-04

| Current source section | Canonical target | Action | Preservation notes |
|---|---|---|---|
| §1 Purpose | §1 | Merge | Expand canonical scope to include account lifecycle and end-user authentication flows. |
| §2 Governing source requirements | §2 | Retain and extend | Preserve AUTH-001–AUTH-010, relevant Section 11 principles, OD-03 and OD-08. Add ROLE-001–ROLE-012 traceability from current TDOC-03. |
| §3 Canonical account status model | §4 | Retain as authoritative detailed lifecycle source | Preserve all eight enum values, meanings and default access postures. The enum must match TDOC-02 exactly. |
| §3.1 Transition principles | §4 | Retain | Preserve server-only state changes, audit fields, fail-closed invalid transitions, RESTORED as an event/transition and terminal anonymized state. |
| §3.2 Transition matrix | §4 | Retain | Preserve every listed transition and condition. Keep unresolved banned/suspended deletion, legal-hold and unverified-account cleanup cases open until their owning specs resolve them. |
| §4 Email registration and verification | §3 | Retain | Preserve registration sequence, PENDING_VERIFICATION, branded verification message, server-side validation, expiry, single use and abuse controls. |
| §4.1 Registration flow | §3 | Retain | Preserve all ten logical steps; implementation provider details remain subject to capability verification. |
| §4.2 Verification challenge security | §3 / §5 | Retain | Preserve challenge integrity, purpose binding, expiry, attempt limits, resend controls and non-disclosure of secrets. Numeric defaults remain unapproved unless separately decided. |
| §4.3 Unverified account permissions | §4 / §8 | Retain | Preserve restricted pre-verification behavior; align exact allowed actions with product and account-state policy. |
| §5 Email/password sign-in | §3 / §5 | Retain | Preserve credential validation, account-status and MFA checks, secure session, separate authorization evaluation, suspicious-login processing and generic responses. |
| §6 Google OAuth and account linking | §3 | Retain | Preserve state/nonce/redirect validation, verified identity checks, safe linking, no silent merge, provider identity handling and safe unlink behavior. |
| §7 Password change and recovery | §3 / §5 | Retain | Preserve recent re-authentication, privileged MFA, provider-managed credential changes, session revocation policy, audit and essential notification. |
| §7.1 Authenticated password change | §3 / §5 | Retain | Preserve ordered flow and no secret disclosure in notifications. |
| §7.2 Password reset | §3 / §5 | Retain | Preserve generic responses, rate limiting, time-limited single-use reset and secure token handling. |
| §8 Multi-factor authentication | §3 / §9 | Merge | Reconcile MFA requirements with current TDOC-03 and ROLE-010. Preserve mandatory Owner/privileged Admin, recommended staff roles, optional ordinary users, authenticator app, one-time recovery codes and strong recovery controls. |
| §9 Session management | §5 | Retain | Preserve session list, device/browser, last activity, approximate location only when reliable, current-session marker, individual termination and sign-out-all. Never expose tokens or raw IP/risk internals to ordinary users. |
| §9.1 User-facing Security & Sessions page | §5 | Retain | Preserve all user-visible fields and privacy restrictions. |
| §9.2 Session lifecycle | §5 | Retain | Preserve creation, refresh, termination, sign-out-all and security-triggered revocation; provider-specific capabilities require verification. |
| §10 Suspicious authentication activity and notifications | §5 / §11 | Retain | Preserve event types, sanitized context, correlation ID and essential security email events. Marketing preferences must not disable essential security notices. |
| §10.1 Security events | §5 / §11 | Retain | Preserve all listed events, including OAuth linking/unlinking and deletion lifecycle events; do not log credentials, OTPs, recovery codes or bearer tokens. |
| §10.2 Essential security emails | §5 | Retain | Preserve mandatory security notifications and delivery-state handling. |
| §11 Account deletion and 30-day cancellation | §4 / §11 | Split ownership | Canonical TDOC-03 owns account-state transitions, secure confirmation, cancellation eligibility and authentication requirements. Canonical TDOC-10 owns retention, data deletion/anonymization, legal holds, backups, third-party deletion and public-contribution treatment. |
| §11.1 Request initiation | §4 | Retain | Preserve confirmation, re-authentication/MFA, audit and DELETION_REQUESTED / DELETION_SCHEDULED transitions. |
| §11.2 Exact deadline calculation | §4 | Retain | Preserve exact UTC deadline semantics and server-recorded confirmation timestamp. TDOC-02 owns field types/storage details; TDOC-10 owns retention/deletion execution. |
| §11.3 During cancellation period | §4 / §10 | Retain and cross-reference | Preserve access restrictions, cancellation flow and safeguards; align with authorization matrix. |
| §11.4 After deadline | §4 / §11 | Split ownership | Preserve state transition and successful-job condition in TDOC-03; move detailed deletion/anonymization and provider/backup processing to TDOC-10. |
| §11.5 Public contributions and legal holds | §11 | Cross-reference TDOC-10 and community/content TDOCs | Do not duplicate the legal/retention policy. Preserve the dependency and unresolved product/legal handling. |
| §12 Data and event requirements | §12 | Retain as logical contract; schema cross-reference | Preserve required logical capabilities; TDOC-02 alone owns table/entity definitions. Do not create duplicate credential, OTP, session-token or recovery-secret tables. |
| §13 Abuse controls and privacy safeguards | §§5, 11 | Merge | Preserve layered rate limiting, generic responses, server validation, CSRF/cookie controls, secret protection, data minimization and age/jurisdiction legal review. |
| §14 Failure handling and operational requirements | §13 | Retain | Preserve transactional/idempotent transitions, email failure semantics, retry safety, DLQ dependency, fail-closed security actions and support boundaries. |
| §15 Acceptance criteria | §14 | Merge | Preserve every registration, verification, sign-in, OAuth, password, MFA, session, lifecycle, notification and release-readiness criterion. |
| §16 Open items before G2 | §14 | Merge and reconcile | Preserve L-01 onward. Track SMTP/provider verification, challenge policy, session revocation, OAuth edge cases, restricted-state matrix, ban/deletion interaction and public contribution treatment. |
| §17 Source references | §15 | Merge | Preserve source links and add PRD Section 03, TDOC-02 and current TDOC-03 references. |

## 5. Product-requirement traceability

### 5.1 PRD Section 02 — AUTH-001 through AUTH-010

| Requirement | Canonical target | Required evidence to preserve |
|---|---|---|
| AUTH-001 Email Registration | §3 and §4 | Email/password registration; mandatory verification; PENDING_VERIFICATION; restricted pre-verification access. |
| AUTH-002 Email Sign In | §3 and §5 | Email/password sign-in; secure sessions; optional Remember Me only if compatible with session security policy. |
| AUTH-003 Google OAuth | §3 | Registration/sign-in; secure OAuth validation; safe account linking and duplicate-account prevention. |
| AUTH-004 Password Recovery | §3 and §5 | Time-limited single-use reset link; secure token handling; post-change notification. |
| AUTH-005 Security Controls | §§3, 5, 10, 11 | Password change, sign-out-all, suspicious activity, rate limiting, brute-force protection. |
| AUTH-006 Two-Factor Authentication | §§3 and 9 | Optional ordinary-user MFA; mandatory Owner/Admin MFA; authenticator app and recovery codes. |
| AUTH-007 Active Session Management | §5 | Session list, device/browser, last activity, approximate location where reliable, individual termination, sign-out-all, current session and no plaintext tokens. |
| AUTH-008 Profile and Account Data | §§3, 11, 12 | Permitted profile updates, account export, security settings; schema and retention ownership cross-referenced. |
| AUTH-009 Account Deletion and Recovery | §§4 and 11 | Confirmation, secure verification, 30-day cancellation, cancellation flow, post-deadline deletion/anonymization, lawful financial retention and public-contribution explanation. |
| AUTH-010 Security Notifications | §§5 and 11 | New-device, password/email changes, MFA changes, deletion requests and suspicious attempts; essential notices separate from marketing. |

### 5.2 PRD Section 03 — ROLE-001 through ROLE-012

| Requirement | Canonical target | Required evidence to preserve |
|---|---|---|
| ROLE-001 Owner | §§6–9 | Full platform control, protected Owner invariants and mandatory MFA. |
| ROLE-002 Admin | §§6–9 | Explicitly granted operational permissions; no self-elevation; no implicit Finance/Owner security access. |
| ROLE-003 Moderator | §§6–8 | Reports, moderation, authorized restrictions and appeals; no Finance/Billing or team-role governance. |
| ROLE-004 Content Editor | §§6–8 | LAB Originals, Topic Library and sources; submit/review; publishing only by explicit Owner authorization; no role or financial access. |
| ROLE-005 Registered User | §§6–8 | Community creation/participation, comments, reactions, Collections, own profile and own content within rules. |
| ROLE-006 Guest | §§6–8 | Public read-only Discover/content/profile/Collection access; no create/comment/save. |
| ROLE-007 Role Assignment | §§6, 9, 11 | Owner-only assignment/modification/revocation, no privilege elevation, audit and affected-user notification. |
| ROLE-008 Audit Requirements | §11 | Actor, target, previous/new role, permissions added/removed, timestamp and reason. |
| ROLE-009 Permission Management | §§7–8, 10 | Granular stable permission IDs, least privilege, server and database enforcement. |
| ROLE-010 Extra Verification | §9 | Recent password/MFA according to action risk, reason and full audit for sensitive actions. |
| ROLE-011 Multiple Roles | §8 | Combined grants, explicit deny-overrides, protected Owner, server checks and immediate revocation. |
| ROLE-012 Temporary Roles and Expiration | §9 | Expiration, automatic effective revocation, early revoke/extend and audit history. |

### 5.3 PRD Section 11 — relevant ownership only

| PRD Section 11 subject | TDOC-03 treatment |
|---|---|
| §11.001 Security Architecture & Threat Model | Preserve authentication/authorization threat assumptions and fail-secure principles; full threat model remains in security/architecture documentation. |
| §11.002 Authentication & Account Security | Direct requirement source for canonical TDOC-03 authentication, MFA, sessions and account security. |
| §11.003 Authorization, RBAC & Database Security | Direct requirement source for canonical TDOC-03 roles, authorization and RLS responsibilities. |
| §11.004–§11.008 Privacy, processing, minors, retention, encryption/secrets | Preserve only auth/account-specific controls and cross-reference the owning privacy, storage/security and retention TDOCs. |
| §11.009 Application Security & Vulnerability Protection | Preserve authentication/API validation, access-control, rate-limit and secret-protection dependencies; broader application security remains cross-cutting. |
| §11.010 Infrastructure, Backups & Disaster Recovery | Cross-reference canonical deployment/recovery and storage specifications; not owned by TDOC-03. |
| §11.011 Security Monitoring & Incident Response | Preserve authentication/security event inputs and privileged-action events; incident lifecycle remains with security/Owner operations documentation. |
| §11.012 Third-Party Services & International Transfers | Preserve provider identity, OAuth, Auth/email processor and data-transfer dependencies; provider registry/legal review remains elsewhere. |
| §11.013–§11.016 Legal policies, consent, copyright, security testing | Cross-reference relevant owning specifications; do not absorb unrelated product/legal workflows into TDOC-03. |
| §11.017 Administrative Security & Audit | Preserve team boundaries, MFA, administrative authorization, sensitive-action audit and no shared Owner credentials. |
| §11.018 Final Acceptance Criteria | Cross-reference as platform-wide release gate; TDOC-03 supplies authentication/RBAC evidence only. |

## 6. Cross-document contracts and ownership boundaries

| Concern | Canonical owner | TDOC-03 contract |
|---|---|---|
| Auth identity, credentials, provider sessions | Supabase Auth; architecture in TDOC-01 | Consume trusted identity/session context; never duplicate credentials or tokens. |
| Profile linkage, account_status field, RBAC tables, audit schema | TDOC-02 | Define semantics and logical behavior; do not redefine schema entities. |
| Role catalog, permission catalog and authorization policy | TDOC-03 | Authoritative behavior and permission semantics. |
| Account lifecycle and authentication flows | TDOC-03 | Authoritative state machine and auth flow behavior. |
| Content-specific permissions and editorial lifecycle | TDOC-04 canonical Content Management | TDOC-03 defines permission primitives; content TDOC defines resource-level workflow and exact feature actions. |
| Community restrictions, moderation and appeals | TDOC-07 canonical Community/Moderation | TDOC-03 defines authorization primitives; community TDOC defines moderation case lifecycle and policy. |
| Notification delivery and background jobs | TDOC-09 | TDOC-03 defines security events and essential notification triggers; TDOC-09 defines delivery/retry mechanics. |
| Privacy retention, deletion/anonymization and legal holds | TDOC-10 and applicable legal/privacy specs | TDOC-03 defines deletion request states and authorization; TDOC-10 defines data lifecycle execution and retention. |
| Storage/media access | TDOC-10 canonical Storage & Media Security | TDOC-03 defines access-control principles only; storage TDOC owns bucket/object policy. |
| Security architecture and threat model | TDOC-01 plus relevant security cross-cutting specification | TDOC-03 supplies authentication/RBAC threat cases and controls. |
| API contracts | TDOC-12 | TDOC-03 defines authorization decisions required by API operations; TDOC-12 defines endpoint contracts. |
| Testing and acceptance | TDOC-13 | TDOC-03 defines required auth/RBAC test outcomes; TDOC-13 defines test organization and release evidence. |

## 7. Required reconciliation checks before canonical assembly

1. **Account-status union:** verify exactly these eight values everywhere: `ACTIVE`, `PENDING_VERIFICATION`, `RESTRICTED`, `SUSPENDED`, `BANNED`, `DELETION_REQUESTED`, `DELETION_SCHEDULED`, `DELETED_ANONYMIZED`. `RESTORED` remains a transition/event, never a ninth status.
2. **Transition completeness:** retain every transition in current TDOC-04 §3.2 and keep the unresolved banned/suspended deletion, legal-hold and expired-unverified cleanup cases explicit.
3. **Identity boundary:** no app-owned password, OTP, reset-token, recovery-secret or bearer-token storage; profile references Supabase Auth identity as defined in TDOC-02.
4. **Role and entitlement separation:** account status, role membership, verification, MFA, subscription and entitlement remain distinct dimensions.
5. **Role/permission integrity:** preserve all six roles, all current permission identifiers, Owner-only team-role governance, no Admin self-elevation, deny-overrides and temporary grant expiry.
6. **MFA consistency:** Owner and privileged Admin mandatory; Moderator/Content Editor recommended; ordinary Registered User optional, unless a later approved product/security decision changes this.
7. **Sensitive-action verification:** preserve action-specific recent re-authentication/MFA and reason requirements; no unsupported universal timeout.
8. **Session-provider capability:** verify actual Supabase Auth session listing/revocation capabilities before promising exact device/session controls; do not invent undocumented provider behavior.
9. **OAuth linking:** preserve explicit proof of account control and safe unlink/recovery behavior; no silent merge based only on matching email.
10. **Deletion deadline:** exact 30-day period is calculated from server-recorded secure confirmation time in UTC; TDOC-02 owns storage types and TDOC-10 owns retention/deletion execution.
11. **Audit completeness:** role changes, permission changes, account-state transitions, auth security events, sensitive actions and deletion transitions remain auditable; secrets never enter logs.
12. **RLS and server checks:** preserve deny-by-default and server-side authorization; no frontend-only security or client-trusted role/account status.
13. **Notification boundary:** essential security notifications cannot be disabled as marketing; delivery/retry mechanics remain TDOC-09.
14. **M1 scope:** design/specification work may cover the complete canonical TDOC-03 subject, but implementation remains limited to the M1 Foundation scope and the phase gates defined by OD-07/OD-08. No implementation begins merely because this map exists.

## 8. Open issues to carry forward

| ID | Issue | Required resolution / owner |
|---|---|---|
| M03-01 | Exact allowed actions for `RESTRICTED`, `DELETION_REQUESTED` and `DELETION_SCHEDULED` accounts | Resolve against account-state matrix, community rules and product UX before G2. |
| M03-02 | Banned/suspended account deletion request and restoration interactions | Align moderation, privacy and legal requirements; preserve audit history. |
| M03-03 | Expired unverified account cleanup timing | Define retention period and cleanup behavior in TDOC-10; no arbitrary default. |
| M03-04 | MFA/re-authentication freshness and recovery escalation | Threat-model-backed action-risk policy; no invented universal window. |
| M03-05 | Supabase session listing/revocation capability and metadata projection | Verify provider-supported behavior and define only the minimum safe metadata. |
| M03-06 | OAuth account-linking edge cases and provider unlink behavior | Provider-specific review and duplicate-account tests. |
| M03-07 | Verification challenge expiry, resend cooldown and attempt limits | Security review and provider capability check; numeric values remain proposals until approved. |
| M03-08 | Final permission seed catalog and feature-specific operation mapping | Cross-check all canonical feature TDOCs before G2. |
| M03-09 | Admin delegation scope and override-conflict resolution | Preserve conservative default: no implicit Admin role/permission governance. |
| M03-10 | Public contributions, legal holds, financial retention and backup deletion | TDOC-10 plus qualified legal review; TDOC-03 only references lifecycle triggers. |
| M03-11 | Security email delivery and failure/retry policy | TDOC-09 and selected email provider; no false verification/deletion completion on delivery failure. |
| M03-12 | Final RLS helper functions and trusted execution context | TDOC-02 schema + TDOC-12 API + implementation review; fail closed. |

## 9. Merge execution sequence

1. Preserve both current source drafts unchanged.
2. Use this map as the requirement-level consolidation plan.
3. Assemble a new canonical TDOC-03 draft with the target structure in §3.
4. Transfer all unique requirements and acceptance criteria; mark unresolved details as open rather than guessing.
5. Reconcile the eight account statuses and transition matrix against TDOC-02 and OD-03.
6. Run a requirement traceability check for AUTH-001–AUTH-010, ROLE-001–ROLE-012 and relevant PRD Section 11 clauses.
7. Run a cross-reference check against TDOC-02 and the future canonical TDOC-04, TDOC-07, TDOC-09, TDOC-10, TDOC-12 and TDOC-13.
8. Only after source-to-target coverage is verified should the canonical filename/ID normalization plan be applied. Do not delete or rename source drafts until the full package-level reconciliation confirms no orphaned requirement.

## 10. Completion definition for this merge

This merge is ready for canonical drafting only when:
- every source section in §4 has a disposition;
- every AUTH and ROLE requirement in §5 has a target;
- relevant Section 11 requirements have an explicit owner;
- all eight account statuses and every source transition are retained;
- TDOC-02 schema ownership is respected;
- every unresolved item is recorded in §8;
- no implementation approval is implied.

**END — M1 TDOC-03 AUTHENTICATION & ACCOUNT LIFECYCLE MERGE MAP**
