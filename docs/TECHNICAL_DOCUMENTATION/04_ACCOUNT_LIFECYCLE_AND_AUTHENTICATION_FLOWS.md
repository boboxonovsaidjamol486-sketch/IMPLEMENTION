# TDOC-04 — Account Lifecycle & Authentication Flows

**Project:** WHAT IF LAB  
**Document ID:** TDOC-04  
**Version:** Working Draft 0.1  
**Status:** SUPERSEDED by `03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md` — 2026-12-27. Kept for history.  
**Workstream:** AR-03 — Account Lifecycle & Authentication Flows  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; PRD Section 02; PRD Section 11; TDOC-02; TDOC-03; Owner Decisions OD-01–OD-08

---

## 1. Purpose

This document specifies account lifecycle transitions and core authentication flows:
- email registration and mandatory verification;
- email/password sign-in;
- Google OAuth and safe account linking;
- password recovery and password change;
- MFA and recovery;
- session listing, revocation and sign-out-all;
- suspicious authentication activity and security notifications;
- account deletion request, 30-day cancellation period, and post-period anonymization/deletion.

This is a logical workflow specification. It does not configure Supabase Auth, send real emails, create migrations, or authorize production deployment.

## 2. Governing source requirements

### PRD Section 02
- AUTH-001: email/password registration and mandatory email verification.
- AUTH-002: email/password sign-in and secure sessions.
- AUTH-003: Google OAuth and safe account linking.
- AUTH-004: time-limited, single-use password reset links and post-change notification.
- AUTH-005: password change, sign-out-all, suspicious activity logging, rate limiting and brute-force protection.
- AUTH-006: optional 2FA for ordinary users; mandatory for Owner/Admin; authenticator app and recovery codes.
- AUTH-007: active-session list, device/browser, last activity, approximate location when reliable, individual termination and sign-out-all.
- AUTH-008: profile updates, data export and security settings.
- AUTH-009: deletion confirmation, secure confirmation, 30-day cancellation and lawful deletion/anonymization after the period.
- AUTH-010: essential security notifications.

### PRD Section 11
Security principles include least privilege, defense in depth, secure defaults, zero trust, privacy by design and fail-secure behavior. Mandatory privileged MFA, re-authentication for sensitive actions, server-side authorization, session revocation, security event logging, privacy safeguards for minors and legal review are required.

### Owner decisions
- OD-03: canonical `account_status` enum has exactly eight values; RESTORED is a transition/event, not a state.
- OD-08: M1 Foundation is architecture, database, authentication, security and design system, with G1/G2/G3 gates.

## 3. Canonical account status model

The application uses one canonical `account_status` value:

| Status | Meaning | Default access posture |
|---|---|---|
| `PENDING_VERIFICATION` | Registration exists but required email verification is incomplete. | Restricted pre-verification actions only. |
| `ACTIVE` | Account is verified and in good standing. | Normal access, subject to roles, permissions and privacy. |
| `RESTRICTED` | Some capabilities are limited by an explicit restriction. | Deny restricted capabilities; allow only documented safe actions. |
| `SUSPENDED` | Temporary account suspension. | Deny ordinary authenticated product actions; allow support/security and appeal flows. |
| `BANNED` | Account is permanently prohibited from ordinary platform use, subject to appeal/legal handling. | Deny ordinary authenticated product actions. |
| `DELETION_REQUESTED` | User has initiated deletion and the request is awaiting secure confirmation or scheduling. | Restrict sensitive changes; permit confirmation/cancellation/support flows. |
| `DELETION_SCHEDULED` | Deletion is confirmed and the 30-day cancellation window is running. | Block ordinary use by default; permit secure cancellation and required export/support actions. |
| `DELETED_ANONYMIZED` | Personal data deletion/anonymization workflow is complete, subject to lawful retention. | No account login or ordinary access. |

A role, subscription tier, entitlement, verification flag, moderation case or MFA status is not an account status. These are separate dimensions.

### 3.1 Transition principles

- Every transition is server-authorized and audited.
- Client requests cannot set `account_status` directly.
- Each transition records actor, previous state, new state, reason, timestamp and correlation ID.
- Invalid or ambiguous transitions fail closed.
- RESTORED is represented as a transition event, normally from SUSPENDED or an eligible restriction state to ACTIVE; the source state and authorization must be preserved in the audit event.
- BANNED is not silently converted to ACTIVE. Any reversal requires a separately authorized, reasoned appeal/reversal workflow.
- DELETED_ANONYMIZED is terminal for the original account identity. A later new registration is a new account and must not restore the old identity or entitlements automatically.

