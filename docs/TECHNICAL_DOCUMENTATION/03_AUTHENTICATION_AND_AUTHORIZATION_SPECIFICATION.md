# TDOC-03 — Authentication & Authorization Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-03  
**Version:** Working Draft 0.1  
**Status:** SUPERSEDED by `03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md` — 2026-12-27. Kept for history.  
**Workstream:** AR-02 — Permission Catalog  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; approved PRD Sections 02, 03 and 11; Owner Decisions OD-01–OD-08

---

## 1. Purpose and scope

This document defines the logical authentication and authorization model for WHAT IF LAB, including:
- canonical platform roles;
- granular permission identifiers;
- role-to-permission mapping;
- multi-role and deny-overrides evaluation;
- temporary role assignments and permission grants;
- Owner protection and privileged-action verification;
- server-side authorization and PostgreSQL RLS responsibilities;
- audit and acceptance requirements.

This is a design specification only. It does not create database objects, change Supabase Auth settings, deploy policies, or authorize production implementation.

## 2. Governing requirements

The design traces to:
- PRD Section 02 — authentication, account lifecycle, sessions and account security.
- PRD Section 03 — ROLE-001 through ROLE-012.
- PRD Section 11 — authentication, RBAC, RLS, least privilege, privacy and security.
- CR-022 — Auth identity separated from profile data.
- CR-023 — granular RBAC and temporary permission grants.
- CR-031 — append-only, tamper-evident audit architecture.
- OD-03 — one canonical account_status enum.
- OD-08 — M1 Foundation boundary.

Where the PRD gives a principle but not an exact implementation detail, this document labels the detail as a proposal requiring review.

## 3. Authentication model

### 3.1 Identity authority

- Supabase Auth is the authority for user identity, credentials, email verification and authentication sessions.
- Application profile data is stored separately and linked by the Auth user UUID.
- Passwords, password hashes, OTP secrets, recovery secrets and session tokens must not be copied into application profile tables.
- Authorization must use a trusted server-side identity context. Client-supplied user IDs, role names, permission arrays or account status values are never authoritative.

### 3.2 Authentication methods and account security

The product baseline requires email/password authentication, mandatory email verification, Google OAuth, secure password reset, session revocation, suspicious-login notifications, brute-force protection and rate limits.

MFA:
- Mandatory for Owner.
- Mandatory for privileged Admin accounts.
- Recommended for Moderator and Content Editor.
- Optional for regular users, subject to product/security policy.

Sensitive actions require recent re-authentication or MFA according to an action-risk policy. A valid existing session alone is not sufficient for every privileged operation.

### 3.3 Account lifecycle

Authorization must check the canonical `account_status` selected by OD-03:
- `ACTIVE`
- `PENDING_VERIFICATION`
- `RESTRICTED`
- `SUSPENDED`
- `BANNED`
- `DELETION_REQUESTED`
- `DELETION_SCHEDULED`
- `DELETED_ANONYMIZED`

The status is not a role. Role membership does not bypass account restrictions. Exact action allowances for RESTRICTED and deletion-pending accounts must be defined in the relevant lifecycle/state-machine specification. Suspended, banned and anonymized accounts must fail ordinary protected operations.

## 4. Canonical role catalog

| Role code | Role | Purpose | Assignment authority |
|---|---|---|---|
| `OWNER` | Owner | Full platform control, including protected Owner-only operations. | Bootstrap / controlled Owner succession process only. |
| `ADMIN` | Admin | Platform operations within explicitly delegated permissions. | Owner only. |
| `MODERATOR` | Moderator | Community reports, moderation actions and authorized appeals work. | Owner only. |
| `CONTENT_EDITOR` | Content Editor | Lab Originals, Topic Library and source management. | Owner only. |
| `REGISTERED_USER` | Registered User | Authenticated community participation and own-account operations. | System-assigned after required verification. |
| `GUEST` | Guest | Public read-only access. | Implicit unauthenticated context; not a privileged persisted assignment. |

Role membership is separate from subscription tier, billing status, entitlement, account status and content ownership. A Pro entitlement never grants staff or administrative privileges.

### 4.1 Initial team role baseline

The PRD identifies the initial team structure as:
- Founder / Product Owner — OWNER.
- Team member 1 — MODERATOR.
- Team member 2 — CONTENT_EDITOR.
- Future reserved role — ADMIN.

The identity-to-role assignments must be performed by the Owner in the secured administration workflow. No shared Owner credentials are permitted.

## 5. Permission catalog

Permission codes are stable API/database identifiers. The catalog below is the proposed minimum useful set; each protected backend operation must map to one or more exact codes. A permission must not be inferred from a frontend route or UI visibility.

### 5.1 User and profile permissions

