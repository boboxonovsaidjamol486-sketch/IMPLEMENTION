# SECTION 10 — OWNER CONTROL CENTER & ANALYTICS

**Product:** WHAT IF LAB  
**Document Type:** Product Requirements Document (PRD)  
**Section:** 10 of 12  
**Version:** 1.0  
**Status:** Pending Final Approval  
**Requirement Range:** OWN-001 – OWN-018

---

# 1. PURPOSE & OBJECTIVES

The Owner Control Center is the centralized administrative and operational management system for WHAT IF LAB.

It provides the Founder and authorized team members with dedicated dashboards, role-based management tools, analytics, operational controls, financial oversight, content management, community moderation, and system monitoring.

The system must support three distinct management environments:

- **Owner Dashboard — Saidjamol:** Full platform ownership and administrative control.
- **Moderator Dashboard — Muhammadjon:** Community moderation and safety operations.
- **Content Editor Dashboard — Akbar:** Content creation, editorial management, and quality control.

The Owner retains final authority over platform-wide decisions, permissions, financial operations, and sensitive administrative actions.

## 1.1 Core Objectives

- Centralize platform management.
- Provide dedicated dashboards for each authorized team member.
- Enforce role-based access control.
- Monitor business and platform performance.
- Manage users, content, subscriptions, and community operations.
- Coordinate team responsibilities and tasks.
- Maintain administrative accountability through audit logs.
- Provide reliable analytics based on real platform data.
- Protect financial, personal, and operational information.

# 2. OWNER CONTROL CENTER ARCHITECTURE

## OWN-001 — Owner Control Center Architecture & Navigation

The Owner Control Center must provide a modular administrative environment with the following primary modules:

1. Overview.
2. Users & Roles.
3. Content Studio.
4. Connections.
5. What If Management.
6. Community & Moderation.
7. Inbox & Offers.
8. Finance & Billing.
9. Analytics.
10. Feedback & Support.
11. Notifications.
12. Platform Settings.
13. Security & Audit.
14. Team Operations.
15. System Health.
16. Personal Workspace.

### Navigation Requirements

- Persistent desktop sidebar.
- Responsive mobile navigation.
- Global administrative search.
- Notification center.
- Owner account and security settings.
- Module-specific navigation.
- Customizable dashboard widgets.
- Saved layouts and filters.

### Global Administrative Search

Authorized users must be able to search across permitted administrative records, including:

- Users.
- Topics.
- Connections.
- What If scenarios.
- Reports.
- Transactions.
- Feedback tickets.
- Audit records.

Search results must respect the current user's permissions.

### Security Architecture

- Server-side role verification.
- Backend permission enforcement.
- Row Level Security where applicable.
- Mandatory MFA for Owner and privileged administrative accounts.
- Additional confirmation for sensitive operations.
- Administrative activity logging.
- Session monitoring and remote sign-out.
- Modular architecture to prevent one module's failure from disabling unrelated modules.

---

## OWN-002 — Owner Dashboard & Business Overview

The Owner Dashboard must provide a consolidated overview of the platform's operational and business performance.

### Main Overview Widgets

- Total Users.
- Active Users.
- New Registrations.
- Published Content.
- Pending Reviews.
- Open Reports.
- Active Pro Subscribers.
- Monthly Revenue.
- Unresolved Feedback.
- System Health.

### Platform Activity

- Daily registrations.
- Weekly registrations.
- Monthly registrations.
- Pending administrative actions.
- Open support tickets.
- Moderation workload.
- Platform activity trends.

### Business Performance

- DAU.
- WAU.
- MAU.
- User Retention.
- Basic-to-Pro Conversion.
- Churn.
- Gross Revenue.
- Net Revenue.
- Net Payout.
- Net Profit.
- Refund Rate.

### Content Performance

- Total Topics.
- Total Connections.
- Total What If Scenarios.
- LAB Originals.
- Community Creations.
- Pending Reviews.
- Most Viewed Content.
- Most Saved Content.
- Content Quality Status.

### Community Health

- Active Contributors.
- Comments and Discussions.
- Reports.
- Pending Appeals.
- Moderation Actions.
- Community Events.
- Feedback Activity.

### Activity Timeline

The Owner must be able to review important platform events, including:

- User registration.
- LAB Original publication.
- Connection publication.
- What If publication.
- Pro purchase.
- Refund.
- Moderation decision.
- Feedback resolution.
- Important system incidents.

### Date Filters

- Today.
- Last 7 Days.
- Last 30 Days.
- Last 90 Days.
- This Year.
- Custom Date Range.

Period comparisons must be supported.