### 3.2 Transition matrix

| From | To | Trigger / authority | Conditions |
|---|---|---|---|
| No account | PENDING_VERIFICATION | Successful registration initiation | Auth identity created; verification pending. |
| PENDING_VERIFICATION | ACTIVE | Successful email verification | Verification token valid, unused and within expiry. |
| PENDING_VERIFICATION | No account / cleanup | Expired unverified account cleanup | Retention period and cleanup policy must be approved; no user content/entitlements assumed. |
| ACTIVE | RESTRICTED | Authorized moderation/security action | Reason, scope, expiry/review date where applicable; audit event. |
| RESTRICTED | ACTIVE | Restriction expiry or authorized release | Verify no other active restriction remains; audit event. |
| ACTIVE | SUSPENDED | Authorized temporary suspension | Reason, duration/review date and appeal information. |
| RESTRICTED | SUSPENDED | Authorized escalation | Explicit reason and audit event. |
| SUSPENDED | ACTIVE | Authorized restoration or completed suspension | Re-evaluate outstanding restrictions; audit RESTORED transition. |
| ACTIVE / RESTRICTED / SUSPENDED | BANNED | Authorized permanent ban | High-impact permission, additional verification, reason and appeal handling. |
| BANNED | ACTIVE | Successful authorized appeal/reversal only | Separate elevated review; never ordinary self-service. |
| ACTIVE / RESTRICTED / SUSPENDED / BANNED | DELETION_REQUESTED | User deletion request or legally required workflow | Verify account ownership and legal holds; do not erase immediately. |
| DELETION_REQUESTED | ACTIVE / prior eligible state | User cancels before scheduling, or request fails verification | Verify identity; preserve prior state in transition history. |
| DELETION_REQUESTED | DELETION_SCHEDULED | Secure confirmation completed | Set exact scheduled deletion timestamp and cancellation deadline. |
| DELETION_SCHEDULED | Prior eligible state | User cancels within 30-day period | Strong verification; cancel scheduled deletion; restore prior eligible state subject to moderation/security status. |
| DELETION_SCHEDULED | DELETED_ANONYMIZED | Cancellation deadline passed and deletion job succeeds | Apply retention/legal holds, anonymize/delete data, verify dependent systems. |

The matrix is a logical baseline. Exact handling of a banned or suspended user requesting deletion, legal holds, and expired unverified accounts must be specified in the data-retention and moderation specifications before implementation.

## 4. Email registration and verification

### 4.1 Registration flow

1. User submits email address and password over HTTPS.
2. Server validates input, applies IP/email/device abuse controls and checks applicable age/jurisdiction eligibility requirements.
3. Supabase Auth creates the authentication identity.
4. Application profile is created with `PENDING_VERIFICATION`.
5. Verification challenge is generated by the trusted authentication service.
6. User receives the branded verification message.
7. User submits the challenge through the approved verification route.
8. Server validates signature/token, purpose, expiry, attempt count and single-use status.
9. Auth identity is marked verified and account status transitions to `ACTIVE`.
10. User receives a verification success notification where configured.

### 4.2 Verification challenge security

The project preference is a WHAT IF LAB-branded email verification experience rather than an unbranded generic message. The exact delivery mechanism must remain compatible with Supabase Auth and a trusted transactional email provider.

Proposed challenge properties, subject to security review:
- six-digit one-time code or an equivalent cryptographically strong single-use link;
- ten-minute expiry for a numeric code;
- one-time consumption;
- server-side validation only;
- attempt limits and resend cooldown;
- generic responses that do not disclose whether an email is registered;
- no challenge code stored in plaintext;
- rate limits by account/email, IP and relevant abuse signals;
- no logging of full codes, tokens or recovery secrets.

Do not build a parallel custom credential system if Supabase Auth can safely provide the required verification semantics. Select the final method during implementation design and verify provider support.

### 4.3 Unverified account permissions

PENDING_VERIFICATION must not receive ordinary community write privileges, private account data access, billing privileges, staff permissions or content publishing. Only the minimum verification, resend, sign-out, support and applicable privacy/legal flows are available.

## 5. Email/password sign-in