| Permission code | Meaning |
|---|---|
| `users.view` | View user records permitted by the assigned scope. |
| `users.view_sensitive` | View specifically classified sensitive account fields. |
| `users.restrict` | Apply an authorized temporary restriction. |
| `users.suspend` | Suspend an account within assigned authority. |
| `users.ban` | Permanently ban an account; sensitive-action verification required. |
| `users.restore` | Restore an eligible account through an audited transition. |
| `users.export` | Export user data within approved scope; sensitive-action verification required for bulk export. |
| `users.delete` | Initiate or execute authorized account/data deletion workflow; bulk operations require extra verification. |
| `profile.read_public` | Read fields explicitly classified as public. |
| `profile.update_self` | Update the actor's own permitted profile fields. |
| `profile.export_self` | Request/export the actor's own available account data. |
| `profile.delete_self` | Request deletion of the actor's own account. |

### 5.2 Role and permission governance

| Permission code | Meaning |
|---|---|
| `roles.view` | View role definitions and assignments within permitted scope. |
| `roles.assign` | Assign a team role to another user. Owner-only protected operation. |
| `roles.modify` | Modify role assignment or delegated role configuration. Owner-only protected operation. |
| `roles.revoke` | Revoke a role assignment. Owner-only protected operation. |
| `permissions.view` | View the permission catalog and effective permission summary. |
| `permissions.grant` | Create a scoped or temporary permission grant. Owner-only protected operation. |
| `permissions.revoke` | Revoke a permission grant or override. Owner-only protected operation. |

### 5.3 Content and source permissions

| Permission code | Meaning |
|---|---|
| `content.read_public` | Read public content. |
| `content.read_restricted` | Read non-public content within assigned editorial/moderation scope. |
| `content.create_community` | Create own Community content. |
| `content.create_lab` | Create Lab Original drafts. |
| `content.edit_own` | Edit own content within lifecycle rules. |
| `content.edit_any` | Edit content within explicitly assigned administrative/editorial scope. |
| `content.review` | Review content submitted for editorial approval. |
| `content.publish` | Publish approved content; Content Editor receives this only through explicit Owner authorization. |
| `content.unpublish` | Unpublish content within assigned authority. |
| `content.delete` | Delete/archive content within assigned authority and retention rules. |
| `sources.manage` | Add, edit and review content source/provenance records. |
| `topic_library.manage` | Manage Topic Library entries. |

### 5.4 Community and moderation permissions

| Permission code | Meaning |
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

### 5.5 Collections and user-owned data permissions

| Permission code | Meaning |
|---|---|
| `collections.create_self` | Create own Collections. |
| `collections.manage_self` | Manage own Collections and their items. |
| `collections.read_public` | Read public Collections. |
| `collections.read_private_self` | Read own private Collections. |

### 5.6 Finance, analytics and platform operations

| Permission code | Meaning |
|---|---|
| `finance.view` | View authorized finance information. |
| `billing.view` | View billing records within approved scope. |
| `billing.manage` | Manage subscriptions and billing configuration. |
| `refunds.manage` | Initiate/manage refunds under the approved billing workflow. |
| `discounts.manage` | Manage discount campaigns and redemptions. |
| `analytics.view` | View platform analytics within assigned scope. |
| `analytics.export` | Export analytics data; bulk export requires additional verification. |
| `settings.view` | View non-secret platform settings. |
| `settings.manage` | Change platform settings; critical changes require additional verification. |
| `audit_logs.view` | Read audit records within approved scope. |
| `security.manage` | Manage security controls and incident response within assigned scope. |
| `integrations.manage` | Manage approved third-party integrations and provider configuration. |
| `system.jobs.manage` | Inspect and operate background jobs, including audited replay of dead-lettered jobs. |

No permission grants access to secrets or provider credentials through ordinary application reads. Secrets remain in the designated secrets-management system.

## 6. Default role-to-permission matrix

Legend:
- **ALL** — all permissions in the platform catalog, subject to protected Owner invariants.
- **Explicit** — no automatic grant; Owner must grant a narrowly scoped permission.
- **Listed** — only the permissions listed in the row.
- **Self/public** — only the actor's own records or public resources.
- **None** — no grant.

| Domain | OWNER | ADMIN | MODERATOR | CONTENT_EDITOR | REGISTERED_USER | GUEST |
|---|---|---|---|---|---|---|
| Platform settings | ALL | Explicit | None | None | None | None |
| User administration | ALL | Explicit | Listed: reports/moderation scope only | None | Self only | Public only |
| Role/permission governance | ALL | None by default; explicit delegation cannot bypass Owner-only safeguards | None | None | None | None |
| Lab content | ALL | Explicit | Read/review only if separately granted | Listed: create/edit/review drafts, manage sources and Topic Library | Community content only | Public read |
| Publish/unpublish | ALL | Explicit, if Owner delegates | None by default | No by default; explicit Owner grant required | None | None |
| Reports/moderation | ALL | Explicit | Listed moderation permissions | None by default | Submit own reports | Submit report only if product allows |
| Collections | ALL | Explicit | None | None | Self/public | Public read |
| Finance/Billing/Refunds | ALL | None by default | None | None | Own customer-facing billing information only | None |
| Analytics | ALL | Explicit | None | None | None | None |
| Audit/security | ALL | Explicit, limited scope | None | None | Own security/session controls only | None |