Dashboard widgets must be customizable. Critical problems must be presented as actionable items rather than merely displayed as statistics.

---

## OWN-003 — User Management & Account Administration

The Owner must have centralized control over registered user accounts.

### User Directory

Search and filtering must support:

- Username.
- Display Name.
- User ID.
- Email Address, subject to permissions.
- Account Status.
- Subscription Plan.
- Role.
- Registration Date.
- Last Active Date.

### Administrative User Profile

Authorized Owner access must include:

- Basic account information.
- Public profile.
- Registration information.
- Email verification status.
- Security status.
- Roles and permissions.
- Subscription and entitlement history.
- Created content.
- Collections.
- Community activity.
- Moderation history.
- Support tickets.

Passwords, authentication secrets, and session tokens must never be displayed.

### Account Management Actions

The Owner may:

- View accounts.
- Edit permitted account fields.
- Restrict accounts.
- Suspend accounts.
- Ban accounts.
- Restore accounts.
- Initiate deletion through the approved account deletion workflow.

### Account Lifecycle States

- Active.
- Restricted.
- Suspended.
- Restored.
- Pending Verification.
- Deletion Requested.
- Deletion Scheduled.
- Deleted or Anonymized.

### Bulk Management

- Bulk account selection.
- Bulk role-appropriate actions.
- Filtering and export.
- Bulk communication through approved messaging workflows.

Suspension, banning, deletion, and other sensitive actions require confirmation, an appropriate reason, and audit logging.

### User Communication

The Owner may send individual or group communications through the Owner Inbox.

Essential account-security messages must remain separate from marketing communications.

---

## OWN-004 — Content & Editorial Management Center

The Content Studio provides centralized management for all platform content.

### Managed Content Types

- Topics.
- LAB Originals.
- Unexpected Connections.
- What If Scenarios.
- Community Creations.
- Featured Discoveries.
- Weekly Discovery content.

### Content Library

Filtering must support:

- Content Type.
- Category.
- Subcategory.
- Author.
- Publication Status.
- Quality Label.
- Creation Date.
- Last Updated Date.

### Editorial Workflow

`Draft → Review → Revision → Approved → Published`

The Owner retains final publication authority unless a specific publishing permission is explicitly granted.

### Content Quality Criteria

- Accuracy.
- Originality.
- Clarity.
- Relevance.
- Source Reliability.

The system must support source verification, corrections, revision history, attribution, and clear distinction between established facts and hypotheses.

### Content Editor

The editor must support:

- Rich-text content editing.
- Images and illustrations.
- Diagrams.
- Categories and tags.
- Related content.
- Source references.
- Preview.
- SEO metadata.
- Scheduled publication.

### AI-Assisted Content Workflow

`AI Generation → Duplicate Check → Source Verification → Owner Review → Publication`

AI-generated content must not contain fabricated sources or unsupported factual claims. Human review remains mandatory for initial editorial publication.

### Editorial Curation

The Owner can manage:

- Featured Discovery.
- Community Picks.
- Unexpected Connections.
- What If of the Week.
- Discovery of the Week.
- Weekly Discovery Archive.

### Bulk Operations

- Category changes.
- Tag changes.
- Status updates.
- Archive operations.
- Export.
- Review assignment.

Publishing and bulk deletion require additional confirmation.

Owner and Content Editor permissions must remain separate.

---

## OWN-005 — Community & Moderation Control Center

The Community Control Center provides operational oversight of reports, moderation decisions, appeals, and community health.

### Moderation Overview

Dashboard widgets:

- Open Reports.
- Pending Appeals.
- Restricted Users.
- Active Moderators.
- Unresolved Cases.
- Average Resolution Time.

### Reports Management

The system must support reports involving:

- Users.
- Content.
- Comments.
- Profiles.
- Spam.
- Copyright.
- Safety concerns.

Each report must contain:

- Unique Report ID.
- Category.
- Target.
- Reporter reference.
- Timestamp.
- Assigned Moderator.
- Current Status.
- Resolution History.

### Moderation Workflow

`New → Under Review → Action Required → Resolved`

The Owner can:

- Assign reports to moderators.
- Review escalations.
- Reassign cases.
- Review moderator decisions.
- Overturn decisions.
- Escalate serious incidents.

### Moderator Management

The Owner may:

- Assign Moderator permissions.
- Review moderator activity.
- Monitor workload.
- Change or revoke permissions.

Moderators must not receive Finance, Billing, or Owner Settings permissions by default.

### Appeals Management

Appeal records must include:

