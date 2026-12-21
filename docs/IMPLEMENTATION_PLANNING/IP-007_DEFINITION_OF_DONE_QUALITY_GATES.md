# IP-007 — Definition of Done & Quality Gates

**Project:** WHAT IF LAB  
**Document ID:** IP-007  
**Version:** Working Draft 0.1  
**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; OD-01–OD-08; IP-001–IP-006; TDOC-01–14

---

## 1. Purpose

Define the minimum evidence required to mark documentation, engineering work, features, milestones and releases complete. A status label alone is never proof of completion.

## 2. Completion states

| State | Meaning |
|---|---|
| Draft | Work exists but is not ready for review |
| Ready for review | Scope and evidence are supplied; review is requested |
| Changes requested | Review identified unresolved issues |
| Approved | Authorized reviewer/Owner explicitly accepted the artifact or decision |
| Implemented | Approved design has been built in the intended environment |
| Verified | Required tests/configuration/operational evidence passed |
| Accepted | Owner accepted the defined scope and evidence at the relevant gate |
| Deferred | Explicitly moved out of current scope with rationale and owner |
| Blocked | A prerequisite prevents safe progress |

Do not collapse Approved, Implemented, Verified and Accepted into a single Done state.

## 3. Definition of Done — documentation

A specification or planning document is Done only when:
- correct ID, title, path, version and status are present;
- authority and source references are explicit;
- scope and non-goals are defined;
- ownership boundaries and cross-document dependencies are checked;
- requirements are testable or clearly marked as open;
- unresolved decisions, assumptions and evidence gaps are recorded;
- no secrets or private credentials are included;
- internal links and canonical references are validated;
- source documents are preserved where retirement is not approved;
- the required reviewer/Owner approval is recorded.

A newly created Draft is not approved and does not authorize implementation.

## 4. Definition of Done — engineering issue

An engineering issue is Done only when:
- the change matches approved scope and acceptance criteria;
- relevant source requirements and TDOCs are linked;
- implementation follows architecture, schema, API and permission contracts;
- security/privacy/accessibility implications are addressed;
- code review is complete and required comments resolved;
- build, lint, type checks and relevant automated tests pass;
- migration and rollback implications are reviewed;
- logs/evidence contain no exposed secrets or unnecessary personal data;
- documentation and traceability are updated;
- required deployment/staging verification is recorded.

## 5. Definition of Done — feature

A feature is Done only when:
- user journey and error/empty/loading states are complete;
- role and account-state permissions are verified server-side;
- RLS and cross-user isolation tests pass where data is private;
- validation, abuse prevention and audit behavior are tested;
- privacy consent, retention and deletion implications are addressed;
- accessibility and responsive behavior meet the applicable target;
- unit/integration/E2E tests pass at the risk-appropriate level;
- monitoring and operational ownership are documented;
- known defects and exceptions are dispositioned;
- product/Owner acceptance is recorded where required.

## 6. Security and privacy quality gates

- Deny by default; enforce authorization server-side.
- Verify RLS independently of UI behavior.
- Test role combinations, explicit deny precedence, account status and object ownership.
- Do not log passwords, access tokens, secrets or unnecessary sensitive payloads.
- Verify CSP/security headers, secure cookies, TLS/origin boundaries and webhook signatures in Staging.
- Verify secret inventory, access scope, rotation/revocation and recovery evidence.
- Verify audit integrity and restricted evidence access.
- Verify consent purpose/version, withdrawal propagation, retention, export/deletion and backup reconciliation.
- Verify rate limits and abuse controls with controlled tests.
- Critical/High security findings block release. They cannot be waived; only evidence-based severity reclassification may be considered.
- Privacy/legal questions requiring qualified review remain blockers for affected production processing.

## 7. Test evidence requirements

Each test record must identify:
- commit/revision and branch;
- environment;
- test suite/tool/version;
- UTC execution time;
- test case and linked requirement;
- expected and actual result;
- pass/fail and defect references;
- relevant artifacts with secrets/personal data redacted;
- reviewer or responsible role.

Test levels:
- unit: deterministic domain rules and calculations;
- integration: database, RLS, auth, API, provider and job contracts;
- E2E: critical user journeys and role-specific workflows;
- security: threat-driven negative/abuse/isolation tests;
- performance: reproducible workload and measured results;
- accessibility: automated and manual evaluation;
- recovery: backup/restore and reconciliation exercises.

No coverage percentage or numerical performance target is invented here; thresholds must be risk-based and approved through the relevant test plan.

## 8. Stage-gate criteria

### G1 — Design Start

Required:
- controlling baseline and scope identified;
- test strategy and verification ownership drafted;
- critical risks and dependencies identified;
- M1 scope and non-goals recorded;
- environment and synthetic-data strategy defined at design level.

### G2 — Development / Implementation Start

Required:
- all M1-relevant specifications reviewed and approved;
- acceptance criteria are testable;
- database, RLS, authentication and security contracts are consistent;
- test environment and synthetic-data strategy are defined;
- mandatory CI checks are agreed;
- critical security test coverage is planned;
- external dependencies affecting M1 are validated;
- explicit Owner G2 authorization is recorded.

### G3 — Acceptance / Final Verification

Required:
- requirement-to-test traceability is complete for M1 scope;
- mandatory unit/integration/E2E tests pass;
- RLS and authorization verification passes;
- security review has no unresolved Critical/High blockers;
- financial/data-integrity verification passes where in scope;
- performance/accessibility results are recorded;
- backup/restore evidence is supplied where required;
- defects and exceptions are dispositioned;
- navigation budgets are approved by Owner based on measured baseline (OD-06);
- explicit Owner G3 acceptance is recorded.

No gate passes by document creation or verbal implication.

## 9. Production release gate

Before production release:
- critical functionality and security controls are complete;
- reviewed migrations and rollback plan exist;
- backup/restore is verified;
- payment/refund/webhook flows are tested where enabled;
- legal, age and jurisdiction requirements are reviewed;
- monitoring, incident response and operational ownership are ready;
- provider/account entitlements are verified;
- final Owner approval is recorded.

## 10. Exception policy

- Critical/High security findings cannot be waived.
- Medium/Low findings may be accepted only where governing policy permits, with explicit scope, rationale, compensating controls, accountable approver, expiry and review date.
- Legal, privacy, payment-provider or regulatory requirements cannot be bypassed through a project exception.
- Deferred scope must remain visible and must not be represented as complete.

## 11. Traceability and status

- TDOC-13 owns test architecture and acceptance evidence.
- TDOC-14 owns deployment, backup, recovery and operational runbooks.
- IP-001–IP-006 define scope, dependencies, roadmap, releases, ownership and GitHub workflow.
- OD-06 defines evidence-based navigation budgets.
- OD-07/OD-08 define phase-gated documentation and M1 scope.

Working Draft 0.1 — Owner review required. No gate is passed, no test is claimed as executed and no implementation or release is authorized by this document.

**END — IP-007 WORKING DRAFT 0.1**