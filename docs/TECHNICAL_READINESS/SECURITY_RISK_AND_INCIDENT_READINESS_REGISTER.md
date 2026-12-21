# WHAT IF LAB — Security Risk & Incident Readiness Register

**Status:** Working governance artifact — Draft 0.1; NOT APPROVED  
**Branch:** `docs/ar-01-schema-union`  
**Scope:** Cross-feature threat/risk records and security incident readiness/evidence controls for documentation and stage-gate preparation.

## 1. Governing rules

1. Every feature/security-sensitive change must have a threat assessment and a linked risk record.
2. Do not invent likelihood, impact or severity values without evidence. Record the assessment rationale and uncertainty.
3. Critical and High risks block release under the source security policy unless formally reclassified with evidence; they are not waived by silence.
4. Risk acceptance must be explicit, scoped, time-bounded and attributable to an authorized role.
5. A control is not VERIFIED because it is described in a document. Verification requires test, configuration or operational evidence.
6. Security incidents must preserve evidence provenance and access history without collecting unrelated personal data.
7. This register contains no secret values, credentials, tokens or private evidence payloads.
8. Legal notification duties and retention exceptions require qualified counsel; no universal deadline is assumed.

## 2. Risk record template

Each risk record must include:

| Field | Required content |
|---|---|
| Risk ID | Stable unique ID |
| Feature/component | Affected service, feature, workflow or trust boundary |
| Threat description | Threat scenario and relevant attacker capability |
| Protected asset | Data, account, service, financial or platform asset |
| Data class | PUBLIC / INTERNAL / CONFIDENTIAL / RESTRICTED |
| Preconditions | Access, privilege, exposure or failure conditions |
| Likelihood | Evidence-based assessment or OPEN |
| Impact | Confidentiality, integrity, availability and user/business impact |
| Pre-control severity | Assessed value with rationale; otherwise OPEN |
| Existing controls | Current controls and exact canonical section references |
| Required mitigation | Additional preventive/detective/corrective controls |
| Residual severity | Evidence-based value after controls; otherwise OPEN |
| Verification evidence | Test IDs, review records, provider settings or exercise results |
| Owner role | Accountable role; do not invent a person's name |
| Status | OPEN / MITIGATION / READY_FOR_REVIEW / ACCEPTED / CLOSED |
| Acceptance decision | Decision-maker role, scope, rationale, expiry and conditions |
| Review trigger | Material change, incident, new provider, vulnerability or scheduled review |
| Last reviewed | UTC timestamp and reviewer role |

## 3. Initial risk coverage inventory

These are assessment work items, not scored risks. Severity and likelihood remain OPEN until the threat assessment has evidence.

| Work ID | Feature/asset area | Primary threat themes to assess | Canonical owner(s) | Status |
|---|---|---|---|---|
| RISK-001 | Identity, registration, verification and account recovery | Account takeover, enumeration, abuse, recovery bypass, session revocation gaps | TDOC-03 / TDOC-13 | OPEN |
| RISK-002 | RBAC, Owner controls and PostgreSQL RLS | Privilege escalation, cross-account access, stale authorization, service-role misuse | TDOC-01 / TDOC-02 / TDOC-03 / TDOC-13 | OPEN |
| RISK-003 | Personal data, consent and retention | Unauthorized processing, consent-state mismatch, incomplete deletion, restore reintroduction | TDOC-02 / TDOC-03 / TDOC-10 / TDOC-14 | OPEN |
| RISK-004 | Content, community and moderation | Stored XSS, abuse, reporter disclosure, evidence exposure, moderation bypass | TDOC-04 / TDOC-05 / TDOC-07 / TDOC-10 | OPEN |
| RISK-005 | Search, recommendations and Discovery History | Private-data leakage, inference, visibility/filter bypass, stale personalization projections | TDOC-08 / TDOC-12 / TDOC-13 | OPEN |
| RISK-006 | Billing, refunds and provider webhooks | Forged/replayed webhook, duplicate side effects, entitlement fraud, reconciliation errors | TDOC-06 / TDOC-12 / TDOC-13 | OPEN |
| RISK-007 | APIs, imports, exports and external integrations | Broken object authorization, injection, SSRF, unsafe file processing, data exfiltration | TDOC-10 / TDOC-12 / TDOC-13 | OPEN |
| RISK-008 | Secrets, CI/CD, deployment, backups and recovery | Secret exposure, compromised dependency/workflow, origin bypass, unsafe restore, backup disclosure | TDOC-01 / TDOC-10 / TDOC-13 / TDOC-14 | OPEN |