### 6.1 Explicit role baselines

**OWNER**
- Receives all catalog permissions.
- Owner protection is enforced as a separate invariant, not merely as a high-priority role grant.
- Owner access to sensitive actions still requires the verification controls defined for those actions.

**ADMIN**
- Receives no broad implicit permission bundle.
- Each Admin assignment must include an explicit permission set and scope.
- Finance, Billing, Refunds, Owner security settings, role assignment and Owner succession are excluded unless a separately reviewed Owner-controlled delegation policy explicitly permits a narrow operation.
- Admin cannot grant permissions to themselves or modify their own delegation.

**MODERATOR**
- Default grants: `content.read_public`, `content.read_restricted` (moderation scope only), `reports.view`, `reports.manage`, `moderation.hide_content`, `moderation.remove_content`, `moderation.restrict_user`, `moderation.review_appeals`.
- No Finance/Billing, role governance, platform settings or content publishing.

**CONTENT_EDITOR**
- Default grants: `content.read_public`, `content.read_restricted` (editorial scope only), `content.create_lab`, `content.edit_own`, `content.review`, `sources.manage`, `topic_library.manage`.
- No role governance or Finance/Billing.
- `content.publish` is not granted by default; it requires an explicit Owner authorization and audit record.

**REGISTERED_USER**
- Default grants: `content.read_public`, `content.create_community`, `content.edit_own`, `community.comment`, `community.react`, `community.report`, `profile.update_self`, `profile.export_self`, `profile.delete_self`, `collections.create_self`, `collections.manage_self`, `collections.read_public`, `collections.read_private_self`.
- Account status and community rules can further restrict these operations.

**GUEST**
- Default grants: `content.read_public`, `profile.read_public`, `collections.read_public`.
- No write, comment, reaction, save, private-data, billing or administrative permissions.

The exact permission seed rows and any additional feature-specific codes must be reviewed against all feature TDOCs before G2.

## 7. Authorization evaluation algorithm

For each protected request, the server must evaluate in this order:

1. Authenticate the request and derive the actor UUID from the trusted Supabase Auth context.
2. Load the actor's current application account status and reject prohibited states/actions.
3. Resolve active role assignments; exclude revoked and expired assignments.
4. Collect grants from all active roles.
5. Collect applicable explicit permission overrides, including expiry and scope.
6. Apply explicit DENY over ordinary role and direct ALLOW grants.
7. Apply protected Owner invariants and separation-of-duty constraints.
8. Evaluate resource ownership, tenant/scope, visibility and requested operation.
9. Require recent authentication/MFA and a reason for sensitive actions.
10. Execute the operation in a transaction where multiple records or state transitions must remain consistent.
11. Write an append-only audit event for privileged or sensitive operations.

A missing permission, unknown permission code, unresolved policy state, stale authorization context or failed policy dependency must fail closed.

### 7.1 Multi-role behavior

- A user may hold multiple roles simultaneously.
- Ordinary grants are combined across active roles.
- A role removal immediately removes the permissions supplied only by that role for subsequent requests.
- A DENY override wins over ordinary grants.
- Resource-level checks and account status still apply after role evaluation.
- Subscription entitlements never participate in staff-role resolution.

### 7.2 Owner protection

The Owner role must not be removable, suspended, demoted or locked out through ordinary role-management APIs or a conflicting permission override. Owner succession, if ever required, must be a separate, explicitly approved, strongly authenticated and fully audited procedure.

This safeguard is not a general bypass for the Owner: all actions remain subject to audit, re-authentication, legal constraints and system integrity checks.

### 7.3 Temporary permissions and roles

- Owner may assign a role with an explicit expiration timestamp.
- Temporary permission grants must include actor, target, permission, scope, reason, creation time and expiration time.
- Expiry is evaluated at authorization time; a scheduled worker is not the sole enforcement mechanism.
- A worker may update expired assignment records for operational clarity, but an expired grant must stop authorizing requests even if the worker is delayed.
- Owner may revoke or extend a temporary grant early; every change is audited.
- Expired grants remain in history and are not hard-deleted as ordinary cleanup.

### 7.4 Scope and resource ownership