1. User submits email and password.
2. Supabase Auth validates credentials.
3. Server checks account status and any required MFA challenge.
4. Server creates/refreshes a secure session.
5. Authorization is evaluated independently through TDOC-03.
6. New-device or suspicious-login detection runs asynchronously.
7. If suspicious, record a security event and send an essential security notification.

Responses must avoid revealing whether a particular email address exists. Failed attempts are rate-limited and monitored. CAPTCHA/Turnstile may be invoked when risk signals justify it; it must not replace server-side rate limiting.

## 6. Google OAuth and account linking

- Use a registered OAuth client and exact redirect URI allowlist.
- Validate OAuth state, nonce and issuer/audience claims through the trusted provider integration.
- Do not trust email address alone to merge two accounts unless the identity provider's verified-email and account-linking guarantees are explicitly validated.
- If an email matches an existing account, require a secure linking flow that proves control of the existing account or uses a supported trusted provider linking procedure.
- Never silently replace an existing password identity with a social identity.
- Record provider subject identifier and linking event without storing provider access tokens unnecessarily.
- Unlinking a provider must not leave an account without a usable authentication/recovery method.
- OAuth-created accounts must satisfy the same age, verification, account-status and security requirements as email-created accounts.

## 7. Password change and recovery

### 7.1 Authenticated password change

1. Require a valid session and recent re-authentication; require MFA for privileged accounts.
2. Validate the new password against the current password policy.
3. Update credentials through Supabase Auth.
4. Revoke other sessions where supported/required by policy; the user should be offered or defaulted to sign-out-all for high-risk changes.
5. Record an audit/security event.
6. Send an essential password-change notification.
7. Do not include the password or reset token in the notification.

### 7.2 Password reset

1. User requests recovery using an email address.
2. Respond with a generic acknowledgement regardless of account existence.
3. Apply request rate limits and abuse detection.
4. Send a time-limited, single-use recovery link using the trusted Auth provider.
5. Validate token, purpose, expiry and one-time use server-side.
6. Allow password update only after successful validation.
7. Revoke existing sessions according to the recovery policy.
8. Record recovery completion and notify the account email.
9. If suspicious activity is detected, provide a separate support/security escalation route.

Reset tokens must never be logged, exposed in analytics, or stored in plaintext application tables.

## 8. Multi-factor authentication

- Owner: mandatory MFA.
- Privileged Admin: mandatory MFA.
- Moderator and Content Editor: recommended.
- Registered User: optional.
- Authenticator application support is required.
- Recovery codes are supported and must be generated with sufficient entropy, shown once, and stored only as secure verifiers/hashes.
- Recovery-code use is single-use and audited.
- MFA disablement, reset or replacement requires strong re-authentication and a security notification.
- Lost-device recovery must not permit helpdesk staff to bypass Owner safeguards.
- MFA enrollment state is separate from account_status and role assignments.

Exact grace periods, recovery escalation and factor rotation rules require a security threat-model review. Do not silently invent a privileged-account grace period.

## 9. Session management

### 9.1 User-facing Security & Sessions page

Show:
- active sessions;
- device and browser information where reliably available;
- last activity;
- approximate location only when reliable and clearly labelled approximate;
- current-session marker;
- individual session termination;
- sign-out from all sessions.

Never show session tokens, refresh tokens, raw IP addresses to ordinary users, or internal risk-scoring details.

### 9.2 Session lifecycle

- Session creation follows successful authentication and required MFA.
- Session refresh follows the authentication provider's secure mechanism.
- Session termination revokes the relevant session/refresh token through supported provider functionality.
- Sign-out-all revokes all sessions for the identity.
- Password recovery, account compromise response, account deletion scheduling and privileged security actions may trigger session revocation.
- Revocation must take effect on subsequent protected requests; cached authorization must not preserve access after revocation.
- Session metadata is minimized and retained according to the approved retention schedule.

Exact access-token and refresh-token lifetimes are provider/configuration decisions and must be documented after verifying current Supabase capabilities. Do not hard-code unverified lifetime assumptions in this specification.

## 10. Suspicious authentication activity and notifications

### 10.1 Security events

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
- account deletion requested, scheduled, cancelled and completed;
- OAuth identity linked or unlinked.

Events must include timestamp, event type, account reference where known, outcome, correlation ID and sanitized context. Never store passwords, OTPs, recovery codes or bearer tokens in logs.

### 10.2 Essential security emails

Send notifications for:
- new-device sign-in;
- password changes;
- email changes;
- MFA activation/deactivation;
- account deletion request/scheduling/cancellation;
- suspicious authentication attempts where actionable.

