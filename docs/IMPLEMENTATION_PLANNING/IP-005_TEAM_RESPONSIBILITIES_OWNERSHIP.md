# IP-005 — Team Responsibilities & Ownership

**Project:** WHAT IF LAB  
**Document ID:** IP-005  
**Version:** Working Draft 0.2  
**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** PRD Sections 03/10; CR-037; OD-01–OD-08; IP-001–IP-004; CLAUDE_PROJECT_RULES

---

## 1. Purpose

Define accountable roles, decision rights, review boundaries and operational ownership for planning and delivery. This document distinguishes confirmed project roles from responsibilities that remain unassigned.

## 2. Confirmed decision authority and project roles

| Person / role | Confirmed responsibility | Authority boundary |
|---|---|---|
| Saidjamol — Product Owner | Product direction, scope, final decisions, permissions, finance and release acceptance | Final Owner authority; sensitive actions remain protected by MFA and explicit controls |
| Muhammadjon — Moderator | Community safety, reports and moderation work within assigned permissions | No automatic finance, Owner settings or role-escalation authority |
| Akbar — Content Editor | Content creation, editorial workflow, quality and publication preparation within assigned permissions | No automatic moderation, finance or Owner security authority |
| Claude — development assistant/agent | May inspect, plan and perform only the work explicitly authorized in a handoff and applicable stage gate | Not a human approver, legal reviewer, Owner substitute or independent authority to deploy/merge |

The confirmed role assignments above must be implemented through the canonical role/permission model, not by trusting display names or client-side state.

## 3. Responsibility model

Legend: **A** = accountable decision authority; **R** = performs work; **C** = consulted; **I** = informed; **OPEN** = role not yet assigned.

| Workstream | Owner | Moderator | Content Editor | Developer/technical reviewer | Legal/provider reviewer |
|---|---|---|---|---|---|
| Product scope and prioritization | A/R | C | C | C | I |
| Architecture/database/auth/security design | A | I | I | R (when assigned/authorized) | C |
| Content creation and editorial quality | A | I | R | C | I |
| Community moderation and appeals | A | R | I | C | C where required |
| User roles and permission changes | A/R | I | I | C | I |
| Billing/finance policy and release | A | I | I | R for approved technical work | C/OPEN |
| Privacy, retention and legal basis | A for product decision | I | I | R for technical controls | R/C — assignment OPEN |
| Security incident command and response | A until formal delegation | C | C | R for authorized technical response | C/OPEN |
| Test/acceptance evidence | A for acceptance | R for moderation scenarios | R for editorial scenarios | R for technical tests | C |
| Production release decision | A | I | I | R for authorized deployment | C where required |

This is a responsibility proposal. Legal counsel, finance/accounting, independent security assessor, production operations/on-call and an independent technical reviewer are not confirmed assignments.

## 4. Separation of duties

- No team member may grant themselves higher privileges.
- Owner-only permissions cannot be inferred from Admin membership.
- Finance, security settings, audit evidence and role administration require separate permission checks.
- Moderation decisions and content editorial decisions remain distinct workflows.
- A person who authors a high-risk change should not be the sole reviewer/approver of that same change where independent review is required.
- Claude cannot approve its own work, accept risks, close Owner decisions or authorize deployment.
- Sensitive actions require the authentication freshness/MFA rules defined in TDOC-03 once approved.

## 5. Required unassigned roles

| Role | Why required | Assignment status |
|---|---|---|
| Technical lead / architecture reviewer | Review cross-module contracts and implementation design | OPEN |
| Independent code reviewer | Review sensitive code, schema and security changes | OPEN |
| Security incident primary/backup | Operational response and escalation | OPEN |
| Privacy/legal reviewer | Jurisdiction, retention, consent, transfer and disclosure review | OPEN |
| Finance/accounting reviewer | Payment, refund, tax, payout and reconciliation review | OPEN |
| Release operator / backup | Controlled Staging/Production operations and recovery | OPEN |
| Independent security assessor | Formal security review/penetration assessment | OPEN |
| User support owner / backup | Feedback and Support intake, triage, escalation and response ownership | OPEN |

These are role requirements, not appointments. Names must not be fabricated.

## 6. Capacity and availability

No delivery dates or sprint commitments are assigned until actual contributor availability and capacity are confirmed. IP-003 milestones remain date-free until:
- role coverage is known;
- part-time/full-time availability is recorded;
- review and testing capacity is included;
- external dependencies are understood;
- operational coverage is feasible.

## 7. Escalation and decision rights

1. Scope, priority, budget, risk acceptance and release decisions escalate to the Owner.
2. Security Critical/High findings block release; escalation cannot convert them into waived items.
3. Legal/tax/privacy determinations require qualified review; the Owner may choose product direction but cannot substitute for professional legal conclusions.
4. Provider or account capability claims require actual account evidence.
5. Any unclear role or conflicting permission defaults to deny and escalates to the Owner.

## 8. Handoff requirements for Claude

The handoff package must specify:
- exact repository, branch and verified commit;
- authoritative source documents and precedence;
- approved scope and explicit non-goals;
- authorized phase and stage-gate status;
- allowed and prohibited actions;
- required deliverables and acceptance evidence;
- review/approval path and escalation rules.

Claude must stop before any action that exceeds the explicit authorization. No production secrets or credentials may be placed in prompts or documentation.

## 9. Traceability and status

- PRD Section 03: roles and permissions.
- PRD Section 10: Owner/Moderator/Content Editor dashboard responsibilities.
- TDOC-03: canonical permissions and authorization.
- TDOC-11: dashboard role boundaries.
- TDOC-13/14: verification and operational evidence.
- Security Risk & Incident Readiness Register: on-call and incident ownership gaps.

Working Draft 0.1 — Owner review required. Confirmed roles are recorded; additional technical, legal, security, finance and operational appointments remain OPEN.

**END — IP-005 WORKING DRAFT 0.2**