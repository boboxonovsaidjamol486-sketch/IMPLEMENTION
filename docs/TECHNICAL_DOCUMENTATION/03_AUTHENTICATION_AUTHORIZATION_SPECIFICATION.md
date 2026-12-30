# TDOC-03 — Authentication & Authorization Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-03  
**Version:** Working Draft 0.4  
**Status:** M1 FOUNDATION BASELINE — approved 2026-12-27 (register §16) and amended afterwards. The Owner approved the document at commit `ad6352c` and authorized G2 for M1 Foundation on 2026-12-29 (register §22); later edits are record updates. Later-phase content is draft.  
**Workstream:** Authentication, Authorization & Account Lifecycle  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; approved PRD Sections 02, 03 and 11; OD-01–OD-08  
**Canonical path:** `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md`

---

## 1. Purpose and document authority

This specification consolidates the authentication/authorization source draft and the account-lifecycle/authentication-flow source draft into the canonical TDOC-03 subject defined by TR-003.

It defines:
- identity and profile boundaries;
- authentication methods and account-security flows;
- the canonical account-status state machine;
- six platform roles and the granular permission catalog;
- authorization evaluation, role combination, explicit denies and temporary grants;
- Owner protection and sensitive-action verification;
- server-side enforcement, PostgreSQL Row-Level Security (RLS), audit and security-event requirements;
- acceptance criteria, traceability and unresolved dependencies.

This is a logical design specification. It does not create database objects, configure Supabase Auth, configure an SMTP provider, deploy RLS policies, implement application code, or authorize production use.

### 1.1 Source consolidation

This canonical document supersedes both source drafts as authority (both are marked SUPERSEDED, 2026-12-27). They are preserved for history; only their status line has changed. The following files are not to be used as requirements:
- `03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` (former working TDOC-03);
- `04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` (former working TDOC-04).

The requirement-level consolidation plan is `M1_TDOC03_AUTH_ACCOUNT_LIFECYCLE_MERGE_MAP.md`. Requirement-by-requirement proof that nothing unique in the two sources was lost is still open (`M1_TDOC_INVENTORY_RECONCILIATION.md` §66). Global ID normalization is also open.

### 1.2 Normative language

“Must” and “must not” express requirements inherited from the approved baseline or necessary security invariants. “Should” expresses a strong recommendation. “Proposed” identifies a value or mechanism that is not yet approved. Open decisions are not silently resolved by this document.

---

## 2. Governing requirements and architecture principles

### 2.1 Primary requirement sources

- PRD Section 02 — Authentication & User Accounts: AUTH-001 through AUTH-010.
- PRD Section 03 — User Roles & Permissions: ROLE-001 through ROLE-012.
- PRD Section 11 — Security, Privacy & Legal Requirements, especially authentication, RBAC, RLS, administrative security, audit, monitoring and legal safeguards.
- CR-022 — Auth identity separated from profile data.
- CR-023 — Granular RBAC and temporary permission grants.
- CR-031 — Append-only, tamper-evident audit architecture.
- CR-037 — Approved PRD baseline and cross-document consistency decisions.
- OD-03 — One canonical account-status enum; restoration is a transition/event.
- OD-07 — Phase-gated documentation approval.
- OD-08 — M1 Foundation scope and G1/G2/G3 gates.

### 2.2 Security principles

Authentication and authorization must follow least privilege, defense in depth, secure defaults, zero-trust assumptions, privacy by design and fail-secure behavior.

A successful authentication proves control of an identity credential or trusted provider identity. It does not, by itself, grant application permissions or prove that an account is eligible for every operation.

The following dimensions are independent and must not be collapsed:
1. Authentication identity and session.
2. Email-verification state.
3. Application account status.
4. Staff role membership.
5. Granular permission grants and denials.
6. Subscription tier and entitlement.
7. Resource ownership, visibility and lifecycle state.
8. MFA enrollment and recent-authentication context.

A Pro entitlement never grants staff privileges. A staff role never overrides an account suspension, resource visibility rule or legal restriction.

---

## 3. Identity, profile and authentication authority

### 3.1 Identity authority

- Supabase Auth is the approved identity and credential authority.
- The application profile is stored separately and linked to the Auth user UUID.
- Supabase Auth owns password credentials, credential verification, provider identities and provider-managed authentication sessions.
- Application tables must not duplicate passwords, password hashes, plaintext OTPs, reset tokens, recovery secrets or bearer/refresh tokens.
- The trusted server-side authentication context is the source of the actor identity for protected operations.

The canonical database entities, foreign keys, enum storage and audit-table structures are owned by TDOC-02. This document specifies behavior and logical contracts only.

### 3.2 Identity and profile boundary

- The Auth user UUID is the stable identity reference.
- Profile fields are application data, not authentication credentials.
- Client-supplied user IDs, role names, permission arrays, account-status values or verification claims are untrusted.
- A user must not be able to assign or modify their own staff role, permission grant, account status or trusted verification state through profile APIs.
- Profile updates are field-allowlisted and validated server-side.
- Sensitive profile fields are exposed only to explicitly authorized purposes and scopes.

### 3.3 Authentication methods

The approved product baseline includes:
- email/password registration and sign-in;
- mandatory email verification before ordinary account use;
- Google OAuth sign-in/registration and safe account linking;
- secure password recovery and password change;
- MFA policy by role;
- session review and revocation controls.

No additional identity provider is introduced by this document. Any provider change requires an explicit product/security decision and a corresponding architecture update.

### 3.4 Branded verification and transactional email

The product requires a WHAT IF LAB-branded verification experience rather than an unbranded generic email. Delivery must remain compatible with Supabase Auth and a trusted transactional email provider, using the approved branded sender/domain when configured.

The selected provider, SMTP configuration, domain authentication and operational delivery policy are implementation dependencies. Configure SPF, DKIM and DMARC for the sending domain before production email delivery. Provider secrets remain server-side in the designated secrets-management system.

Do not build a parallel credential or verification system if Supabase Auth can safely provide the required semantics.

---

## 4. Canonical account lifecycle

### 4.1 The eight account statuses

The application has exactly one canonical `account_status` enum, with these eight values:

| Status | Meaning | Default access posture |
|---|---|---|
| `PENDING_VERIFICATION` | Registration exists but mandatory email verification is incomplete. | Verification and minimum pre-verification actions only. |
| `ACTIVE` | Verified account in good standing. | Normal access, subject to permissions, resource rules and privacy. |
| `RESTRICTED` | One or more capabilities are limited by an explicit restriction. | Deny restricted capabilities; allow only documented safe actions. |
| `SUSPENDED` | Temporary account suspension. | Deny ordinary authenticated product actions; preserve support/security and applicable appeal routes. |
| `BANNED` | Account is prohibited from ordinary platform use, subject to appeal/legal handling. | Deny ordinary authenticated product actions. |
| `DELETION_REQUESTED` | User has initiated deletion; secure confirmation or scheduling is pending. | Restrict sensitive changes; allow required confirmation, cancellation and support flows. |
| `DELETION_SCHEDULED` | Deletion is confirmed and the 30-day cancellation period is running. | Block ordinary use by default; allow secure cancellation and required export/support actions. |
| `DELETED_ANONYMIZED` | Required deletion/anonymization workflow is complete, subject to lawful retention. | No login or ordinary account access. |

`RESTORED` is not a ninth status. It is an audited transition/event, normally returning an eligible suspended or restricted account to an eligible state.

Roles, subscription tiers, entitlements, email verification, MFA, moderation cases and deletion-job status are not account statuses.

### 4.2 Transition invariants

- Every state transition is server-authorized and audited.
- A client must never set `account_status` directly.
- Each transition records actor, target, previous state, new state, reason, timestamp and correlation identifier.
- Invalid, ambiguous or unauthorized transitions fail closed.
- Restoration preserves the source state and reason in the audit history.
- A ban is not silently converted to ACTIVE. Reversal requires a separately authorized appeal/reversal workflow.
- `DELETED_ANONYMIZED` is terminal for the original account identity. A later registration creates a new identity; old roles and entitlements are not restored automatically.
- Account-state evaluation precedes ordinary permission evaluation. A permission grant cannot bypass a prohibited account state.

### 4.3 Transition matrix

| From | To | Trigger / authority | Required conditions |
|---|---|---|---|
| No account | `PENDING_VERIFICATION` | Registration initiation | Auth identity created; verification pending. |
| `PENDING_VERIFICATION` | `ACTIVE` | Successful email verification | Valid, unused, purpose-bound challenge within expiry; trusted provider confirmation. |
| `PENDING_VERIFICATION` | No account / cleanup | Expired unverified-account cleanup | Retention and cleanup policy must be approved in the owning privacy/retention specification. |
| `ACTIVE` | `RESTRICTED` | Authorized moderation/security action | Reason, affected scope and expiry/review date where applicable; audit event. |
| `RESTRICTED` | `ACTIVE` | Restriction expiry or authorized release | Confirm no other active restriction remains; audit event. |
| `ACTIVE` | `SUSPENDED` | Authorized temporary suspension | Reason, duration/review date and applicable appeal information. |
| `RESTRICTED` | `SUSPENDED` | Authorized escalation | Explicit reason and audit event. |
| `SUSPENDED` | `ACTIVE` | Authorized restoration or completed suspension | Re-evaluate outstanding restrictions; record RESTORED transition. |
| `ACTIVE` / `RESTRICTED` / `SUSPENDED` | `BANNED` | Authorized permanent ban | High-impact permission, additional verification, reason and appeal handling. |
| `BANNED` | `ACTIVE` | Authorized appeal/reversal only | Elevated review, explicit authority and complete audit; never ordinary self-service. |
| `ACTIVE` / `RESTRICTED` / `SUSPENDED` / `BANNED` | `DELETION_REQUESTED` | User request or legally required workflow | Verify ownership and identify applicable legal holds; do not erase immediately. |
| `DELETION_REQUESTED` | The status held before the request | User cancels before scheduling, or secure confirmation fails | Verify identity; restore only the previous status (A.9, item 02). |
| `DELETION_REQUESTED` | `DELETION_SCHEDULED` | Secure confirmation completed | Record exact confirmation timestamp and cancellation deadline. |
| `DELETION_SCHEDULED` | The status held before the request | User cancels within the 30-day period | Strong verification; restore only the previous status; active restrictions still apply (A.9, item 02). |
| `DELETION_SCHEDULED` | `DELETED_ANONYMIZED` | Cancellation deadline passed and required deletion job succeeds | Apply data map and legal holds; verify dependent systems before completion. |