- Original moderation decision.
- Initial reviewer.
- Appeal reason.
- Appeal status.
- Final decision.
- User notification.
- Decision history.

Where practical, appeals should be reviewed by someone other than the original decision-maker.

### Community Health Analytics

- Active Contributors.
- Comments per Day.
- Reports per Day.
- Average Resolution Time.
- Repeat Violations.
- Moderator Workload.
- Participation Trends.
- Event Participation.

These metrics must support community improvement rather than unfair automatic punishment.

### Community Events

The Owner can manage:

- Discovery Challenges.
- Community Events.
- Event Scheduling.
- Participation.
- Results.
- Winners.
- Awards and Pro Gifts.

Awards and gifts must integrate with Sections 05 and 09.

### Safety Escalation

AI systems may flag potentially problematic content and assist human reviewers.

Human review is required for serious sanctions, permanent bans, and appeals.

Sensitive reports must have restricted visibility and all important decisions must be audited.

---

## OWN-006 — Role-Based Team Management Dashboards

WHAT IF LAB must provide a dedicated management dashboard for each of its three initial team members.

### A. Founder & Owner — Saidjamol

**Dashboard:** Owner Control Center

The Owner has platform-wide authority, including:

- Strategic management.
- Platform configuration.
- User and role administration.
- Content approval and publication.
- Community oversight.
- Finance and Billing.
- Analytics and reporting.
- Team management.
- Security and audit.
- Final administrative decisions.

The Owner can assign responsibilities, grant authorized permissions, and revoke access.

### B. Moderator — Muhammadjon

**Dashboard:** Moderator Management Dashboard

Primary responsibilities:

- Reviewing reports.
- Monitoring community safety.
- Reviewing reported comments and content.
- Handling assigned moderation cases.
- Managing permitted moderation actions.
- Reviewing community violations.
- Monitoring appeals assigned to him.
- Maintaining moderation records.
- Submitting moderation reports.

### Muhammadjon's Dashboard Widgets

- Open Reports.
- Assigned Reports.
- Pending Appeals.
- Restricted Users.
- Resolved Cases.
- Upcoming Deadlines.
- My Tasks.
- My Performance.

### C. Content Editor — Akbar

**Dashboard:** Content Management Dashboard

Primary responsibilities:

- Preparing LAB Originals.
- Creating and editing Topics.
- Preparing Connections.
- Preparing What If scenarios.
- Checking content sources.
- Reviewing factual accuracy.
- Maintaining editorial quality.
- Submitting content for approval.
- Monitoring content performance.

### Akbar's Dashboard Widgets

- Content Tasks.
- Drafts.
- Pending Reviews.
- Revision Requests.
- Published Content.
- Content Quality.
- Upcoming Deadlines.
- My Performance.

### Shared Dashboard Capabilities

All three dashboards must support:

- My Tasks.
- Pending Actions.
- My Performance.
- Team Inbox.
- Reports.
- Activity History.
- Personal workspace settings.

### Permission Boundaries

Muhammadjon must not receive financial, subscription, Owner Settings, or role-management permissions by default.

Akbar must not receive financial, subscription, security-administration, or role-management permissions by default.

Akbar may prepare and edit content, but final publication remains an Owner responsibility unless explicitly delegated.

Muhammadjon may perform authorized moderation actions, but permanent bans, serious sanctions, and sensitive appeals remain subject to Owner oversight.

All permissions must be enforced server-side.

---

## OWN-007 — Finance & Billing Management Center

The Finance & Billing module provides the Owner with centralized financial oversight.

It must integrate with Section 09 — Subscription, Billing & Refunds.

### Financial Dashboard

- Gross Sales.
- Gross Revenue.
- Processor Fees.
- Refunds.
- Net Revenue.
- Net Payout.
- Hosting Costs.
- Database Costs.
- Domain Costs.
- Marketing Costs.
- Other Operational Costs.
- Taxes and Financial Obligations.
- Net Profit.

### Expense Management

The Owner can manually enter expenses with:

- Expense Category.
- Description.
- Amount.
- Currency.
- Date.
- Payment Reference.
- Supporting Notes.

The system calculates financial totals using clearly defined accounting categories.

Gross revenue, taxes, processor fees, refunds, payouts, and profit must remain distinct to prevent double counting.

### Billing Management

The Owner can review:

- Pro Subscriptions.
- Paid Pro Entitlements.
- Gift Pro Entitlements.
- Award Pro Entitlements.
- Transactions.
- Refund Requests.
- Discount Redemptions.
- Payment Events.
- Billing Errors.

### Refund Management

Refund workflows must follow the calculations and rules defined in Section 09.