Essential security notifications cannot be disabled and remain separate from marketing preferences. Notification copy must avoid exposing unnecessary personal data and provide a safe route to secure the account.

## 11. Account deletion and 30-day cancellation

### 11.1 Request initiation

1. User starts deletion from account settings.
2. Explain consequences, the 30-day cancellation period, public-contribution treatment and legally retained records.
3. Require explicit confirmation and email verification or equivalent secure confirmation.
4. Require re-authentication; privileged accounts require MFA.
5. Create an audited deletion request and transition to `DELETION_REQUESTED`.
6. On secure confirmation, transition to `DELETION_SCHEDULED`.

### 11.2 Exact deadline calculation

The 30-day cancellation deadline is an exact UTC instant calculated from the server-recorded confirmation timestamp:

`cancellation_deadline = confirmed_at + INTERVAL '30 days'`

- Store `confirmed_at`, `cancellation_deadline` and `scheduled_deletion_at` as `timestamptz`.
- Use the actual timestamp, including seconds and fractional seconds; do not round to a calendar date.
- Display the deadline in the user's locale/time zone while retaining UTC as the authoritative value.
- Cancellation is accepted only while server time is strictly earlier than the deadline.
- At or after the deadline, the cancellation window is closed.
- Client clocks are never authoritative.
- The scheduler must be idempotent and safe to retry.

This is a 30-day elapsed period, not “the end of the 30th calendar day”.

### 11.3 During the cancellation period

- The user can securely cancel the deletion request before the deadline.
- The user receives clear confirmation of the scheduled deletion and deadline.
- Ordinary platform access remains restricted by default; any permitted limited access must be explicitly specified.
- A cancellation request requires account ownership verification and is audited.
- Cancellation restores the prior eligible account state only after checking current moderation/security restrictions. It must not erase a ban or suspension.

### 11.4 After the deadline

A deletion worker:
1. Claims the due request with an idempotent lease.
2. Rechecks server time, current account status, cancellation state and legal holds.
3. Revokes active sessions and authentication methods as required.
4. Deletes or anonymizes personal data in primary tables according to the data map.
5. Removes or anonymizes applicable storage objects, caches, search projections and third-party copies according to provider capability and lawful retention.
6. Preserves only financial or other records required by applicable law, segregated and access-restricted.
7. Applies the documented treatment for public contributions and shared discussions.
8. Writes an append-only completion audit event without retaining unnecessary personal data.
9. Transitions to `DELETED_ANONYMIZED` only after required processing and verification succeed.

If any required deletion step fails, do not falsely mark the account complete. Record a sanitized failure, retry safely, alert the responsible operator and retain the appropriate in-progress state.

### 11.5 Public contributions and legal holds

The platform must explain whether public contributions are removed, anonymized, or retained with attribution removed. The final rule must be consistent with Terms of Service, copyright obligations and applicable law.

Legal holds must be explicit, scoped, reasoned, time-bounded or reviewable, and audited. A legal hold may delay specific data deletion but must not become a blanket excuse to retain unrelated personal data.

## 12. Data and event requirements

The logical data model must support, directly or through Supabase Auth and related tables:
- profile linked to Auth identity;
- account status and status-transition history;
- verification and recovery state managed by trusted Auth provider;
- MFA enrollment/recovery metadata without plaintext secrets;
- session metadata/revocation references without token disclosure;
- OAuth provider identity links;
- deletion request, confirmation, deadline, cancellation and completion state;
- security notification delivery state;
- append-only audit events.

TDOC-02 owns the schema definition. This document does not independently introduce duplicate credentials, session-token, OTP or recovery-secret tables.

## 13. Abuse controls and privacy safeguards

- Rate-limit registration, verification resend, sign-in, password reset, OAuth linking, MFA recovery and deletion confirmation.
- Apply layered controls using account/email, IP and abuse signals; do not rely on a single IP limit.
- Use generic authentication responses to reduce account enumeration.
- Validate all inputs server-side.
- Use secure cookies and HTTPS; protect against CSRF where applicable.
- Keep service-role credentials server-side.
- Do not expose secrets or sensitive risk signals to the client.
- Minimize device/location data and define retention.
- Apply age and parental-consent rules only after qualified jurisdiction-specific legal review; do not bypass applicable requirements or collect unnecessary identity documents.

## 14. Failure handling and operational requirements