**Transition cases (2026-12-27):**
- Banned and suspended accounts may request deletion; cancellation returns them to that same status (Owner-approved, A.9 item 02).
- Restrictions are not removed by a cancelled deletion; the most restrictive active restriction applies (default, TDOC-07 M07-05).
- Unverified accounts are not deleted automatically until a retention period is approved (TD03-OPEN-03).
- **External:** legal holds, retention and public-contribution treatment need qualified legal review (TD03-OPEN-10). No rule is claimed until then.

### 4.4 Account-state access policy

The Appendix A.2 matrix is the per-action rule (Owner-approved, A.9 item 01). Summary:
- `PENDING_VERIFICATION`: may complete verification, request a resend within controls, sign out and use applicable privacy/support routes; no ordinary community writes, private-data access, billing privileges, staff actions or publishing.
- `ACTIVE`: evaluated through role, permission, resource and entitlement policies.
- `RESTRICTED`: denied the capabilities named by the active restriction; an unknown restriction scope fails closed (A.2).
- `SUSPENDED` and `BANNED`: ordinary product actions denied; support, security and legally required handling remain separately controlled.
- `DELETION_REQUESTED`: only confirmation, cancellation, export/support and required security/legal actions as explicitly allowed.
- `DELETION_SCHEDULED`: ordinary access denied by default; secure cancellation and required export/support routes only.
- `DELETED_ANONYMIZED`: no authentication or ordinary access.

The exact matrix must be centrally defined and tested. Do not scatter inconsistent state checks across UI routes.

---

## 5. Registration, email verification and sign-in

### 5.1 Registration flow

1. User submits email and password over HTTPS.
2. Server validates inputs and applies account/email, IP and relevant abuse controls.
3. Applicable age/jurisdiction eligibility requirements are checked according to the approved legal policy; unresolved legal requirements must block launch where necessary.
4. Supabase Auth creates the identity.
5. The application profile is created with `PENDING_VERIFICATION`.
6. The trusted authentication service creates and sends a verification challenge through the branded transactional-email path.
7. User submits the challenge through the approved verification route.
8. The trusted server/provider validates challenge purpose, integrity, expiry, attempt count and single-use semantics.
9. Verified identity is confirmed and account status transitions to `ACTIVE`.
10. A verification-success notice may be sent through the notification system.

The profile creation and identity linkage must be idempotent. A retry must not create duplicate profiles or incorrectly activate an account.

### 5.2 Verification challenge requirements

A challenge must:
- be purpose-bound to email verification;
- be cryptographically unpredictable or provider-generated;
- be single-use;
- expire;
- be validated server-side through the trusted Auth mechanism;
- be protected by attempt limits and resend cooldown;
- avoid disclosing whether an email is registered;
- never be logged or stored in plaintext application tables;
- be rate-limited by account/email, IP and relevant abuse signals.

A six-digit numeric code with a ten-minute expiry has been discussed as a proposed experience, but the source specification does not approve those numeric defaults. The exact challenge format, expiry, resend cooldown and attempt limits remain OPEN pending provider-capability and threat-model review. Do not treat proposed numbers as final configuration.

### 5.3 Pre-verification restrictions

A `PENDING_VERIFICATION` account must not receive ordinary community-write privileges, private account data access, billing privileges, staff permissions or content-publishing rights. The minimum permitted verification, resend, sign-out, support and applicable privacy/legal flows must be explicitly allowlisted.

### 5.4 Email/password sign-in

1. User submits email and password.
2. Supabase Auth validates credentials.
3. Server evaluates account status and required MFA.
4. Provider creates or refreshes the secure session.
5. Application authorization is evaluated independently under this document.
6. New-device and suspicious-login detection runs asynchronously.
7. Actionable suspicious activity creates a sanitized security event and essential security notification.

Responses must not reveal whether a particular email address exists. Failed attempts are rate-limited and monitored. CAPTCHA/Turnstile may be invoked when risk signals justify it, but it does not replace server-side rate limiting or abuse controls.

---

## 6. Google OAuth and account linking

Google OAuth is part of the approved product baseline.

- Use a registered OAuth client and exact redirect-URI allowlist.
- Validate OAuth state, nonce and provider issuer/audience claims through the trusted provider integration.
- Do not merge identities based on matching email alone unless verified-email guarantees and provider linking behavior are explicitly validated.
- When an email matches an existing account, require proof of control of the existing account or a supported trusted account-linking procedure.
- Never silently replace an existing password identity with a social identity.
- Record provider subject identifiers and linking/unlinking events without unnecessarily retaining provider access tokens.
- Unlinking must not leave the user without a usable authentication or recovery method.
- OAuth-created accounts must satisfy the same account-status, verification, age/jurisdiction and security requirements as email-created accounts.

Provider-specific edge cases, duplicate-account handling and unlink behavior remain OPEN until tested against the selected Supabase/provider configuration.

---

## 7. Password change and recovery

### 7.1 Authenticated password change

1. Require a valid session and recent re-authentication.
2. Require MFA for Owner and every Admin account.
3. Validate the new password against the approved password policy.
4. Update credentials through Supabase Auth.
5. Revoke other sessions where supported and required by the security policy; high-risk changes must invoke the approved sign-out-all behavior.
6. Record a sanitized security/audit event.
7. Send an essential password-change notification.
8. Never include the password, reset token or secret in the notification.

### 7.2 Password reset

1. User requests recovery using an email address.
2. Return a generic acknowledgement regardless of account existence.
3. Apply request rate limits and abuse detection.
4. Send a time-limited, single-use recovery link through the trusted Auth provider and branded email path.
5. Validate token purpose, integrity, expiry and single-use behavior server-side.
6. Permit password update only after successful validation.
7. Revoke existing sessions according to the approved recovery policy.
8. Record recovery completion and notify the account email.
9. Provide a separate support/security escalation route when suspicious activity is detected.

Reset tokens must never be logged, exposed to analytics or stored in plaintext application tables.

---

## 8. Multi-factor authentication

### 8.1 Role-based MFA policy

| Account category | MFA policy |
|---|---|
| Owner | Mandatory. |
| Admin | Mandatory. |
| Moderator | Recommended. |
| Content Editor | Recommended. |
| Ordinary Registered User | Optional. |
| Guest | Not applicable. |

MFA enrollment state is separate from `account_status`, role membership and subscription entitlement.

### 8.2 Factors and recovery

- Authenticator-application support is required.
- Recovery codes are supported, generated with sufficient entropy, shown once and stored only as secure verifiers/hashes.
- Recovery-code use is single-use and audited.
- MFA disablement, reset or factor replacement requires strong re-authentication and an essential security notification.
- Lost-device recovery must not allow support staff to bypass Owner safeguards.
- Recovery escalation, factor rotation and any grace period require threat-model-backed policy; no grace period is invented here.

The exact MFA/re-authentication freshness window must be action-risk-based and remains OPEN.

> Update (2026-12-27): see A.9 item 04. Sensitive admin actions require a TOTP claim no older than 2 minutes.

---

### 8.3 Privileged factor approval

Summary of the Owner-approved contract in TDOC-02 §17 and §18.6, which governs. A privileged (Owner or Admin) session is trusted only when it is a live `aal2` session opened with the exact verified TOTP factor that has an unrevoked approval. The Owner approves an Admin factor; the initial or replacement Owner factor is approved by a trusted operator procedure. A newly assigned Admin stays pending until approval, and revoking the Admin role revokes the approval.

## 9. Session management and revocation

### 9.1 User-facing Security & Sessions capability

The product requirement calls for a Security & Sessions view that presents, where provider capabilities permit:
- active sessions;
- device and browser information;
- last activity;
- approximate location only when reliable and explicitly labelled approximate;
- current-session marker;
- individual session termination;
- sign-out from all sessions.

Never expose session tokens, refresh tokens, raw IP addresses to ordinary users or internal risk-scoring details.

### 9.2 Session lifecycle

- Session creation follows successful authentication and required MFA.
- Refresh uses the authentication provider's secure mechanism.
- Session termination revokes the relevant session/refresh credential through supported provider functionality.
- Sign-out-all revokes all sessions for the identity.
- Password recovery, compromise response, deletion scheduling and privileged security actions may trigger session revocation.
- Revocation must prevent subsequent protected operations; cached authorization must not preserve access after revocation.
- Session metadata is minimized and retained according to the approved retention schedule.

Exact access-token and refresh-token lifetimes, session enumeration and individual revocation behavior must be verified against current Supabase capabilities. Do not promise UI behavior that the configured provider cannot support. The minimum safe metadata projection and revocation strategy remain OPEN.

---

## 10. Canonical role catalog

Role membership is separate from account status, subscription tier, billing state, entitlement and content ownership.

| Role code | Role | Purpose | Assignment authority |
|---|---|---|---|
| `OWNER` | Owner | Full platform control, including protected Owner-only operations. | Controlled bootstrap / Owner succession process only. |
| `ADMIN` | Admin | Platform operations within explicitly delegated permissions. | Owner only. |
| `MODERATOR` | Moderator | Community reports, moderation actions and authorized appeals work. | Owner only. |
| `CONTENT_EDITOR` | Content Editor | Lab Originals, Topic Library and source management. | Owner only. |
| `REGISTERED_USER` | Registered User | Authenticated community participation and own-account operations. | System-assigned after required verification. |
| `GUEST` | Guest | Public read-only access. | Implicit unauthenticated context; not a privileged persisted assignment. |

### 10.1 Initial team baseline

The PRD identifies:
- Founder / Product Owner — OWNER.
- Initial team member 1 — MODERATOR.
- Initial team member 2 — CONTENT_EDITOR.
- Future reserved role — ADMIN.