Permission codes authorize an operation category, not unrestricted access to every record. Every query/mutation must also enforce:
- resource owner or permitted moderation/editorial scope;
- public/private visibility;
- content lifecycle and moderation state;
- account status;
- data classification and need-to-know boundaries.

## 8. Sensitive action policy

The following require additional verification and an audit reason:
- assigning, modifying or revoking privileged team roles;
- granting or revoking sensitive permissions;
- permanent user bans;
- critical platform/security setting changes;
- billing/subscription configuration changes;
- refunds and other financially sensitive actions;
- bulk data export;
- bulk account/data deletion;
- Owner succession or recovery.

The exact freshness window and verification method (recent password confirmation, MFA challenge, or both) must be defined in the authentication implementation specification and threat model. Do not invent a universal timeout in this draft.

## 9. Server enforcement and RLS

### 9.1 Server-side enforcement

Every protected server action/API must:
- derive identity from the verified Auth context;
- validate input and requested resource;
- call a centralized authorization service/policy;
- check account status, permission, scope and ownership;
- use least-privilege database access;
- emit an audit event for privileged/sensitive operations.

Frontend hiding/disabling is usability only and never a security control.

### 9.2 PostgreSQL RLS

- Enable RLS on applicable user-owned, private, billing, moderation, support and security-sensitive tables.
- Deny by default; create narrow policies for explicitly authorized operations.
- RLS must enforce row ownership and visibility, and where practical consult a trusted authorization function.
- Do not expose service-role credentials to the browser.
- Do not trust user-editable JWT metadata for staff role or permission decisions.
- Ensure role/permission revocation applies to subsequent database operations; avoid long-lived authorization caches without revocation invalidation.
- Test direct database/API access, not only UI flows.

RLS policy SQL is intentionally not included until the permission catalog, schema, and Supabase execution context are jointly reviewed.

## 10. Audit requirements

Every role or permission change must record:
- actor;
- target user;
- previous and new role/permission state;
- action and outcome;
- timestamp;
- reason;
- scope and expiry where applicable;
- request/correlation identifier.

Audit events must be append-only and protected against ordinary application updates/deletes. Sensitive metadata must be minimized; never record passwords, tokens, recovery codes, payment credentials or secret values.

## 11. Acceptance criteria

- [ ] All six canonical roles exist and have documented default grants.
- [ ] Permission catalog uses stable unique identifiers.
- [ ] Admin receives no implicit Finance, Billing or Owner security access.
- [ ] Moderator cannot access Finance or Billing.
- [ ] Content Editor cannot manage roles and cannot publish by default.
- [ ] Only Owner can assign, modify or revoke team roles.
- [ ] No self-elevation is possible through UI, API, database or alternate code paths.
- [ ] Multiple active roles combine grants correctly.
- [ ] Explicit DENY overrides ordinary grants.
- [ ] Owner protection prevents accidental loss of protected Owner access.
- [ ] Temporary role/permission expiry is enforced even if a worker is delayed.
- [ ] Revocation takes effect on subsequent protected requests.
- [ ] Account status and resource ownership are checked independently of roles.
- [ ] Sensitive actions require additional verification and a reason.
- [ ] Server-side authorization and RLS tests pass for allow, deny, conflict and bypass cases.
- [ ] Audit events cover role/permission grants, changes, expiry and revocation.
- [ ] No production implementation begins until this document and the related schema/RLS design pass the applicable gate.

## 12. Open decisions and dependencies

| ID | Open item | Required output |
|---|---|---|
| A-01 | Confirm the final permission seed catalog and any omitted feature-specific operations. | Cross-check against TDOC-04 through TDOC-14. |
| A-02 | Define exact Admin delegation scopes and whether any narrow role-management delegation is permitted. | Owner policy; default remains no role governance. |
| A-03 | Define multiple simultaneous override conflict handling and Owner invariant representation. | Authorization decision table and tests. |
| A-04 | Define restricted-account action matrix. | Account lifecycle specification. |
| A-05 | Define MFA/re-authentication freshness and recovery procedures per sensitive action. | Authentication threat model. |
| A-06 | Define Supabase RLS helper functions and trusted claim/context strategy. | RLS design and integration tests. |
| A-07 | Define permission cache invalidation/revocation propagation. | Backend architecture and tests. |
| A-08 | Confirm temporary permission grant table structure and audit linkage. | TDOC-02 schema reconciliation. |

## 13. Source references

- `docs/PRD/Section 02 — Authentication & User Accounts.md`
- `docs/PRD/SECTION 03 — USER ROLES & PERMISSIONS.md`
- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md`
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md`
- TDOC-02 — Database Schema Specification (working draft)
- Owner decisions OD-01–OD-08 recorded in the M1 Preparation Decision Register discussion.

---

**END — TDOC-03 WORKING DRAFT 0.1**
