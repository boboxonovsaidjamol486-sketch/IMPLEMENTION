# IP-004 — Release Plan

**Project:** WHAT IF LAB  
**Document ID:** IP-004  
**Version:** Working Draft 0.2  
**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; OD-01–OD-08; IP-001–IP-003; TDOC-01–14

---

## 1. Purpose

Define how WHAT IF LAB milestones become controlled internal, staging and production releases. This is a release-governance plan, not authorization to deploy or activate providers.

## 2. Release principles

1. Releases are evidence-based and tied to a reviewed scope.
2. No production release occurs without explicit Owner approval.
3. M1 G2 authorization is required before M1 implementation; G3 acceptance is required before treating M1 Foundation as accepted.
4. Each dependent product phase must use its approved TDOCs and acceptance criteria.
5. Critical/High security findings block release; they cannot be waived by schedule pressure.
6. Payment and other external providers remain disabled until eligibility, legal and sandbox validation are complete.
7. No automatic subscription renewal or recurring charges.
8. Every release must have a rollback/recovery plan and traceable migration status.

## 3. Release channels

| Channel | Purpose | Data | Deployment authority |
|---|---|---|---|
| Local development | Individual development and unit tests | Synthetic/local test data | Contributor within approved scope |
| CI | Repeatable build, lint, type, unit and static security checks | Synthetic fixtures | Automated workflow |
| Staging | Integration, E2E, provider sandbox and acceptance verification | Synthetic/test data only unless separately approved | Authorized release operator |
| Production | Real users and production data | Production data | Explicit Owner release approval |

Production-derived personal data must not be copied into lower environments without approved legal/privacy controls and documented minimization/anonymization.

## 4. Planned release sequence

| Release | Scope | Release condition |
|---|---|---|
| R0 — Foundation readiness | M1 design package and G1/G2/G3 evidence plan | M1 docs approved; gate decision recorded |
| R1 — Foundation | Architecture, DB, auth, security and design foundation | Explicit G2; M1 acceptance evidence; Owner G3 acceptance |
| R2 — Core discovery | Editorial, Topics, Connections, What If and Discover | Relevant TDOCs approved; content/editorial tests pass |
| R3 — Community & personal library | Profiles, collections, discussions, submissions and moderation | Role/privacy/moderation acceptance passes |
| R4 — Monetization & operations | Search/notifications completion, billing, Owner operations, and Feedback/Support operations | Provider/legal/sandbox checks and financial tests pass; support workflow and ownership are verified |
| R5 — MVP public release | Integrated MVP and operational readiness | Full release checklist and explicit Owner approval |

Release identifiers are planning labels. Version numbers and dates must be assigned in the release record after scope and readiness are confirmed.

## 5. Release candidate checklist

Each release candidate must include:

- Release ID, version, scope and source commit.
- Approved requirements and TDOC versions.
- Included/excluded features and known limitations.
- Database migration list, review and rollback compatibility.
- Build, lint, type-check and automated test results.
- RLS, authorization and cross-user isolation evidence.
- Security scan/review results and unresolved findings.
- Privacy, consent, retention and deletion impact assessment.
- Accessibility and responsive verification where applicable.
- Performance workload, measurements and comparison with approved budgets.
- Provider sandbox/integration results where applicable.
- Backup/restore and recovery evidence.
- Monitoring, alerting, incident and support readiness.
- Release notes, rollback plan and decision log.
- Explicit Owner approval.

A checklist item may be marked not applicable only with a recorded rationale and authorized reviewer.

## 6. Database and migration release controls

- Every migration must be versioned, reviewed and linked to requirements.
- Production migration execution must be separately authorized.
- Backups and restoration capability must be verified before high-risk data changes.
- Migrations must account for backward compatibility during deployment transitions.
- Destructive changes require explicit review, data-impact analysis and tested recovery.
- Schema changes must remain aligned with TDOC-02 and authorization/RLS contracts in TDOC-03.

## 7. Rollback and incident controls

A release must define:
- rollback trigger and decision authority;
- application rollback method;
- migration compatibility or forward-fix strategy;
- backup/restore decision criteria;
- provider/webhook/job handling during rollback;
- user-impact assessment and communication owner;
- incident record and evidence preservation.

Rollback must not silently reverse irreversible financial, audit or user-data events. Such events require domain-specific reconciliation.

## 8. Release metrics and post-release review

Track, where available and privacy-appropriate:
- deployment success/failure;
- escaped defects and severity;
- authentication and API reliability;
- background-job backlog and dead-letter events;
- payment reconciliation exceptions;
- moderation/report response workload;
- performance and accessibility regressions;
- security/privacy incidents;
- support volume and user-reported issues.

Post-release review records outcomes, deviations, corrective actions, accountable roles and follow-up dates.

## 9. External dependencies

Payment provider selection, country eligibility, payout support, tax/legal obligations, Cloudflare/Supabase/Vercel account entitlements, transactional email deliverability and monitoring/security provider contracts require actual verification. Public documentation or a draft specification does not prove account-level capability.

## 10. Traceability and status

- IP-001 defines release scope.
- IP-002 defines prerequisites and order.
- IP-003 defines milestone sequencing.
- IP-005 defines release responsibilities.
- IP-007 defines quality gates.
- TDOC-13 defines testing/acceptance.
- TDOC-14 defines deployment, backup and recovery.

Working Draft 0.1 — Owner review required. No release date, production deployment, provider activation or production approval is established.

**END — IP-004 WORKING DRAFT 0.2**