Identity-to-role assignments must be performed by the Owner through a secured administration workflow. Shared Owner credentials are prohibited.

---

## 11. Granular permission catalog

Permission codes are stable identifiers. Every protected backend operation must map to one or more explicit permission codes. Permissions are not inferred from frontend routes or UI visibility.

> The permission names listed as examples in PRD Section 12 (TECH-006), such as `users.manage`, `moderation.manage`, `platform.settings.manage` and `security.audit.view`, are not catalogue codes unless they appear below. They must not be seeded or treated as grants.

### 11.1 User and profile permissions

| Permission | Meaning |
|---|---|
| `users.view` | View user records within assigned scope. |
| `users.view_sensitive` | View specifically classified sensitive account fields. |
| `users.restrict` | Apply an authorized temporary restriction. |
| `users.suspend` | Suspend an account within assigned authority. |
| `users.ban` | Permanently ban an account; sensitive-action verification required. |
| `users.restore` | Restore an eligible account through an audited transition. |
| `users.export` | Export user data within approved scope; bulk export requires extra verification. |
| `users.delete` | Initiate or execute authorized deletion; bulk operations require extra verification. |
| `profile.read_public` | Read explicitly public profile fields. |
| `profile.update_self` | Update the actor's own permitted profile fields. |
| `profile.export_self` | Request/export the actor's own available account data. |
| `profile.delete_self` | Request deletion of the actor's own account. |

### 11.2 Role and permission governance

| Permission | Meaning |
|---|---|
| `roles.view` | View role definitions and assignments within permitted scope. |
| `roles.assign` | Assign a team role to another user; Owner-only protected operation. |
| `roles.modify` | Modify role assignment or delegated role configuration; Owner-only protected operation. |
| `roles.revoke` | Revoke a role assignment; Owner-only protected operation. |
| `permissions.view` | View permission catalog and effective permission summary. |
| `permissions.grant` | Create a scoped or temporary permission grant; Owner-only protected operation. |
| `permissions.revoke` | Revoke a permission grant or override; Owner-only protected operation. |

### 11.3 Content and source permissions

| Permission | Meaning |
|---|---|
| `content.read_public` | Read public content. |
| `content.read_restricted` | Read non-public content within assigned editorial/moderation scope. |
| `content.create_community` | Create own Community content. |
| `content.create_lab` | Create Lab Original drafts. |
| `content.edit_own` | Edit own content within lifecycle rules. |
| `content.edit_any` | Edit content within explicitly assigned administrative/editorial scope. |
| `content.review` | Review content submitted for editorial approval. |
| `content.publish` | Publish approved content; not granted to Content Editor by default. |
| `content.unpublish` | Unpublish content within assigned authority. |
| `content.delete` | Delete/archive content within assigned authority and retention rules. |
| `sources.manage` | Add, edit and review content source/provenance records. |
| `topic_library.manage` | Manage Topic Library entries. |

### 11.4 Community and moderation permissions

| Permission | Meaning |
|---|---|
| `community.comment` | Create comments/replies where community rules allow. |
| `community.react` | React to eligible content. |
| `community.report` | Submit a report. |
| `reports.view` | View reports within assigned moderation scope. |
| `reports.manage` | Triage and manage reports. |
| `moderation.hide_content` | Hide content within assigned authority. |
| `moderation.remove_content` | Remove content within assigned authority. |
| `moderation.restrict_user` | Apply an authorized user restriction. |
| `moderation.review_appeals` | Review and process appeals within assigned authority. |

### 11.5 Collections and user-owned data permissions

| Permission | Meaning |
|---|---|
| `collections.create_self` | Create own Collections. |
| `collections.manage_self` | Manage own Collections and their items. |
| `collections.read_public` | Read public Collections. |
| `collections.read_private_self` | Read own private Collections. |

### 11.6 Finance, analytics and platform operations

| Permission | Meaning |
|---|---|
| `finance.view` | View authorized finance information. |
| `billing.view` | View billing records within approved scope. |
| `billing.manage` | Manage subscriptions and billing configuration. |
| `refunds.manage` | Initiate/manage refunds under the approved billing workflow. |
| `discounts.manage` | Manage discount campaigns and redemptions. |
| `analytics.view` | View platform analytics within assigned scope. |
| `analytics.export` | Export analytics; bulk export requires additional verification. |
| `settings.view` | View non-secret platform settings. |
| `settings.manage` | Change platform settings; critical changes require additional verification. |
| `audit_logs.view` | Read audit records within approved scope. |
| `security.manage` | Manage security controls and incident response within assigned scope. |
| `integrations.manage` | Manage approved third-party integrations and provider configuration. |
| `system.jobs.manage` | Inspect and operate background jobs, including audited dead-letter replay. |

No permission exposes provider credentials or secret values through ordinary application reads. Secrets remain in the designated secrets-management system.

---

## 12. Default role-to-permission policy

### 12.1 Role matrix

Legend: **ALL** = all catalog permissions subject to Owner invariants; **Explicit** = no implicit grant; **Listed** = only listed permissions; **Self/public** = actor's own records or public resources; **None** = no grant.

| Domain | OWNER | ADMIN | MODERATOR | CONTENT_EDITOR | REGISTERED_USER | GUEST |
|---|---|---|---|---|---|---|
| Platform settings | ALL | Explicit | None | None | None | None |
| User administration | ALL | Explicit | Moderation scope only | None | Self only | Public only |
| Role/permission governance | ALL | None by default | None | None | None | None |
| Lab content | ALL | Explicit | Read/review only if granted | Editorial scope | Community content only | Public read |
| Publish/unpublish | ALL | Explicit | None by default | No by default; explicit Owner grant required | None | None |
| Reports/moderation | ALL | Explicit | Listed moderation permissions | None by default | Submit own reports | Report only if product allows |
| Collections | ALL | Explicit | None | None | Self/public | Public read |
| Finance/billing/refunds | ALL | None by default | None | None | Own customer-facing billing only | None |
| Analytics | ALL | Explicit | None | None | None | None |
| Audit/security | ALL | Explicit limited scope | None | None | Own security/session controls | None |

### 12.2 Explicit role baselines

**OWNER**
- Receives all catalog permissions, subject to protected invariants and sensitive-action controls.
- Owner protection is a separate invariant, not merely a high-priority role grant.
- Owner actions remain audited and subject to re-authentication, legal constraints and system integrity.

**ADMIN**
- Receives no broad implicit permission bundle.
- Each assignment has an explicit permission set and scope.
- Finance, billing, refunds, Owner security settings, role assignment and Owner succession are excluded unless a separately reviewed Owner-controlled delegation policy explicitly permits a narrow operation.
- Admin cannot grant permissions to themselves or modify their own delegation.

**MODERATOR**
- Default grants: `content.read_public`, `content.read_restricted` (moderation scope only), `reports.view`, `reports.manage`, `moderation.hide_content`, `moderation.remove_content`, `moderation.restrict_user`, `moderation.review_appeals`.
- No Finance/Billing, role governance, platform settings or content publishing.

**CONTENT_EDITOR**
- Default grants: `content.read_public`, `content.read_restricted` (editorial scope only), `content.create_lab`, `content.edit_own`, `sources.manage`, `topic_library.manage`.
- `content.review` requires an explicit, scoped grant; it is not part of the default Content Editor permission set.
- No role governance or Finance/Billing.
- `content.publish` is not granted by default; it requires explicit Owner authorization and an audit record.

**REGISTERED_USER**
- Default grants: `content.read_public`, `content.create_community`, `content.edit_own`, `community.comment`, `community.react`, `community.report`, `profile.update_self`, `profile.export_self`, `profile.delete_self`, `collections.create_self`, `collections.manage_self`, `collections.read_public`, `collections.read_private_self`.
- Account status, moderation and community rules may further restrict these operations.

**GUEST**
- Default grants: `content.read_public`, `profile.read_public`, `collections.read_public`.
- No write, comment, reaction, save, private-data, billing or administrative permissions.

The exact permission seed rows and feature-specific operation mappings must be reconciled against all canonical feature TDOCs before G2.

---

## 13. Authorization evaluation and conflict resolution

### 13.1 Required evaluation order

For every protected request, the server must:

1. Authenticate the request and derive actor UUID from the trusted Supabase Auth context.
2. Load current application account status and reject prohibited states/actions.
3. Resolve active role assignments; exclude revoked and expired assignments.
4. Collect grants from all active roles.
5. Collect applicable explicit permission overrides, including expiry and scope.
6. Apply explicit DENY over ordinary role and direct ALLOW grants.
7. Apply protected Owner invariants and separation-of-duty constraints.
8. Evaluate resource ownership, scope, visibility, lifecycle and requested operation.
9. Require recent authentication/MFA and a reason for sensitive actions.
10. Execute multi-record state changes transactionally or through a safe idempotent workflow.
11. Write append-only audit events for privileged or sensitive operations.

Clarification (2026-12-27): the §13.3 Owner-protection invariants take precedence over step 6. An ordinary explicit DENY cannot lock the Owner out.

A missing permission, unknown permission code, unresolved conflict, stale authorization context or failed policy dependency must fail closed.

**Implementation note (M1-SEQ-06, register §28).** The policy is stricter than this text in two places. Without trusted MFA an Owner or Admin keeps only Registered User and public permissions, even when also holding another team role (S6-02). A database role grant counts only if the frozen M1 baseline also has it (S6-03). S6-07 is decided (register §31): in M1 an account without the Admin role cannot receive `content.review` or `content.publish`, including a Content Editor, so the scoped grant in §12.2 is not available. The Owner may grant both as global ALLOW overrides to a designated Admin account with an approved MFA factor. Explicit DENY wins, and the account may not review or publish its own work.

### 13.2 Multiple roles

- A user may hold multiple roles simultaneously.
- Ordinary grants are combined across active roles.
- Removing a role removes permissions supplied only by that role for subsequent requests.
- Explicit DENY overrides ordinary role and direct ALLOW grants.
- Resource-level checks and account status still apply after role evaluation.
- Subscription entitlements never participate in staff-role resolution.