The Owner must be able to inspect refund calculations and their underlying timestamps.

### Financial Reporting

- Revenue Reports.
- Expense Reports.
- Refund Reports.
- Subscription Reports.
- Pro Gift Reports.
- Discount Campaign Reports.
- Net Profit Reports.

### Permissions

Financial information and financial actions are restricted to the Owner and any future explicitly authorized finance role.

Muhammadjon and Akbar receive no financial access by default.

---

## OWN-008 — Inbox, Offers, Rewards & Campaign Management

The Owner Inbox provides centralized communication and reward distribution.

### Owner Inbox

The Owner can:

- Send individual messages.
- Send messages to selected groups.
- Send platform-wide announcements.
- Create message titles and body content.
- Attach supported images.
- Schedule messages.
- Review delivery and read statuses.
- Review offer activation statuses.

### Pro Offers & Discounts

The Owner can create custom offers, including:

- 10%.
- 20%.
- 30%.
- 40%.
- 50%.
- Custom discount percentages.

Each offer must support:

- Campaign ID.
- Offer Description.
- Eligible Audience.
- Start Date.
- Expiry Date.
- Usage Restrictions.
- Activation Conditions.
- Associated Message.

Users must explicitly activate an offer.

Discounts must be clearly displayed and applied during the applicable payment process.

### Free Pro Gifts

Supported durations:

- 7 Days.
- 14 Days.
- 1 Month.
- 2 Months.
- 3 Months.
- 6 Months.
- 12 Months.
- Custom Duration.

Gifts can be assigned to individuals or selected groups.

Gift activation must follow Section 09 entitlement rules.

If a user already has an active Pro entitlement, a gift must follow the agreed entitlement scheduling rules.

Gift Pro must never automatically become a paid subscription.

### Awards & Recognition

Supported award categories include:

- The Most Active User of the Month.
- The Best Connection.
- The Best What If.
- The Best Discovery.
- Community Contributor of the Month.
- Owner's Choice.
- Special Nominations.

Awards may include:

- Digital trophies.
- Profile badges.
- Public recognition.
- Free Pro gifts.
- Special discount offers.

### Campaign Analytics

The Owner can inspect:

- Offers Sent.
- Offers Delivered.
- Offers Read.
- Offers Activated.
- Discounted Purchases.
- Gift Pro Activations.
- Campaign Revenue.
- Campaign Expiry.
- Campaign Performance.

### Security

- Unique offer identifiers.
- Expiry enforcement.
- Reuse restrictions.
- Redemption history.
- Activation validation.
- Audit logging.

---

## OWN-009 — Connections, What If & Discovery Curation Center

The Owner must be able to independently create, curate, and manage Connections and What If scenarios.

Content creation must not depend exclusively on AI or community submissions.

### Connections Management

The Owner can:

- Create Connections.
- Edit Connections.
- Link multiple disciplines.
- Add supporting explanations.
- Add evidence and source references.
- Review connection quality.
- Publish and unpublish.
- Archive and restore.
- Select Featured Connections.

### What If Management

The Owner can:

- Create What If scenarios.
- Edit scenarios.
- Add scientific context.
- Define assumptions.
- Explain possible outcomes.
- Review community-created scenarios.
- Publish, unpublish, and archive.
- Select featured scenarios.

### Discovery Curation

The Owner can manage:

- Discovery of the Week.
- Unexpected Connection of the Week.
- What If of the Week.
- Featured Discovery.
- Community Picks.
- Special Themed Collections.

### Knowledge Graph Management

The Owner must be able to:

- Review relationships between subjects.
- Add connections manually.
- Edit relationships.
- Identify duplicate or incorrect relationships.
- Archive relationships.
- Prepare for future visual Knowledge Graph editing.

### Quality Review

The quality criteria include:

- Accuracy.
- Originality.
- Clarity.
- Relevance.
- Source Reliability.

### Performance Analytics

Each Connection and What If must support:

- Views.
- Saves.
- Shares.
- Discussions.
- Engagement.
- Activity over time.

### Permissions

- Owner: Full management and publication authority.
- Akbar: Content preparation and editing.
- Muhammadjon: Moderation-related reports within his assigned permissions.

Final publication remains with the Owner unless explicitly delegated.

---

## OWN-010 — Feedback & Support Management Center

The Feedback & Support Center manages user suggestions, technical problems, and support requests.

### Feedback Categories

- Feature Request.
- Bug Report.
- Design Feedback.
- Content Feedback.
- General Suggestion.
- Account & Billing Support.

### Ticket Management

Each ticket must contain:

