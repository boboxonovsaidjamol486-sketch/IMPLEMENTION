# TDOC-11 — Admin & Team Dashboard Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-11  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** Owner Control Center, role-specific dashboards, team operations, analytics and administrative interfaces  
**Authority:** CR-037; PRD Section 10 (OWN-001–OWN-018); PRD Sections 03, 06, 08, 09, 11 and 12; TDOC-02/03/04/05/06/07/08/09/10; OD-07 and OD-08.

---

## 1. Purpose and scope

This specification defines the administrative and operational interface for WHAT IF LAB. It consolidates the Owner Control Center, role-specific team dashboards, management navigation, platform overview, team workflows, analytics presentation, administrative audit access, system-health views and personal workspace requirements from PRD Section 10.

The system provides three initial management environments:
- Owner Control Center;
- Moderator Management Dashboard;
- Content Management Dashboard.

It is a modular administrative interface over the canonical domain modules. It does not create competing business logic or state machines for users, billing, content, moderation, search, notifications, security or storage.

### 1.1 In scope

- Owner Control Center architecture and navigation;
- global administrative search with permission-filtered results;
- Owner overview and operational/business dashboard widgets;
- user directory and administrative user-profile presentation;
- Content Studio and editorial-management integration;
- Community & Moderation Center integration;
- role-specific Moderator and Content Editor dashboards;
- finance/billing oversight interfaces and reporting;
- Inbox, offers, rewards and campaign management interfaces;
- Connections, What If and Discover curation interfaces;
- feedback/support ticket management;
- platform settings and feature-flag administration;
- analytics/report builder/export center;
- notification/email administration integration;
- team directory, tasks, workloads and accountability;
- system health, incident and maintenance views;
- audit-log search and compliance monitoring;
- personalized workspace layouts, saved views and productivity preferences;
- role-based acceptance criteria and cross-module workflows.

### 1.2 Canonical ownership boundaries

| Domain | Canonical owner | TDOC-11 responsibility |
|---|---|---|
| Authentication, roles, permissions, account status and RLS | TDOC-03 | Render authorized UI and call protected operations; never redefine permissions. |
| Physical database schema | TDOC-02 | Define logical dashboard data needs only. |
| Account lifecycle and deletion | TDOC-03 | Display status/actions and route through canonical lifecycle workflows. |
| Editorial content management | TDOC-04 | Provide Content Studio/Owner interfaces over canonical workflow. |
| Content identity, Knowledge Graph and What If | TDOC-05 | Provide curation/admin surfaces over canonical content records. |
| Billing, entitlements, refunds and rewards | TDOC-06 | Provide financial/offer overview and authorized actions; no second billing state machine. |
| Community interaction, moderation, reports and appeals | TDOC-07 | Provide Moderator Center/Owner oversight UI. |
| Search and recommendations | TDOC-08 | Provide permitted analytics/curation surfaces. |
| Notifications and background jobs | TDOC-09 | Provide Owner notification/delivery monitoring interfaces. |
| Storage and media security | TDOC-10 | Provide asset-library/admin views without bypassing storage policy. |
| API contracts | TDOC-12 | Consume approved endpoint contracts. |
| Testing and acceptance | TDOC-13 | Provide UI-specific acceptance scenarios and evidence. |
| Deployment, backup and recovery | TDOC-14 | Present operational status and recovery history; not implement infrastructure. |

PRD Section 10's file header says Pending Final Approval. CR-037 governs the approved PRD baseline recorded for the technical documentation phase. This document remains Draft and does not imply implementation approval.

## 2. Core administrative architecture

### 2.1 Modular administrative shell

The Owner Control Center is a shared administrative shell with modules:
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

The shell supports persistent desktop sidebar, responsive mobile navigation, global administrative search, notification center, account/security settings, module-specific navigation and customizable widgets.

A failure in one module should not unnecessarily disable unrelated modules. Module isolation is a logical UI and service-boundary requirement, not a mandate for microservices.

### 2.2 Role-aware navigation

Navigation and actions are derived from the authenticated actor's current canonical permissions in TDOC-03. The UI may hide unavailable controls for usability, but every operation must still be authorized server-side.

- A user cannot gain access by editing client state, route parameters or widget configuration.
- Saved layouts cannot persist or expose widgets the actor no longer has permission to use.
- Permission revocation takes effect on subsequent protected requests and should be reflected in the interface.
- Error states must not leak whether a restricted record exists.

### 2.3 Global administrative search

Authorized staff may search permitted records:
- users;
- Topics;
- Connections;
- What If scenarios;
- reports;
- transactions;
- feedback tickets;
- audit records.