The exact conflict behavior for multiple simultaneous explicit overrides, including precedence among scoped grants, must be documented in an authorization decision table before G2. No ambiguous conflict may default to ALLOW.

### 13.3 Owner protection

The Owner role must not be removable, suspended, demoted or locked out through ordinary role-management APIs or a conflicting ordinary permission override.

Owner succession or recovery, if required, must be a separate explicitly approved, strongly authenticated and fully audited procedure. This safeguard is not a general bypass for the Owner.

### 13.4 Temporary roles and permissions

- Owner may assign a role with an explicit expiration timestamp.
- Temporary grants include actor, target, permission, scope, reason, creation time and expiry.
- Expiry is evaluated at authorization time; a worker is not the sole enforcement mechanism.
- A worker may update expired records for operational clarity, but a grant stops authorizing requests at expiry even if the worker is delayed.
- Owner may revoke or extend a temporary grant early; every change is audited.
- Expired grants remain in history and are not hard-deleted as ordinary cleanup.

### 13.5 Resource scope and ownership

A permission authorizes an operation category, not unrestricted access to every record. Every query/mutation must also enforce:
- resource owner or permitted moderation/editorial scope;
- public/private visibility;
- content lifecycle and moderation state;
- account status;
- data classification and need-to-know boundaries.

---

## 14. Sensitive-action verification

The following require additional verification and an audit reason:
- assigning, modifying or revoking privileged team roles;
- granting or revoking sensitive permissions;
- permanent user bans;
- critical platform/security setting changes;
- billing/subscription configuration changes;
- refunds and other financially sensitive actions;
- bulk data export;
- bulk account/data deletion;
- Owner succession or recovery;
- MFA recovery or replacement for privileged accounts.

The verification method may include recent password confirmation, an MFA challenge or both, according to action risk. The freshness window and exact method must be defined by the authentication threat model and implementation specification. Do not invent a universal timeout.

---

> Update (2026-12-27): see A.9 item 04. Sensitive admin actions require a TOTP claim no older than 2 minutes.

## 15. Server-side enforcement and PostgreSQL RLS

### 15.1 Server-side authorization

Every protected server action/API must:
- derive identity from verified Auth context;
- validate inputs and the requested resource;
- invoke a centralized authorization policy/service;
- check account status, permission, scope and ownership;
- use least-privilege database access;
- emit an audit event for privileged/sensitive operations.

Frontend hiding or disabling controls is a usability feature, never a security boundary.

### 15.2 PostgreSQL RLS

- Enable RLS on applicable user-owned, private, billing, moderation, support and security-sensitive tables.
- Deny by default; create narrow policies for explicitly authorized operations.
- Enforce row ownership and visibility, and where practical consult a trusted authorization function.
- Never expose Supabase service-role credentials to the browser.
- Do not trust user-editable JWT metadata for staff role or permission decisions.
- Ensure role/permission revocation applies to subsequent database operations; avoid long-lived authorization caches without reliable invalidation.
- Test direct API/database access, not only UI flows.

RLS policy SQL is intentionally excluded until the permission catalog, TDOC-02 schema and trusted Supabase execution context are jointly reviewed. Final helper functions and claim/context strategy remain OPEN.

---

## 16. Audit and authentication security events

### 16.1 Role and permission audit

Every role or permission change records:
- actor;
- target user;
- previous and new role/permission state;
- action and outcome;
- timestamp;
- reason;
- scope and expiry where applicable;
- request/correlation identifier.

Audit events are append-only and protected against ordinary application updates/deletes. Sensitive metadata is minimized.

### 16.2 Account lifecycle audit

Every account-status transition records actor/authority, target, previous state, new state, reason, timestamp and correlation ID. Deletion request, secure confirmation, scheduling, cancellation, job completion and failure must be distinguishable.

### 16.3 Authentication security events

Record relevant events, including:
- repeated failed sign-in attempts;
- successful sign-in from a new device;
- suspicious authentication attempts;
- password reset requested/completed;
- password changed;
- email address changed;
- MFA enabled, disabled or recovered;
- session terminated;
- sign-out-all;
- OAuth identity linked or unlinked;
- account deletion requested, scheduled, cancelled and completed.

Events include timestamp, event type, account reference where known, outcome, correlation ID and sanitized context.

Never record passwords, OTPs, recovery codes, bearer/refresh tokens, payment credentials or secret values. Audit retention, tamper-evidence implementation and access controls are governed by TDOC-02 and the security/retention specifications.

---

## 17. Essential security notifications

Essential security notifications are separate from marketing preferences and cannot be disabled as marketing messages.

Required notification triggers include:
- new-device sign-in;
- password changes;
- email changes;
- MFA activation/deactivation/recovery;
- account deletion request, scheduling and cancellation;
- suspicious authentication attempts where actionable;
- role changes (email to the affected user is mandatory under ROLE-007) and permission changes affecting the user.

Notification content must avoid unnecessary personal data and provide a safe route to secure the account. Delivery, idempotency, retry, dead-letter and monitoring mechanics are owned by TDOC-09. Email delivery failure must not falsely mark an account verified or a deletion completed.

---

## 18. Account deletion authentication contract

### 18.1 Request and confirmation

1. User starts deletion from account settings.
2. Explain consequences, the 30-day cancellation period, public-contribution treatment and legally retained records.
3. Require explicit confirmation and email verification or equivalent secure confirmation.
4. Require re-authentication; privileged accounts require MFA.
5. Create an audited deletion request and transition to `DELETION_REQUESTED`.
6. After secure confirmation, transition to `DELETION_SCHEDULED`.

### 18.2 Exact 30-day deadline

The cancellation deadline is an exact UTC instant calculated from the server-recorded secure confirmation timestamp:

`cancellation_deadline = confirmed_at + INTERVAL '30 days'`

- Store confirmation, deadline and scheduled-deletion timestamps as timezone-aware timestamps as defined by TDOC-02.
- Use the actual timestamp, including seconds and fractional seconds; do not round to a calendar date.
- Display the deadline in the user's locale/time zone while UTC remains authoritative.
- Cancellation is accepted only while server time is strictly earlier than the deadline.
- At or after the deadline, the cancellation window is closed.
- Client clocks are never authoritative.
- The scheduler and cancellation path must be idempotent and safe under concurrency.

This is a 30-day elapsed period, not the end of the 30th calendar day.

### 18.3 Cancellation

- The user can securely cancel before the deadline.
- The user receives clear confirmation of the scheduled deletion and deadline.
- Ordinary platform access remains restricted by default during the period; any limited access must be explicitly specified.
- Cancellation requires account ownership verification and an audit event.
- Cancellation restores the prior eligible state only after checking current moderation/security restrictions. It must not erase a ban or suspension.

### 18.4 Deletion completion ownership

TDOC-03 owns authentication requirements, account-state transitions, cancellation eligibility and authorization. TDOC-10 owns the detailed data-retention map, deletion/anonymization execution, legal holds, backups, storage objects, caches, search projections and third-party deletion.

The account may transition to `DELETED_ANONYMIZED` only after required processing and verification succeed. A failed deletion step must not be represented as successful completion. Preserve a sanitized failure state, retry safely, alert the responsible operator and retain appropriate in-progress state.

Public-contribution treatment, lawful financial retention and legal holds remain governed by TDOC-10, community/content specifications and qualified legal review.

---

## 19. Abuse controls, privacy and failure handling

### 19.1 Abuse controls

Rate-limit and monitor:
- registration;
- verification send/resend and verification attempts;
- sign-in;
- password reset;
- OAuth linking/unlinking;
- MFA enrollment/recovery;
- deletion confirmation/cancellation;
- sensitive role/permission operations.

Use layered controls based on account/email, IP and relevant abuse signals. Do not rely on a single IP limit. Generic authentication responses reduce account enumeration. CAPTCHA/Turnstile may supplement, but not replace, server-side controls.

### 19.2 Privacy safeguards

- Use HTTPS and secure cookie/session configuration.
- Protect state-changing browser flows against CSRF where applicable.
- Keep service-role credentials and provider secrets server-side.
- Do not expose internal risk scores or sensitive security signals to clients.
- Minimize device and approximate-location data; define retention in the owning privacy specification.
- Apply age and parental-consent requirements only according to qualified jurisdiction-specific legal review; do not bypass applicable safeguards or collect unnecessary identity documents.

### 19.3 Failure and retry requirements

- Critical transitions must be transactional or coordinated through idempotent workflows.
- Email delivery failure must not mark a user verified or a deletion completed.
- Retries must not create duplicate profiles, deletion jobs, notifications or state transitions.
- Background jobs use leases, bounded retries and dead-letter handling as defined in TDOC-02/TDOC-09.
- Security-critical actions fail closed if authentication, MFA, authorization, account status or audit dependencies cannot be verified.
- Operational logs are sanitized.
- Support staff cannot directly alter account status or bypass identity verification outside approved, audited procedures.

### 19.4 Consent and policy-acceptance contract

The platform must distinguish optional legal consent from essential service processing and from policy/terms acknowledgement. Notification channel/frequency preferences in TDOC-09 are not a legal-consent record.

Where consent is the applicable and required basis for a processing purpose:
- Present a clear purpose-specific choice and the relevant notice/policy version.
- Keep optional purposes separate; do not preselect an affirmative choice where explicit consent is required.
- Support accept, reject, customize, save, change and withdraw actions as applicable to the jurisdiction and purpose.
- Do not condition essential account security or transactional service functionality on optional consent.
- Record the choice through the append-only consent event model defined in TDOC-02.
- Do not permit an administrator or support operator to grant optional consent on the user's behalf.
- Apply withdrawal to future processing that depends on the consent, subject to legally reviewed exceptions.
- Trigger idempotent downstream suppression/update tasks for affected processors and optional communication workflows.
- Record task outcomes and failures without placing sensitive consent payloads in logs.
- Preserve evidence that a choice/withdrawal occurred for the approved retention period; withdrawal is not represented as erasure of every record previously lawfully processed.
- Require a new choice only when a material notice/purpose change or jurisdiction rule requires it; do not silently migrate a prior choice to a new purpose.