- Unique Ticket ID.
- User Reference.
- Category.
- Priority.
- Submission Timestamp.
- Assigned Team Member.
- Status.
- Resolution History.

### Ticket Workflow

`New → Under Review → In Progress → Resolved → Closed`

### Team Assignment

The Owner can assign tickets to authorized team members.

- Muhammadjon: Community and safety-related support.
- Akbar: Content and design-related feedback.
- Owner: Financial, sensitive, account, and escalated matters.

### Feature Request Voting

Users can submit suggestions and vote on eligible requests.

The Owner can review popularity and decide whether to accept, reject, or schedule an idea.

Feature statuses:

- Planned.
- In Development.
- Released.
- Rejected.

Voting must not guarantee that a feature will be implemented.

### Owner Response System

The Owner can:

- Respond to users.
- Request additional information.
- Confirm resolution.
- Explain accepted suggestions.
- Explain rejected suggestions.

### Analytics

- Total Tickets.
- New Tickets.
- Unresolved Tickets.
- Average Response Time.
- Common Problems.
- Popular Feature Requests.
- Team Resolution Statistics.

Private support tickets must not be exposed publicly.

---

## OWN-011 — Platform Settings & Configuration Management

The Owner must have centralized control over platform-wide configuration.

### General Settings

- Platform Name.
- Logo.
- Tagline.
- Description.
- Default Language.
- Default Time Zone.
- Maintenance Mode.
- Platform Operational Status.

### Content Configuration

- Categories.
- Subcategories.
- Tags.
- Content Types.
- Discover Sections.
- Content Creation Rules.
- Applicable Basic and Pro Limits.

### Subscription Configuration

- Basic and Pro Plan Settings.
- Pro Pricing.
- Basic Usage Limits.
- Pro Features.
- Discount and Offer Integration.

Changes to billing configuration must preserve historical records and must not silently modify existing user entitlements.

### Community Configuration

- Community Guidelines.
- Discussion Settings.
- Moderation Rules.
- Report Categories.
- Reputation Rules.
- Award Configuration.

### Design & Appearance

- Design Tokens.
- Color Palette.
- Typography.
- Light and Dark Modes.
- Responsive Layout.
- Avatar Library.
- UI Component Configuration.

The approved visual identity must remain distinctive, using the established warm ochre/mustard-gold direction, white or cream surfaces, and restrained complementary colors.

### Feature Flags

The Owner can:

- Enable or disable supported features.
- Enable beta features.
- Restrict features to internal testers.
- Gradually release features.
- Disable features during incidents.

### Configuration Safety

- Record important changes.
- Preserve previous configuration values.
- Support safe rollback where technically possible.
- Require confirmation for risky changes.
- Restrict configuration changes to authorized roles.
- Never expose secrets or private API credentials in dashboard interfaces.

---

## OWN-012 — Analytics, Reporting & Data Export

The Analytics Center provides platform-wide performance reporting.

### Platform Analytics

- Total Users.
- DAU.
- WAU.
- MAU.
- New Registrations.
- User Retention.
- Basic-to-Pro Conversion.
- Churn.
- Community Engagement.
- Content Creation Growth.

### Content Analytics

- Topics.
- Connections.
- What If Scenarios.
- Most Viewed Content.
- Most Saved Content.
- Category Activity.
- LAB Originals Performance.
- Community Creation Performance.
- Content Quality Trends.

### Business Analytics

- Gross Revenue.
- Net Revenue.
- Net Payout.
- Net Profit.
- Refund Rate.
- Paid Pro.
- Gift Pro.
- Award Pro.
- Discount Campaign Performance.

Financial metrics must use the same underlying definitions as Section 09.

MRR and ARR, if displayed, must be clearly identified as analytical equivalents because the platform uses manual non-recurring purchases rather than automatic recurring renewals.

### Team Performance Analytics

- Assigned Tasks.
- Completed Tasks.
- Overdue Tasks.
- Average Completion Time.
- Reviewed Content.
- Resolved Reports.
- Resolved Support Tickets.

Team performance metrics must account for task complexity and quality, not merely task quantity.

### Report Builder

The Owner can:

- Select a date range.
- Choose report sections.
- Select metrics.
- Compare reporting periods.
- Include tables and charts.
- Save custom reports.

### Export Center

Supported formats:

- CSV.
- XLSX.
- PDF.

Export categories:

- Platform Analytics.
- Finance Reports.
- Users & Subscriptions.
- Content Performance.
- Community Reports.
- Team Performance.

### Data Accuracy & Security

