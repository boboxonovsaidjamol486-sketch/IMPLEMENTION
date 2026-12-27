# M1 Privacy & Security Clause-Level Traceability Audit

**Project:** WHAT IF LAB  
**Branch:** `docs/ar-01-schema-union`  
**Status:** Working audit — OPEN; not an approval or implementation authorization  
**Audit date:** 2026-12-21  
**Scope:** Semantic verification of all 38 tracked source open-issue IDs (PRIV-01–PRIV-20 and SEC-01–SEC-18), with exact canonical destination mapping and documented gaps. All 38 issues are currently PARTIAL/OPEN. This audit does not claim exhaustive paragraph-by-paragraph reconciliation of every preserved source document; that broader source-clause pass remains OPEN.

## 1. Audit method and status definitions

The preserved historical source drafts were fetched from the working branch and compared against the current canonical TDOC drafts. A destination is not considered complete merely because it cites the source or repeats a broad principle.

- **FULL:** the required behavior/control is materially specified in the canonical destination, with no material gap identified in this focused pass.
- **PARTIAL:** a related principle or fragment exists, but one or more required operational details, ownership fields, lifecycle steps or evidence requirements are missing.
- **GAP:** no sufficiently specific canonical requirement or artifact was located in the inspected destination.
- **NOT APPLICABLE:** only where a documented reason establishes that a source clause does not apply. No clause in this audit was assigned this status.

The source drafts remain preserved and authoritative as reconciliation inputs. All canonical destinations remain Drafts and are not approved for implementation. Legal interpretations, provider selections, numeric retention periods, security configuration values and operational owners are not invented by this audit.

## 2. Source and destination revisions inspected

| Document | Path | Blob SHA inspected |
|---|---|---|
| Historical privacy source | `docs/TECHNICAL_DOCUMENTATION/10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md` | `d5d14011271df2a3b02c43a4a260959d70421ad6` |
| Historical security source | `docs/TECHNICAL_DOCUMENTATION/11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md` | `41d76ad0f71b699dc4d418dd2600dc25807a04ce` |
| TDOC-01 | `docs/TECHNICAL_DOCUMENTATION/01_TECHNICAL_ARCHITECTURE_SPECIFICATION.md` | `66752c3f480e17d6b822d9609661564cf37cf29e` |
| TDOC-02 | `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` | `edfa4cab2de30398d7791d12cab0e30df6d71a2d` |
| TDOC-03 | `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md` | `617bab7af9c12ea141624d0057e78930f70fdae0` |
| Canonical TDOC-10 | `docs/TECHNICAL_DOCUMENTATION/10_STORAGE_MEDIA_SECURITY_SPECIFICATION.md` | `51c7d84c070eb927ab212c8c90bf702c4a1a8abf` |
| TDOC-12 | `docs/TECHNICAL_DOCUMENTATION/12_API_INTEGRATION_SPECIFICATION.md` | `3a2a54844e911343f3112017ad061d4ca23f1f30` |
| TDOC-13 | `docs/TECHNICAL_DOCUMENTATION/13_TESTING_ACCEPTANCE_SPECIFICATION.md` | `ec1ea297f9e33aeacb4e446486cef1c668f28aa3` |
| TDOC-14 | `docs/TECHNICAL_DOCUMENTATION/14_DEPLOYMENT_BACKUP_RECOVERY_SPECIFICATION.md` | `d42dcdff05d0b8ebe0ac13444ebe0403aded7477` |

## 3. Privacy traceability

| Source clause | Required source substance | Canonical destination(s) inspected | Status | Evidence and precise gap / follow-up |
|---|---|---|---|---|
| Privacy source §8.1–8.2 | Separate consent purposes; consent UI/manager; optional consent not pre-enabled where explicit consent is required; rejecting optional consent must not disable essential service functions. | TDOC-01 §12.3; TDOC-03 §§19.2, 20; TDOC-09 (notification preferences); TDOC-12 §14 | PARTIAL | Privacy principles and notification/authorization boundaries are distributed, but the inspected canonical set does not define a single consent-purpose catalogue or complete consent-manager behavior and ownership. Add a cross-domain consent contract; do not conflate notification preferences with legal consent. |
| Privacy source §8.3 | Consent evidence fields: subject/account, purpose/category, policy/notice version, state/action, timestamp and sufficient provenance; minimize evidence. | TDOC-02 §§13–14; TDOC-03 §§19.4, 20 | PARTIAL | Added a proposed logical consent-purpose catalogue, append-only choice events, separate policy acknowledgements, UTC timestamps, notice versions, minimal evidence references and access/integrity rules. Physical schema, final enums, jurisdiction fields, retention and implementation tests remain open. |
| Privacy source §8.4–8.5 | Withdrawal propagation to future processing and processors where required; prevent admin re-enablement; policy versioning and renewed acceptance rules. | TDOC-03 §19.4; TDOC-02 §§13–14; TDOC-09 §§8, 14; TDOC-12 §§10, 14, 17 | PARTIAL | TDOC-03 §19.4 now requires user-initiated withdrawal, no staff re-enablement, idempotent downstream suppression/update tasks, sanitized outcomes and material-version-change handling. Provider propagation timeframe, processor-specific contracts, exact workflow states and tests remain open. Legal exceptions remain counsel-reviewed. |
| Privacy source §12.1–12.2 | A retention matrix for each data category: purpose, trigger, approved period, exception/legal hold, disposition method and accountable owner. | TDOC-02 §§3, 6–9, 12; TDOC-10 §10; TDOC-14 §§9, 11 | GAP | TDOC-10 §10.4 explicitly says numeric periods are not approved; TDOC-14 §9.7 defers retention to privacy/legal review. No complete category-by-category canonical retention matrix was identified. Create the matrix as a controlled artifact; leave durations OPEN until legal/product/provider review. |
| Privacy source §12.3–12.4 | Preserve the 30-day Basic Discovery History rule and Pro history subject to approved retention; define automated retention execution, observability and failure handling. | TDOC-08 (Search & Recommendations); TDOC-02 §§3, 4; TDOC-09; TDOC-14 | PARTIAL | The source rule is recorded in the historical privacy draft and cross-document routing, but this focused inspection did not establish complete canonical ownership for history expiration, scheduled deletion, retry, deletion proof and monitoring. Verify TDOC-08/09 clauses and add missing acceptance tests. |
| Privacy source §15.1–15.3 | Processor registry with data categories/purposes, region, subprocessors, security posture, DPA status, responsible owner and review evidence. | TDOC-01 §§4, 10; TDOC-10 §11; TDOC-14 §§3, 8; PRIVACY_DATA_RETENTION_REGISTER.md §§2–3 | PARTIAL | The governance register now defines processor ID/legal entity/service, role, data categories/purposes, regions/subprocessors, DPA status, change notice, transfer, security assurance, incident cooperation, deletion/exit capability and review ownership. Actual provider entries, contracts, regions, legal review and accountable role assignments remain OPEN. |
| Privacy source §15.4 | International-transfer inventory and lawful transfer mechanism/safeguards, tied to processor, data categories and destination jurisdiction. | TDOC-01 §10; TDOC-10 §11; TDOC-14 §§3, 9 | GAP | Provider region and transfer review are mentioned, but no canonical transfer register or per-flow assessment record was located. Require jurisdiction-specific legal review before launch; do not select a transfer mechanism in this audit. |
| Privacy source §15.5 | Provider exit plan: data export, deletion confirmation, credential revocation, transition/continuity and evidence. | TDOC-01 §10; TDOC-10 §§11, 15; TDOC-14 §§9, 11 | PARTIAL | Provider independence, deletion and recovery are addressed at principle level, but a provider-by-provider exit checklist and deletion confirmation evidence are not established. Add exit criteria to the processor register and integration acceptance. |

## 4. Security traceability

| Source clause | Required source substance | Canonical destination(s) inspected | Status | Evidence and precise gap / follow-up |
|---|---|---|---|---|
| Security source §5.3 | Per-feature risk register with unique ID, component, threat, asset/data class, pre-control severity, control, residual severity, verification evidence, owner, status and explicit time-bounded acceptance. | TDOC-01 §§3, 12, 18; TDOC-13 §§9, 14–17; TDOC-14 §§13–16; SECURITY_RISK_AND_INCIDENT_READINESS_REGISTER.md | PARTIAL | Created a controlled risk-register template with all required fields and eight initial feature/asset work items. No likelihood/severity scores were invented. Actual feature-level threats, controls, residual risk, evidence, accountable roles and time-bounded acceptance decisions still need to be completed. |
| Security source §11.2 | Required browser headers: CSP, HSTS, frame-ancestors/clickjacking protection, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and secure cookie attributes; test exact values against integrations. | TDOC-01 §§12.5, 14; TDOC-12 §§6, 14; TDOC-14 §§3, 14; SECURITY_CONFIGURATION_REGISTER.md §2 | PARTIAL | TDOC-01 §12.5 now enumerates the required header families and requires Staging validation against Auth/OAuth/email/payment/Cloudflare integrations. The register defines per-header validation evidence. Exact directives, cookie values, HSTS preload/subdomain decision and passing browser evidence remain OPEN. |
| Security source §13.1–13.2 | Secret inventory covering all credential classes; each entry has owner, purpose, storage location, access scope, rotation/revocation and exposure-response plan; server-side protected storage. | TDOC-01 §12.4; TDOC-10 §11; TDOC-14 §§8.1–8.3; SECURITY_CONFIGURATION_REGISTER.md §1 | PARTIAL | TDOC-14 §8.3 now requires a metadata-only inventory with secret ID/class, purpose, environment, owner role, secret-manager reference, access scope, consumers, rotation/revocation and evidence. The register supplies a field template and initial class coverage. Actual secret entries, manager selection, named accountable roles and tested rotation drills remain OPEN. |
| Security source §13.3–13.4 | Rotation/revocation after exposure; encryption/key lifecycle and key separation, recovery and operational verification. | TDOC-01 §12.4; TDOC-10 §11; TDOC-14 §§8.2–8.3, 14–16; SECURITY_CONFIGURATION_REGISTER.md §1 | PARTIAL | Canonical requirements now require environment-specific secrets, audited access/rotation, revocation and exposure response, with metadata-only references. Exact manager, rotation interval, key backup/recovery, break-glass procedure and evidence of a rotation exercise remain OPEN. |
| Security source §17.1–17.2 | Incident lifecycle, severity classification, response authority, containment and escalation. | TDOC-01 §13.4; TDOC-10 §12; TDOC-11 §16.3; TDOC-14 §13.4; SECURITY_RISK_AND_INCIDENT_READINESS_REGISTER.md | PARTIAL | TDOC-01 §13.4 and TDOC-14 §13.4 now specify the response lifecycle, required incident fields, containment/recovery actions and evidence references. TDOC-11 §16.3 clarifies its dashboard status is only a work-management projection. Severity-to-response targets, on-call coverage and named roles remain open. |
| Security source §17.3 | Evidence preservation: provenance, access control, chain of custody, integrity, timestamps and controlled handling. | TDOC-01 §13.4; TDOC-10 §12; TDOC-14 §13.4; SECURITY_RISK_AND_INCIDENT_READINESS_REGISTER.md §5 | PARTIAL | Added restricted evidence requirements: provenance, UTC timestamps, collector/access/export history, integrity references, minimization, sanitization and legal-hold linkage. The actual restricted evidence store, cryptographic integrity mechanism and tested chain-of-custody procedure remain open. |
| Security source §17.4–17.5 | Communications and legal-notification assessment; processor coordination; post-incident review, remediation and closure evidence. | TDOC-01 §13.4; TDOC-11 §16.3; TDOC-14 §13.4; SECURITY_RISK_AND_INCIDENT_READINESS_REGISTER.md §§4, 6–7 | PARTIAL | Canonical docs now require communication/legal-assessment state, affected users/providers/jurisdictions, corrective actions, accountable roles, target dates and closure evidence. Counsel/Owner authority, provider-specific communication workflow, response windows and on-call coverage remain open. |