Policy/terms acknowledgement is a separate record from optional consent. It must identify the subject, exact policy version, action, UTC timestamp and collection channel. Acknowledgement must not be interpreted as consent to unrelated optional processing.

**Cross-document responsibilities**
- TDOC-02: logical consent-event and policy-acknowledgement data model, integrity and access constraints.
- TDOC-03: account identity, authorization, user-facing change/withdrawal authorization and security requirements.
- TDOC-09: notification preferences, channel suppression and delivery behavior; these do not replace consent evidence.
- TDOC-12: authenticated API contracts, validation, idempotency and safe errors.
- TDOC-13: tests for affirmative/negative choices, withdrawal, stale updates, duplicate submissions, processor-task failure and access isolation.
- Privacy governance: purpose catalogue, lawful-basis assessment, jurisdiction rules, retention and processor register; qualified legal review is required.

**Unresolved:** exact purpose catalogue, applicable legal basis by purpose/jurisdiction, consent UI wording, evidence retention, processor propagation timeframe, cookie/analytics implementation and policy re-acceptance triggers. No legal basis, numeric deadline or jurisdictional rule is invented by this specification.

---

## 20. Cross-document contracts and ownership

| Concern | Canonical owner | TDOC-03 responsibility |
|---|---|---|
| System architecture and provider integration | TDOC-01 | Define identity/auth trust boundary and required provider behavior. |
| Auth identity linkage, account status field, RBAC tables, audit schema | TDOC-02 | Define semantics and logical behavior; do not redefine physical schema. |
| Authentication, account lifecycle, roles and authorization policy | TDOC-03 | Authoritative behavior and permission semantics. |
| Content-specific permissions and editorial lifecycle | TDOC-04 | Define resource workflow and exact feature actions; consume TDOC-03 permission primitives. |
| Knowledge Graph and What If | TDOC-05 | Define domain-specific access requirements; consume TDOC-03 authorization. |
| Billing and entitlements | TDOC-06 | Keep entitlement separate from role and account status. |
| Community, moderation and appeals | TDOC-07 | Define case lifecycle and moderation policy; consume TDOC-03 authorization primitives. |
| Search and recommendations | TDOC-08 | Enforce visibility and access filters defined by domain owners. |
| Notification delivery and background jobs | TDOC-09 | Consume security events and essential-notification triggers; own delivery/retry mechanics. |
| Storage/media security and privacy retention | TDOC-10 | Own object policy, data deletion, anonymization, retention and legal holds. |
| Admin/team dashboard | TDOC-11 | Consume role/permission policy; do not redefine authority. |
| API and integration contracts | TDOC-12 | Define required authorization decisions; TDOC-12 defines endpoint contracts. |
| Testing and acceptance | TDOC-13 | Define auth/RBAC outcomes; TDOC-13 organizes test strategy and evidence. |
| Deployment, backup and recovery | TDOC-14 | Consume identity/security configuration and recovery requirements. |

---

## 21. Acceptance criteria

### 21.1 Identity and authentication
- [ ] Auth identity is separate from application profile data.
- [ ] No app-owned plaintext password, OTP, reset-token, recovery-secret or bearer-token storage exists.
- [ ] Email/password registration creates a `PENDING_VERIFICATION` account.
- [ ] Mandatory verification is required before ordinary account use.
- [ ] Verification is purpose-bound, single-use, time-limited and server-validated.
- [ ] Invalid, expired, reused and excessive-attempt challenges fail safely.
- [ ] Verification resend and registration endpoints are rate-limited.
- [ ] Generic responses prevent account enumeration.
- [ ] WHAT IF LAB-branded email delivery is supported by the selected trusted provider configuration.
- [ ] Email/password sign-in creates secure provider-managed sessions.
- [ ] Google OAuth validates state/redirect configuration and cannot silently merge identities.
- [ ] Password reset uses a time-limited, single-use trusted flow.
- [ ] Successful password/email/MFA changes trigger essential security notifications.

### 21.2 MFA and sessions
- [ ] Owner and every Admin require MFA.
- [ ] Moderator and Content Editor MFA is recommended by policy.
- [ ] Ordinary Registered User MFA remains optional.
- [ ] Recovery codes are single-use and never stored in plaintext.
- [ ] MFA reset/disable requires strong verification and audit.
- [ ] Session listing and revocation behavior is implemented only to the extent supported and verified for the selected provider.
- [ ] Individual session termination and sign-out-all meet the approved provider-backed behavior.
- [ ] Tokens are never shown in UI or logs.
- [ ] Revoked sessions cannot continue protected operations.

### 21.3 Account lifecycle
- [ ] Exactly the eight OD-03 account statuses are used.
- [ ] RESTORED is an audited transition/event, never a persisted status.
- [ ] Every transition is authorized and audited.
- [ ] Invalid transitions fail closed.
- [ ] Banned/suspended deletion and overlapping-restriction cases have explicit approved rules before G2.
- [ ] Deletion requires explicit confirmation and secure verification.
- [ ] The 30-day deadline uses the exact server timestamp, including seconds/fractions.
- [ ] Cancellation is accepted only before the exact deadline.
- [ ] Deletion jobs are idempotent and retry-safe.
- [ ] Failed deletion steps do not falsely mark an account as deleted.

### 21.4 Roles and authorization
- [ ] All six canonical roles exist and have documented default grants.
- [ ] Permission catalog uses stable unique identifiers.
- [ ] Admin receives no implicit Finance, Billing or Owner security access.
- [ ] Moderator cannot access Finance or Billing.
- [ ] Content Editor cannot manage roles and cannot publish by default.
- [ ] Only Owner can assign, modify or revoke team roles under the current baseline.
- [ ] No self-elevation is possible through UI, API, database or alternate code paths.
- [ ] Multiple active roles combine ordinary grants correctly.
- [ ] Explicit DENY overrides ordinary grants.
- [ ] Owner protection prevents accidental loss of protected Owner access.
- [ ] Temporary role/permission expiry is enforced even if a worker is delayed.
- [ ] Revocation takes effect on subsequent protected requests.
- [ ] Account status, resource ownership and visibility are checked independently of roles.
- [ ] Sensitive actions require additional verification and a reason.

### 21.5 Enforcement, audit and release
- [ ] Server-side authorization and RLS are tested independently of the UI.
- [ ] Allow, deny, conflict, expiry, revocation, concurrency and bypass cases are covered.
- [ ] Audit events cover role/permission grants, changes, expiry and revocation.
- [ ] Account-state and security events are sanitized and append-only.
- [ ] No secrets are written to logs or audit records.
- [ ] Privacy, age and jurisdictional legal blockers are resolved before launch.
- [ ] M1 implementation does not begin until applicable M1 specifications pass G2 approval.

---

## 22. Open issues and dependencies

These items are deliberately unresolved. A Draft must not turn them into silent implementation decisions.

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| TD03-OPEN-01 | Exact allowed actions for `RESTRICTED`, `DELETION_REQUESTED` and `DELETION_SCHEDULED` accounts. | Owner-approved | Account-state matrix A.2 applies (A.9). | — | Closed |
| TD03-OPEN-02 | Banned/suspended deletion requests and restoration interactions. | Owner-approved | Banned or suspended users may request deletion; cancellation restores only the earlier status (A.9). | — | Closed |
| TD03-OPEN-03 | Expired unverified-account cleanup timing. | Default adopted | No automatic deletion of unverified accounts until a retention period is approved. | — | Closed |
| TD03-OPEN-04 | MFA/re-authentication freshness and recovery escalation. | Owner-approved | TOTP claim no older than 2 minutes for sensitive admin actions; Owner recovery is operator-only (A.9). | — | Closed |
| TD03-OPEN-05 | Supabase session listing, individual revocation and metadata projection. | Verify at build | No session list in M1; offer sign-out and sign-out of other sessions only where the provider supports it. | Development agent | Hosted Supabase test records the capability |
| TD03-OPEN-06 | Google OAuth account-linking edge cases and provider unlink behavior. | Default adopted | Google OAuth stays disabled until linking and duplicate-account tests are designed and pass. | — | Closed |
| TD03-OPEN-07 | Verification challenge format, expiry, resend cooldown and attempt limits. | Verify at build | Verification and recovery links expire within 1 hour; resend at most once per 60 seconds; provider limits stay enabled. | Development agent | Actual settings recorded and tested on Staging |
| TD03-OPEN-08 | Final permission seed catalog and feature-specific operation mapping. | Owner-approved | M1 seed frozen (A.9); an unmapped operation is denied. | — | Closed |
| TD03-OPEN-09 | Admin delegation scopes and multiple-override conflict handling. | Owner-approved | In M1 only the Owner assigns roles and permissions (A.9). | — | Closed |
| TD03-OPEN-10 | Public contributions, legal holds, financial retention and backup deletion. | External | Keep data required for security and audit; no legal hold or backup purge rule is claimed. | Qualified legal reviewer (engaged by Owner) | Written retention and deletion advice recorded |
| TD03-OPEN-11 | Security email delivery failure/retry policy and final provider. | Verify at build | Email failure never blocks or reverses a security action; retry with backoff, then record the failure. | Development agent | Provider chosen (ARC01-06) and failure test passes |
| TD03-OPEN-12 | RLS helper functions, trusted claims/context and revocation/cache invalidation. | Owner-approved | The A.8 design applies (A.9); hosted test and independent review remain (register §15.1). | — | Closed |
| TD03-OPEN-13 | Exact password policy and provider-supported recovery/session settings. | Owner-approved | Minimum password length 15, maximum 72; composition rules are not used. | — | Closed |
| TD03-OPEN-14 | Age/minor safeguards by target jurisdiction. | External | No service is directed at children; no public launch in a jurisdiction without advice on age rules. | Qualified legal reviewer (engaged by Owner) | Written age-safeguard advice for each launch jurisdiction |

---

## 23. M1 scope, stage gates and implementation boundary

This document may specify the complete logical authentication, authorization and account-lifecycle subject. That does not mean all of its features are in the M1 implementation scope.

Under OD-08, M1 Foundation covers:
1. Architecture.
2. Database.
3. Authentication.
4. Security.
5. Design System.