- All reported figures must originate from real platform data.
- Estimated values must be clearly identified.
- Metric calculation methods must be documented.
- Exports must respect access permissions.
- Sensitive exports must be audited.

---

## OWN-013 — Notifications, Email & Communication Management

The Owner must be able to manage administrative notifications and platform communications.

### Owner Notification Center

The Owner must receive relevant alerts for:

- New Registrations.
- Pro Purchases.
- Refund Requests.
- New Reports.
- Appeals.
- Support Requests.
- Important Technical Errors.
- Team Tasks.
- Overdue Work.

### Email Management

The system must support configurable email templates, including:

- Welcome Email.
- Email Verification.
- Password Reset.
- Pro Purchase Confirmation.
- Refund Updates.
- Weekly Discovery.
- Community Updates.

Security and essential transactional messages must not be disabled through ordinary marketing preferences.

### Communication Campaigns

The Owner can create:

- Individual Emails.
- Group Emails.
- General Announcements.
- Scheduled Campaigns.
- Audience Segments.

Marketing communications must follow applicable consent and legal requirements.

### Delivery Monitoring

Delivery states:

- Queued.
- Sending.
- Delivered.
- Failed.
- Retried.
- Bounced.

The system must support retry policies, deduplication, and protection against accidental repeated delivery.

### Team Notifications

Notifications must support:

- New Task Assignment.
- Approaching Deadlines.
- Task Submission.
- Owner Comments.
- Important Administrative Changes.

### Permissions

- Owner: Full communication management.
- Muhammadjon: Relevant moderation notifications.
- Akbar: Relevant content and editorial notifications.
- Sensitive billing and security communications remain restricted.

---

## OWN-014 — Team Operations, Roles & Workload Management

The Team Operations module manages responsibilities, tasks, deadlines, and accountability.

### Team Directory

Each team member profile must include:

- Name.
- Role.
- Responsibilities.
- Assigned Modules.
- Permissions.
- Activity Status.
- Last Activity.
- Completed Work.

### Task Management

The Owner can create and assign tasks with:

- Task Title.
- Description.
- Assigned Member.
- Priority.
- Start Date.
- Due Date.
- Exact Time.
- Expected Result.
- Current Status.

Priority levels:

- Low.
- Normal.
- High.
- Critical.

### Task Workflow

`Assigned → Accepted → In Progress → Submitted → Reviewed → Completed`

If revision is required:

`Submitted → Revision Required → In Progress`

Task timestamps must preserve exact start and completion times.

### Individual Workspaces

**Muhammadjon:**
- Moderation Tasks.
- Open Reports.
- Pending Appeals.
- Resolved Cases.
- Community Health.

**Akbar:**
- Content Tasks.
- Drafts.
- Pending Reviews.
- Published Content.
- Content Quality.

**Saidjamol:**
- All Tasks.
- Team Workload.
- Overdue Tasks.
- Performance.
- Permissions.
- Administrative Decisions.

### Team Workspace

- Internal Messages.
- Task Comments.
- Supported File Attachments.
- Decision History.
- Announcements.
- Shared Work Calendar.

### Accountability

For each task, record:

- Assigned Member.
- Start Time.
- Submission Time.
- Completion Time.
- Time Spent where reliably measurable.
- Owner Review.
- Feedback.
- Revision Count.

Performance assessment must consider quality, deadlines, and task complexity.

### Role Management

The Owner controls role assignment and revocation.

- Muhammadjon: Moderator.
- Akbar: Content Editor.
- Saidjamol: Owner.

Temporary permissions must expire automatically.

---

## OWN-015 — System Health, Operations & Incident Management

The System Health module monitors the technical condition of WHAT IF LAB.

### System Health Overview

Monitor:

- Frontend Availability.
- Backend/API Availability.
- Supabase Database.
- Authentication.
- Storage.
- Email Delivery.
- Payment Provider Connectivity.
- Background Jobs.

### Performance Monitoring

- API Response Time.
- Database Query Performance.
- Server Errors.
- Failed Requests.
- Page Loading Performance.
- Storage Usage.
- Background Job Processing Time.

### Error Monitoring

Each error record must include:

- Unique Error ID.
- Error Category.
- Severity.
- First Observed Time.
- Last Observed Time.
- Affected Service.
- Occurrence Count.
- Resolution Status.

Logs must not expose passwords, secrets, tokens, or unnecessary personal information.

### Incident Management

Incident workflow:

`Detected → Investigating → Identified → Fixing → Monitoring → Resolved`

The Owner can:

- Create incidents.
- Set severity.
- Assign responsible team members.
- Monitor progress.
- Record resolution.
- Produce incident reports.