## 5. Consolidated gap register

| Gap ID | Priority | Required artifact/change | Proposed canonical owner(s) | Blocking condition |
|---|---|---|---|---|
| PRIV-G01 | High | Consent purpose catalogue and consent-manager behavior contract | TDOC-03 / TDOC-09 / TDOC-12 | Before consent-dependent processing is implemented |
| PRIV-G02 | High | Consent record logical schema, versioning and withdrawal history | TDOC-02 / TDOC-03 | Before consent data model or API implementation |
| PRIV-G03 | High | Category-level retention matrix with owner, trigger, disposition and legal review status | Privacy governance; TDOC-02/03/07/08/09/10/14 domain links | Before retention/deletion automation and before production collection without a defined lifecycle |
| PRIV-G04 | High | Processor register and per-flow international transfer assessment | TDOC-01 / TDOC-10 / TDOC-14 | Before selecting/connecting production processors or enabling affected jurisdictions |
| PRIV-G05 | Medium | Provider exit checklist and deletion confirmation evidence | TDOC-01 / TDOC-10 / TDOC-12 / TDOC-14 | Before production provider dependency |
| SEC-G01 | High | Controlled threat/risk register and explicit risk acceptance workflow | TDOC-01 / TDOC-13 | Before G2 approval for features with unresolved threat assessments |
| SEC-G02 | High | Browser security-header baseline and tested deployment configuration | TDOC-01 / TDOC-12 / TDOC-14 | Before production browser deployment |
| SEC-G03 | High | Secret inventory structure with accountable owners and rotation/revocation evidence | TDOC-01 / TDOC-10 / TDOC-14 | Before production secrets are provisioned |
| SEC-G04 | High | Cross-platform incident severity, response ownership and escalation matrix | TDOC-01 / TDOC-11 / TDOC-14 | Before production operations |
| SEC-G05 | High | Incident evidence handling and chain-of-custody procedure | TDOC-01 / TDOC-11 / TDOC-13 / TDOC-14 | Before production operations |
| SEC-G06 | High | Legal/processor incident-notification assessment and post-incident closure workflow | TDOC-10 / TDOC-11 / TDOC-14 | Before production operations; counsel review required |

Priority is a planning assessment for documentation sequencing, not a claim of measured exploitability or legal risk.

## 6. Immediate document follow-up

1. Add a canonical, linked retention-matrix artifact; do not assign numeric durations without approved evidence.
2. Add the consent record and withdrawal contract to TDOC-02/03 and link notification preferences separately in TDOC-09.
3. Add the processor/transfer register requirements to the architecture/integration governance and storage/deployment acceptance paths.
4. Add the risk-register template, browser-header baseline and secret-inventory schema to the canonical security documentation.
5. Add incident evidence and notification decision workflows to the security/operations documentation.
6. Map every source PRIV-01–PRIV-20 and SEC-01–SEC-18 to a canonical owner and evidence record; this audit has not yet completed that issue-by-issue mapping.
7. Re-fetch and re-audit all edited destinations; keep all documents Draft until the Owner review and relevant stage gate.

## 7. Explicit limitations

- This pass is limited to the named high-risk clauses and the destination sections listed in each row.
- It does not certify legal compliance, security, privacy, provider capability or production readiness.
- It does not verify provider contracts, actual infrastructure settings, repository protections, live database policies or runtime behavior.
- It does not assign retention periods, legal bases, age thresholds, incident notification deadlines, threat likelihoods or named operational personnel.
- Historical source documents must not be retired on the basis of this focused pass.
- No production code, database migration, provider integration, infrastructure configuration or deployment was changed.

**Audit conclusion:** the prior register’s semantic-gap warnings are substantiated for consent data modeling, category-level retention, international-transfer evidence, concrete risk-register operation, browser-header configuration, secret inventory ownership and incident evidence handling. Several surrounding principles exist in canonical drafts, but they do not yet amount to end-to-end operational specifications.

## 8. PRIV / SEC open-issue routing register (initial)

The historical source tables contain 20 privacy issues and 18 security issues. The following is an initial routing pass so none are lost during consolidation. **ROUTED — NOT VERIFIED** means a likely canonical owner has been identified, but the issue's complete requirement, evidence and closure criteria have not yet been audited. This is not a claim of resolution.

### 8.1 Privacy issues

| Source ID | Issue | Initial canonical owner(s) | Status |
|---|---|---|---|
| PRIV-01 | Minimum age and age assurance by jurisdiction | TDOC-03 / TDOC-10 / qualified legal review | ROUTED — NOT VERIFIED |
| PRIV-02 | Parental/guardian consent requirements and evidence | TDOC-02 / TDOC-03 / qualified legal review | ROUTED — NOT VERIFIED |
| PRIV-03 | Legal basis for each processing activity | TDOC-01 / TDOC-10 / qualified legal review | ROUTED — NOT VERIFIED |
| PRIV-04 | Account/profile retention duration | TDOC-02 / TDOC-03 / TDOC-14 | ROUTED — NOT VERIFIED |
| PRIV-05 | Security-log retention and access schedule | TDOC-02 / TDOC-03 / TDOC-14 | ROUTED — NOT VERIFIED |
| PRIV-06 | Billing and financial-record retention | TDOC-06 / TDOC-14 / qualified legal-accounting review | ROUTED — NOT VERIFIED |
| PRIV-07 | Support and moderation evidence retention | TDOC-07 / TDOC-11 / TDOC-14 | ROUTED — NOT VERIFIED |
| PRIV-08 | Analytics raw-event retention and anonymization | TDOC-01 / TDOC-11 / TDOC-14 | ROUTED — NOT VERIFIED |
| PRIV-09 | Public contribution treatment after account deletion | TDOC-03 / TDOC-04 / TDOC-05 / TDOC-07 / qualified legal review | ROUTED — NOT VERIFIED |
| PRIV-10 | Profile, Interest Node, Collection and activity defaults | TDOC-03 / TDOC-04 / TDOC-05 / TDOC-08 | ROUTED — NOT VERIFIED |
| PRIV-11 | Export format, categories and expiry | TDOC-03 / TDOC-10 / TDOC-12 | ROUTED — NOT VERIFIED |
| PRIV-12 | Import categories, formats and validation | TDOC-10 / TDOC-12 / TDOC-13 | ROUTED — NOT VERIFIED |
| PRIV-13 | Backup retention, RPO/RTO and deletion reconciliation | TDOC-10 / TDOC-14 | ROUTED — NOT VERIFIED |
| PRIV-14 | Providers, regions, DPAs, subprocessors and transfers | TDOC-01 / TDOC-06 / TDOC-09 / TDOC-10 / TDOC-14 | ROUTED — NOT VERIFIED |
| PRIV-15 | Legal-hold authority, review and release | TDOC-03 / TDOC-07 / TDOC-10 / TDOC-14 / qualified legal review | ROUTED — NOT VERIFIED |
| PRIV-16 | Consent categories and cookie/analytics behavior | TDOC-01 / TDOC-03 / TDOC-09 / TDOC-12 / qualified legal review | ROUTED — NOT VERIFIED |
| PRIV-17 | Data-rights request channel and operational ownership | TDOC-11 / TDOC-12 / TDOC-13 | ROUTED — NOT VERIFIED |
| PRIV-18 | Anonymization method by retained shared-data category | TDOC-02 / TDOC-03 / TDOC-04 / TDOC-05 / TDOC-07 / TDOC-10 | ROUTED — NOT VERIFIED |
| PRIV-19 | Export/deletion race behavior and prioritization | TDOC-03 / TDOC-10 / TDOC-12 / TDOC-13 | ROUTED — NOT VERIFIED |
| PRIV-20 | Retention policy versioning and approval roles | TDOC-03 / TDOC-10 / TDOC-11 | ROUTED — NOT VERIFIED |

### 8.2 Security issues

| Source ID | Issue | Initial canonical owner(s) | Status |
|---|---|---|---|
| SEC-01 | Cloudflare edge features and plan availability | TDOC-01 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-02 | Endpoint rate limits, bursts and lockout policy | TDOC-03 / TDOC-12 / TDOC-13 | ROUTED — NOT VERIFIED |
| SEC-03 | MFA freshness and re-authentication windows | TDOC-03 / TDOC-13 | ROUTED — NOT VERIFIED |
| SEC-04 | Final RLS policy matrix and SQL | TDOC-02 / TDOC-03 / TDOC-13 | ROUTED — NOT VERIFIED |
| SEC-05 | Central authorization pattern and trusted DB context | TDOC-01 / TDOC-02 / TDOC-03 | ROUTED — NOT VERIFIED |
| SEC-06 | CSP and browser security headers | TDOC-01 / TDOC-12 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-07 | Secret manager, key ownership and rotation | TDOC-01 / TDOC-10 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-08 | Audit hash algorithm, serialization and verification | TDOC-02 / TDOC-03 / TDOC-13 | ROUTED — NOT VERIFIED |
| SEC-09 | Security monitoring provider and retention | TDOC-01 / TDOC-11 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-10 | Incident severity targets and on-call coverage | TDOC-01 / TDOC-11 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-11 | SAST/DAST/scanner tools and CI enforcement | TDOC-13 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-12 | Dependency update cadence and exceptions | TDOC-13 / TDOC-14 / CLAUDE_PROJECT_RULES | ROUTED — NOT VERIFIED |
| SEC-13 | Production origin restriction and edge topology | TDOC-01 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-14 | Provider webhook verification and replay windows | TDOC-06 / TDOC-09 / TDOC-12 / TDOC-13 | ROUTED — NOT VERIFIED |
| SEC-15 | Storage malware/content scanning capability | TDOC-10 / TDOC-13 | ROUTED — NOT VERIFIED |
| SEC-16 | Security contact and vulnerability disclosure workflow | TDOC-11 / TDOC-13 | ROUTED — NOT VERIFIED |
| SEC-17 | Security review cadence and independent assessment | TDOC-13 / TDOC-14 | ROUTED — NOT VERIFIED |
| SEC-18 | Security dashboard permissions and incident workflow schema | TDOC-03 / TDOC-11 | ROUTED — NOT VERIFIED |