Stage gates:
- **G1 — Design Start:** required design inputs and baseline evidence are ready.
- **G2 — Development / Implementation Start:** all M1-relevant specifications are reviewed and approved, dependencies are resolved or explicitly accepted, and implementation authorization is recorded.
- **G3 — Acceptance / Final Verification:** implementation evidence, tests, security checks and Owner-approved acceptance criteria are complete.

Under OD-07, later-phase TDOCs must be approved before the implementation phase that depends on them. This is the Owner-approved phase-gated interpretation of CR-037; it does not waive G2 or permit coding against unapproved M1 specifications.

The status in the header applies. No schema migration, Supabase configuration change, application code, production integration or deployment is authorized until a new G2 (register §17).

---

## 24. Source references and consolidation traceability

### 24.1 Source documents

- PRD Section 02 — Authentication & User Accounts.
- PRD Section 03 — User Roles & Permissions.
- PRD Section 11 — Security, Privacy & Legal Requirements.
- `CR-037_FINAL_CROSS_CHECK_REPORT.md`.
- `M1_PREPARATION_DECISION_REGISTER.md`.
- `M1_TDOC03_AUTH_ACCOUNT_LIFECYCLE_MERGE_MAP.md`.
- Former source draft: `03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md`.
- Former source draft: `04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md`.
- TDOC-02 — Database Schema Specification.

### 24.2 Requirement traceability

| Source requirement | Canonical destination |
|---|---|
| AUTH-001 Email Registration | §§3, 5 |
| AUTH-002 Email Sign In | §§3, 5 |
| AUTH-003 Google OAuth | §6 |
| AUTH-004 Password Recovery | §7 |
| AUTH-005 Security Controls | §§7, 9, 17, 19 |
| AUTH-006 Two-Factor Authentication | §8 |
| AUTH-007 Active Session Management | §9 |
| AUTH-008 Profile and Account Data | §§3, 4, 20 |
| AUTH-009 Account Deletion and Recovery | §§4, 18 |
| AUTH-010 Security Notifications | §§17, 19 |
| ROLE-001 Owner | §§10, 12, 13, 14 |
| ROLE-002 Admin | §§10, 12, 13 |
| ROLE-003 Moderator | §§10, 12 |
| ROLE-004 Content Editor | §§10, 12 |
| ROLE-005 Registered User | §§10, 12 |
| ROLE-006 Guest | §§10, 12 |
| ROLE-007 Role Assignment | §§11, 13, 16 |
| ROLE-008 Audit Requirements | §16 |
| ROLE-009 Permission Management | §§11–15 |
| ROLE-010 Extra Verification | §14 |
| ROLE-011 Multiple Roles | §13 |
| ROLE-012 Temporary Roles and Expiration | §13 |
| PRD Section 11 — Auth, RBAC, RLS, admin security and audit | §§2–3, 8–9, 13–17 |
| CR-022 / CR-023 / CR-031 | §§3, 11–16 |
| OD-03 / OD-07 / OD-08 | §§2, 4, 23 |

### 24.3 Consolidation completion note

This canonical Draft carries forward the source role catalog, permission identifiers, authorization algorithm, role defaults, Owner protections, sensitive-action controls, RLS principles, audit requirements, all eight account statuses, the complete source transition matrix, registration/verification, Google OAuth, password recovery, MFA, session management, suspicious-activity events, security notifications, exact 30-day deletion deadline, failure handling and acceptance criteria.

The two source drafts remain unchanged. The inventory reconciliation register must be updated to record this canonical Draft and its source preservation. Full semantic requirement verification, cross-document link normalization and package-level audit remain pending.

---

## Appendix A — WIF-M1-READINESS-02: proposed decision tables and M1 contracts

**Status:** Parts of this appendix are Owner-approved through A.9 and register §§9 and 15. Where an older sentence below says "proposed", "blocked" or "recommendation", A.9 and §22 govern. It grants no implementation authority.

### A.1 Explicit override precedence — conservative proposal

Evaluate only overrides that are active at server time, match the permission, and have a scope that can be evaluated. An expired, revoked or not-yet-effective override is ignored. If a potentially applicable scope cannot be evaluated, deny the requested operation.

| Matching conditions | Proposed result | Rationale |
|---|---|---|
| No explicit override; at least one active role grant matches | ALLOW subject to account, resource, ownership and sensitive-action checks | Ordinary role grants combine. |
| No role grant; an active explicit ALLOW scope matches | ALLOW subject to all independent controls | Explicit user grant can add a scoped permission. |
| Any applicable explicit DENY matches | DENY | DENY vetoes role grants and direct ALLOW grants. |
| Broad DENY and narrower ALLOW both match the same requested resource/action | DENY | A narrower ALLOW cannot punch through a broader DENY. |
| Broad ALLOW and narrower DENY both match | DENY inside the narrower DENY scope; ALLOW may apply outside it | The deny is a local veto, not a global revocation. |
| ALLOW and DENY have the same scope | DENY | Equal-scope conflict fails closed. |
| Overlapping or incomparable scopes include a matching DENY | DENY | Any matching deny is a veto. |
| Scope is missing, malformed, stale or cannot be evaluated | DENY for the affected request | An unresolved policy dependency cannot become an allow. |
| Override is expired, revoked or not yet effective | Ignore that override; evaluate remaining grants | Expiry is checked at authorization time. |
| Owner-protection invariant would be violated | DENY ordinary operation regardless of override | Owner protection is not bypassable through ordinary grants. |

For multiple ALLOW scopes, the proposed rule is the union of the explicitly matched scopes, but any matching DENY vetoes the requested resource/action. No scope is inferred from a role name or client-supplied field. This table is a conservative recommendation; the exact scoped-override policy remains an Owner decision before G2.

### A.2 Account-state/action matrix — resolved baseline and explicit open cases

Account status is evaluated before role/permission grants. The table describes the minimum safe baseline. A role or explicit ALLOW never overrides a prohibited account state.

| Account status | Public read | Private/account data | Community writes | Staff/privileged actions | Security, support and lifecycle actions |
|---|---|---|---|---|---|
| PENDING_VERIFICATION | Public guest-level read only, if the public endpoint permits it | Verification-only data; no ordinary private account data | DENY | DENY | Verify, controlled resend, sign-out and support routes only |
| ACTIVE | According to visibility and permission | According to ownership, visibility and permission | According to permission and community rules | According to role, explicit grant, MFA and scope | Own security/session controls and authorized lifecycle actions |
| RESTRICTED | Public read remains subject to resource visibility | Only permitted safe fields/actions; restricted scopes denied | Deny capabilities named by the active restriction; unknown restriction scope fails closed | DENY unless the specific action is explicitly outside the restriction and independently authorized | Support/appeal and restriction review routes remain available |
| SUSPENDED | Public visitor access may be used without the suspended identity; authenticated ordinary access DENIED | DENY ordinary access | DENY | DENY | Security, support and applicable appeal routes only |
| BANNED | Public visitor access may be used without the banned identity; authenticated ordinary access DENIED | DENY ordinary access | DENY | DENY | Security, support and applicable appeal/reversal route only |
| DELETION_REQUESTED | Public visitor access only; authenticated ordinary access is restricted | Only data needed for secure confirmation, cancellation, approved export or support | DENY ordinary writes | DENY | Confirm, cancel, export/support where approved, and required security/legal handling |
| DELETION_SCHEDULED | Public visitor access only; authenticated ordinary access DENIED by default | Only secure cancellation, approved export/support and required legal/security handling | DENY | DENY | Cancel strictly before the stored UTC deadline; support/security routes |
| DELETED_ANONYMIZED | Public content remains governed by content visibility and ownership rules, not the deleted identity | DENY access through the deleted identity | DENY | DENY | Restricted lawful-retention and audit handling by authorized system operators only; no account login |

**Status of the earlier blocked cases:** export during deletion states is kept, subject to legal review (A.9 item 01). Deletion by banned or suspended accounts is decided (item 02). Restoration returns to the previous status with restrictions intact. Unverified-account cleanup is not automatic (§22). **External:** legal holds and public-contribution ownership.

### A.3 Phase-1 foundation RLS and operation matrix — logical design only

This matrix is a policy contract, not SQL. Table grants and RLS policies must both be restrictive. All client-facing access is denied unless a row below explicitly allows it.

| Foundation table | anon | Authenticated permanent user | Authenticated anonymous user | Trusted server/worker |
|---|---|---|---|---|
| profiles | No direct access | Read own row; update only allowlisted self-profile columns through a controlled path; no account_status/role/security-field writes | No registered-user profile access; only explicitly permitted temporary profile behavior if later approved | Create/link profile; perform validated lifecycle and profile operations |
| roles | No access | No direct access; expose safe role summary only through authorized server endpoint if required | No access | Read canonical roles; Owner-controlled audited changes only |
| permissions | No access | No direct access; safe catalog endpoint only if required | No access | Read canonical catalog; controlled audited maintenance |
| role_permissions | No access | No direct access | No access | Read grants; Owner-authorized audited changes |
| user_roles | No access | No direct access; own effective-role summary only through server endpoint if required | No registered-user role access | Resolve, assign, revoke and expire roles under Owner-only controls |
| user_permission_overrides | No access | No direct access | No access | Resolve and mutate under Owner-only audited controls |
| audit_logs | No access | No direct access; own security-event summary only through a narrowly scoped endpoint if required | No access | Append events; restricted read/verification; ordinary application paths cannot update/delete |
| platform_settings | No direct access | No direct access; expose explicitly public non-secret settings through an allowlisted endpoint | Same public endpoint only | Read/write under least privilege; sensitive changes audited |
| outbox_events | No access | No access | No access | Transactional insert and authorized dispatcher read/update |
| background_jobs | No access | No access | No access | Worker/service only; lease, retry and status transitions |
| job_attempts | No access | No access | No access | Worker insert; restricted operational read |
| dead_letter_jobs | No access | No access | No access | Restricted worker/operator inspection and audited replay |
| privileged_factor_approvals | No access | No direct access | No access | Approval and revocation through governance functions (Owner; operator for the Owner factor); audited (TDOC-02 §17, §18) |