Search results are filtered by the current actor's scope and permission. Sensitive fields such as email, financial details, reporter identity, security evidence and private notes are shown only where explicit permission and need-to-know policy allow them. Search indexing and query implementation follow TDOC-08/12.

## 3. Owner dashboard and business overview

### 3.1 Overview widgets

The Owner dashboard may display:
- Total Users;
- Active Users;
- New Registrations;
- Published Content;
- Pending Reviews;
- Open Reports;
- Active Pro Subscribers;
- Monthly Revenue;
- Unresolved Feedback;
- System Health.

Every widget must derive from canonical records or a documented derived metric. Estimated values are clearly labelled. Missing data must not be replaced by fabricated sample numbers in production.

### 3.2 Platform activity

Support daily, weekly and monthly registrations, pending administrative actions, open support tickets, moderation workload and activity trends.

### 3.3 Business performance

Owner overview may include:
- DAU, WAU and MAU;
- user retention;
- Basic-to-Pro conversion;
- churn;
- gross revenue;
- net revenue;
- net payout;
- net profit;
- refund rate.

Metric definitions must match TDOC-06 billing and canonical analytics definitions. The platform's non-recurring/manual renewal model must not be misrepresented as automatic recurring revenue. MRR/ARR, if displayed, must be clearly labelled as analytical equivalents.

### 3.4 Content and community performance

Content metrics:
- total Topics, Connections and What If scenarios;
- LAB Originals and Community Creations;
- pending reviews;
- most viewed/saved content;
- quality status.

Community metrics:
- active contributors;
- comments/discussions;
- reports;
- pending appeals;
- moderation actions;
- community events;
- feedback activity.

### 3.5 Activity timeline and date filters

Timeline events may include registration, LAB Original/Connection/What If publication, Pro purchase, refund, moderation decision, feedback resolution and important system incidents.

Date filters:
- Today;
- Last 7 Days;
- Last 30 Days;
- Last 90 Days;
- This Year;
- Custom Date Range.

Period comparison is supported where underlying data permits. Dashboard widgets are customizable. Critical problems should be presented as actionable tasks/alerts, not only statistics.

## 4. User management and account administration

### 4.1 User directory

Search/filter fields may include:
- username;
- display name;
- user ID;
- email (only with appropriate permission);
- account status;
- subscription plan;
- role;
- registration date;
- last active date.

### 4.2 Administrative user profile

Authorized Owner/staff views may include:
- basic account information and public profile;
- registration information;
- email verification state;
- security state (never credentials/tokens);
- roles and permissions within scope;
- subscription/entitlement history;
- created content;
- Collections;
- Community activity;
- moderation history within permission;
- support tickets within permission.

Never display passwords, authentication secrets, session tokens or provider credentials.

### 4.3 Account actions

The Owner interface may initiate:
- view account;
- edit permitted account fields;
- restrict;
- suspend;
- ban;
- restore;
- request account deletion.

These actions must call TDOC-03 canonical account lifecycle and permission services. Use OD-03's eight account statuses; do not create a competing dashboard status model. Sensitive actions require confirmation, reason and audit. Bulk actions require preview, per-record permission checks and per-record outcome reporting.

### 4.4 Bulk operations and communication

Bulk selection, filtering and export require explicit permissions. Bulk communication routes through TDOC-09 and applicable marketing consent. Essential account-security messages remain separate from marketing. Bulk account restriction/ban/deletion must not be treated as a simple mass-edit action.

## 5. Content & Editorial Management Center

### 5.1 Content Library

The Content Studio manages:
- Topics;
- LAB Originals;
- Unexpected Connections grouping;
- What If scenarios;
- Community Creations;
- Featured Discoveries;
- Weekly Discovery content.

Filters include content type, category/subcategory, author, editorial/publication status, quality label, creation date and last update.

The canonical persisted content types remain TOPIC, CONNECTION and WHAT_IF; origin is independent. Unexpected Connections is a qualifying CONNECTION grouping.

### 5.2 Editorial workflow

The interface presents the canonical TDOC-04 workflow:
`DRAFT → SUBMITTED → UNDER_REVIEW → REVISION_REQUIRED → APPROVED → PUBLISHED → ARCHIVED`.

The Owner retains final publication authority unless a specific publishing permission is explicitly delegated. The Content Editor prepares/edits/submits content but cannot publish by default. All state transitions are authorized by TDOC-03 and executed by TDOC-04 domain operations.

### 5.3 Content editor capabilities

The editor may support:
- structured/rich-text editing;
- approved images and illustrations;
- diagrams and formulas;
- categories/tags;
- related content;
- source references;
- preview;
- SEO metadata;
- scheduled publication request.

Media ingestion follows TDOC-10. Ordinary users cannot upload images/media in MVP. Source verification, copyright, attribution, corrections, version history and factual/hypothesis distinction follow TDOC-04/05.

