# IP-006 — GitHub Projects & Issues Structure

**Project:** WHAT IF LAB  
**Document ID:** IP-006  
**Version:** Working Draft 0.1  
**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; PRD Section 12; IP-001–IP-005; CLAUDE_PROJECT_RULES

---

## 1. Purpose

Define a traceable GitHub workflow for requirements, implementation work, reviews, defects and releases. This document proposes repository conventions only; it does not create Projects, labels, issue templates, branch rules or CI workflows.

## 2. Work hierarchy

Use this relationship:

**Product requirement → Technical specification → Milestone → Epic → Issue/task → Branch/commit → Pull request → Review/checks → Merge → Release evidence.**

Every implementation issue must link to:
- source PRD requirement IDs;
- canonical TDOC sections;
- relevant IP milestone and dependency;
- acceptance criteria and test evidence;
- security/privacy impact where applicable.

## 3. Recommended issue types

| Type | Use |
|---|---|
| Epic | Coherent module or milestone grouping |
| Feature | User-visible capability |
| Task | Bounded engineering/documentation work |
| Bug | Reproducible incorrect behavior |
| Security | Security control, finding or remediation |
| Privacy | Consent, retention, access, export or deletion work |
| Documentation | Specification, decision or traceability update |
| Research / Spike | Time-boxed investigation with written outcome |
| Release | Release candidate, readiness and deployment evidence |

Avoid using one generic issue type for all work.

## 4. Recommended labels

Labels should be additive and use consistent prefixes.

- **type:** `type:feature`, `type:task`, `type:bug`, `type:security`, `type:privacy`, `type:docs`, `type:research`, `type:release`
- **area:** `area:architecture`, `area:database`, `area:auth`, `area:security`, `area:design-system`, `area:content`, `area:community`, `area:billing`, `area:search`, `area:notifications`, `area:admin`, `area:deployment`
- **phase:** `phase:m1`, `phase:m2`, `phase:m3`, `phase:m4`, `phase:m5`
- **priority:** `priority:p0`, `priority:p1`, `priority:p2`, `priority:p3`
- **status:** `status:blocked`, `status:needs-review`, `status:needs-owner-decision`
- **risk:** `risk:critical`, `risk:high`, `risk:medium`, `risk:low`

Labels are proposed; severity and priority must not be conflated. Critical/High security findings block release under the governing policy.

## 5. Project board fields

Recommended fields:
- Status: Backlog / Ready / In Progress / Blocked / In Review / Done.
- Priority: P0 / P1 / P2 / P3.
- Phase: M1 / M2 / M3 / M4 / M5.
- Area: controlled domain list.
- Owner role: accountable role, not merely assignee.
- Assignee: person performing the work.
- Requirement IDs: PRD/TDOC references.
- Dependency: linked issue or milestone.
- Gate: G1 / G2 / G3 / Release / N/A.
- Evidence URL: test, review, provider or decision evidence.
- Risk level: Critical / High / Medium / Low / Open.

A board status is a work-management projection; it does not replace the authoritative security incident, billing, moderation or account lifecycle state machines.

## 6. Branch and commit conventions

Suggested branch patterns:
- `docs/<short-scope>`
- `feat/<issue-id>-<short-name>`
- `fix/<issue-id>-<short-name>`
- `security/<issue-id>-<short-name>`
- `test/<issue-id>-<short-name>`

Commit messages should identify the work item and change intent, for example:
- `docs(ip-006): define issue workflow`
- `feat(#123): add approved account setting`

Do not commit directly to `main` for ordinary implementation work. Use a pull request and review. Do not force-push shared branches without explicit coordination and authorization.

## 7. Pull request requirements

Every PR should include:
- linked issue(s);
- purpose and scope;
- source requirements and TDOC references;
- design/schema/API impact;
- security/privacy/accessibility impact;
- migrations and rollback implications;
- tests run and results;
- screenshots or recordings for UI changes where appropriate;
- unresolved risks and Owner decisions;
- release notes or operational notes if relevant.

Sensitive changes require qualified review. Resolve review comments and pass required checks before merge. GitHub supports branch protections, required reviews and required status checks; actual repository configuration must be inspected and explicitly approved before relying on those protections.

## 8. Automation candidates

Potential automation, subject to tool and repository validation:
- issue/PR templates;
- label and milestone automation;
- CI build, lint, type-check and test workflows;
- secret/dependency/code scanning;
- PR checks for documentation links and requirement references;
- release-note generation;
- stale/blocked work reminders.

Automation must not auto-approve security findings, bypass Owner gates or deploy to production without explicit policy.

## 9. Required issue template fields

1. Problem / user outcome.
2. Scope and non-goals.
3. Source requirement IDs.
4. Canonical TDOC references.
5. Dependencies and blockers.
6. Acceptance criteria.
7. Test/evidence plan.
8. Security/privacy/accessibility impact.
9. Data migration/API impact.
10. Owner decision needed (yes/no; reference if yes).

## 10. Governance

- Do not create implementation issues that imply G2 has passed before it has.
- Mark blocked work explicitly and link the blocking dependency.
- Close an issue only after acceptance criteria and required evidence are satisfied.
- Documentation completion is not implementation completion.
- A closed GitHub issue does not automatically close a PRD requirement or security/privacy finding unless the authoritative traceability record is updated.
- Protect `main` through reviewed PRs and appropriate required checks once repository settings are approved.

## 11. Traceability and status

- IP-001: scope.
- IP-002: dependencies.
- IP-003: milestone plan.
- IP-004: release workflow.
- IP-005: responsibilities.
- IP-007: Definition of Done.
- TDOC-13/14: tests, CI, deployment and release evidence.

Working Draft 0.1 — Owner review required. No GitHub Project, labels, issue templates, branch protection, CI workflow or automation has been created/configured by this document.

**END — IP-006 WORKING DRAFT 0.1**