**Cross-cutting controls**

- No direct client INSERT/DELETE on foundation tables. Profile creation, account-state changes, RBAC, audit, settings and job control use trusted server paths.
- RLS does not provide column-level protection. For profiles, combine row ownership with column privileges and a server-side field allowlist; account_status, role/security metadata and verification state are never self-editable.
- Do not expose the base profiles table to GUEST. Public nickname/avatar fields, if required, must be exposed through a minimal allowlisted view or server endpoint. A view must be reviewed for its own grants and RLS behavior; on supported PostgreSQL versions, use invoker security where appropriate.
- Supabase Auth anonymous sign-ins use the authenticated database role, not anon. If enabled, every registered-user-only policy/path must also reject JWTs with is_anonymous=true. Anonymous sign-in is not currently assumed to be enabled.
- The Supabase service_role/secret credential bypasses RLS. It must never reach a browser, and its use must be restricted to trusted backend/worker operations. Prefer narrowly scoped database roles where feasible.
- Table GRANTs are evaluated before RLS. A missing GRANT is not repaired by a permissive policy. Default privileges and newly created tables require explicit review.
- No executable RLS SQL is authorized by this design addendum.

### A.4 Trusted PostgreSQL identity context — proposed baseline

- For user-originated Data API requests, derive identity from the verified Supabase Auth JWT using the provider-supported request context and auth.uid(); never accept actor UUID, role, account status or permission claims from request bodies.
- Use auth.jwt() only for claims whose provenance is trusted. user_metadata is user-editable and must never drive authorization. Do not place staff permissions in client-editable metadata.
- Distinguish Auth anonymous users from permanent users through the verified is_anonymous claim when anonymous sign-in is enabled.
- Server-side elevated operations must use a separate trusted execution path and least-privilege credentials. A service-role credential is a privileged bypass boundary, not an ordinary user identity.
- Any transaction-local custom context must be set only by a trusted server transaction and must not be client-settable. The exact helper-function and context implementation remains subject to TDOC-12, Supabase project verification and security review.

### A.5 M1 authorization and RLS test cases — NOT RUN

> **Status column note (2026-12-27):** "NOT RUN" records the state on 2026-12-22. Some of these cases are now exercised by tests of the pre-G2 code (reference only). Case-by-case mapping has not been done, so the column is not re-marked.

| ID | Test | Expected result | Status |
|---|---|---|---|
| AZ-01 | Broad DENY and narrower ALLOW both match | DENY | NOT RUN |
| AZ-02 | Applicable DENY scope cannot be evaluated | DENY | NOT RUN |
| AZ-03 | content.publish is requested from a default role grant only | DENY | NOT RUN |
| AZ-04 | Admin performs a sensitive action without required MFA | DENY | NOT RUN |
| AZ-05 | Same-scope ALLOW and DENY both match | DENY | NOT RUN |
| AZ-06 | Expired or revoked override is the only grant | DENY | NOT RUN |
| RLS-01 | anon reads any of the 13 foundation tables | No rows / no privilege | NOT RUN |
| RLS-02 | Permanent user reads another user's profile row | No row | NOT RUN |
| RLS-03 | User attempts to update own account_status | Rejected | NOT RUN |
| RLS-04 | Auth anonymous user calls a registered-user-only path | Rejected | NOT RUN |
| RLS-05 | Guest reads public profile endpoint | Only explicitly allowlisted public fields | NOT RUN |
| RLS-06 | Client attempts direct INSERT/DELETE on RBAC, audit or job tables | Rejected | NOT RUN |
| RLS-07 | Browser attempts to use a service-role credential | No credential is present/exposed; security test fails if exposed | NOT RUN |

These are planned cases, not test evidence. TDOC-13 owns execution records and environment evidence.

### A.6 M1 flow trace and scope boundary

| Flow | Required sequence and data boundary | M1 treatment |
|---|---|---|
| Registration and verification | Supabase Auth identity → profile PENDING_VERIFICATION → trusted verification → audited transition to ACTIVE; retries are idempotent | Auth/account foundation only; provider configuration remains to verify |
| Sign-in and authorization | Verified Auth context → account-state check → MFA requirement → active roles/overrides → resource/visibility check → RLS | M1 contract; no implementation until G2 |
| Privileged/account-state change | Validate actor and target → verify authority/MFA/reason → transactional state change + append-only audit event | Audit and authorization foundation |
| Authentication security event | Sanitized event → audit/security record; no passwords, OTPs, recovery codes or tokens | Logical event contract; exact storage projection remains subject to TDOC-02 |
| Essential security notification | (M1, register §20) Security change + audit + outbox row in one transaction → worker with retry and dead letter → email, as TDOC-09 “M1 security notifications” | M1 delivers security notifications asynchronously; other notifications are later scope |
| Consent and policy acknowledgement | Purpose-specific optional choice event is separate from policy acknowledgement and notification preferences; withdrawal emits an idempotent downstream task | Logical consent and acknowledgement contract in TDOC-02 §13; physical names, purpose catalogue, lawful basis and retention remain blocked |
| Deletion | Secure request/confirmation → exact 30-day UTC deadline → cancellation or TDOC-10 deletion/anonymization workflow → audit/outbox | M1 defines auth/state contract only; detailed deletion execution is later scope |

Do not add notification-delivery or consent-purpose tables to the 13 foundation tables by implication. Their physical schema and implementation scope remain separate decisions.

### A.7 External references checked

- Supabase RLS and trusted request context: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase anonymous-user distinction: https://supabase.com/docs/guides/auth/auth-anonymous
- Supabase anonymous-user RLS controls: https://supabase.com/docs/guides/auth/auth-anonymous/access-control
- Supabase API keys and service-role boundary: https://supabase.com/docs/guides/getting-started/api-keys

Public documentation confirms the documented product behavior only; it does not prove that WHAT IF LAB's Supabase project has anonymous sign-in disabled, RLS enabled, correct grants or secure secrets configured.

**Decision status as of 2026-12-22:** the Product Owner has authorized automatic approval of routine, conservative technical decisions within the approved M1 Foundation scope. O-01 is Owner-approved in the M1 Preparation Decision Register. The scoped-override precedence and trusted identity-context baseline are resolved in Appendix A.8 below. Account-state behavior follows canonical TDOC-04; unresolved legal, privacy and exceptional lifecycle cases remain blocked pending qualified review and evidence.


### A.8 Owner-approved M1 authorization baseline — 2026-12-22

Under the Owner's standing instruction to auto-approve routine and conservative technical decisions within the approved M1 Foundation scope, the following design baselines are accepted for M1 specification purposes:

**A. Scoped permission override precedence**

| Priority | Condition | Resolution |
|---|---|---|
| 1 | Identity, account state, permission, scope or dependency is missing, stale, ambiguous or cannot be evaluated | DENY |
| 2 | Any applicable explicit DENY matches the actor, action, resource and time window | DENY, regardless of a broader or narrower ALLOW. Exception: an ordinary DENY does not block the Owner, under the conditions in A.8.1 (§13.3; register §19, §20) |
| 3 | No applicable DENY exists and at least one valid ALLOW fully covers the requested action and resource | Continue to resource, account-state, MFA and separation-of-duty checks |
| 4 | No applicable ALLOW exists | DENY |
| 5 | Multiple ALLOW grants apply | Their permissions may combine, but the effective resource scope is never broader than the union of the explicitly authorized scopes; no implicit wildcard or scope expansion is permitted |
| 6 | Override is expired or revoked | Ignore as a grant; if no other valid ALLOW applies, DENY. A malformed or unresolvable scope is denied under priority 1 (register §19) |

#### A.8.1 Owner DENY exception (register §19, §20)

The exception applies only when all of these are true at the time of the request: the actor holds an active `OWNER` role; the account is `ACTIVE`; the session is live and `aal2`; it was opened with the exact verified factor that has an unrevoked, independently recorded approval. It then ignores ordinary rows of `user_permission_overrides` with effect DENY, including ones created before the account became Owner.

It grants nothing. Account status, the permission catalogue, resource ownership and visibility, fresh-code re-authentication, legal and moderation holds and audit logging still apply. If any condition fails, DENY applies normally. A scope that cannot be determined or validated is denied for every actor, the Owner included. M1 overrides carry no scope and are global.

Implementation status: `my_authorization_context()` still returns DENY rows for the Owner; `src/domain/authorization` ignores them for a trusted-MFA Owner. The rebuild must make the two agree.

This precedence is intentionally deny-first. No role grant or scoped ALLOW bypasses account restrictions, resource ownership/visibility, mandatory MFA, protected Owner invariants or separation-of-duty controls. This resolves the M1 design ambiguity; it does not create or grant any real permission.

**B. Account-state baseline**

> Note (2026-12-27): "TDOC-04" below means TDOC-03, which superseded it for account lifecycle.

Use the canonical eight statuses and transitions in TDOC-04. Apply the conservative default access postures already defined there. In particular:
- `SUSPENDED` and `BANNED` deny ordinary product actions; only separately authorized support, security, appeal and legally required handling may remain available.
- `DELETION_SCHEDULED` denies ordinary product use by default; secure cancellation and specifically required export/support routes remain available.
- `RESTRICTED` denies the explicitly restricted capabilities and any separately prohibited actions; it does not silently become a blanket ban.
- `DELETED_ANONYMIZED` is terminal for the original account identity.
- Multiple simultaneous restrictions are cumulative; releasing one restriction does not restore a capability while another applicable restriction remains.

No new legal hold, age threshold, parental-consent rule, retention exception or jurisdiction-specific processing basis is inferred here. Those remain subject to TDOC-10 and qualified legal/privacy review.

**C. Trusted identity context**

Accept the Appendix A.4 provider-neutral design as the M1 architecture baseline: derive user identity from verified Supabase Auth request context; never trust client-supplied identity/role/status claims; treat user-editable metadata as untrusted; isolate service-role credentials to trusted server/worker execution; and fail closed on unresolved identity context. Exact Supabase project settings, SQL helper functions, grants, RLS policies and secret custody must be verified and tested before implementation acceptance.