### 5.4 AI-assisted workflow

Future AI-assisted workflow may be:
`AI Generation → Duplicate Check → Source Verification → Owner Review → Publication`.

AI content is untrusted, must not fabricate sources or unsupported claims, and cannot auto-approve/publish during initial implementation. Human review remains mandatory.

### 5.5 Editorial curation and bulk actions

Owner curation may include Featured Discovery, Community Picks, Unexpected Connections, What If of the Week, Discovery of the Week and Weekly Discovery Archive.

Bulk category/tag changes, review assignment, archive and export require scoped permissions and audit. Publishing and bulk deletion require additional confirmation and safe per-item outcomes.

## 6. Community & Moderation Control Center

### 6.1 Moderation overview

Widgets may include:
- Open Reports;
- Pending Appeals;
- Restricted Users;
- Active Moderators;
- Unresolved Cases;
- Average Resolution Time.

Metrics must be defined and sourced from canonical records. Average resolution time must specify cohort and clock semantics; do not fabricate values.

### 6.2 Reports management

Reports may concern users, content, comments, profiles, spam, copyright and safety concerns. Each report has unique Report ID, category, target, confidential reporter reference, timestamp, assigned moderator, current status and resolution history.

Reporter identity and private evidence remain confidential under TDOC-07. Dashboard lists expose only the minimum fields required for the actor's assigned scope.

### 6.3 Moderation workflow

The PRD's operational report workflow is:
Report states are those of TDOC-07 §10: `SUBMITTED → UNDER_REVIEW → ACTION_TAKEN` or `NO_VIOLATION_FOUND → CLOSED`. PRD-10 OWN-005 words them `New → Under Review → Action Required → Resolved`; see CON-03 in the gap register.

This is an Owner Control Center workflow projection. TDOC-07 owns canonical report statuses and case/action/appeal state machines. Do not persist a conflicting second report status merely to match a dashboard label.

Owner can assign/reassign reports, review escalations, inspect moderator decisions, overturn decisions and escalate serious incidents. All actions require permissions, reason and audit.

### 6.4 Moderator management

Owner may assign, review, change and revoke Moderator permissions through TDOC-03. Moderator access is scoped. Moderators have no Finance, Billing, unrestricted Owner Settings or role-governance permissions by default.

### 6.5 Appeals and safety escalation

Appeals display original decision, initial reviewer, appeal reason/status, final decision, notification and decision history within the actor's scope. Where practical, appeals are reviewed by someone other than the original decision-maker. Serious sanctions, permanent bans and sensitive appeals require Owner oversight according to TDOC-07.

AI may flag potentially problematic content and assist human reviewers; it cannot independently impose serious sanctions, permanent bans or final appeal decisions.

### 6.6 Community health and events

Community analytics may include active contributors, comments/day, reports/day, average resolution time, repeat violations, moderator workload, participation trends and event participation. Metrics support improvement, not unfair automatic punishment.

Owner tools may manage Discovery Challenges, Community Events, schedules, participation, results, winners, awards and Pro gifts. Event lifecycle and notification mechanics are owned by the relevant event, billing and TDOC-09 specifications; dashboard UI is owned here.

## 7. Role-specific team dashboards

### 7.1 Owner — Founder/Product Owner

Owner dashboard provides authorized access to:
- strategy and platform overview;
- user/role administration;
- content approval/publication;
- Community oversight;
- Finance/Billing;
- analytics/reporting;
- team management;
- security/audit;
- platform settings and final administrative decisions.

Owner authority is still protected by MFA, recent verification, separation-of-duty safeguards, legal restrictions and append-only audit.

### 7.2 Moderator dashboard

Primary functions:
- review assigned reports;
- monitor Community safety;
- inspect reported comments/content within scope;
- handle assigned cases;
- perform authorized moderation actions;
- review eligible appeals when assigned;
- maintain moderation records;
- submit moderation reports.

Widgets:
- Open Reports;
- Assigned Reports;
- Pending Appeals;
- Restricted Users;
- Resolved Cases;
- Upcoming Deadlines where an approved deadline exists;
- My Tasks;
- My Performance.

Moderator cannot access Finance, Billing, Owner Settings, role governance or unrestricted user data.

### 7.3 Content Editor dashboard

Primary functions:
- prepare LAB Originals;
- create/edit Topics;
- prepare Connections;
- prepare What If scenarios;
- verify sources;
- assess factual accuracy;
- maintain editorial quality;
- submit for approval;
- view permitted content performance.

Widgets:
- Content Tasks;
- Drafts;
- Pending Reviews;
- Revision Requests;
- Published Content (read/analytics scope only);
- Content Quality;
- Upcoming Deadlines where approved;
- My Performance.