## 4. Security incident record contract

Each material incident must have a record containing:
- unique incident ID;
- UTC detection and record timestamps;
- reporter/source and detection channel;
- affected service, feature, trust boundary and data class;
- severity, rationale, confidence and current security-response phase;
- accountable incident-response role and assigned responders;
- containment, credential revocation and recovery actions;
- affected users/providers/jurisdictions where known;
- linked evidence references and evidence access history;
- user/provider/legal communication assessment status;
- corrective actions, accountable roles, target dates and closure evidence.

The security-response lifecycle is:

**Detection → Triage/Classification → Containment → Investigation → Recovery → Post-Incident Review**

The TDOC-11 dashboard status is an operational work-management projection. It must not replace or imply completion of the security-response lifecycle.

## 5. Evidence handling register

Each evidence item must have:
- evidence ID and linked incident ID;
- source/system and collection method;
- collector role and UTC collection timestamp;
- evidence category and data classification;
- integrity check/digest reference where appropriate;
- restricted storage reference (never the evidence payload in this register);
- authorized access scope;
- every view/export/transfer/change event with actor, timestamp and reason;
- sanitization/redaction state before external sharing;
- retention/legal-hold reference and release/disposition status.

Controls:
- restrict evidence to authorized responders;
- minimize unrelated personal data;
- preserve original evidence and provenance;
- do not silently modify evidence or canonical audit records;
- record all access/export/change activity;
- sanitize external reports and screenshots;
- follow approved privacy retention/legal-hold decisions;
- use secure, access-controlled channels for provider/legal coordination.

## 6. Initial operational response checklist

For a suspected incident:
1. Open a uniquely identified incident record.
2. Identify affected assets, services and trust boundaries.
3. Assess severity and immediate user impact using the approved model.
4. Contain exposure using authorized procedures.
5. Preserve relevant evidence and record provenance/access.
6. Revoke or rotate affected credentials where indicated.
7. Restrict compromised accounts/services where justified.
8. Assess confidentiality, integrity and availability impact.
9. Identify affected users, providers and jurisdictions where possible.
10. Restore secure operation and verify recovery.
11. Assess communications and legal notification with qualified counsel.
12. Complete a post-incident review with corrective actions and closure evidence.

This checklist is a documentation baseline, not a live incident-response instruction or proof of operational readiness. Response targets, on-call coverage and exact escalation windows remain OPEN.

## 7. Open operational decisions

| ID | Decision | Status | Required resolution |
|---|---|---|---|
| SIR-01 | Risk severity/likelihood scoring method and evidence rubric | OPEN | Security review and Owner governance |
| SIR-02 | Accountable role for maintaining the risk register | OPEN | Owner governance |
| SIR-03 | Risk acceptance authority and time-bounded exception workflow | OPEN | Reconcile source policy, TDOC-03 permissions and release gate |
| SIR-04 | Incident severity response targets and escalation windows | OPEN | Operational readiness and Owner approval |
| SIR-05 | On-call/incident commander role coverage | OPEN | Operations staffing and Owner approval |
| SIR-06 | Restricted evidence store, access model and integrity mechanism | OPEN | TDOC-02/10/14 design and security review |
| SIR-07 | Security monitoring/alert provider and retention | OPEN | Provider/plan review and privacy assessment |
| SIR-08 | User/provider/regulatory communication authority and templates | OPEN | Owner operations and qualified legal review |
| SIR-09 | Security contact and vulnerability disclosure workflow | OPEN | Owner/legal approval |
| SIR-10 | Review cadence and independent security assessment scope | OPEN | Release governance and capacity/budget approval |

## 8. Canonical ownership

- TDOC-01: platform threat boundaries, incident architecture and cross-module security requirements.
- TDOC-02: audit/risk/incident logical data model and integrity requirements.
- TDOC-03: identity, authorization, security events and sensitive-action controls.
- TDOC-10: storage/object security, restricted evidence storage and object lifecycle.
- TDOC-11: Owner dashboard incident projection, role-scoped operations and evidence references.
- TDOC-12: API and webhook security controls.
- TDOC-13: security testing, severity/release blockers and evidence requirements.
- TDOC-14: deployment, secret/configuration operations, monitoring, recovery and incident runbooks.

## 9. Status

All initial risk work items and operational decisions remain OPEN. This artifact does not establish measured risk scores, certify security, approve a provider, assign named personnel or authorize implementation/production deployment.

**END — SECURITY RISK & INCIDENT READINESS REGISTER DRAFT 0.1**