**Important:** This routing table is not the final issue-by-issue traceability proof. Each ID still needs exact destination-section mapping, acceptance evidence, accountable owner and closure state. Legal-review dependencies remain external. No issue is marked CLOSED.

## 9. Exact canonical section routing for all source open issues

This section sharpens the initial routing in §8 by naming the destination sections present in the current canonical drafts. It is a navigation/ownership map, **not semantic closure**. Every row remains **ROUTED — NOT VERIFIED** until the destination text is checked against the full source issue, the required evidence is defined and the relevant acceptance criteria pass.

### 9.1 Privacy — exact destination sections

| Source ID | Canonical destination section(s) | Status / verification still required |
|---|---|---|
| PRIV-01 | TDOC-03 §§2, 4–5, 19; TDOC-07 §16; TDOC-10 §§1–2 | ROUTED — NOT VERIFIED. Jurisdiction-specific age/assurance policy and launch legal review are not established by these general sections. |
| PRIV-02 | TDOC-02 §§3.1–3.2, 7; TDOC-03 §§5, 19; TDOC-07 §16 | ROUTED — NOT VERIFIED. Guardian authority, evidence schema, consent lifecycle and jurisdiction-specific conditions need explicit requirements. |
| PRIV-03 | TDOC-01 §12.3; TDOC-02 §§6–7; TDOC-10 §§2, 4, 10; TDOC-11 §17 | ROUTED — NOT VERIFIED. Build a processing-activity register that maps purpose, data, legal basis and owner; legal basis needs counsel review. |
| PRIV-04 | TDOC-02 §§3, 6, 8–9; TDOC-03 §18; TDOC-10 §10; TDOC-14 §§9, 11 | ROUTED — NOT VERIFIED. Account/profile retention durations, triggers and deletion evidence remain unresolved. |
| PRIV-05 | TDOC-02 §§3.4, 7, 12.3; TDOC-03 §16; TDOC-11 §17; TDOC-14 §§9, 13 | ROUTED — NOT VERIFIED. Security-log purpose, access, retention, deletion and legal-hold rules require a controlled schedule. |
| PRIV-06 | TDOC-06 §§7, 14, 16–19; TDOC-14 §§9, 11 | ROUTED — NOT VERIFIED. Accounting/tax retention and provider-specific records need legal/accounting approval. |
| PRIV-07 | TDOC-07 §§11, 14, 16, 19; TDOC-11 §§6, 11, 17; TDOC-14 §§9, 13 | ROUTED — NOT VERIFIED. Support/moderation evidence categories, holds, access and expiry need an approved matrix. |
| PRIV-08 | TDOC-01 §§12–13, 15; TDOC-11 §§3, 13, 17; TDOC-14 §§9–10 | ROUTED — NOT VERIFIED. Analytics event inventory, aggregation/anonymization threshold and raw-event expiry are not approved. |
| PRIV-09 | TDOC-03 §§18–20; TDOC-04/05 content lifecycle and provenance clauses; TDOC-07 §§5–6, 16; TDOC-10 §10 | ROUTED — NOT VERIFIED. Per-content-type treatment, attribution, tombstones and shared-data impact require product/legal review. |
| PRIV-10 | TDOC-03 §§3–5, 19; TDOC-04 profile/content visibility; TDOC-05 graph/privacy; TDOC-08 §§3, 11, 15 | ROUTED — NOT VERIFIED. Exact default visibility and privacy controls need a consistent cross-domain matrix. |
| PRIV-11 | TDOC-03 §§18–20; TDOC-10 §9; TDOC-12 §§13–14; TDOC-14 §11 | ROUTED — NOT VERIFIED. Export categories, format, authorization, expiry, download audit and user-facing delivery need acceptance tests. |
| PRIV-12 | TDOC-10 §§6, 9; TDOC-12 §§6, 13; TDOC-13 §§7.6, 8 | ROUTED — NOT VERIFIED. Supported import types, malware/content validation, isolation, ownership and failure cleanup need explicit product scope. |
| PRIV-13 | TDOC-10 §§10, 12, 15; TDOC-14 §§9–12 | ROUTED — NOT VERIFIED. Backup expiry, restore reconciliation, RPO/RTO and deleted-record handling need approved targets and restore evidence. |
| PRIV-14 | TDOC-01 §§4, 10; TDOC-06 §6; TDOC-09 §13; TDOC-10 §11; TDOC-14 §§3, 8 | ROUTED — NOT VERIFIED. A current processor/subprocessor/region/DPA/transfer register and legal review remain required. |
| PRIV-15 | TDOC-03 §§18–19; TDOC-07 §§11–13, 16; TDOC-10 §§10, 12; TDOC-14 §§9, 11 | ROUTED — NOT VERIFIED. Authority, scope, review cadence, access and release evidence for legal holds remain open. |
| PRIV-16 | TDOC-01 §12.3; TDOC-03 §§19–20; TDOC-09 §§7–8, 14; TDOC-12 §14 | ROUTED — NOT VERIFIED. Cookie/analytics categories, consent choices and jurisdiction-specific behavior require legal/product decision and tests. |
| PRIV-17 | TDOC-11 §11; TDOC-12 §§13–14; TDOC-13 §§7, 15–16 | ROUTED — NOT VERIFIED. User-facing intake, identity verification, assignment, deadlines and completion evidence need a workflow contract. |
| PRIV-18 | TDOC-02 §§4.1–4.4, 6–7; TDOC-03 §§18–19; TDOC-04/05 content and graph lifecycle; TDOC-07 §16; TDOC-10 §10 | ROUTED — NOT VERIFIED. Re-identification risk and per-category transformations require data mapping and review; no universal anonymization method is assumed. |
| PRIV-19 | TDOC-03 §18; TDOC-10 §§9–10, 14–15; TDOC-12 §§10, 13, 17; TDOC-13 §§8, 15 | ROUTED — NOT VERIFIED. Define precedence, idempotency, concurrency, cancellation and restore behavior with race-condition tests. |
| PRIV-20 | TDOC-03 §§11–13, 16; TDOC-10 §§2, 10; TDOC-11 §§12, 17 | ROUTED — NOT VERIFIED. Policy version, approver permissions, effective date, user acceptance and audit history require governance design. |

### 9.2 Security — exact destination sections

| Source ID | Canonical destination section(s) | Status / verification still required |
|---|---|---|
| SEC-01 | TDOC-01 §§3–4, 10, 14; TDOC-14 §§3, 5, 14 | ROUTED — NOT VERIFIED. Validate selected Cloudflare product/plan capabilities, trusted-origin design and operational limits against current provider documentation. |
| SEC-02 | TDOC-03 §§5, 7, 19; TDOC-12 §11; TDOC-13 §§6, 9 | ROUTED — NOT VERIFIED. Per-endpoint limits, burst behavior, lockout and false-positive recovery require threat/load testing and Owner decision. |
| SEC-03 | TDOC-03 §§8, 14; TDOC-13 §§6, 9 | ROUTED — NOT VERIFIED. MFA freshness/re-authentication windows and factor recovery need explicit risk-based policy and tests. |
| SEC-04 | TDOC-02 §7; TDOC-03 §15; TDOC-13 §6.3 | ROUTED — NOT VERIFIED. Final table/action/role RLS matrix and executable policy tests are not yet established. |
| SEC-05 | TDOC-01 §§5, 7; TDOC-02 §§2–3, 7; TDOC-03 §§13–15 | ROUTED — NOT VERIFIED. Trusted context propagation, service-role boundary and central authorization pattern need a reviewed implementation design. |
| SEC-06 | TDOC-01 §12; TDOC-12 §14; TDOC-14 §14 | ROUTED — NOT VERIFIED. Exact CSP/header values and integration-safe browser configuration need implementation and browser-level verification. |
| SEC-07 | TDOC-01 §12.4; TDOC-10 §11; TDOC-14 §8, 14 | ROUTED — NOT VERIFIED. Secret manager, per-secret owner, access scope, rotation/revocation and exposure drill remain open. |
| SEC-08 | TDOC-02 §§3.4, 7; TDOC-03 §16; TDOC-11 §17; TDOC-13 §§6, 9, 13 | ROUTED — NOT VERIFIED. Hash algorithm, canonical serialization, key management, verification and tamper-test evidence require explicit design. |
| SEC-09 | TDOC-01 §13; TDOC-11 §§16–17; TDOC-14 §§10, 13 | ROUTED — NOT VERIFIED. Monitoring provider, alert taxonomy, retention, access and operational ownership are not selected/approved. |
| SEC-10 | TDOC-01 §13.4; TDOC-11 §16.3; TDOC-14 §13.4 | ROUTED — NOT VERIFIED. Severity-to-response targets, escalation path and on-call coverage need Owner-approved operational policy. |
| SEC-11 | TDOC-13 §§4, 9, 13–15; TDOC-14 §§4–5 | ROUTED — NOT VERIFIED. Scanner selection, thresholds, CI failure behavior, exceptions and evidence retention remain open. |
| SEC-12 | TDOC-13 §§4, 9, 14; TDOC-14 §§4–5; CLAUDE_PROJECT_RULES | ROUTED — NOT VERIFIED. Update cadence, vulnerability SLA, exception authority and dependency provenance need explicit operational policy. |
| SEC-13 | TDOC-01 §§3.3, 4, 14; TDOC-14 §§3, 5, 14 | ROUTED — NOT VERIFIED. Origin restriction, proxy trust, direct-origin denial and edge bypass tests need final deployment design. |
| SEC-14 | TDOC-06 §§6.3–6.4; TDOC-09 §13.3; TDOC-12 §12; TDOC-13 §8 | ROUTED — NOT VERIFIED. Provider-specific signature verification, replay window, idempotency and negative tests must follow provider selection. |
| SEC-15 | TDOC-10 §§6.3, 6.4, 12; TDOC-13 §§7.6, 9 | ROUTED — NOT VERIFIED. Provider capability, quarantine/failure policy and whether scanning is required for the approved MVP media scope need decision. |
| SEC-16 | TDOC-11 §§16–17, 19; TDOC-13 §§9, 14, 17 | ROUTED — NOT VERIFIED. Public security contact, disclosure intake, response ownership and safe reporting channel need Owner/legal approval. |
| SEC-17 | TDOC-13 §§9, 15–17; TDOC-14 §§12–15 | ROUTED — NOT VERIFIED. Review cadence, independent assessment scope, trigger criteria and budget/approval remain open. |
| SEC-18 | TDOC-03 §§10–13, 16; TDOC-11 §§16–17, 19 | ROUTED — NOT VERIFIED. Dashboard permission matrix, incident schema, audit linkage and sensitive-action safeguards need explicit acceptance tests. |