Content Editor cannot access Finance, Billing, security administration, role governance or independent publication by default.

### 7.4 Shared dashboard capabilities

All authorized team dashboards may support:
- My Tasks;
- Pending Actions;
- My Performance;
- Team Inbox;
- permitted Reports;
- Activity History;
- Personal Workspace settings.

Each widget/data source is filtered by canonical permission and record scope.

## 8. Finance & Billing Management Center

### 8.1 Financial overview

Owner-only financial dashboard may show:
- Gross Sales/Revenue;
- processor fees;
- refunds;
- net revenue;
- net payout;
- hosting/database/domain/marketing/other operating costs;
- taxes and financial obligations;
- net profit.

Metric definitions must prevent double counting and remain consistent with TDOC-06. Expenses may be manually entered with category, description, amount, currency, date, payment reference and notes.

### 8.2 Billing operations

Owner may review Pro subscriptions, paid/gift/award entitlements, transactions, refund requests, discount redemptions, payment events and billing errors. TDOC-06 owns state transitions and provider reconciliation. TDOC-11 presents records and calls authorized billing operations only.

### 8.3 Refund and financial reporting

Refund workflows follow TDOC-06 exact calculation/timestamp rules. Reports may include revenue, expenses, refunds, subscriptions, Pro gifts, discount campaigns and profit. Financial data is restricted to Owner and any future explicitly authorized finance role. Moderator and Content Editor have no financial access by default.

## 9. Inbox, offers, rewards and campaigns

Owner Inbox may support individual/group messages, platform announcements, title/body, supported attachments, scheduling, delivery/read status and offer activation status. Attachments follow TDOC-10; delivery follows TDOC-09.

### 9.1 Offers and discounts

Offer UI supports campaign ID, description, eligible audience, start/expiry, usage restrictions, activation conditions and associated message. PRD examples include 10%, 20%, 30%, 40%, 50% and custom percentage values; these are examples, not an authorization to change pricing or billing logic.

Users explicitly activate offers. Expiry, reuse prevention, stacking and payment application are enforced server-side by TDOC-06.

### 9.2 Free Pro gifts

PRD examples include 7 days, 14 days, 1/2/3/6/12 months and custom duration. Owner can grant to individuals/groups subject to TDOC-06 entitlement rules. Gifted Pro never automatically becomes a paid subscription. Existing active entitlement scheduling follows the approved billing specification.

### 9.3 Awards and campaign analytics

Awards may include digital trophies, profile badges, public recognition, gifts or discounts. Campaign metrics include sent/delivered/read/activated offers, discounted purchases, gift activations, campaign revenue and expiry. Actual reward issuance is controlled by TDOC-06 and recognition specifications; UI does not invent entitlements.

## 10. Connections, What If and Discovery curation

Owner can create/edit Connections, link disciplines, add explanations/evidence/sources, review quality, publish/unpublish/archive and select Featured Connections under TDOC-04/05 permissions.

Owner can create/edit What If scenarios, define assumptions/outcomes, review community submissions, publish/unpublish/archive and select featured scenarios.

Discovery curation includes Discovery of the Week, Unexpected Connection of the Week, What If of the Week, Featured Discovery, Community Picks and themed collections. Owner can review Knowledge Graph relationships, add/edit relationships, identify duplicates/errors and archive relationships. Quality criteria: accuracy, originality, clarity, relevance and source reliability.

Analytics may include views, saves, shares, discussions, engagement and activity over time. Final publication remains Owner responsibility unless explicitly delegated.

## 11. Feedback & Support Management Center

### 11.1 Categories and tickets

Categories:
- Feature Request;
- Bug Report;
- Design Feedback;
- Content Feedback;
- General Suggestion;
- Account & Billing Support.

Each ticket includes unique Ticket ID, user reference, category, priority, submission timestamp, assigned team member, status and resolution history.

Canonical workflow:
`NEW → UNDER_REVIEW → IN_PROGRESS → RESOLVED → CLOSED`.

### 11.2 Assignment and responses

Owner may assign tickets:
- Moderator: Community/safety support;
- Content Editor: content/design feedback;
- Owner: financial, sensitive, account and escalated matters.

Owner may respond, request information, confirm resolution and explain accepted/rejected suggestions. Feature voting does not guarantee implementation. Private support tickets remain private.

Analytics may include total/new/unresolved tickets, response time, common problems, popular requests and team resolution statistics.

## 12. Platform settings and configuration management

Owner-only settings may cover:
- platform name/logo/tagline/description;
- default language/time zone;
- maintenance mode/status;
- categories/subcategories/tags;
- Discover sections and content-creation rules;
- Basic/Pro limits (billing logic owned by TDOC-06);
- Community Guidelines/report categories (moderation policy owner TDOC-07);
- design tokens, colors, typography, modes and avatar catalog (design/media owners);
- feature flags and beta/gradual release controls.