### Backup & Recovery Monitoring

- Last Backup Time.
- Backup Status.
- Backup Storage Status.
- Restore Test Results.
- Recovery History.

Backup restoration must be tested periodically.

### Maintenance Management

- Schedule maintenance.
- Enable Maintenance Mode.
- Notify users in advance.
- Notify users when service is restored.
- Preserve maintenance history.

### Permissions

- Owner: Full technical monitoring.
- Muhammadjon: Necessary community-related operational alerts.
- Akbar: Necessary content-system alerts.

No dashboard role may expose private server credentials.

---

## OWN-016 — Audit Logs, Compliance Monitoring & Administrative Safety

The Audit Center provides traceability for administrative and security-sensitive actions.

### Global Audit Log

Record relevant actions, including:

- Role Changes.
- Permission Changes.
- Content Creation and Publication.
- Account Restrictions.
- Suspensions and Bans.
- Refund Operations.
- Discount Campaign Changes.
- Pro Gift Distribution.
- Platform Configuration Changes.
- Team Task Assignments.
- Data Exports.
- Security Configuration Changes.

### Audit Record Structure

Each record must include:

- Unique Audit ID.
- Actor.
- Action.
- Target.
- Previous Value where applicable.
- New Value where applicable.
- Timestamp.
- Reason where required.
- Result: Success or Failure.

Secrets, passwords, and unnecessary personal information must never be included.

### Administrative Safety

- Additional verification for sensitive actions.
- Mandatory Owner MFA.
- Server-side permission enforcement.
- Prevention of unauthorized privilege escalation.
- Monitoring of suspicious administrative activity.
- Owner notifications for critical security events.

### Compliance Monitoring

The system must support tracking of:

- Privacy Policy Versions.
- Terms of Service Versions.
- User Consents.
- Data Export Requests.
- Data Deletion Requests.
- Retention Requirements.
- Applicable Legal Obligations.

This module does not independently guarantee legal compliance. Legal policies and requirements must be reviewed with appropriate qualified assistance.

### Audit Search & Reporting

The Owner can filter audit records by:

- Date.
- Actor.
- Action Type.
- User.
- Target Object.
- Result.

Supported audit exports:

- CSV.
- PDF.

### Tamper Protection

Audit records must not be editable or deletable through ordinary dashboard operations.

Their integrity and retention must be protected at the backend and infrastructure levels.

---

## OWN-017 — Owner Workspace Personalization & Productivity

Each authorized team member must be able to personalize their dashboard without changing their actual permissions.

### Custom Dashboard Layout

Users can:

- Add or remove available widgets.
- Reorder widgets.
- Prioritize important statistics.
- Create multiple layouts.
- Save preferred layouts.

### Quick Actions

Examples:

- Create Topic.
- Create Connection.
- Create What If.
- Assign Task.
- Review Content.
- Open Reports.
- Send Announcement.
- View Analytics.

Only authorized actions may be displayed and executed.

### Saved Views & Filters

- Saved Searches.
- Custom Filters.
- Pending Tasks.
- Priority Tasks.
- Custom Date Ranges.
- Personal Work Lists.

### Personal Workspace

- My Tasks.
- My Drafts.
- My Notes.
- Recently Viewed.
- Bookmarked Items.
- Upcoming Deadlines.

Private notes must remain visible only to their owner unless explicitly shared through an authorized workflow.

### Productivity Preferences

- Language.
- Time Zone.
- Date Format.
- Time Format.
- Notification Preferences.
- Dashboard Appearance.
- Table Density.
- Light/Dark Mode.

### Workspace Presets

- Owner Overview.
- Moderation Workspace.
- Content Editorial Workspace.
- Analytics Workspace.
- Finance Workspace.

### Synchronization & Safety

- Save preferences to the user's account.
- Synchronize across supported devices.
- Support resetting to default layouts.
- Never allow workspace customization to increase permissions.

---

## OWN-018 — Final Integration, Cross-Module Consistency & Acceptance Criteria

All Owner Control Center modules must operate as one coherent administrative system.

### Unified Module Integration

The platform must integrate:

- Overview.
- Users & Roles.
- Content Studio.
- Connections & What If.
- Community & Moderation.
- Inbox & Offers.
- Finance & Billing.
- Feedback & Support.
- Analytics & Reporting.
- Notifications.
- Team Operations.
- Platform Settings.
- System Health.
- Security & Audit.
- Personal Workspace.

### Cross-Module Workflows

**Payment Workflow**

`Pro Purchase → Finance → Analytics → Owner Notification`

**Moderation Workflow**

`New Report → Moderation → Team Task → Audit Log`