## 10. Next verification pass

The next pass should close traceability at the clause level rather than merely expand routing:

1. For each source ID, inspect the full source clause and each named canonical destination section.
2. Quote or paraphrase the exact destination evidence in a compact matrix and classify FULL / PARTIAL / GAP.
3. For PARTIAL/GAP items, create an explicit destination change proposal or identify the exact existing open-decision row that blocks closure.
4. Attach acceptance evidence/test identifiers and an accountable role; do not invent a person's name.
5. Re-fetch every changed file, verify blob SHA and content, and update the reconciliation register.
6. Keep source drafts preserved until the full mapping and Owner retirement review are complete.

No issue in §8–9 is marked CLOSED by this routing pass.

## 11. Canonical amendments made after the initial audit

Two canonical Drafts were amended to close part of the consent-model gap:

- **TDOC-02** now includes §13 (proposed consent-purpose catalogue, append-only choice events, separate policy acknowledgements, integrity/access requirements) and §14 (cross-domain retention-register contract). New blob SHA: `4e12cc24e5e01ec9ad01b4d0b960980405d53202`.
- **TDOC-03** now includes §19.4 (consent and policy-acceptance contract, withdrawal, downstream idempotent suppression/update, role boundaries and cross-document responsibilities). New blob SHA: `0c7ecabe782ac059345deb580df22cb6909a3617`.

The focused audit rows for consent evidence and withdrawal were updated from GAP / earlier PARTIAL to reflect the new content. Both remain PARTIAL because the physical schema, final purpose catalogue, jurisdiction/legal decisions, processor-specific contracts, retention approval and executable acceptance evidence are not complete. No retention duration or legal basis was selected.

The new TDOC-02 §14 makes explicit that a consolidated retention-register artifact and its accountable owner/location must be confirmed before G2. This resolves the earlier ambiguity in routing: domain TDOCs own their data definitions, TDOC-10 owns storage-object enforcement, TDOC-14 owns backup/restore reconciliation, and TDOC-03 owns account-state and request authorization; no existing canonical TDOC is silently assumed to own every cross-domain privacy decision.

## 12. Security risk and incident readiness amendments

Created and verified `docs/TECHNICAL_READINESS/SECURITY_RISK_AND_INCIDENT_READINESS_REGISTER.md` (Draft 0.1; 9 sections). It provides a source-aligned risk record template, eight initial risk-assessment work items, a security incident record contract, evidence handling register, initial response checklist and ten open operational decisions. Initial risk work items remain OPEN and are not scored.

Canonical incident requirements were strengthened:
- TDOC-01 §13.4 now specifies incident record fields and restricted evidence/provenance controls. New blob SHA: `76dc49226d30b0b03a5422c87169d8398d724115`.
- TDOC-11 §16.3 now distinguishes dashboard work-management status from the platform-wide security incident lifecycle. New blob SHA: `f46eb6a07a55721c204de86426a5ef12ff8e128b`.
- TDOC-14 §13.4 now specifies operational response steps, evidence handling, audit, Owner escalation and legal-notification assessment. New blob SHA: `ac7ed4b31a14dae46cc58771c17db6c9d0ceb04b`.

The audit statuses for the risk-register and incident-response clauses were updated to PARTIAL. The source requirements are better represented, but no feature risk has been fully assessed, no operational response target or on-call assignment has been approved, and no restricted evidence system or chain-of-custody exercise has been implemented or tested.

## 13. Browser-header and secret-inventory amendments

Created and verified `docs/TECHNICAL_READINESS/SECURITY_CONFIGURATION_REGISTER.md` (Draft 0.1). It defines a metadata-only secret inventory, initial secret-class coverage, browser security-header validation matrix and nine open configuration decisions.

Canonical amendments:
- TDOC-01 §12.5 now requires the browser security-header families and Staging validation against Auth/OAuth/email/payment/Cloudflare flows. Verified blob SHA: `84e896a57869f5273043c6e97c852ca3c33a2e55`.
- TDOC-14 §8.3 now requires a metadata-only secret inventory with owner role, purpose, environment, secret-manager reference, access scope, consumers, rotation/revocation and verification metadata. Verified blob SHA: `b5986efd801c221e2c658886567f6b582997087e`.

SEC-06, SEC-07 and related secret lifecycle clauses remain PARTIAL. Exact CSP/HSTS/cookie values, secret manager, rotation intervals, key ownership/recovery and break-glass procedures are not selected; no production secrets or browser configuration were changed.

## 14. Security/privacy acceptance-test coverage added

TDOC-13 §9.5 and §16 were expanded to require future-phase tests for:
- consent purpose/version, refusal, withdrawal, staff restrictions, stale/duplicate updates and downstream processor failure;
- retention-register completeness, legal-hold scope, deletion propagation and backup tombstone reconciliation;
- CSP/security headers, HSTS, cookie attributes, Auth/OAuth/email/payment integration compatibility and private-cache isolation;
- secret scanning, environment separation, rotation/revocation and restricted incident-evidence access/provenance.

Verified TDOC-13 blob SHA: `1744868dea63502aa597ffa3cfaf2c19da7ff5be`.

These are test requirements, not test results. No automated suite, CI scan, browser configuration, provider integration or restore exercise was executed. Exact tools and configuration values remain open.

## 15. Critical/High security release-blocker consistency correction

A cross-document inconsistency was identified: the earlier canonical wording allowed a documented risk-acceptance exception for Critical/High security issues, while the preserved security source states that Critical and High risks cannot be waived to ship a release.

Corrected:
- TDOC-01 §13.4 now states Critical and High security issues block release and can only be reclassified with documented evidence that the original assessment was incorrect or material conditions changed. Verified blob SHA: `a58819c05f140fda356a267a43f4b9f871d1dbd9`.
- TDOC-13 §9.3 now states Critical/High issues cannot be waived through risk acceptance; Medium/Low acceptance remains subject to approved governance and cannot override legal/provider requirements. Verified blob SHA: `1685e9391c82ed03db1738572c106c509922c2a8`.

This is a consistency correction to align canonical drafts with the preserved security source, not a new severity score or risk acceptance. Both documents remain Draft/not approved.

## 16. Processor and international-transfer register refinement

The privacy governance register now includes §2.1 with the required processor/subprocessor record fields: provider/legal entity, processing role, data categories/purposes, regions, DPA/contract status, subprocessor change notices, transfer safeguards, security assurance, incident cooperation, deletion/exit capability and review evidence.

Verified register blob SHA: `368daf4d70296d3c3b9a020e5f84c47945937900`.

This improves the PRIV-14 traceability contract, but it does not approve any processor, DPA, region, transfer mechanism or provider capability. All actual provider entries and legal reviews remain OPEN.

## 17. Issue-routing coverage summary

The initial source open-issue routing pass now covers all 38 source IDs:
- PRIV-01 through PRIV-20: 20/20 mapped to proposed canonical destination sections.
- SEC-01 through SEC-18: 18/18 mapped to proposed canonical destination sections.

**Routing coverage: 38/38. Closure: 0/38.** All issue rows remain ROUTED — NOT VERIFIED. The mapping preserves source IDs and identifies destination sections, but does not establish that every requirement is fully implemented, legally resolved, tested or approved. The next audit pass must verify each issue's full source text, destination evidence, acceptance criteria, accountable role and closure state. Do not retire either historical source draft.


## 18. Semantic verification pass 1 — PRIV-01 to PRIV-03

**Method:** Re-fetched the current historical privacy source and current canonical destinations from `docs/ar-01-schema-union`. Compared the full relevant source clauses against the destination text, not merely the routing labels. This pass is documentation-level semantic verification only; it does not establish legal approval, implementation or test evidence.

| Issue | Source requirement checked | Current destination evidence | Semantic status | Remaining gap / closure evidence |
|---|---|---|---|---|
| PRIV-01 — Minimum age and age assurance by jurisdiction | Historical privacy source §7.1–7.4: jurisdiction-by-jurisdiction legal assessment; minimum age and assurance method; applicable child-data rules; no age bypass or falsification; least-intrusive assurance; minimize and restrict evidence; minor-safety defaults; jurisdiction launch gate. | TDOC-03 §2.2 separates authentication, verification and account eligibility; TDOC-03 §3.2 rejects client-supplied trusted verification claims. Historical-source requirements are preserved in the source and routed to TDOC-03/TDOC-10. TDOC-10 §1.2 assigns account lifecycle to TDOC-03 and storage-object handling to TDOC-10; its §§2 and 4 establish classification and private/restricted access principles. | **PARTIAL** | The exact jurisdiction launch checklist, approved minimum-age rule, age-assurance decision, evidence schema and operational denial/appeal behavior are not yet consolidated into canonical requirements. Qualified legal review and jurisdiction-specific approval records are absent. Keep registration/launch in a jurisdiction blocked until these are documented; do not invent a universal age threshold. |
| PRIV-02 — Parental/guardian consent requirements and evidence | Historical privacy source §7.1 and §8.3–8.5: determine when guardian consent is required; record the relevant subject/authority, purpose, notice/policy version, action/state, timestamp and minimal evidence; define withdrawal and version-change behavior. | TDOC-03 §2.2 separates account eligibility from authentication; TDOC-03 §§3.1–3.2 establishes trusted identity and prohibits client-supplied verification claims. TDOC-02 §§13–14 define proposed consent events, policy acknowledgements and a retention-register contract. The privacy governance register §2 includes legal basis, consent requirement, evidence, accountable role and policy-version fields. | **PARTIAL** | No canonical guardian-authority model, guardian identity/relationship verification, evidence-minimization contract, guardian withdrawal/revocation workflow or jurisdiction-specific consent decision is established. The proposed consent model is not a guardian-consent model. Add these only after legal/product review; do not collect identity documents by default. |
| PRIV-03 — Legal basis for each processing activity | Historical privacy source §§3.1, 5.1–5.3 and 7: map each purpose and data category to an applicable legal basis, consent requirement where relevant, recipients/processors, region, retention and lifecycle; version material changes before deployment. | Privacy governance register §§1–3 defines activity-level purpose, data category, data subjects, canonical owner, systems, processor/recipient, jurisdiction, legal basis, consent requirement, retention, disposition, propagation, verification and policy version. It explicitly requires a row before production processing and prohibits inferring legal basis. TDOC-01 §2.3 separates primary data authorities and derived projections. | **PARTIAL** | The register is a draft template with an initial purpose inventory, not a completed processing-activity record. All legal-basis fields remain OPEN; actual data-element/system mapping, target-jurisdiction assessment, processor/recipient entries and approval evidence are incomplete. No processing activity can be marked legally approved from the existence of the template. |