Configuration safety:
- record important changes;
- preserve previous values;
- support safe rollback where technically possible;
- require confirmation for risky changes;
- restrict changes to authorized roles;
- never expose secrets/API credentials in dashboard.

Changes must not silently alter historical billing records or existing entitlements.

## 13. Analytics, reporting and export

### 13.1 Analytics

Platform metrics: users, DAU/WAU/MAU, registrations, retention, conversion, churn, Community engagement and content growth.

Content metrics: Topic/Connection/What If performance, views, saves, category activity, LAB Original and Community performance, quality trends.

Business metrics: gross/net revenue, net payout/profit, refund rate, paid/gift/award Pro and campaign performance. Financial definitions align with TDOC-06.

Team metrics: assigned/completed/overdue tasks, completion time, reviewed content, resolved reports and support tickets. Evaluate quality, task complexity and deadlines, not quantity alone.

### 13.2 Report builder

Owner can choose date range, report sections, metrics, period comparisons, tables/charts and save custom reports.

### 13.3 Export Center

Formats: CSV, XLSX and PDF. Categories: platform analytics, finance, users/subscriptions, content performance, Community reports and team performance.

Exports require server-side authorization, data minimization, scope preview, audit and secure artifact delivery under TDOC-03/10/12. Sensitive exports require additional verification. Do not generate unrestricted bulk user exports.

## 14. Notifications, email and communication management

Owner notification surfaces may include alerts for new registrations, Pro purchases, refund requests, reports, appeals, support requests, technical errors and team tasks.

Email management includes Welcome, Verification, Password Reset, Pro Purchase Confirmation, Refund Updates, Weekly Discovery and Community Updates. TDOC-09 owns templates, channel preferences, event priority, delivery status, retries and consent.

Communication campaigns support individual/group/general announcements and scheduling. Marketing campaigns must follow applicable consent and unsubscribe policy. Delivery monitoring must distinguish queued, sending, sent/delivered, failed, retried and bounced according to TDOC-09 semantics; do not create a competing delivery state machine.

Team notifications include task assignment, approaching approved deadlines, task submission, Owner comments and important administrative changes.

## 15. Team operations, roles and workload

### 15.1 Team directory

Each team member view may include name, role, responsibilities, assigned modules, current permissions, activity status, last activity and completed work. Sensitive identity/security data remains restricted.

### 15.2 Task management

Owner-created tasks may include title, description, assigned member, priority (Low/Normal/High/Critical), start date, due date, exact time and expected result.

Task lifecycle:
`ASSIGNED → ACCEPTED → IN_PROGRESS → SUBMITTED → REVIEWED → COMPLETED`.

If revision required:
`SUBMITTED → REVISION_REQUIRED → IN_PROGRESS`.

Task timestamps are server-generated UTC instants and preserve precision. A task status is not a user account status or project release gate.

### 15.3 Workspaces and accountability

Individual workspaces:
- Moderator: moderation tasks, reports, appeals, resolved cases, Community health;
- Content Editor: content tasks, drafts, pending reviews, published content, content quality;
- Owner: all tasks, workload, overdue work, performance, permissions and decisions.

Team workspace may support internal messages, task comments, supported file attachments, decision history, announcements and shared calendar. Attachments follow TDOC-10 and must be permissioned.

Record assignee, start/submission/completion times, time spent where reliably measured, Owner review, feedback and revision count. Performance assessment considers quality, deadlines and complexity.

Owner controls role assignment/revocation via TDOC-03. Temporary permissions expire automatically under TDOC-03.

## 16. System health, operations and incident management

### 16.1 System health overview

Monitor status of:
- frontend;
- backend/API;
- Supabase database;
- authentication;
- storage;
- email delivery;
- payment provider connectivity;
- background jobs.

These are service-health summaries, not direct credential access.

### 16.2 Performance and errors

Metrics may include API response time, database query performance, server errors, failed requests, page loading performance, storage usage and job processing time.

Error record includes unique Error ID, category, severity, first/last observed time, affected service, occurrence count and resolution status. Logs must not expose passwords, secrets, tokens or unnecessary personal data.

### 16.3 Incident management

The dashboard incident workflow is an operational work-management projection:
`DETECTED → INVESTIGATING → IDENTIFIED → FIXING → MONITORING → RESOLVED`.

This projection must not replace the platform-wide security incident lifecycle in TDOC-01/14: Detection → Triage/Classification → Containment → Investigation → Recovery → Post-Incident Review. The incident record must preserve both the operational status and the security-response phase where applicable; transitions must not imply that containment, recovery or post-incident review is complete merely because a dashboard ticket is marked RESOLVED.