- All critical transitions must be transactional or coordinated through idempotent workflows.
- Email delivery failure must not mark a user verified or a deletion completed.
- Retrying an event must not create duplicate profiles, duplicate deletion jobs, duplicate notifications or repeated state transitions.
- Background jobs use leases, bounded retries and a dead-letter process as defined in TDOC-02 / TDOC-09.
- Security-critical actions fail closed when authentication, MFA, authorization, account status or audit dependencies cannot be verified.
- Operational logs must be sanitized.
- Support staff cannot directly alter account status or bypass identity verification outside approved, audited procedures.

## 15. Acceptance criteria

### Registration and verification
- [ ] Email/password registration creates a PENDING_VERIFICATION account.
- [ ] Verification is mandatory before ordinary account use.
- [ ] Verification challenge is single-use, time-limited and server-validated.
- [ ] Expired, reused, invalid and excessive-attempt challenges fail safely.
- [ ] Resend and registration endpoints are rate-limited.
- [ ] Generic responses prevent account enumeration.

### Sign-in and OAuth
- [ ] Email/password sign-in works with secure sessions.
- [ ] Google OAuth uses validated state/redirect configuration.
- [ ] Account linking cannot silently merge identities.
- [ ] Account status and authorization are checked after authentication.
- [ ] Suspicious/new-device events are recorded and notifications sent where required.

### Password and MFA
- [ ] Password reset uses a time-limited single-use flow.
- [ ] Successful password changes trigger security notification.
- [ ] Owner and privileged Admin require MFA.
- [ ] Recovery codes are single-use and never stored in plaintext.
- [ ] MFA reset/disable requires strong verification and audit.

### Sessions
- [ ] Users can view active sessions and identify the current session.
- [ ] Individual session termination works.
- [ ] Sign-out-all revokes sessions.
- [ ] Tokens are never shown in UI or logs.
- [ ] Revoked sessions cannot continue protected operations.

### Account lifecycle and deletion
- [ ] Only the eight OD-03 account statuses are used.
- [ ] Every transition is authorized and audited.
- [ ] Invalid transitions fail closed.
- [ ] Deletion requires explicit confirmation and secure verification.
- [ ] The 30-day deadline is calculated from the exact server timestamp.
- [ ] Cancellation is accepted only before the exact deadline.
- [ ] Deletion jobs are idempotent and retry-safe.
- [ ] Personal data is deleted/anonymized across mapped systems after the deadline, subject to lawful retention.
- [ ] Financial records are retained only where legally required.
- [ ] Failed deletion steps do not falsely mark the account as deleted.

### Release readiness
- [ ] Automated tests cover positive, negative, expiry, retry, concurrency and bypass cases.
- [ ] RLS and server-side authorization are tested independently of the UI.
- [ ] Privacy, age and jurisdictional legal review blockers are resolved before launch.

## 16. Open items before G2

| ID | Open item | Required resolution |
|---|---|---|
| L-01 | Final verification mechanism and branded SMTP integration. | Validate Supabase Auth capabilities and selected email provider. |
| L-02 | Exact challenge expiry, resend cooldown and attempt limits. | Threat-model-backed configuration; proposed numeric defaults are not yet approved. |
| L-03 | Supabase session lifetime and revocation behavior. | Verify current provider configuration and document tests. |
| L-04 | Google account-linking edge cases. | Provider-specific design and duplicate-account tests. |
| L-05 | Restricted-account action matrix. | Align moderation and lifecycle state machines. |
| L-06 | Ban reversal and deletion interaction. | Owner-approved moderation/legal workflow. |
| L-07 | Public contribution handling after deletion. | Terms of Service and product policy. |
| L-08 | Data retention map across backups, logs, storage, caches and processors. | Data-processing registry and legal review. |
| L-09 | Minimum age and parental consent per target jurisdiction. | Qualified legal review before launch in each jurisdiction. |
| L-10 | Legal holds and financial retention. | Legal policy and billing/data retention design. |
| L-11 | MFA recovery escalation and factor rotation. | Security threat model and operational runbook. |

## 17. Source references

- `docs/PRD/Section 02 — Authentication & User Accounts.md`
- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md`
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md`
- TDOC-02 — Database Schema Specification (working draft)
- TDOC-03 — Authentication & Authorization Specification (working draft)
- Owner Decisions OD-01–OD-08.

---

**END — TDOC-04 WORKING DRAFT 0.1**