### 18.1 Revisions inspected

| Artifact | Current branch blob SHA |
|---|---|
| Historical privacy source | `d5d14011271df2a3b02c43a4a260959d70421ad6` |
| TDOC-03 Authentication & Authorization | `0c7ecabe782ac059345deb580df22cb6909a3617` |
| TDOC-10 Storage & Media Security | `51c7d84c070eb927ab212c8c90bf702c4a1a8abf` |
| TDOC-01 Technical Architecture | `a58819c05f140fda356a267a43f4b9f871d1dbd9` |
| Privacy Processing & Data Retention Register | `368daf4d70296d3c3b9a020e5f84c47945937900` |

**Pass 1 result:** 3 issues semantically inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. The existing routing rows in §§8–9 remain routing metadata and are not silently upgraded to closure. Further source-to-destination verification is required for PRIV-04–PRIV-20 and SEC-01–SEC-18.


## 19. Semantic verification pass 2 — PRIV-04 to PRIV-06

**Method:** Re-fetched the preserved privacy source and current branch versions of TDOC-02, TDOC-03, TDOC-06, TDOC-14 and the Privacy Processing & Data Retention Register. Compared the source retention requirements with the actual category-level destination contracts. The new register profiles are design/traceability improvements, not approved retention schedules.

| Issue | Source requirement checked | Current destination evidence | Semantic status | Remaining gap / closure evidence |
|---|---|---|---|---|
| PRIV-04 — Account/profile retention duration | Privacy source §§4.3, 5.1–5.2 and 12.1–12.2: identify account/profile data fields and purpose; define trigger, approved duration/review criterion, exception/hold, deletion/anonymization, owner and verification; coordinate account deletion and lawful retained records. | TDOC-02 §14 defines a cross-domain retention-register contract, including category, purpose, systems, trigger, approved duration/reviewer, exception, disposition, propagation and evidence. TDOC-02 §12.1 defines proposed profile lifecycle timestamps. TDOC-03 §4 defines account status and §18 defines the account-deletion lifecycle; TDOC-03 §18.2 defines the 30-day cancellation interval, which is not a post-deletion retention period. The Privacy Register §3.1 now defines a field-level Account/Profile lifecycle profile and explicitly leaves durations and legal basis OPEN. | **PARTIAL** | No approved field-by-field account/profile inventory or post-deletion retention duration exists. The 30-day cancellation period must not be misused as a retention duration. Legal basis, exact trigger per field, justified retained subsets, legal-hold scope, Auth/provider deletion behavior, named accountable role and tested propagation remain unresolved. |
| PRIV-05 — Security-log retention and access schedule | Privacy source §§4.3, 5.1 and 12.1–12.2: classify authentication/security metadata and audit records; define separate retention triggers/durations, access restrictions, lawful exceptions, disposition and verification. | TDOC-02 §§3.4 and 14 require append-only/tamper-evident audit records, exclusion of secrets/unnecessary personal data and a category-level retention contract. TDOC-03 §§2–3 and §9 define security boundaries and session metadata minimization. TDOC-14 §2 and its backup/recovery requirements establish protected operational handling. Privacy Register §3.1 now distinguishes operational security logs from the global append-only audit stream and adds access, propagation and verification requirements. | **PARTIAL** | No approved duration/class schedule distinguishes operational logs, security events, incident evidence and immutable audit records. Exact event fields, legal basis, provider/region, legal-hold authority/review, access-review cadence, integrity/key verification and named operational owners remain OPEN. Do not apply one blanket duration to all security records. |
| PRIV-06 — Billing and financial-record retention | Privacy source §§4.3, 5.1–5.2 and 12.1–12.2: identify financial data, purpose and classification; define transaction/accounting trigger, legally approved duration, restricted access, lawful retention after account deletion, disposition, processor/backup propagation and evidence. | TDOC-02 §4.6 identifies billing entities and explicitly defers detailed schema/accounting requirements; §14 defines the cross-domain retention contract. TDOC-06 §§7–8 specify payment/refund records, transaction timestamps, receipt/invoice references, refund calculations and reconciliation; §2.2/§6.2 leave provider/legal eligibility and accounting review open. Privacy Register §3.1 now defines financial record categories, restricted access, account-deletion exception handling, provider propagation and verification. | **PARTIAL** | No jurisdiction-specific statutory/accounting retention periods or approved legal basis have been entered. Provider, invoice/tax fields, dispute/chargeback windows, required post-deletion identity linkage, processor region, deletion confirmation and named legal/accounting reviewer remain OPEN. Do not infer a statutory duration or retain all account data merely because a financial transaction exists. |

### 19.1 Revisions inspected

| Artifact | Current branch blob SHA |
|---|---|
| Historical privacy source | `d5d14011271df2a3b02c43a4a260959d70421ad6` |
| TDOC-02 Database Schema | `4e12cc24e5e01ec9ad01b4d0b960980405d53202` |
| TDOC-03 Authentication & Authorization | `0c7ecabe782ac059345deb580df22cb6909a3617` |
| TDOC-06 Billing & Entitlements | `45ebd7edbecf7f01b59878d3bd07033120b2ff3f` |
| TDOC-14 Deployment, Backup & Recovery | `b5986efd801c221e2c658886567f6b582997087e` |
| Privacy Processing & Data Retention Register | `ad0854994ae3a0775e706e5c39ee37191d7bcc7a` |

**Pass 2 result:** 3 issues semantically inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. No numeric retention period or legal interpretation was added. The existing routing rows remain routing metadata; issue closure requires approved category entries and the relevant implementation/test/legal evidence. Continue with PRIV-07–PRIV-09.


## 20. Semantic verification pass 3 — PRIV-07 to PRIV-09

**Method:** Re-fetched the preserved privacy source and the current canonical destinations on `docs/ar-01-schema-union`. Compared the source issue definitions and retention/public-contribution clauses with the actual destination requirements. This is documentation-level semantic verification, not legal approval, implementation verification or test execution.

| Issue | Source requirement reviewed | Canonical destination evidence inspected | Status | Precise gap and required follow-up |
|---|---|---|---|---|
| PRIV-07 — Support ticket and moderation evidence retention | Privacy source §§5.2, 12.2 and the PRIV-07 open-issue row: support tickets, correspondence, reports, moderation cases/evidence, appeals and scoped legal/dispute obligations require purpose, classification, retention trigger/duration, access, disposition and lawful-hold handling. | TDOC-07 §§11.1–11.4 define case/report/evidence/decision records, minimum-necessary evidence, need-to-know access, audited access and preserved original decisions. TDOC-07 §16 requires confidentiality, scoped retention dependencies and preservation for active appeals/investigations/holds. TDOC-10 §§9.3–10.4 define private moderation evidence objects, access auditing, deletion propagation and no invented periods. TDOC-11 §§11.1–11.2 define private support tickets, ticket metadata, assignment and workflow. TDOC-11 §§6 and 17 define moderation/support dashboard scope and audit boundaries. The Privacy Register §3.2 now adds separate support/moderation lifecycle profiles. | **PARTIAL** | Canonical drafts establish strong confidentiality and case-workflow principles, but no approved data-element inventory, distinct retention classes/durations for support vs reports/evidence/appeals, dispute/reopen windows, approved hold authority/review cadence, legal bases, provider/region, named accountable roles or expiry/deletion/restore evidence exists. The new profile is a required contract, not an approved schedule. |
| PRIV-08 — Analytics raw-event retention and anonymization threshold | Privacy source §§5.2, 8.1–8.4 and 12.2: distinguish essential processing from optional analytics/cookies; capture and honor consent where required; minimize event data; define raw-event expiry, aggregation/anonymization criteria, downstream withdrawal/deletion propagation and retention of derived metrics. | TDOC-01 §§12–13 establish security/privacy controls and incident/logging boundaries; §15 requires privacy-aware caching and measured performance telemetry. TDOC-11 §§3, 13 and 17 describe Owner/community analytics, reports, exports and administrative safety. TDOC-02 §§13–14 define proposed consent events and cross-domain retention metadata. The privacy source §8.1–8.4 defines separate optional analytics/cookie purposes and withdrawal behavior. The Privacy Register §3.2 now adds raw-event vs derived-metric categories, classification, minimization, consent propagation, re-identification review and verification requirements. | **PARTIAL** | The inspected canonical set does not contain a complete event/property inventory, an approved essential/optional event catalogue, jurisdiction-specific cookie/analytics decision, aggregation/anonymization threshold, raw-event/aggregate retention durations, selected analytics processor/region, legal-basis approvals or executable consent/expiry/propagation evidence. Dashboard metrics do not themselves define the underlying collection or retention contract. |
| PRIV-09 — Public contribution treatment after account deletion by content type | Privacy source §6.3 and §12.2: account deletion must not blindly cascade-delete shared objects; decide by contribution type whether to delete, anonymize, remove attribution, archive/hide or retain under a documented basis; preserve other users' shared-data integrity and align Terms, copyright/licensing, moderation and law. | TDOC-03 §§18–20 define account deletion, request authorization and lifecycle coordination. TDOC-04 §§8–12 define publication/unpublishing, content lifecycle, moderation separation and audit. TDOC-05 §§5, 8.4 and 12 define immutable versions, provenance, user contribution proposals and privacy-safe rendering; §12 requires community contribution credit to be retained in the versioning model. TDOC-07 §§5–6 and 16 define community interaction/moderation dependencies and retention boundaries. TDOC-10 §10 defines object deletion, propagation and legal holds. The Privacy Register §3.2 now adds a per-content-type disposition and attribution profile. | **PARTIAL** | No approved per-content-type treatment matrix exists for TOPIC, CONNECTION, WHAT_IF, suggestions, comments/replies, reactions, source submissions, version contributions and Collections. The current provenance requirement to retain contribution credit has not been reconciled with account-deletion/anonymization choices. Tombstone/identity-linkage schema, attribution notice/consent/licensing policy, shared-object dependency rules, downstream projection cleanup, legal basis and jurisdictional review remain open. No blanket retain-or-delete rule is justified. |