Owner can create incidents, set severity with rationale, assign response roles, monitor progress, record actions and resolution evidence, and produce reports. Access to restricted evidence is separately permissioned and audited. The dashboard must support evidence references and access history, not duplicate sensitive evidence into ordinary notes. Response targets, escalation windows and named on-call assignments remain open until approved in the security/operations runbook.

### 16.4 Backup and maintenance views

Display last backup time/status/storage status, restore-test results and recovery history from TDOC-14. Owner may schedule maintenance, enable maintenance mode, notify users and preserve maintenance history. Dashboard must not expose backup credentials or private snapshots.

## 17. Audit, compliance and administrative safety

### 17.1 Global audit view

Audit Center supports search/filter by date, actor, action type, user, target object and result. Supported exports may include CSV/PDF subject to permission and scope.

Relevant audited actions include role/permission changes, content create/publish, account restriction/suspension/ban, refunds, discount changes, Pro gifts, configuration changes, task assignment, data exports and security configuration changes.

### 17.2 Audit record display

Records may display:
- unique audit ID;
- actor;
- action;
- target;
- previous/new value where safe;
- timestamp;
- reason where required;
- result (success/failure).

Secrets, passwords, tokens and unnecessary personal data are never shown.

### 17.3 Tamper protection and access

Audit records are append-only and protected by shared architecture in TDOC-02/03. Ordinary dashboard operations cannot edit/delete audit events. Owner read access remains audited. Compliance monitoring may display policy versions, consent records, export/deletion requests, retention obligations and legal review status; this UI does not independently guarantee legal compliance.

### 17.4 Administrative safety

- MFA for Owner and every Admin.
- Re-authentication for sensitive actions.
- Server-side permission checks.
- No public administrative registration.
- Explicit least-privilege access.
- Monitor suspicious admin activity.
- Additional verification for role changes, permanent bans, account deletion, refund approval, security/production configuration and large data export.
- Emergency access must be time-limited, reasoned and audited.

## 18. Owner workspace personalization and productivity

Authorized users may:
- add/remove available widgets;
- reorder widgets;
- prioritize metrics;
- create/save multiple layouts;
- configure quick actions;
- save searches/filters/views;
- maintain personal tasks/drafts/notes/recently viewed/bookmarks;
- set language, time zone, date/time format, notifications, appearance and table density;
- use role-based presets (Owner Overview, Moderation Workspace, Content Editorial, Analytics, Finance).

Private notes are visible only to their owner unless explicitly shared. Workspace customization never increases permissions. Layouts synchronize across devices and can be reset to defaults. If permissions are revoked, inaccessible widgets/actions are removed or shown as unavailable without leaking data.

## 19. Security, privacy and failure requirements

- All admin operations are server-authorized under TDOC-03.
- RLS protects underlying records.
- The frontend is not a security boundary.
- Owner MFA and sensitive-action verification are mandatory.
- Moderator cannot access Finance/Billing or unrestricted Owner settings by default.
- Content Editor cannot access Finance, security administration or role governance by default.
- Content Editor cannot independently grant publication authority.
- Moderator cannot self-elevate.
- Sensitive actions require confirmation, reason and audit.
- Bulk operations preview targets and record per-item results.
- Exports respect data classification, permission and privacy retention.
- Analytics use real data and documented definitions.
- Failures in one module do not unnecessarily disable unrelated modules.
- Dashboard error messages are sanitized.
- Secrets and credentials are never displayed.
- All cross-module actions call the owning domain service rather than duplicating business logic.

## 20. Acceptance criteria

### Architecture and navigation
- [ ] Modular administrative shell includes all approved modules.
- [ ] Desktop and mobile navigation are usable.
- [ ] Global search returns only permitted records.
- [ ] Widgets/actions are permission-aware.
- [ ] Workspace customization cannot grant permissions.

### Role-based dashboards
- [ ] Owner can access all authorized Owner modules.
- [ ] Moderator sees only assigned Community/moderation scope.
- [ ] Content Editor sees only permitted content/editorial scope.
- [ ] Moderator has no Finance/Billing/Owner Settings by default.
- [ ] Content Editor has no Finance/Billing/security administration/role governance by default.
- [ ] Revoked permissions block subsequent API actions.

### Domain operations
- [ ] User actions call TDOC-03 lifecycle operations.
- [ ] Editorial actions use TDOC-04 workflow.
- [ ] Content/graph actions use TDOC-05.
- [ ] Billing/refunds/gifts use TDOC-06.
- [ ] Reports/moderation/appeals use TDOC-07.
- [ ] Search/curation uses TDOC-08.
- [ ] Notifications/email uses TDOC-09.
- [ ] Storage/assets use TDOC-10.
- [ ] API contracts use TDOC-12.