**Content Workflow**

`New Connection → Content Review → Publication → Discover`

**Feedback Workflow**

`Feedback → Support Ticket → Task Assignment → Resolution`

**Gift Workflow**

`Pro Gift → Owner Inbox → User Activation → Entitlement → Analytics`

**Incident Workflow**

`System Incident → Alert → Assignment → Resolution → Incident Report`

A failure in one module must not unnecessarily disable unrelated modules.

### Role-Based Acceptance Criteria

**Owner — Saidjamol**

- Can access all authorized Owner modules.
- Can manage users and roles.
- Can manage Finance and Billing.
- Can manage platform settings.
- Can approve final content publication.
- Can oversee moderation and appeals.
- Can manage team tasks.
- Can review system health and audit records.

**Moderator — Muhammadjon**

- Can access the Moderator Dashboard.
- Can review assigned reports.
- Can perform authorized moderation actions.
- Can review permitted appeals.
- Can access relevant community analytics.
- Cannot access Finance or Owner Settings.
- Cannot grant himself additional permissions.

**Content Editor — Akbar**

- Can access the Content Management Dashboard.
- Can create and edit authorized content.
- Can prepare Connections and What If scenarios.
- Can submit content for review.
- Can access permitted content analytics.
- Cannot access Finance or Owner Settings.
- Cannot independently grant himself publication authority.

### Security Acceptance Criteria

- All permissions must be enforced server-side.
- Hiding a UI element is not sufficient authorization.
- Database access must follow appropriate RLS policies.
- Owner MFA is mandatory.
- Sensitive actions must be logged.
- Revoked permissions must prevent subsequent unauthorized actions.
- Financial information must remain restricted.
- Audit records must preserve administrative accountability.

### Functional Acceptance Testing

Before release, verify:

1. Owner can access all authorized modules.
2. Muhammadjon can access only authorized Moderator functions.
3. Akbar can access only authorized Content Editor functions.
4. Unauthorized API requests are rejected.
5. Financial data is protected from unauthorized roles.
6. Audit logs record the correct actions.
7. Dashboard analytics use real database data.
8. Export files are generated correctly.
9. Desktop and mobile interfaces work correctly.
10. Cross-module workflows operate correctly.
11. Task assignment and completion timestamps are accurate.
12. Sensitive administrative actions require appropriate confirmation.
13. Role changes and revocations take effect correctly.
14. Failed modules do not unnecessarily disable unrelated functionality.

### Release Strategy

**Development:** Build the modules and integrations.

**Internal Testing:** Test the dashboards with the three-person team.

**Staging:** Validate functionality in a production-like environment.

**Security Review:** Verify permissions, data isolation, and administrative safety.

**Production:** Release only after the Owner approves the completed system and required tests pass.

### Definition of Done

Section 10 implementation is considered complete when:

- All 18 requirements are implemented or explicitly scheduled according to the approved release scope.
- Dashboard responsibilities and permissions are enforced.
- All required module integrations work.
- Acceptance tests pass.
- Security and privacy requirements are verified.
- Financial metrics are consistent with Section 09.
- Community controls are consistent with Section 06.
- User roles are consistent with Section 03.
- Notifications are consistent with Section 08.
- Technical implementation is consistent with Section 12.

---

# 3. DEPENDENCIES & CROSS-REFERENCES

| Related Section | Dependency |
|---|---|
| Section 02 | Authentication and account management |
| Section 03 | Roles and permissions |
| Section 04 | Discover and content management |
| Section 05 | Connections, What If, awards and creator systems |
| Section 06 | Community and moderation |
| Section 07 | Profiles and collections |
| Section 08 | Search, analytics inputs and notifications |
| Section 09 | Subscription, billing, gifts, discounts and refunds |
| Section 11 | Security, privacy and legal requirements |
| Section 12 | Technical architecture, database and acceptance testing |

# 4. FINAL SECTION REQUIREMENT

The Owner Control Center must provide a secure, modular, reliable, and measurable management environment.

The Owner must retain final platform authority, while Muhammadjon and Akbar must have useful independent dashboards that make them accountable for their assigned responsibilities.

All administrative capabilities must follow least-privilege access principles, with sensitive operations protected through backend authorization and audit logging.

**Document Status:** Pending Final Approval  
**Next Step:** Final Owner Review and Approval

---

## Owner amendment — 2026-12-29 (decision register §21)

**Report statuses.** Reports use only Submitted, Under Review, Action Taken, No Violation Found and Closed (Section 06). The `New → Under Review → Action Required → Resolved` wording does not define report statuses.
