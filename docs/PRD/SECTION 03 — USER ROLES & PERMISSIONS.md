# SECTION 03 — USER ROLES & PERMISSIONS

**Project:** WHAT IF LAB  
**Document Type:** Product Requirements Document (PRD)  
**Section:** 03 of 12  
**Status:** Approved by Product Owner

## 1. Overview

WHAT IF LAB must implement a secure, scalable Role-Based Access Control (RBAC) system. Every user and team member must have clearly defined permissions based on their assigned roles.

All authorization decisions must be enforced server-side.

## 2. Platform Roles

### ROLE-001 — Owner
The Owner has full platform control.

Permissions:
- Manage platform settings.
- Manage users and roles.
- Access Finance and Analytics.
- Create, edit, approve, and publish content.
- Manage moderation.
- Manage subscriptions and billing settings.
- Access audit logs and security settings.
- Assign, modify, and revoke team roles.

The Owner account must use mandatory MFA.

### ROLE-002 — Admin
- Manage platform operations within explicitly granted permissions.
- Manage authorized users and team operations.
- Oversee content and moderation where authorized.
- Cannot grant themselves Owner permissions.
- Does not automatically receive access to Finance or sensitive Owner settings.
- Cannot override Owner-only security restrictions.

### ROLE-003 — Moderator
- Review community posts and comments.
- Review user reports.
- Hide or remove content within assigned authority.
- Apply authorized user restrictions.
- Review appeals.
- Cannot access Finance or Billing.
- Cannot assign or modify team roles.

### ROLE-004 — Content Editor
- Create and edit LAB Originals.
- Manage Topic Library entries.
- Add and review sources.
- Submit content for review.
- Cannot independently publish content unless explicitly authorized by the Owner.
- Cannot modify user roles or access financial information.

### ROLE-005 — Registered User
- Create Topics, Connections, and What If scenarios.
- Participate in Community discussions.
- Write comments and replies.
- React to content.
- Create and manage Collections.
- Manage their own profile.
- Edit or delete their own content within platform rules.

### ROLE-006 — Guest
- Browse public Discover content.
- Read public Topics, Connections, and What If scenarios.
- View public profiles and Collections.
- Must register to create content, comment, or save content.

## 3. Role Assignment and Governance

### ROLE-007 — Role Assignment
- Only the Owner can assign, modify, or revoke team roles.
- The Owner can change permissions when necessary.
- No user may independently elevate their privileges.
- Role changes must be recorded in audit logs.
- Affected users receive an email notification.

### ROLE-008 — Audit Requirements
Every role change must record:
- Actor who performed the change.
- Target user.
- Previous role and new role.
- Permissions added or removed.
- Timestamp.
- Reason for the change.

### ROLE-009 — Permission Management
Implement granular permissions using RBAC.

Example permission identifiers:
- `users.view`
- `users.restrict`
- `content.create`
- `content.publish`
- `reports.manage`
- `finance.view`
- `analytics.view`
- `roles.assign`
- `settings.manage`

Requirements:
- Each role receives only necessary permissions.
- Owner receives all platform permissions.
- Admin receives explicitly granted permissions.
- Moderator cannot access Finance or Billing.
- Content Editor cannot modify roles.
- Backend authorization and database-level access controls must enforce permissions.

## 4. Sensitive Actions

### ROLE-010 — Extra Verification
Require additional verification for sensitive actions, including:
- Assigning Owner or Admin roles.
- Permanently banning a user.
- Changing critical platform settings.
- Changing billing or subscription configuration.
- Bulk data exports.
- Bulk deletion of accounts or data.

Security requirements:
- Require recent password confirmation or MFA verification, depending on the action.
- Require a reason for sensitive administrative actions.
- Record complete audit events.
- Provide reversal mechanisms where technically and legally appropriate.

## 5. Multiple Roles and Conflicts

### ROLE-011 — Multiple Roles
- A user may hold multiple roles simultaneously.
- Permissions are combined across assigned roles.
- Explicitly denied permissions override granted permissions.
- Owner privileges remain separately protected.
- All permissions are checked server-side.
- Removing a role immediately revokes permissions associated with that role.

Implement a documented RBAC model with deny-overrides behavior.

## 6. Temporary Roles

### ROLE-012 — Temporary Roles and Expiration
- The Owner can assign roles with an expiration date.
- Temporary access may be granted for a specified period, such as 7 or 30 days.
- Expired roles are automatically revoked.
- The Owner can extend or revoke temporary access early.
- All temporary role changes and expirations are logged.

## 7. Team Structure at Initial Launch

| Team member | Assigned role |
|---|---|
| Founder / Product Owner | Owner |
| Team member 1 | Moderator |
| Team member 2 | Content Editor |
| Future reserved role | Admin |

Each team member must use a separate account. Shared Owner credentials are prohibited.

## 8. Technical Requirements

- Implement RBAC with granular permissions.
- Enforce authorization on the server.
- Use database-level security policies where applicable.
- Keep role assignment restricted to Owner.
- Apply MFA to Owner and Admin accounts.
- Maintain immutable or tamper-resistant audit records.
- Implement automatic expiration of temporary roles.
- Prevent privilege escalation.
- Test role combinations and permission conflicts.

## 9. Acceptance Criteria

The section is complete when:
1. All six platform roles are implemented.
2. Each role has documented permissions.
3. Owner-only role assignment works.
4. Admin cannot elevate their own privileges.
5. Moderator cannot access Finance or Billing.
6. Content Editor cannot modify user roles.
7. Multiple roles work correctly.
8. Explicit denials override granted permissions.
9. Sensitive actions require additional verification.
10. Role changes are recorded in audit logs.
11. Temporary roles expire automatically.
12. Server-side and database-level authorization tests pass.

---

**Approval:** Product Owner approved all requirements in Section 03.