**Pass 3 result:** 3 issues semantically inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. All three new category profiles remain OPEN and do not approve a retention period, legal basis, processor, attribution rule or production workflow. The source drafts remain preserved. No implementation, migration, provider activation or production data processing is authorized.


## 21. Semantic verification pass 4 — PRIV-10 to PRIV-12

**Method:** Re-fetched the preserved privacy source and current canonical authentication, content, search, storage, API and testing drafts. Compared the source requirements with current destination contracts. This is documentation-level semantic verification only; it does not approve user-facing policy, legal treatment, formats, retention periods or implementation.

| Issue | Source requirement reviewed | Canonical destination evidence inspected | Status | Precise gap and required follow-up |
|---|---|---|---|---|
| PRIV-10 — Exact profile, Interest Node, Collection and activity privacy defaults | Privacy source §§6.1–6.2 and PRIV-10: users need clear controls for profile, interests, Collections and activity; defaults must protect sensitive fields, private interests/activity and minors where legally applicable; controls must behave consistently across web, search, notifications and exports and must not bypass authorization/moderation. | TDOC-03 §§3.1–3.2 establishes Auth/profile separation, server-side allowlisting and restricted sensitive fields. TDOC-04 §§2 and 8 distinguishes editorial state from visibility/publication. TDOC-05 §§3 and 12 separates content type, origin, workflow, moderation and visibility. TDOC-08 §§3.2, 10–11 and 15 explicitly keeps private Collections/interests/history out of public search and sets Discovery History/Personal Interest Graph privacy defaults. TDOC-07 governs moderation precedence. TDOC-12 §§5.4 and 14 requires server authorization and RLS. The Privacy Register §3.3 now defines a cross-surface field/resource privacy profile. | **PARTIAL** | TDOC-08 specifies privacy for selected Discovery data, but no approved field-by-field default matrix exists for every profile field, Interest Node, Collection, activity type, creator field and notification/export projection. Minor-specific defaults depend on unresolved launch-jurisdiction legal review. Physical preference schema, user explanations, consistency/invalidation rules and executable cross-surface tests remain open. |
| PRIV-11 — Supported export format, categories and download expiry | Privacy source §§9.1–9.6 and PRIV-11: define portable user-owned data categories; authenticate and verify ownership; apply current visibility/legal restrictions; exclude secrets, other users' data and restricted moderation data; use a documented machine-readable schema/version, integrity check, secure delivery, audit metadata and approved expiry; handle failures and deletion races safely. | TDOC-03 §11.1 defines self-export permissions and §18 governs account-deletion authorization. TDOC-10 §9.1 defines private export artifact metadata, account-bound delivery, integrity, expiry and audit behavior. TDOC-12 §13 routes file/export integration through server-authorized object operations. TDOC-11 §13.3 provides an administrative Export Center with permission-scoped reporting. TDOC-13 §§3–5 and 9.5 establish test/evidence principles. The Privacy Register §3.3 now defines an export-request and temporary-package lifecycle profile. | **PARTIAL** | The final user export categories and field-level inclusion map are not approved. The source only proposes JSON plus a manifest; the final format/schema version is open. Exact download-link lifetime, package expiry, size/concurrency limits, revocation, request prioritization and export-vs-deletion race policy remain open. No executed cross-user exclusion, integrity, expiry, failure/retry or provider-cleanup evidence exists. |
| PRIV-12 — Initial supported import categories and file formats | Privacy source §§10.1–10.5 and PRIV-12: explicitly define supported user-owned import categories and formats; authenticate owner; validate file/type/size/schema/version; perform proportionate safety checks; preview and require confirmation; resolve duplicates/conflicts; reject credentials, security state, other users' data and private moderation/legal records; prevent auto-publication and safely clean temporary artifacts. | TDOC-10 §§5–6 and 9.2 define no ordinary user media uploads, private isolated import artifacts, type/size/schema validation, safety scanning where supported, preview/confirmation and temporary cleanup. TDOC-12 §§6 and 13 establishes runtime validation and secure file/API boundaries. TDOC-04/05 govern editorial review, content identity and provenance; TDOC-07 owns moderation boundaries. TDOC-13 §§3–5 define synthetic test data and test evidence. The Privacy Register §3.3 now defines an import-request and temporary-package lifecycle profile. | **PARTIAL** | No approved initial import-category catalogue, accepted file formats, schema versions, size limits, duplicate/conflict policy or rights/ownership evidence model exists. Scanner/provider capability and failure behavior are not selected. No final API preview/error contract or executable tests prove that import cannot overwrite security state, import another user's data, bypass editorial/moderation or leave temporary artifacts. |

**Pass 4 result:** 3 issues semantically inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. The new profiles remain OPEN. No default visibility matrix, legal interpretation, export format, import format, artifact expiry duration, provider or implementation authorization was invented or approved. The historical source drafts remain preserved.


## 22. Semantic verification pass 5 — PRIV-13 to PRIV-15

**Method:** Re-fetched the preserved privacy source and current backup/recovery, storage, architecture and provider-domain destinations. Compared the source requirements with the current canonical text and governance register. This is documentation-level semantic verification, not provider validation, legal approval or an executed restore/hold test.

| Issue | Source requirement reviewed | Canonical destination evidence inspected | Status | Precise gap and required follow-up |
|---|---|---|---|---|
| PRIV-13 — Backup retention, expiry, RPO/RTO and deletion reconciliation | Privacy source §14 and PRIV-13: define backup types/schedules, storage locations/regions, retention/expiry, encryption/access, restore verification, deletion handling, provider responsibility and backup expiry; prevent deleted/anonymized data from reappearing after restore. | TDOC-14 §§9–12 defines daily database backup as an initial PRD target, PITR if supported, storage/configuration backups, backup access/encryption, monitoring, PRD RPO 24 hours or better and RTO 8 hours or less, quarterly restore testing as an initial target, restore evidence and deletion/consent reconciliation. TDOC-10 §§10.2–10.4 defines object deletion, legal-hold checks, idempotent cleanup and no invented periods. The Privacy Register §3.4 now defines backup lifecycle, classification, restore tombstones and verification. | **PARTIAL** | Backup architecture and measurable targets are documented, but provider/plan capability, PITR enablement, storage backup coverage/region, retention/expiry durations, encryption/key recovery, measured RPO/RTO and executed restore/tombstone evidence are not verified. PRD targets are not proof of actual recoverability. |
| PRIV-14 — Provider list, regions, DPAs, subprocessors and transfer mechanisms | Privacy source §15 and PRIV-14: maintain a provider register with service/purpose, shared data, classification, regions, security/contract terms, DPA, subprocessors, access, incident terms, retention/deletion, backup behavior, transfer mechanism and exit plan; do not send production personal data before required review. | TDOC-01 §§2–4 defines provider adapters and trust boundaries; TDOC-06 §6 leaves payment-provider selection and eligibility review open; TDOC-09 defines provider-neutral email integration and leaves provider selection open; TDOC-10 §11 requires region/subprocessor/terms/transfer/deletion/exit review; TDOC-14 defines provider capability verification. Privacy Register §§2.1 and 3.4 define provider/subprocessor/transfer metadata and lifecycle profiles. | **PARTIAL** | The register schema and planning provider list exist, but actual legal entities, selected services, data categories, regions, subprocessors, DPA/contract status, transfer mechanism/safeguards, support-access locations, backup/deletion capabilities and legal/security approvals are not populated or evidenced. No provider is production-approved by this documentation. |
| PRIV-15 — Legal-hold authority, scope, review and release | Privacy source §§12–14 and PRIV-15: define lawful hold grounds/authority, exact affected records, scoped deletion pause, access restriction, review/release, downstream propagation and reconciliation with user deletion and backups. | TDOC-10 §10.3 requires authorized basis, scope, actor, timestamp, exact affected objects, scoped pause, review/expiry/release, restricted access and audit; §10.2 defines idempotent deletion propagation. TDOC-07 §§11–16 defines case/evidence/appeal dependencies and scoped preservation. TDOC-14 §§11–12 requires hold and deletion reconciliation during recovery. The Privacy Register §3.4 now defines a cross-domain hold lifecycle profile. | **PARTIAL** | The control principles exist, but qualified legal grounds, authorized roles/approval thresholds, review intervals, emergency process, hold schema, conflict handling with deletion requests, provider/backup hold capability, release authority and post-release deletion evidence remain unresolved. No blanket or indefinite hold is authorized. |

**Pass 5 result:** 3 issues semantically inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. The register profiles remain OPEN. No backup retention duration, provider/region, transfer mechanism, legal basis, legal-hold authority or measured recovery result was invented. Historical source drafts remain preserved; no provider activation, production configuration, restore test or implementation was performed.


## 23. Semantic verification pass 6 — PRIV-16 to PRIV-18

**Method:** Re-fetched the preserved privacy source and current canonical consent/schema, authentication, search/personalization, support-dashboard and testing drafts. Compared the issue requirements with current clauses and the new lifecycle profiles. This is documentation-level semantic verification only; no jurisdictional legal determination, public contact channel, operational role appointment or anonymization certification is made.