### Analytics and administration
- [ ] Dashboard figures originate from real data and have documented definitions.
- [ ] Financial metrics reconcile with TDOC-06.
- [ ] Date filters and period comparisons work.
- [ ] Report builder and export formats work with scoped authorization.
- [ ] Sensitive exports are audited.
- [ ] Team tasks preserve exact UTC timestamps and history.
- [ ] Audit Center is searchable and read-only for ordinary roles.
- [ ] System health and backup status are sourced from operational records.
- [ ] Critical incidents and actionable alerts are visible to Owner.

### Security and reliability
- [ ] Owner MFA and re-authentication protections are enforced.
- [ ] Unauthorized API requests are rejected even when UI controls are manipulated.
- [ ] Private records and financial data are isolated.
- [ ] Bulk operations require preview/confirmation and record per-item outcomes.
- [ ] Sensitive actions are audited.
- [ ] Module failure does not unnecessarily disable unrelated modules.
- [ ] Desktop/mobile and cross-module workflows pass tests.

## 21. Open issues before implementation

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| ADM-01 | Exact dashboard module navigation and default layouts. | Corrected (RECON-03) | One navigation list grouped by domain. Customizable widgets and saved layouts are required (PRD-10 OWN-001, OWN-017; §18) and never change permissions. | — | Closed |
| ADM-02 | Exact Owner/Moderator/Content Editor permission matrix for each widget and action. | Default adopted | Widgets and actions follow TDOC-03 permissions; default deny. | — | Closed |
| ADM-03 | Administrative global search scope and sensitive-field display policy. | Open | Global administrative search is required (PRD-10 OWN-001). Its sensitive-field policy is not yet specified; results follow the caller’s permissions. | Development agent; TDOC-03, 08, 12 | Field policy specified and tested |
| ADM-04 | Definitions and aggregation windows for Owner overview metrics. | Default adopted | Each metric ships with a written definition; UTC day windows. | — | Closed |
| ADM-05 | Financial metric definitions, payout and expense categorization. | External | No financial metrics while billing is disabled. | Qualified tax/accounting adviser (engaged by Owner) | Definitions reviewed |
| ADM-06 | Bulk-operation size, partial failure and rollback behavior. | Default adopted | At most 50 items, per-item result, no hidden partial success. | — | Closed |
| ADM-07 | Owner Inbox attachment policy and supported file types. | Open | PRD-10 OWN-008 and OWN-014 require attached images and files. Types and limits for them are not specified; TDOC-10 upload controls apply. | Product Owner; TDOC-10 | Attachment rules approved |
| ADM-08 | Offer/gift UI scope and entitlement scheduling behavior. | Default adopted | No offer or gift screens while billing is disabled. | — | Closed |
| ADM-09 | Community Events/challenges lifecycle and reward workflow. | Owner-approved | In MVP; specified in TDOC-07 §23. Lifecycle design precedes the phase. | Product Owner | Lifecycle design approved |
| ADM-10 | Support ticket priority/SLA and escalation policy. | Default adopted | Manual priority: safety, legal, account, other; no promised time. | — | Closed |
| ADM-11 | Feature-flag rollout, rollback and audit policy. | Default adopted | Flags default off; Owner-only changes; audited. | — | Closed |
| ADM-12 | Dashboard export scopes, row limits and approval requirements. | Default adopted | Exports are Owner-only, at most 10,000 rows, audited. | — | Closed |
| ADM-13 | Task time-spent measurement and performance evaluation safeguards. | Corrected (RECON-03) | Time spent is recorded only where reliably measurable, and performance views weigh quality and complexity (PRD-10 OWN-006, OWN-014). No covert tracking. | — | Closed |
| ADM-14 | Incident severity mapping and dashboard alert thresholds. | Default adopted | Severity as TDOC-13 §14; Critical and High alert the Owner. | — | Closed |
| ADM-15 | Audit search/export permission and retention display. | Corrected (RECON-03) | Audit view needs audit_logs.view. Permissioned CSV and PDF audit export is required (PRD-10 OWN-016; §17); exports are audited. | — | Closed |
| ADM-16 | Workspace private-note sharing and retention. | Default adopted | Notes are private to their author; no sharing. | — | Closed |
| ADM-17 | Exact dashboard mobile navigation and responsive widget behavior. | Default adopted | Single column on small screens, following DESIGN_SYSTEM.md. | — | Closed |
| ADM-18 | Which Owner configuration changes require dual review or delayed activation. | Default adopted | Role, MFA approval and security setting changes require a fresh MFA code and a reason; no delayed activation. | — | Closed |

## 22. Dependencies and phase boundary

