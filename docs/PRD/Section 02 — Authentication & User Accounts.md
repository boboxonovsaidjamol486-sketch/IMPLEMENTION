# SECTION 02 — AUTHENTICATION & USER ACCOUNTS

**Project:** WHAT IF LAB  
**Document Type:** Product Requirements Document (PRD)  
**Section:** 02 of 12  
**Status:** Approved by Product Owner

## 1. Overview

WHAT IF LAB must provide secure, reliable, and accessible account registration and authentication. The system must support email-based authentication and Google OAuth, while protecting user privacy and account integrity.

## 2. Authentication Methods

### AUTH-001 — Email Registration
- Users can register using an email address and password.
- Email verification is mandatory.
- Unverified accounts have restricted access until verification is complete.

### AUTH-002 — Email Sign In
- Users can sign in using email and password.
- Secure session management is required.
- A Remember Me option may be provided.

### AUTH-003 — Google OAuth
- Users can register and sign in using Google.
- OAuth must follow secure implementation practices.
- Account linking must prevent accidental duplicate accounts.
- Existing accounts must be linked safely after appropriate identity verification.

### AUTH-004 — Password Recovery
- Password reset through a time-limited, single-use email link.
- Reset tokens must be securely handled.
- Users must receive a security notification after a successful password change.

## 3. Account Security

### AUTH-005 — Security Controls
- Change password.
- Sign out from all devices.
- Record suspicious authentication activity.
- Apply rate limiting and brute-force protection.

### AUTH-006 — Two-Factor Authentication
- Optional for ordinary users.
- Mandatory for Owner and Admin.
- Authenticator application support.
- Recovery codes for account recovery.

### AUTH-007 — Active Session Management
Provide a Security & Sessions page with:
- List of active sessions.
- Device and browser information.
- Last activity.
- Approximate location where reliably available.
- Individual session termination.
- Sign out from all sessions.
- Clear identification of the current session.

Session tokens must never be displayed or stored in plaintext.

## 4. Account Management

### AUTH-008 — Profile and Account Data
Users can:
- Update permitted account information.
- Export their account data.
- Manage account security settings.

### AUTH-009 — Account Deletion and Recovery
- Require confirmation before deletion.
- Require email verification or an equivalent secure confirmation.
- Provide a 30-day cancellation period.
- Allow users to reverse deletion during this period.
- After 30 days, delete or anonymize personal data according to applicable legal requirements.
- Retain financial records only where legally required.
- Clearly explain how public contributions are handled.

### AUTH-010 — Security Notifications
Send security emails for:
- New device sign-in.
- Password changes.
- Email address changes.
- 2FA activation or deactivation.
- Account deletion requests.
- Suspicious authentication attempts.

Essential security notifications cannot be disabled and must remain separate from marketing notifications.

## 5. Privacy and Age Requirements

- Email addresses must remain private.
- Collect only necessary personal information.
- Apply appropriate privacy protections for minors.
- Determine minimum age and parental consent requirements after legal review.
- Never bypass applicable age or consent requirements.

## 6. Technical Requirements

- Authentication provider: Supabase Auth.
- Frontend integration: Next.js and TypeScript.
- Google OAuth integration.
- Secure server-side authorization checks.
- Secure session and cookie handling.
- Rate limiting and input validation.
- Audit logging for sensitive account actions.
- No authentication secrets exposed to the client.
- Follow applicable security best practices.

## 7. Acceptance Criteria

The section is complete when:
1. Email registration and verification work correctly.
2. Email/password sign-in works.
3. Google OAuth registration and sign-in work.
4. Account linking does not create unintended duplicates.
5. Password recovery works securely.
6. 2FA works for supported roles.
7. Active sessions can be viewed and terminated.
8. Account export and deletion workflows work.
9. The 30-day deletion cancellation period is enforced.
10. Essential security notifications are delivered.
11. Privacy and age-related requirements are enforced.
12. Automated tests cover critical authentication and account-management flows.

---

**Approval:** Product Owner approved all requirements in Section 02.