**D. Scope and implementation boundary**

These approvals resolve specification-level design defaults only. They do not pass G2, authorize production SQL/migrations, alter provider settings, or authorize implementation outside M1 Foundation. The test cases in Appendix A.5 remain NOT RUN until a controlled environment and CI are established.

---

### A.9 Owner-approved open-item decisions — 2026-12-27

The Owner approved the proposals in `M1_PREPARATION_DECISION_REGISTER.md` §15. They take precedence over the matching "open" statements in §§4–22 and A.1–A.8. G2 authorization for further Development is not currently given (register §17).

| TD03-OPEN | Decision | Implementation |
|---|---|---|
| 01 | The A.2 matrix applies. Own-data export stays available in `RESTRICTED`, `DELETION_REQUESTED` and `DELETION_SCHEDULED`, subject to legal review. | Checked against `authorize()` on 2026-12-27; differences in G2 evidence review 2.1. |
| 02 | Banned and suspended accounts may request deletion. Cancellation returns only to the status held before the request. | Database rule: migration `20261227000001`. |
| 04 | Sensitive admin actions require a TOTP claim no older than 2 minutes. Owner recovery is operator-only. | Database governance functions only; other sensitive actions do not exist yet. |
| 08 | The permission seed is frozen for M1 after a cross-check against §25. | §11, §12.2 and §25.1 match the seed (2026-12-27). Other feature TDOCs not reconciled. |
| 09 | In M1 only the Owner assigns roles and permissions. | Not separately verified for this decision. |
| 12 | The A.8 design applies. | Hosted test and independent review outstanding. |
| 13 | Minimum password length is 15 characters. | **Not implemented:** code and local configuration still enforce 10. |

Items 03, 05, 06, 07, 10, 11 and 14 were not part of this approval. Their current rules are in §22: 03 and 06 have adopted defaults; 05, 07 and 11 are verified at build; 10 and 14 are external legal dependencies. The new G2 request asks for them to be accepted.

---

## 25. WIF-M1-READINESS-04 — canonical feature-to-permission crosswalk

**Status:** Owner-approved M1 documentation baseline under the standing automatic-approval instruction. This is a logical authorization crosswalk, not a database seed, migration or grant assignment.  
**Source of truth:** The permission identifiers listed in TDOC-03 §11 and role baselines in §12.  
**Rule:** Every protected operation must resolve to an existing canonical permission and a resource/account-state check. An unmapped operation is DENY until its permission identifier and scope are explicitly defined and reviewed. Do not infer a grant from a UI route, feature name, role label or subscription tier.

### 25.1 Feature operation crosswalk

| Feature / operation | Canonical permission(s) | Required independent checks / notes |
|---|---|---|
| Public Discover/content/profile/collection reads | `content.read_public`, `profile.read_public`, `collections.read_public` | Public-field allowlist, visibility, publication/moderation state; public API/view only. |
| Read and manage own collections | `collections.create_self`, `collections.read_private_self`, `collections.manage_self` | Own collections only; validate item visibility and ownership; never expose another user's private collection. |
| Restricted editorial/moderation content reads | `content.read_restricted` | Explicit editorial or moderation scope; never a general private-data grant. |
| Create Lab/original content | `content.create_lab` | Authorized editorial scope, source/provenance validation, draft lifecycle. |
| Create community content | `content.create_community` | ACTIVE account, community eligibility, rate/safety controls. |
| Edit own content | `content.edit_own` | Ownership, editable lifecycle state, moderation restrictions. |
| Edit others' content | `content.edit_any` | Explicit staff grant plus assigned editorial scope; no default grant. |
| Review/approve editorial content | `content.review` | Explicit scoped grant; not in Content Editor defaults (D2). |
| Publish/unpublish content | `content.publish`, `content.unpublish` | Owner-only by default; delegated publishing requires explicit Owner authorization and audit. |
| Delete content | `content.delete` | Ownership/editorial authority, retention/legal hold, collection integrity, audit. |
| Manage sources/topic library | `sources.manage`, `topic_library.manage` | Editorial scope and provenance controls. |
| Comment/react/report | `community.comment`, `community.react`, `community.report` | ACTIVE status, block/visibility rules, rate limits, target lifecycle. |
| View/manage reports and moderation cases | `reports.view`, `reports.manage` | Assigned case scope, reporter/evidence privacy, audit. |
| Hide/remove content; restrict users; review appeals | `moderation.hide_content`, `moderation.remove_content`, `moderation.restrict_user`, `moderation.review_appeals` | Human-review, reason, evidence minimization, separation of duties and appeal safeguards per TDOC-07. |
| Self profile update/export/delete | `profile.update_self`, `profile.export_self`, `profile.delete_self` | Own identity only; secure re-authentication; TDOC-10 request/deadline/retention workflow. |
| Staff user directory / sensitive profile access | `users.view`, `users.view_sensitive` | Need-to-know, field allowlist, scope and audit; no broad staff access. |
| Staff account restriction/suspension/ban/restore/delete/export | `users.restrict`, `users.suspend`, `users.ban`, `users.restore`, `users.delete`, `users.export` | Separate action-specific authority, reason, MFA/re-authentication, appeal/legal/deletion state checks; no bulk bypass. |
| Role and permission governance | `roles.view`, `roles.assign`, `roles.modify`, `roles.revoke`, `permissions.view`, `permissions.grant`, `permissions.revoke` | Owner-only by default; prevent self-elevation; audit before/after values; temporary-grant expiry enforced on every request. |
| Platform settings / security configuration | `settings.view`, `settings.manage`, `security.manage` | Owner-only or explicitly delegated narrow scope; sensitive-action verification and audit. |
| Audit access | `audit_logs.view` | Read-only, scoped, access itself audited; never expose secrets or unrestricted personal data. |
| Analytics / reporting | `analytics.view`, `analytics.export` | Aggregation and data minimization; export requires stronger verification and scope. |
| Finance, billing, discounts and refunds | `finance.view`, `billing.view`, `billing.manage`, `discounts.manage`, `refunds.manage` | Owner-only by default; customer self-service is separately constrained to own billing records; exact billing state machine belongs to TDOC-06. |
| Integration administration | `integrations.manage` | Secret values never returned to UI/logs; server-side secret custody; sensitive-action verification. |
| Background-job operations | `system.jobs.manage` | Operational scope only; no permission to read unrelated payloads or bypass domain authorization. |

### 25.2 Operations with no distinct permission identifier yet

The following feature operations are described in their owning TDOCs, but the current TDOC-03 catalog does not expose a distinct permission code for them. They must not be silently treated as authorized by a nearby permission:

| Operation | Current disposition | Required resolution before the dependent feature phase |
|---|---|---|
| Search query and recommendation administration | Public search uses the underlying content/collection visibility checks; no separate search-admin permission is catalogued. | Define scoped search/recommendation admin permission(s) before implementing privileged tuning, curation or index administration. |
| Notification preference management and notification-center operations | No dedicated notification permission code is catalogued. | Define self-service preference and staff notification-management boundaries in the notification phase; essential security notifications remain system-controlled. |
| Consent/policy acknowledgement and consent withdrawal | No dedicated consent-management permission code is catalogued. | Define self-service and restricted staff/legal-review operations with TDOC-10 before implementing consent workflows. |
| Data-subject request case management / legal-hold administration | Existing self export/delete and staff user export/delete codes do not fully express legal case/hold scope. | Define narrowly scoped privacy-operations permissions after qualified privacy/legal review. |
| Storage/media asset administration | No distinct storage/media permission identifier is catalogued. | Define upload/review/quarantine/delete/admin scopes before the storage/media implementation phase. |
| Support ticket access and response | No dedicated support permission identifier is catalogued. | Define support-role and sensitive-ticket scope before support implementation. |
| Event/challenge administration | No dedicated event/challenge permission identifier is catalogued. | Map to an existing content operation only where semantics genuinely match; otherwise define separate scoped identifiers before that phase. |
| Search index, notification dispatcher and job-payload inspection | `system.jobs.manage` covers operational job control only, not arbitrary personal-data or business-payload access. | Separate operational controls from domain-data permissions; inspect payloads only through explicitly authorized, audited workflows. |

### 25.3 Role seed invariants

1. OWNER receives the catalog baseline subject to Owner-protection, MFA, separation-of-duty, legal and audit invariants.
2. ADMIN receives only individually granted permissions and scopes; no implicit broad bundle.
3. MODERATOR receives only the moderation baseline in §12.2 and assigned case scope; no finance, billing, role governance or publication.
4. CONTENT_EDITOR receives only the editorial baseline in §12.2. `content.review` is not default (D2); `content.publish` requires explicit Owner authorization.
5. REGISTERED_USER and GUEST receive only the self/public baselines in §12.2.
6. No role receives a permission that is absent from the canonical catalog. No unmapped operation is allowed by inference.
7. Subscription tier/Pro entitlement never grants staff permissions.
8. All grants are subject to account status, ownership, resource visibility, moderation state, scope, expiry, MFA and RLS.

### 25.4 G2 evidence still required

This crosswalk closes the documentation-level mapping baseline for existing catalog entries. It does not create seed rows or prove runtime enforcement. Before G2:
- reconcile every canonical TDOC operation against this crosswalk and record any newly discovered operation;
- decide/record the future-phase permission identifiers listed in §25.2 before those phases (they do not block unrelated M1 Foundation work unless M1 itself needs them);
- review the actual seed data and RLS policy plan against the canonical catalog;
- turn each row into positive and negative authorization test cases, including multi-role, DENY, expiry, scope, account-state and direct database/API access cases.

**END — TDOC-03 WORKING DRAFT 0.4 (BASE SPECIFICATION + M1 READINESS APPENDICES)**

---

## Authorization for the MVP features of register §21

Existing `collections.*` and profile permissions apply. Events, awards, badges, templates, featured Collections, embeds settings and analytics have no dedicated codes yet: they are denied until codes are defined with the owning phase (§25). RLS must keep private Collections, share tokens and creator analytics owner-only, and prevent direct Collection inserts that would bypass the Basic limit.