TDOC-11 is a later-phase product-domain specification and does not expand M1 Foundation scope.

Before G2 for Owner Control Center implementation:
- TDOC-02 defines underlying schema and audit contracts;
- TDOC-03 defines roles, permissions, account lifecycle and RLS;
- TDOC-04/05 define content and editorial operations;
- TDOC-06 defines billing, refunds, entitlements and rewards;
- TDOC-07 defines moderation and appeals;
- TDOC-08 defines search/discovery/analytics inputs;
- TDOC-09 defines notifications, email and delivery analytics;
- TDOC-10 defines media/storage and export artifact controls;
- TDOC-12 defines API contracts;
- TDOC-13 defines test strategy;
- TDOC-14 defines deployment, health and recovery telemetry.

Under OD-07, this document must be approved before its dependent implementation phase. It is not authorization to implement every Owner Control Center module at once; phase sequencing remains governed by the approved roadmap and dependencies.

## 23. Source references and requirement traceability

- PRD Section 10 — OWN-001 through OWN-018.
- PRD Section 03 — ROLE-001 through ROLE-012.
- PRD Section 06 — Community/moderation operations.
- PRD Section 08 — Search/notifications/analytics inputs.
- PRD Section 09 — Billing/refunds/offers/rewards.
- PRD Section 11 — Security/privacy/legal and audit requirements.
- PRD Section 12 — Technical architecture and acceptance.
- TDOC-02 through TDOC-10 as referenced in ownership table.
- CR-037 approved PRD baseline.
- OD-07 phase-gated documentation and OD-08 M1 boundary.

Requirement routing:
- OWN-001 → §§2, 19.
- OWN-002 → §3.
- OWN-003 → §4.
- OWN-004 → §5.
- OWN-005 → §6.
- OWN-006 → §7.
- OWN-007 → §8.
- OWN-008 → §9.
- OWN-009 → §10.
- OWN-010 → §11.
- OWN-011 → §12.
- OWN-012 → §13.
- OWN-013 → §14.
- OWN-014 → §15.
- OWN-015 → §16.
- OWN-016 → §17.
- OWN-017 → §18.
- OWN-018 → §§19–22.

This document defines dashboard/UI integration and does not replace domain-specific business logic. All 18 OWN requirements have an explicit destination; detailed permission mapping, metric definitions, workflows and operational policies remain open where specified.

---

**Document status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Implementation authorization:** None. No dashboards, APIs, schema migrations, permissions, provider integrations, production analytics or deployments are included.

**END — TDOC-11 WORKING DRAFT 0.1**

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

Also required by PRD-10 and only partly specified: feature-request voting and statuses (OWN-010), expense entry and profit reporting (OWN-007), report builder (OWN-012), maintenance management and incident workflow (OWN-015).

---

## 24. Creator Analytics

Canonical home for PRD-05 CONNECTION-017 and PRD-07 COLL-007 (register §21). This is a creator-facing dashboard, not an administrative one; it is placed here as the closest existing analytics specification. All of this section is MVP scope (register §21) and outside M1 (OD-08). Data shapes are logical; table names, columns and endpoints are designed before the owning phase. An operation without a permission code in TDOC-03 is denied.

- Creator totals: published content, views, saves, reactions, comments, featured content, awards. Per item: views, privacy-compliant unique viewers, saves, reactions, comments, shares, date, trend (daily, weekly, monthly). Comparison of own items, aggregated audience and traffic categories, quality feedback without private moderator notes, milestones.
- Collection insights: totals by type and visibility, most active, categories, growth, weekly and monthly activity.
- Basic: core statistics and overview. Pro: longer ranges, comparison, advanced and category analysis. Subscription never affects ranking.
- Creators see only their own detailed data; public profiles show safe aggregates; no visitor identity; data minimisation; definitions documented; real data only.

### 24.1 Acceptance criteria

- [ ] A user cannot read another creator's detailed analytics through UI, API or database.
- [ ] Figures match source records; Pro-only views are refused server-side to Basic.

## 25. Owner Security Incidents module (PRD 11.011)

Fields: incident ID, severity, detection time, affected systems, status, responsible member, investigation notes, resolution, follow-up actions. Statuses: `Detected → Investigating → Contained → Recovering → Resolved → Reviewed`. Critical incidents notify the Owner and escalate; legal notification duties are assessed. The platform lifecycle is in TDOC-01 and TDOC-14; the operational statuses of §16.3 (OWN-015) are for system-health incidents and do not replace these (open question Q6).

## 26. Cross-module workflows (OWN-018)

Acceptance covers: Pro purchase → finance → analytics → Owner notice; report → moderation → team task → audit; content review → publication → Discover; feedback → ticket → task → resolution; gift → Inbox → activation → entitlement → analytics.