| Issue | Source requirement reviewed | Canonical destination evidence inspected | Status | Precise gap and required follow-up |
|---|---|---|---|---|
| PRIV-16 — Consent categories and cookie/analytics behavior by jurisdiction | Privacy source §8.1–8.4 and PRIV-16: distinguish essential service/security functions from optional analytics, functional storage and other consent-dependent purposes; separate marketing consent from service communications; record versioned choices and withdrawal; apply jurisdiction-specific rules and prevent optional collection before required consent. | TDOC-02 §13 defines a versioned purpose catalogue, append-only consent-choice events, policy acknowledgements, current-state projection, access controls and unresolved physical schema/legal rules. TDOC-03 §19.4 defines consent/policy acceptance and withdrawal propagation. TDOC-08 §§3–4 and 8 makes history private, allows clearing and personalization-source disablement, and requires privacy-reviewed aggregate search signals. TDOC-11 §13 defines analytics presentation, not the underlying cookie inventory. The Privacy Register §3.5 now adds a purpose/technology inventory, choice model, pre-consent blocking, withdrawal propagation and verification profile. | **PARTIAL** | No approved purpose catalogue, launch-jurisdiction matrix, legal basis per purpose, actual cookie/local-storage/SDK/pixel inventory, provider/region list, cookie lifetimes, consent UI decision, re-prompt/version policy or jurisdiction-reviewed test cases exist. The logical event model is not a configured Consent Manager. |
| PRIV-17 — Data protection request support channel and operational ownership | Privacy source §23 and PRIV-17: identify secure user-facing and non-account-holder intake channels, request categories, identity/representative verification, responsible operational owner, domain execution, escalation, response deadlines and privacy-safe evidence handling. | TDOC-11 §§11.1–11.2 defines support ticket categories, Ticket ID, user reference, status/history and ordinary assignment to Moderator, Content Editor or Owner; it identifies private support tickets. TDOC-03 §§3, 16 and 18 defines identity authority, sensitive permissions and account deletion request authorization. TDOC-02 §14 requires responsible operational role and audit metadata in retention entries. TDOC-13 §§3, 6 and 7 requires support, RLS and cross-user isolation tests. The Privacy Register §3.5 now defines a separate sensitive privacy-request intake/routing profile. | **PARTIAL** | No dedicated Privacy/Data Request intake route or verified public contact channel is selected. No designated privacy-request owner/deputy, non-account-holder/representative verification standard, rights-by-jurisdiction catalogue, response deadline/extension rules, appeal route or domain response contract is approved. Ordinary support ticket assignment does not establish legal privacy-request ownership. |
| PRIV-18 — Exact anonymization method for each retained shared-data category | Privacy source §§13.1–13.4 and PRIV-18: distinguish anonymization from pseudonymization; assess re-identification through auxiliary data; define category-specific transformations for shared content/interactions/Collections and derived copies; preserve referential integrity and minimal audit proof without exposing deleted identity. | TDOC-02 §§13–14 defines consent and retention metadata but no category-level anonymization methods. TDOC-03 defines terminal account identity deletion status. TDOC-04/05 define content lifecycle, immutable versions and provenance; TDOC-07 governs interaction/moderation dependencies; TDOC-08 §§4, 7–8 and 15 protects search history, private interests and recommendation inputs. TDOC-10 defines object deletion/derivative propagation; TDOC-14 requires restore tombstone reconciliation. The Privacy Register §3.5 now adds a category decision matrix and re-identification review requirements. | **PARTIAL** | The source gives sound principles, but no approved per-category method exists for profiles, public authored content, comments/replies, reactions, Collections, search/history/interest graph, analytics, support/moderation, billing, security/audit or derived aggregates. No field-level data map, linkage-key design, risk threshold, method/tool approval, legal review or executed re-identification/downstream validation evidence exists. Replacing a username with a generic label is not sufficient proof of anonymization. |

**Pass 6 result:** 3 issues semantically inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. The new profiles remain OPEN and are governance requirements, not approved consent rules, appointed support ownership or certified anonymization methods. No legal deadline, jurisdiction, public contact address, retention duration, re-identification threshold or production behavior was invented.


## 24. Semantic verification pass 7 — PRIV-19 to PRIV-20

**Method:** Re-fetched the preserved privacy source clauses and current canonical account lifecycle, database retention, API concurrency and testing requirements. Compared the requirements with the current destination contracts and the new governance profiles. This is documentation-level semantic verification only; no concurrency strategy, legal priority rule, policy approver or production behavior is approved by this pass.

| Issue | Source requirement reviewed | Canonical destination evidence inspected | Status | Precise gap and required follow-up |
|---|---|---|---|---|
| PRIV-19 — Export/deletion race behavior and request prioritization | Privacy source §§9.2–9.6, 11.3–11.6 and PRIV-19: authenticate and scope export; keep export private/integrity-checked; support safe retry; coordinate export with deletion confirmation, exact cancellation deadline, worker claims, legal holds and third-party/backup cleanup; do not report completion while required work remains. | TDOC-03 §18 defines secure deletion confirmation, exact 30-day UTC deadline, strict cancellation boundary, idempotent scheduling/cancellation and completion only after required processing. TDOC-10 §9.1 defines private temporary export artifact handling. TDOC-12 §§10.1–10.3 requires idempotency for export/import and deletion scheduling/cancellation, and defines conflict handling for repeated keys. TDOC-13 §§6–9 and 8 defines cross-user isolation, API idempotency/concurrency and export/deletion/restore tests. The Privacy Register §3.6 now adds a seven-scenario arbitration matrix, safe invariants, artifact revocation, priority decision points and deterministic verification. | **PARTIAL** | Existing contracts define idempotency and deletion deadlines but do not specify the complete per-account export/deletion arbitration matrix, snapshot consistency, serialization/locking, behavior for queued/running/ready packages at each deletion state, revocation guarantees, user notification, legal-hold interaction or provider-specific race outcomes. No executed simultaneous-request, crash/retry, stale-link or restore-race evidence exists. |
| PRIV-20 — Retention policy versioning and approval roles | Privacy source §§12.1, 12.4, 18 and PRIV-20: version retention policies; record accountable owner, review/approval authority, effective dates, changes and audit; ensure jobs use approved policy versions; do not retroactively delete records without review/approval. | TDOC-02 §14 requires policy version, approval date, effective date, next review, legal reviewer/status and responsible operational role; it explicitly says the consolidated register owner/location must be confirmed before G2. TDOC-03 defines canonical roles/permissions and audit for privileged actions. TDOC-12 defines versioned API contracts and idempotent jobs. TDOC-13 defines acceptance/evidence requirements. The Privacy Register §3.6 now adds immutable policy versioning, proposed review lifecycle, approval separation, permission mapping, effective-date and change-impact controls. | **PARTIAL** | PDR-01 remains unresolved: no accountable owner and canonical register location have been formally approved. Named domain/legal/privacy/security/finance/operational reviewers, legal entity/authority, exact TDOC-03 permission codes, approval quorum, effective-date/emergency-change rules, review cadence and evidence repository are not established. The proposed lifecycle is not a formally approved state machine; no runtime enforcement or no-draft-execution test exists. |

**Pass 7 result:** 2 issues semantically inspected; 0 FULL; 2 PARTIAL; 0 GAP; 0 CLOSED. The new profiles remain OPEN. No export/deletion arbitration outcome, priority rule, policy approver, legal authority, review interval or production enforcement was invented or approved.


## 25. Security semantic verification pass 1 — SEC-01 to SEC-03

**Method:** Re-fetched the preserved security source and current architecture, deployment, authentication, API and testing drafts. Compared each source open issue with its canonical destination. For SEC-01, checked current public Cloudflare documentation on WAF, Turnstile and plan comparison on 2026-12-21. Public documentation is a planning reference only; it does not prove the project's account entitlement or deployed configuration.

| Issue | Source requirement reviewed | Canonical destination evidence inspected | Status | Precise gap and required follow-up |
|---|---|---|---|---|
| SEC-01 — Exact Cloudflare edge products/features and plan availability | Security source §§3–4, 5 and SEC-01: determine actual edge topology, WAF/rules, DDoS, rate limiting, bot controls, Turnstile, logging/alerts, origin protection and plan/add-on availability. | TDOC-01 §§3–4 defines Cloudflare DNS/CDN and edge-security role, with actual topology/provider capability verification required before production. TDOC-14 §§3.4 and 5 requires origin/proxy configuration verification and prohibits assuming deployed origin protection. Security Configuration Register §6 now defines a capability/plan evidence matrix and pre-approval verification checklist. Current Cloudflare WAF docs state WAF availability across plans but show feature-level differences including managed rules and rate-limit capabilities; Turnstile docs list a Free tier and its widget/hostname/analytics limits; Application Services plan comparison shows plan-dependent bot/rate-limit/Waiting Room features. | **PARTIAL** | The project has not recorded its actual Cloudflare account/zone plan, add-ons, entitlements, quotas, logging/alert retention, support tier, origin configuration or Staging evidence. Public feature pages are not a substitute for checking the authenticated account and current contract. No selected edge configuration or production protection claim is approved. |
| SEC-02 — Numeric rate limits, burst allowances and lockout policy by endpoint | Security source §§4, 6, 8 and SEC-02: define risk-based per-endpoint limits for authentication, verification/recovery, payment, reports, privileged actions and APIs; prevent abuse/account enumeration; define lockout, false-positive recovery, monitoring and approval. | TDOC-01 §7 and application-layer responsibilities require request IDs, validation, rate limits and safe errors. TDOC-03 §§5, 7 and 19 establishes authentication, account security and sensitive-operation boundaries. TDOC-12 §11 requires layered edge/application limits and explicitly leaves thresholds, windows and escalation open for threat/load validation. TDOC-13 §§6, 8 and 9 requires authentication, API and abuse/security tests. Security Configuration Register §7 now defines an endpoint-class matrix, control dimensions, safe-recovery constraints and required evidence. | **PARTIAL** | No numeric per-route thresholds, burst allowances, lockout durations, shared-network/NAT false-positive policy, challenge escalation, recovery/appeal procedure, monitoring threshold or Owner-approved matrix exists. No abuse/load test or account-enumeration evidence validates candidate values. |
| SEC-03 — Exact MFA freshness/re-authentication windows | Security source §§6.3–6.4 and SEC-03: define mandatory MFA by role, sensitive-action step-up, freshness, recovery strength and audit without exposing factors/secrets. | TDOC-03 §§8 and 14 establishes role-based MFA, strong re-authentication for sensitive operations and explicitly leaves action-risk-based freshness open. TDOC-13 §§6.1, 6.4 and 7 requires MFA enrollment/challenge/recovery and privileged-action verification tests. Security Configuration Register §8 now defines action classes, trusted server-side freshness, recovery safeguards and evidence requirements. | **PARTIAL** | No approved action-to-risk freshness matrix, exact windows, accepted factor/fallback policy, provider metadata capability, multi-step re-challenge behavior, recovery proof, named policy owner or executed boundary/concurrent-session tests exists. The canonical source explicitly prohibits inventing a universal timeout. |

**Public provider references checked for SEC-01 (2026-12-21):**
- Cloudflare WAF overview: https://developers.cloudflare.com/waf/
- Cloudflare Turnstile plans: https://developers.cloudflare.com/turnstile/plans/
- Cloudflare Application Services plan comparison: https://www.cloudflare.com/plans/application-services/
- Cloudflare rate-limiting rules: https://developers.cloudflare.com/waf/rate-limiting-rules/

**Pass 1 result:** 3 security issues semantically inspected; 0 FULL; 3 PARTIAL; 0 GAP; 0 CLOSED. The Security Configuration Register §6–8 profiles remain OPEN. No Cloudflare plan, numerical rate limit, lockout duration, MFA freshness window, provider configuration or production security control was invented or approved.


## 26. Security semantic verification — SEC-04 to SEC-08

A second security semantic pass inspected the preserved security source requirements, the current canonical TDOC drafts and the expanded Security Configuration Register. Each issue is assessed against the actual missing design/evidence, not merely the existence of a related principle.

- **SEC-04 — Final RLS policy matrix and SQL: PARTIAL.** Security source §§9.1–9.4 require deny-by-default RLS, protected-table coverage, trusted identity context, ownership/visibility predicates, positive/negative testing and no production table without a reviewed policy matrix. TDOC-02 owns schema/data classification; TDOC-03 owns permissions/account state; TDOC-10 owns storage object access; TDOC-13 owns acceptance testing. Security Configuration Register §9 now defines the per-table/operation policy-matrix contract and evidence fields. Missing: final schema/table inventory, permission-to-policy mapping, reviewed SQL/migrations, Supabase execution-context validation and automated cross-account/staff-scope test evidence. No executable policy SQL is approved.
- **SEC-05 — Central authorization pattern and trusted DB context: PARTIAL.** Security source §§3.2–3.4 and 8.1–8.5 establish server-side identity derivation, canonical TDOC-03 permissions, DENY precedence, account-state and object-scope checks, fail-closed behavior, least privilege and audit. TDOC-01/03/12 provide the architectural and API boundaries. Security Configuration Register §10 now requires a formal decision comparing trusted-context propagation, server mediation, database functions, pooling isolation, revocation and service-role exceptions. Missing: selected implementation pattern, reviewed transaction/context lifecycle, tested function grants/search_path, pooled-context isolation and revocation evidence.
- **SEC-06 — CSP and browser security headers: PARTIAL.** Security source browser requirements and TDOC-01 §12.5 enumerate the relevant header families; TDOC-12/14 define integration/deployment validation. Security Configuration Register §11 adds a directive/source register and report-only-to-enforce rollout evidence. Missing: actual frontend/integration inventory, exact CSP directives and nonce/hash strategy, cookie values, HSTS scope/preload decision, report handling and passing Staging/browser evidence. No header value is approved or deployed.
- **SEC-07 — Secret manager, key ownership and rotation: PARTIAL.** Security source §§3.4, 6.5, 12–13 and TDOC-14 §8.3 define secret classes, server-side handling, metadata inventory and exposure response. Security Configuration Register §12 extends this to per-secret ownership, environment, access scope, rotation/revocation and rehearsal evidence. Missing: selected secret manager, key custodians, rotation triggers/intervals, break-glass and recovery model, and staging rotation evidence.
- **SEC-08 — Audit hash algorithm, canonical serialization and verification: PARTIAL.** Security source §3.4 and the audit requirements in TDOC-02/03/13 require protected append-only audit evidence and integrity verification. Security Configuration Register §13 now records the design dimensions: deterministic serialization, hash/signature model, trust anchor, concurrency ordering, key rotation, restore continuity and tamper tests. Missing: approved algorithm/serialization/checkpoint design, key custody, deterministic test vectors, tamper-detection execution and restore-verification evidence.

**Pass 2 result:** 5 issues inspected; 0 FULL; 5 PARTIAL; 0 GAP; 0 CLOSED.

## 27. Security semantic verification — SEC-09 to SEC-13

- **SEC-09 — Security monitoring provider and retention: PARTIAL.** TDOC-01/11/14 define monitored components, dashboard/incident boundaries, alert categories and privacy-safe logging principles; the Security Risk & Incident Readiness Register §7 leaves provider/retention open. Security Configuration Register §14 now defines a source-to-signal inventory, event minimization, alert routing, retention and detection evidence. Missing: selected provider/plan, complete signal inventory, regional/subprocessor review, approved retention, alert thresholds/recipients and executed detection/redaction tests.
- **SEC-10 — Incident severity targets and on-call coverage: PARTIAL.** Security source incident lifecycle and TDOC-01 §13.4, TDOC-11 §16.3 and TDOC-14 §13.4 establish response phases, incident metadata, Owner escalation and evidence requirements. The Security Risk & Incident Readiness Register §§4, 6–7 explicitly leaves response targets, on-call coverage and escalation windows open. Security Configuration Register §15 defines the required severity-response matrix and exercise evidence. Missing: feasible approved response objectives, operating hours, accountable primary/backup roles, provider escalation entitlements, rota and tabletop/alert acknowledgement evidence.
- **SEC-11 — SAST/DAST/scanner tools and CI enforcement: PARTIAL.** TDOC-13 §§9, 14–16 and TDOC-14 §§3–7 require security checks, controlled CI/CD and release evidence; Critical/High findings block release and cannot be waived. Security Configuration Register §16 defines tool scope, triggers, gates, suppression governance and seeded-finding evidence. Missing: selected/licensed tools, exact severity mapping, workflow configuration, authorized Staging DAST setup, sample CI evidence and suppression/exception audit.
- **SEC-12 — Dependency update cadence and exceptions: PARTIAL.** TDOC-01/13/14 establish dependency/security review and controlled release principles, but do not establish an approved risk-based update schedule and time-bounded exception workflow. Security Configuration Register §17 defines dependency inventory, vulnerability triage, provenance, EOL and exception fields. Missing: advisory/tool selection, update/response cadence, package owners, license policy, exception authority/expiry and demonstrated workflow.
- **SEC-13 — Production origin restriction and edge topology: PARTIAL.** TDOC-01 §§3–4 and TDOC-14 §§3–5 require Cloudflare/Vercel topology and origin behavior to be verified rather than assumed; SEC-01 also leaves plan/feature entitlement open. Security Configuration Register §18 defines direct-origin, forwarded-header, TLS, preview-host and drift tests. Missing: final topology, selected-plan origin controls, trusted proxy configuration, actual deployment evidence and successful direct-origin/preview bypass tests.

**Pass 3 result:** 5 issues inspected; 0 FULL; 5 PARTIAL; 0 GAP; 0 CLOSED.

## 28. Security semantic verification — SEC-14 to SEC-18

- **SEC-14 — Provider webhook verification and replay windows: PARTIAL.** TDOC-06, TDOC-09 and TDOC-12 define provider-neutral signature verification, idempotency, trusted event processing and reconciliation; TDOC-13 owns integration/negative tests. Security Configuration Register §19 now requires a separate profile for each selected provider, covering signed bytes, headers, timestamp/freshness, event IDs, retries, secret rotation and test vectors. Missing: final provider selection, current provider-specific algorithms/headers/tolerances, allowlisted events, replay/idempotency retention and passing sandbox signature/replay/reconciliation tests.
- **SEC-15 — Storage malware/content scanning capability: PARTIAL.** TDOC-10 defines private-by-default objects, controlled ingestion, validation, safe transformation, restricted artifacts and no user-uploaded media in the MVP; TDOC-13 owns security acceptance tests. Security Configuration Register §20 now defines quarantine, scan coverage, failure-closed behavior and a malicious/benign test corpus. Missing: verified provider/scanner capability and contract, final allowed file categories, quarantine implementation, scan-failure policy and Staging test evidence. No scanning capability is assumed to be included in Supabase Storage.
- **SEC-16 — Security contact and vulnerability disclosure workflow: PARTIAL.** TDOC-11 support/feedback operations and TDOC-13 security acceptance provide adjacent workflows, while the Security Risk & Incident Readiness Register §7 leaves the public security contact and disclosure policy open. Security Configuration Register §21 defines channel ownership, intake, triage, reporter communication, legal review and publication evidence. Missing: provisioned/monitored contact channel, approved public policy, staffed response role, legal review and delivery/tabletop evidence.
- **SEC-17 — Formal security review cadence and independent assessment: PARTIAL.** Security source §§5.1/5.4 and TDOC-01/13/14 require threat reassessment on material changes and release/security review; the Security Risk & Incident Readiness Register §7 leaves cadence and independent assessment scope open. Security Configuration Register §22 defines review triggers, assessment domains, independence and evidence. Missing: approved periodic cadence, reviewer assignments, external assessor/budget, written scope, findings remediation/retest and Owner gate evidence.
- **SEC-18 — Security dashboard permissions and incident workflow schema: PARTIAL.** TDOC-01 §13.4 and TDOC-14 §13.4 define incident lifecycle/evidence; TDOC-11 §16.3 explicitly makes dashboard status a work-management projection rather than the authoritative security lifecycle; TDOC-03 owns roles/permissions and TDOC-02 owns logical records. Security Configuration Register §23 defines role-action, data-field and evidence-linkage requirements. Missing: canonical incident permission IDs, approved logical schema, restricted evidence reference model, role-specific access matrix, RLS/API tests and closure/reopen/export approval evidence.

**Pass 4 result:** 5 issues inspected; 0 FULL; 5 PARTIAL; 0 GAP; 0 CLOSED.

## 29. Consolidated security semantic status — SEC-01 to SEC-18

- SEC-01–SEC-03: semantic pass 1, PARTIAL (audit §25).
- SEC-04–SEC-08: semantic pass 2, PARTIAL (audit §26).
- SEC-09–SEC-13: semantic pass 3, PARTIAL (audit §27).
- SEC-14–SEC-18: semantic pass 4, PARTIAL (audit §28).

**Overall:** 18/18 security issues have now received semantic inspection; 0 FULL, 18 PARTIAL, 0 GAP, 0 CLOSED. The 15 issues covered in §§26–28 have explicit control profiles in Security Configuration Register §9–23. PARTIAL means the requirements and evidence gaps are now explicit; it does not mean controls are implemented or approved. The historical security source remains preserved. No production configuration, SQL migration, security tooling, provider activation, incident rota, public contact channel, PR or merge was performed.

## 30. Update — 2026-12-27

All 38 issues remain **PARTIAL / OPEN**. None is closed by this update. Changes since 2026-12-21:

| Issue | Documented | Implemented and tested (pre-G2 code) | Externally verified | Legal review |
|---|---|---|---|---|
| SEC-02 rate limits | Interim defaults | No | No | — |
| SEC-03 MFA freshness | 2 minutes for sensitive admin actions (approved) | Governance functions only | No | — |
| SEC-04, SEC-05 RLS and trusted context | Matrix and design (approved) | Partial; database tests | No hosted test, no independent review | — |
| SEC-08 audit integrity | HMAC chain (approved) | Yes; database tests | No managed key store or external checkpoint | — |
| SEC-11 CI scanning | Required set defined | Dependency audit only; no secret scan or SAST | — | — |
| PRIV-02, PRIV-09 and retention items | Interim rules where safe | No | No | Outstanding |
| Account deletion decisions | Banned/suspended rule approved | Database transition rule only | No | Outstanding |

MFA is mandatory for Owner and every Admin. References in this file to "12" tables are superseded by 13.
