# TDOC-14 — Deployment, Backup & Recovery Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-14  
**Version:** Working Draft 0.2  
**Status:** M1 FOUNDATION BASELINE — approved 2026-12-27 (register §16) and amended afterwards. The Owner approved the document at commit `ad6352c` and authorized G2 for M1 Foundation on 2026-12-29 (register §22); later edits are record updates. Later-phase content is draft.  
**Canonical subject:** Environments, CI/CD, release management, production deployment, database/storage backups, restore, disaster recovery and operational readiness  
**Authority:** CR-037; PRD Section 12 TECH-018/019/020; PRD Section 11 SECURITY-008/010/011/018; CR-013/021/030/031/035/036; OD-07/OD-08.

---

## 1. Purpose and scope

This document defines the deployment, environment, backup, restoration and disaster-recovery requirements for WHAT IF LAB. It establishes controlled release principles and recovery expectations while distinguishing approved project targets from provider capabilities that must be verified.

The approved baseline includes GitHub, GitHub Actions, Vercel, Supabase and Cloudflare. The application uses a modular monolith with Next.js, Supabase PostgreSQL/Auth/Storage and PostgreSQL-based background processing.

### 1.1 In scope

- Development, Staging and Production environment separation.
- Git workflow, branch protection and CI/CD.
- Build, migration and deployment controls.
- Release versioning, rollback and post-deployment verification.
- Secret and configuration management.
- Database, storage and configuration backups.
- Backup monitoring, retention and integrity.
- Restore testing and disaster-recovery lifecycle.
- Initial RPO/RTO targets and validation.
- Recovery of database, storage, application and background-processing state.
- Incident/maintenance operations and operational evidence.
- G1/G2/G3 and production-readiness dependencies.

### 1.2 Out of scope

- Detailed application architecture: TDOC-01.
- Physical schema/migration definitions: TDOC-02.
- Authentication and authorization behavior: TDOC-03.
- Storage object security and per-object retention: TDOC-10.
- API/provider business contracts: TDOC-06/09/12.
- Testing strategy and test evidence requirements: TDOC-13.
- Legal retention interpretation and jurisdiction-specific compliance: qualified legal review.

## 2. Governing requirements and principles

### 2.1 Primary sources

- PRD Section 12 TECH-018 — Deployment, CI/CD & Environment Management.
- PRD Section 12 TECH-019 — Monitoring, Backup & Disaster Recovery.
- PRD Section 12 TECH-020 — Final Acceptance & Release Roadmap.
- PRD Section 11 SECURITY-008/010/011/018 — secrets, infrastructure, backup, recovery, monitoring and release gates.
- CR-013 — Vercel hosting with Cloudflare DNS/CDN and Supabase backend architecture.
- CR-021 — one Supabase PostgreSQL database organized into logical modules.
- CR-030/035 — Outbox, jobs, leases, retries and DLQ.
- CR-031 — append-only/tamper-evident audit.
- CR-036 — multi-layer backups, restore tests and recovery targets.
- CR-037 approved baseline.
- OD-07/OD-08 phase-gated approvals and M1 Foundation scope.

### 2.2 Operational principles

- Production changes are controlled, reviewed, traceable and reversible where technically possible.
- Development, Staging and Production are separated.
- Production secrets and personal data are not copied into ordinary development environments.
- Database migrations are version-controlled and reviewed before deployment.
- Destructive migrations require verified backup/recovery planning.
- Backups are monitored and restoration is tested.
- Backup success is not proof of recoverability.
- Recovery restores a consistent system, not merely a database snapshot.
- Provider capabilities and limits are verified before relying on them.
- Every release and recovery action is auditable.
- Rollback must not corrupt or silently discard committed financial/account/security state.
- Critical incidents require an explicit recovery decision and post-incident review.

## 3. Environment architecture

### 3.1 Required environments

**Development**
- Used for day-to-day development and local/test integration.
- Uses isolated database/auth/storage resources or approved development project resources.
- Uses synthetic test data and sandbox/fake providers.
- May contain diagnostic logging but no production secrets.

**Staging**
- Production-like verification environment.
- Uses separate credentials, database and storage resources.
- Supports release candidate validation, migrations, E2E, smoke, security and performance testing.
- Uses synthetic or appropriately protected test data.
- Provider sandbox integrations are used unless a controlled production-like test is explicitly approved.

**Production**
- Serves real users and authoritative business records.
- Has separately protected secrets, database/storage resources, domains and access controls.
- Deployments require approved release gates and Owner authorization.
- Administrative access is restricted and audited.

### 3.2 Environment isolation

Each environment must have separate:
- Supabase project/database/Auth/Storage resources as appropriate;
- provider credentials and webhook secrets;
- email sender configuration and audience restrictions;
- application environment variables;
- deployment configuration;
- storage buckets or isolated object namespace/policies;
- analytics/test telemetry boundaries;
- operational access and permissions.

Do not use production personal data in Development/Staging unless specifically approved, minimized and protected under privacy policy. Do not let test webhooks or sandbox callbacks mutate production records.

### 3.3 Environment configuration

Configuration is environment-specific and must be validated at startup/deployment. Missing required secrets or invalid configuration must fail safely rather than silently use insecure defaults.

Public browser configuration must contain only values intended for public exposure. Service-role keys, signing secrets, payment credentials, SMTP credentials and deployment tokens remain server-side.

### 3.4 Domain and origin topology

The PRD/CR-037 baseline specifies Vercel hosting and Cloudflare DNS/CDN. Exact DNS records, origin protection, proxy behavior, TLS mode, cache rules, custom domains, preview domains and trusted proxy headers must be verified against current provider capabilities.

Do not assume a particular Cloudflare-to-Vercel origin-protection configuration has been deployed. Record the actual verified configuration in the deployment runbook before production.

## 4. Source control and Git workflow

### 4.1 Repository authority

GitHub is the source-control authority for application code, migrations, CI workflows and technical documentation.

### 4.2 Branch workflow

The PRD baseline workflow is:

Issue → Feature Branch → Implementation → Tests → Pull Request → Review → Merge.

Production branches must be protected. Direct pushes to protected production branches should be prohibited except through a documented emergency procedure with audit and retrospective review.

### 4.3 Pull request controls

A pull request must include:
- linked requirement/issue;
- change summary and scope;
- test evidence;
- migration impact;
- security/privacy impact;
- configuration/secret impact;
- deployment/rollback notes;
- affected documentation.

Mandatory CI checks must pass before merge. Review requirements and approver roles are set by repository governance.

### 4.4 Branch protection

Required protections should include:
- pull request review;
- mandatory CI status checks;
- restricted bypass permissions;
- prevention of force-push/deletion on protected branches;
- review of migration changes;
- dependency/security checks.

Exact GitHub settings and minimum reviewer count remain an implementation/governance decision.

## 5. CI/CD pipeline

### 5.1 Continuous integration

GitHub Actions is the approved CI/CD platform.

The CI pipeline must execute:
1. Dependency installation from the committed lockfile.
2. Type checking.
3. ESLint.
4. Unit tests.
5. Integration tests.
6. Production build.
7. E2E tests in the appropriate environment.
8. Security and dependency checks.

Mandatory failed checks block merging.

### 5.2 Build reproducibility

- Use committed lockfiles.
- Pin or constrain toolchain versions consistently.
- Avoid build-time access to production secrets.
- Ensure builds are repeatable for the same revision/configuration.
- Record commit SHA and build artifact/release identifier.
- Do not deploy unreviewed local-only changes.

### 5.3 Deployment pipeline

Deployment stages should be:
1. Validate merge/release candidate.
2. Build immutable release artifact.
3. Deploy to Staging.
4. Apply reviewed staging migration where applicable.
5. Run smoke, integration and E2E checks.
6. Complete release/security/operational review.
7. Obtain Owner approval for Production.
8. Apply production migration under controlled procedure.
9. Deploy application release.
10. Run production smoke/health checks.
11. Monitor critical metrics and errors.
12. Record deployment outcome and release metadata.

Exact deployment automation and sequencing must be reconciled with Vercel/Supabase capabilities and migration strategy.

### 5.4 Production approval

Production deployment requires explicit release approval by the Owner after mandatory checks. A successful CI build alone is not production authorization.

## 6. Database migration management

### 6.1 Migration requirements

- All schema changes use version-controlled migrations.
- Migrations are reviewed before deployment.
- Migration order and dependencies are explicit.
- Destructive changes require backup verification and a recovery plan.
- Production migration execution is logged and associated with a release.
- Application and schema compatibility is considered during rolling/overlapping deployment where applicable.

### 6.2 Migration safety

Prefer additive/backward-compatible changes where possible:
1. Add compatible schema.
2. Deploy code capable of reading/writing the new form.
3. Backfill or migrate data in controlled batches.
4. Verify integrity.
5. Remove obsolete structures only in a later reviewed migration.

Do not assume a database migration can always be rolled back by simply reversing SQL. For irreversible/destructive changes, define a forward-fix or restore strategy.

### 6.3 Pre-migration checks

Before production migration:
- confirm migration target/environment;
- review SQL and permissions/RLS impact;
- confirm backup completion and recoverability evidence;
- estimate locks/downtime/resource impact;
- verify application compatibility;
- define abort/forward-fix/restore plan;
- obtain required approval.

### 6.4 Post-migration verification

Verify schema version, constraints, RLS policies, critical queries, data integrity, application compatibility and monitoring. Record migration result and any remediation.

## 7. Release management and rollback

### 7.1 Release record

Each release records:
- version/release identifier;
- source commit SHA;
- release notes;
- deployment environment and status;
- migration status;
- CI/test results;
- security/dependency check results;
- configuration changes;
- rollback/forward-fix plan;
- Owner approval where required;
- post-deployment verification outcome.

### 7.2 Rollback principles

Application rollback may be possible when the prior application version remains compatible with the current schema. Database rollback is not assumed safe.

For incompatible/destructive schema changes, use a documented forward-fix or restore procedure. Never roll back financial/account state by blindly replaying an older database snapshot without reconciliation.

### 7.3 Emergency changes

Emergency production changes require:
- incident reference and justification;
- least-privilege access;
- minimal change scope;
- backup/restore consideration;
- post-change verification;
- audit record;
- retrospective review and normal documentation/PR completion.

Emergency procedure must not become the normal release path.

### 7.4 Post-deployment checks

Check:
- frontend and API availability;
- authentication;
- database health;
- critical user journeys;
- storage access;
- background queue processing;
- email/payment provider connectivity;
- error rates and latency;
- security/audit events;
- migration status.

If critical checks fail, invoke the approved rollback/forward-fix/incident process.

## 8. Secret and configuration management

### 8.1 Secret classes

Examples:
- Supabase service-role and database credentials;
- payment provider API/webhook secrets;
- transactional email/SMTP credentials;
- signing/encryption keys;
- Cloudflare/Vercel deployment tokens;
- GitHub Actions credentials.

### 8.2 Handling requirements

- Never commit secrets to GitHub.
- Never expose secrets in browser bundles, source maps, logs or analytics.
- Use environment-specific secret storage.
- Apply least privilege and restrict secret access.
- Rotate/revoke credentials after exposure or compromise.
- Avoid sharing personal credentials among team members.
- Record secret ownership and rotation responsibility without recording secret values.
- Validate secret presence without printing it.
- Use separate sandbox and production credentials.

Exact secret manager product, key rotation interval and break-glass procedure remain open.

### 8.3 Secret inventory and lifecycle record

Maintain a metadata-only inventory for every secret/credential used by an environment. The inventory must identify:
- stable secret ID and class;
- purpose and consuming service/worker/CI identity;
- Development/Staging/Production environment;
- accountable owner role;
- approved secret-manager reference (never the secret value);
- access scope and authorized consumers;
- activation/last-rotation timestamps;
- approved rotation trigger/policy or OPEN state;
- revocation and exposure-response procedure;
- verification evidence and current status.

At minimum, cover Supabase service-role/database credentials, OAuth client secrets, payment API/webhook secrets, email/SMTP credentials, Cloudflare/deployment tokens, GitHub Actions/integration credentials, encryption/signing keys, backup credentials and internal service credentials where applicable.

Never commit or expose secret values in Git, browser bundles, source maps, logs, analytics, issue comments or screenshots. Do not print a secret to test whether it exists. Access and rotation/revocation events must be audited. Production secrets must not be reused in Development or Staging. Exposed credentials must be revoked/rotated and investigated under the incident process.

The metadata schema and checklist are maintained in the Technical Readiness Security Configuration Register. The secret manager product, exact rotation intervals, key ownership, break-glass procedure and recovery design remain OPEN pending provider/security review. The inventory must not become a second secret store.

### 8.4 Configuration changes

Production configuration changes require authorization, review where risky, audit history and rollback where possible. Feature flags do not replace authorization. Do not place private credentials in Owner dashboard configuration fields.

## 9. Backup architecture

### 9.1 Backup objectives

Backups protect against accidental deletion, corruption, operator error, provider outage and disaster. Backup coverage must include all required state to restore a consistent service, not only database rows.

### 9.2 Database backups

PRD Section 12 initial targets:
- Automated database backup: daily.
- Point-in-time recovery: if supported.

Backup frequency, retention, encryption, region, provider tier and restore behavior must be validated against the actual Supabase plan/configuration. Do not claim PITR is enabled unless verified in the production project.

### 9.3 Storage backups

Storage backup must be scheduled and change-aware. Coverage includes original objects, required derivatives and object metadata/references. Storage object recovery must be coordinated with PostgreSQL metadata so that restored records do not point to missing objects and restored objects do not become publicly accessible without authorization.

Storage provider export/replication method, frequency, retention and cross-region strategy remain open pending provider capability review.

### 9.4 Configuration backups

Configuration backup should occur after approved changes and include:
- infrastructure/deployment configuration;
- DNS and CDN configuration exports where supported;
- environment variable names and secret references (never secret values);
- database migration history;
- feature/configuration versions;
- relevant CI/CD workflow configuration.

### 9.5 Pre-change backups

Additional backups are required before major or destructive changes where applicable. Backup completion and integrity must be checked before proceeding.

### 9.6 Backup encryption and access

Backups must be encrypted at rest where supported, access-restricted, monitored and protected from ordinary application-user access. Restore permissions must be separate from ordinary dashboard permissions and audited.

### 9.7 Backup retention

Retention periods must account for legal requirements, privacy, business needs, costs and provider capabilities. No new retention period is invented by this Draft. Retention/deletion interaction is coordinated with TDOC-10 and qualified legal review.

## 10. Backup monitoring and verification

Monitor:
- last successful database backup time;
- database backup completion/failure;
- PITR availability/status where supported;
- storage backup status and object coverage;
- configuration backup status;
- backup age and integrity checks;
- restore test date/result;
- backup storage availability and access alerts.

A successful backup job is not sufficient proof of recoverability. Periodic restore tests must demonstrate that data can be restored and verified.

Owner must receive alerts for failed or overdue critical backups and restore-test failures.

## 11. Restore and disaster recovery

### 11.1 Initial PRD recovery targets

PRD Section 12 defines initial targets:
- **RPO:** 24 hours or better.
- **RTO:** 8 hours or less.

These are project targets, not guaranteed provider capabilities. They must be validated by actual restoration tests and provider-plan verification. If a target cannot be met, document the gap and obtain an explicit Owner decision before production reliance.

### 11.2 Disaster recovery lifecycle

The PRD lifecycle is:

Detection → Isolation → Data Verification → Backup Selection → Restoration → Testing → Relaunch.

Expanded operational sequence:
1. Detect and declare the incident.
2. Assess scope, severity and affected components.
3. Contain compromise or ongoing corruption.
4. Select a known-good recovery point and verify backup provenance.
5. Restore database and required storage/configuration assets in an isolated environment.
6. Apply compatible application release and required configuration.
7. Verify schema, integrity, account/security state and critical business records.
8. Reconcile provider-side payment/refund state.
9. Reconcile Outbox, jobs, leases and DLQ without duplicating side effects.
10. Reconcile storage metadata, objects, deletion tombstones, legal holds and cache projections.
11. Run security, smoke and critical journey tests.
12. Obtain authorized relaunch decision.
13. Monitor and document post-recovery status.
14. Conduct post-incident review.

### 11.3 Database restore

A database restore must validate:
- schema/migration version;
- referential integrity;
- account/role/permission state;
- financial transaction/refund/entitlement state;
- audit continuity/integrity;
- Outbox/job state;
- deleted/anonymized records and tombstones;
- RLS and security configuration.

Do not replay old application events or provider callbacks blindly after restore.

### 11.4 Storage restore

Storage restoration must validate object existence, metadata linkage, classification, access policies, derivatives, signed URL behavior and deletion state. Private objects must remain private throughout recovery.

### 11.5 External provider reconciliation

After a restore, compare local payment/refund state with provider-authoritative records for the recovery interval. Reconcile idempotently. Do not create duplicate charges/refunds or grant entitlements solely from stale local callbacks.

### 11.6 Outbox and job recovery

Expired worker leases may be reclaimed according to TDOC-09. Before replay, verify idempotency and external side effects. Dead-letter replay requires appropriate permission and audit. Scheduled jobs must not send duplicate notifications or execute duplicate financial operations.

### 11.7 Deletion and privacy reconciliation

Restoring an older backup can reintroduce records that were deleted/anonymized after the backup point. Before public relaunch:
- apply deletion/anonymization tombstones;
- reconcile legal holds and retention decisions;
- remove/restrict affected storage objects and derivatives;
- rebuild search/cache projections consistently;
- verify user privacy and access boundaries.

Deletion and privacy obligations remain governed by TDOC-03/10 and qualified legal review.

## 12. Restore testing

### 12.1 Frequency

PRD Section 12 lists quarterly restoration testing as the initial target. Actual schedule must be approved and aligned with provider capabilities, system change rate and risk.

### 12.2 Test scope

A restore exercise should cover:
- database restore;
- storage/object restore;
- application release/configuration restoration;
- RLS and role boundary verification;
- financial/provider reconciliation;
- Outbox/job/worker recovery;
- deletion tombstone reconciliation;
- critical user journeys;
- monitoring and alert recovery;
- measured RPO and RTO.

### 12.3 Evidence

Record:
- exercise date and owner;
- scope and scenario;
- selected backup/recovery point;
- provider/project/environment;
- start/end timestamps;
- measured data loss window/RPO;
- measured restoration duration/RTO;
- integrity and smoke-test results;
- issues and remediation;
- approval and next scheduled test.

Never claim a restore test passed without recorded execution evidence.

## 13. Monitoring, incidents and maintenance

### 13.1 Monitored systems

Monitor frontend availability, backend/API, database health, storage, authentication, background jobs, email delivery, payment integrations, deployments and backups.

### 13.2 Error records

Error records should include unique ID, timestamp, environment, module/service, request ID, severity, category, occurrence count and resolution status. Logs must not expose passwords, tokens, payment credentials or unnecessary personal data.

### 13.3 Alerts

Owner alerts must cover production downtime, critical API errors, database failures, failed/overdue backups, payment outages, queue failures and storage availability problems. Alert thresholds and escalation windows require operational review.

### 13.4 Incident lifecycle and operational evidence

The platform-wide lifecycle is Detection → Triage/Classification → Containment → Investigation → Recovery → Post-incident Review.

For a suspected security incident, responders must:
1. identify the affected asset, service and trust boundary;
2. classify severity and immediate user impact using the approved security model;
3. contain exposure using authorized procedures;
4. preserve relevant evidence with restricted access and provenance;
5. revoke/rotate affected credentials where indicated;
6. restrict compromised accounts/services where justified;
7. assess confidentiality, integrity and availability impact;
8. identify affected users, providers and jurisdictions where possible;
9. restore secure operation and verify recovery;
10. record corrective actions, accountable roles, target dates and closure evidence.

Material response and recovery actions must be audited. Incident records must reference the unique incident ID, timestamps, affected services/data classes, severity rationale, response role, containment/recovery actions, evidence references, communication/legal assessment state and post-incident review. Do not store secrets, raw credentials or unnecessary personal data in incident notes.

Evidence must be access-restricted, minimized, provenance-preserving and protected against silent alteration. Record collection, access, export and change history. Do not alter canonical audit records. Sanitize screenshots/logs before external sharing. Apply legal holds and retention only under the approved privacy governance process.

Critical incidents trigger Owner notification and appropriate escalation. Applicable user/provider/regulatory notification duties must be assessed with qualified counsel; no universal deadline is invented. Severity response targets, escalation windows, on-call coverage and named assignments remain OPEN pending Owner-approved operations policy.

### 13.5 Maintenance mode

Authorized Owner operations may schedule maintenance, enable maintenance mode, notify users in advance, record maintenance history and notify users after restoration. Maintenance controls must not expose secrets or bypass account/security rules.

## 14. Deployment and recovery security

- Use least-privilege deployment identities.
- Restrict production environment access.
- Require MFA for privileged accounts.
- Protect GitHub Actions permissions and deployment tokens.
- Verify artifact provenance and source commit.
- Prevent secrets from appearing in logs.
- Restrict backup/restore access.
- Audit restore, export, secret rotation and emergency deployment actions.
- Validate TLS and trusted origin configuration.
- Re-run security/RLS checks after restoration.
- Do not restore compromised configuration without review.
- Treat backup data as sensitive and apply the same or stronger access controls as production data.

## 15. Acceptance criteria

### Environments and CI/CD
- [ ] Development, Staging and Production are separated.
- [ ] Environment-specific credentials/resources are used.
- [ ] Production personal data is not copied to ordinary test environments.
- [ ] GitHub protected-branch and PR review rules are defined.
- [ ] CI executes type check, lint, tests, build and security checks.
- [ ] Failed mandatory checks block merge.
- [ ] Production deployment requires controlled approval.
- [ ] Release records include commit, tests, migrations and rollback plan.

### Migrations and secrets
- [ ] Database migrations are version-controlled and reviewed.
- [ ] Destructive changes require backup verification and recovery plan.
- [ ] Secrets are never committed or exposed to clients/logs.
- [ ] Secret rotation and emergency revocation are documented.
- [ ] Production configuration changes are authorized and audited.

### Backups and recovery
- [ ] Database backups operate at the approved frequency.
- [ ] PITR is claimed only if verified as supported/enabled.
- [ ] Storage and configuration backups are covered.
- [ ] Backup failures/age are monitored and alerted.
- [ ] Backup retention is documented and legally reviewed.
- [ ] Restore tests occur at the approved cadence.
- [ ] RPO/RTO are measured and compared with project targets.
- [ ] Database, storage, provider, Outbox/job and deletion state are reconciled before relaunch.
- [ ] Private data remains private during and after restore.
- [ ] Recovery evidence and post-incident review are recorded.

## 16. Open decisions and dependencies

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| DEP14-01 | Exact Vercel/Cloudflare DNS, proxy, TLS and origin protection topology. | Verify at build | As ARC01-01. | Development agent | Verified in Staging |
| DEP14-02 | Supabase project/plan backup and PITR capability. | External | No backup capability is assumed. | Owner | Plan selected and restore tested |
| DEP14-03 | Storage backup/replication method and recovery point. | Verify at build | Export storage objects on a schedule separate from database backup. | Development agent | Restore of both verified |
| DEP14-04 | Backup retention periods and geographic separation. | External | Daily backups for at least 7 days as a floor where the plan provides it. | Qualified legal reviewer (engaged by Owner) and Owner | Periods and locations approved |
| DEP14-05 | Secret manager and key rotation policy. | Default adopted | Platform secret stores only; rotate on exposure or staff change and review every 90 days. | — | Closed |
| DEP14-06 | Exact GitHub branch protection and reviewer requirements. | External | Pull request and passing required checks before merge to main. | Owner | Setting enabled in GitHub |
| DEP14-07 | Exact production deployment approval workflow. | Default adopted | Only the Owner approves a production deployment. | — | Closed |
| DEP14-08 | Migration lock/downtime policy and forward-fix conventions. | Default adopted | Forward-only migrations; rehearse on Staging; no destructive step in the same release as its replacement. | — | Closed |
| DEP14-09 | RPO 24h/RTO 8h feasibility and measured evidence. | Verify at build | As ARC01-14. | Development agent | Restore drill evidence |
| DEP14-10 | Quarterly restore-test scope, owner and evidence location. | Default adopted | Quarterly restore of database and storage; owner is the Owner; record kept in docs/TECHNICAL_READINESS. | — | Closed |
| DEP14-11 | Provider reconciliation procedure after point-in-time restore. | Verify at build | After restore, keep side effects paused until reconciled with providers. | Development agent | Rehearsal passes |
| DEP14-12 | Outbox/job replay and duplicate-side-effect controls after restore. | Default adopted | Idempotent handlers; dispatch stays paused after restore until reviewed. | — | Closed |
| DEP14-13 | Recovery region and cross-region failover strategy. | Default adopted | Single region; no automated failover in MVP. | — | Closed |
| DEP14-14 | Monitoring/alerting provider and escalation routing. | Verify at build | As ARC01-08. | Development agent | Test alert received |
| DEP14-15 | Emergency deployment and break-glass access procedure. | Default adopted | Break-glass is Owner-only, time-limited, audited and reviewed afterwards. | — | Closed |
| DEP14-16 | Exact maintenance mode behavior and user communication. | Default adopted | A static maintenance page; state-changing requests are refused while active. | — | Closed |

## 17. Source traceability

| PRD requirement | TDOC-14 coverage |
|---|---|
| TECH-018 Deployment, CI/CD & Environment Management | Sections 3–8, 14–15 |
| TECH-019 Monitoring, Backup & Disaster Recovery | Sections 9–14 |
| TECH-020 Release roadmap and production approval | Sections 5–7, 15 |
| SECURITY-008 Encryption/secrets/environment separation | Sections 3, 8, 14 |
| SECURITY-010 Infrastructure/backups/recovery | Sections 9–12 |
| SECURITY-011 Monitoring and incident response | Section 13 |
| SECURITY-018 Release security gate | Sections 5, 14–15 |
| CR-036 Multi-layer backups and restore tests | Sections 9–12 |
| CR-030/035 Outbox/jobs/retries/DLQ | Sections 11 and 16 |
| OD-07/OD-08 Phase-gated docs and M1 scope | Sections 1 and 5–7 |

Additional sources:
- PRD Section 11 — SECURITY-008/010/011/018.
- PRD Section 12 — TECH-018/019/020.
- CR-013/021/030/031/035/036 and CR-037.
- TDOC-01/02/03/06/09/10/12/13.

---

**Document status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No deployment pipeline, production environment, backup job, restore procedure, secret rotation, infrastructure setting or production release has been configured or executed by this document.

> Note (2026-12-27): the status and authorization lines above record the original draft. The header status and decision register §§16-17 govern. Development still waits for a new G2.

## 18. WIF-M1-READINESS-02 — environment, CI and provider evidence register

**Status:** Requirements clarified; account-specific configuration remains unverified. No provider settings or deployments were changed.

### 18.1 Environment separation

Development, Staging and Production must use separate application configuration, credentials, database/Auth/Storage resources, webhook secrets and test-data boundaries. Staging and Development use synthetic data and provider sandboxes/fakes. Production personal data and secrets must not be copied into ordinary test environments.

Vercel's public documentation currently describes Local, Preview and Production as its three default environments. Custom environments such as a named Staging environment are documented for Pro and Enterprise teams. Therefore:
- the project must verify its actual Vercel plan and custom-environment entitlement before assuming a separate named Staging environment is available;
- if unavailable, a Preview deployment may serve as the controlled staging surface only when it uses isolated Staging Supabase resources, separate environment variables, protected access and an explicit release procedure;
- Preview must never point at Production data by default;
- the first deployment of a new Vercel project is documented as a Production deployment, so initial project linking/deployment requires a deliberate safety check.

Source: https://vercel.com/docs/deployments/environments

### 18.2 CI and repository controls

The required CI checks are defined in TDOC-13 §19.2. Before G2, verify that the repository has the intended GitHub Actions workflow and that the branch protection/ruleset actually requires the mandatory checks. A written list of checks is not evidence that they are configured or passing.

The current repository integration permits reading and changing documentation on the authorized branch. It does not establish that GitHub Actions are enabled, that required checks are configured, or that the connected account has permission to alter repository settings. Those facts remain unverified.

### 18.3 Supabase and Cloudflare capability/configuration boundary

Public Supabase documentation confirms:
- user-originated RLS requests can derive the actor using auth.uid() from the verified request JWT;
- auth.jwt() exposes claims, but user-editable user_metadata must not be trusted for authorization;
- Supabase Auth anonymous users use the authenticated Postgres role and carry is_anonymous=true;
- the service_role/secret key bypasses RLS and must remain server-side;
- table GRANTs and RLS policies are separate controls, and views require their own security review.

Sources:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/auth/auth-anonymous
- https://supabase.com/docs/guides/auth/auth-anonymous/access-control
- https://supabase.com/docs/guides/getting-started/api-keys

These public capabilities do not verify the WHAT IF LAB Supabase project's settings, MFA configuration, anonymous-sign-in toggle, RLS state, grants, secrets, backups, regions or plan.

The approved architecture uses Cloudflare DNS/CDN with Vercel hosting. Actual zone ownership, DNS records, proxy mode, TLS configuration, origin protection, cache rules and account entitlements have not been verified. They remain blocked pending authorized dashboard/account evidence.

Cloudflare's public documentation confirms that proxied HTTP/HTTPS records route traffic through Cloudflare, while DNS-only records expose the origin address; origin protection guidance recommends proxying web records where possible. Authenticated Origin Pulls can add origin-side client-certificate verification, but require compatible TLS mode and origin-side enforcement. These are design capabilities, not a recommendation to enable a specific setting without validating Vercel compatibility and the project's deployment topology.

Sources:
- https://developers.cloudflare.com/dns/proxy-status/
- https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/
- https://developers.cloudflare.com/ssl/origin-configuration/authenticated-origin-pull/

Actual WHAT IF LAB zone ownership, DNS records, proxy mode, TLS configuration, origin protection, cache rules and account entitlements have not been verified.

### 18.4 G2 operational evidence disposition

| Item | Documentation status | Actual evidence status |
|---|---|---|
| Development/Staging/Production separation | Specified | BLOCKED — project/account resources not inspected |
| Synthetic test data | Specified in TDOC-13 §5 and §17.1 | BLOCKED — test projects/accounts not verified |
| Mandatory CI checks | Specified in TDOC-13 §19.2 | BLOCKED — workflow and required-check settings not verified |
| Vercel staging capability | Public docs checked | BLOCKED — actual plan/project entitlement unknown |
| Supabase Auth/RLS capabilities | Public docs checked | BLOCKED — project configuration and test evidence unavailable |
| Cloudflare DNS/CDN/origin security | Architecture requirement recorded | BLOCKED — zone/account configuration unavailable |
| Backup/restore capability | Requirements and RPO/RTO targets documented | BLOCKED — provider plan and restore evidence unavailable |
| Provider regions and DPAs | Requirement tracked | BLOCKED — actual processor/region/contracts and legal review unavailable |

No provider/account capability, environment, CI run, backup, restore, security test or deployment is represented as verified by this document.

**END — TDOC-14 WORKING DRAFT 0.2 (BASE SPECIFICATION + M1 READINESS ADDENDUM)**
### 18.5 Direct GitHub repository evidence — 2026-12-22

> **Historical.** Superseded on 2026-12-27: a CI workflow exists and run 52102858289 on `6d1c320` succeeded. Branch protection is not verified either way (rulesets returned an empty list, reported by the Owner; the protection endpoint was inaccessible). Hosted Supabase remains unverified. §§18.2 and 18.4 are likewise as of 2026-12-22.

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**.

The repository was queried at working branch `docs/ar-01-schema-union`, HEAD `26266b1049c6ebcff9ad344e6522250452714292`.

- The recursive repository tree contained 68 entries and no `.github/` directory.
- GitHub Actions returned zero workflow runs.
- The candidate commit returned zero check runs and zero status contexts.
- Repository rulesets returned an empty list.
- The `main` branch endpoint returned `protected=false`, with required status checks disabled and no contexts configured. Its HEAD was `1d077ad67cc2c45bfa30992b4e45218e8767e665`.

This evidence confirms that GitHub Actions CI and main-branch required-check protection are not configured/evidenced at the inspected revision. It does not rule out external CI services. No workflow, branch protection, ruleset or repository setting was changed.

**Required before implementation handoff:** add and validate the agreed M1 CI workflow, configure required checks and branch protection for the chosen protected integration branch, and re-query the settings and successful runs. Keep the work on the controlled development branch; do not merge or deploy as part of G2 preparation.

## 19. M1 configuration and prerequisites (2026-12-27)

### 19.1 Environment variables

The server fails closed when a required value is missing or invalid; errors name variables, never values.

| Variable | Required | Secret | Rule |
|---|---|---|---|
| `APP_ENV` | yes | no | `local`, `ci`, `staging` or `production`; cookies are `Secure` in the last two |
| `APP_URL` | yes | no | URL |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | yes | anon key is publishable | No service-role key is used |
| `AUDIT_DATABASE_URL` | yes | yes | `wil_audit_writer` login |
| `AUDIT_HMAC_KEYS` | yes | yes | JSON version → base64 key, each at least 32 bytes, all different; keep retired keys |
| `AUDIT_HMAC_ACTIVE_KEY` | yes | no | Names a listed version |
| `MFA_RECOVERY_CODES` | no | no | Default `disabled` |
| `BOOTSTRAP_DATABASE_URL` | operator machine only | yes | Never on the web server |
| `AUDIT_VERIFY_DATABASE_URL` | verification only | yes | `wil_audit_verifier` login |

### 19.2 Toolchain and CI

Node 22 (`.nvmrc`), lockfile install, Supabase CLI 3.8.0 in CI, PostgreSQL 17 in CI. `ci.yml` runs on pull requests and pushes to the working branch. Job `checks`: dependency audit (high), format, lint, typecheck, unit, integration and database tests. Job `end-to-end`: local Supabase, throwaway audit logins and key, production build, scan of browser bundles for audit secrets, Playwright, audit-chain verification.

### 19.3 HTTP security baseline

Per-request nonce CSP (`default-src 'self'`, `script-src` with nonce and `strict-dynamic`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'`), `nosniff`, `strict-origin-when-cross-origin`, camera, microphone and geolocation disabled. Auth cookies are `HttpOnly`, `SameSite=Lax`. HSTS waits for domain readiness.

**Sequence placement (register §23, 2026-12-30):** headers and nonce CSP are part of M1-SEQ-02 (built as a carry-over on 2026-12-30); cookie attributes are built in M1-SEQ-07; HSTS is not built until domain readiness.

### 19.4 External prerequisites

| ID | Needed | From | Before |
|---|---|---|---|
| M1-DEP-01 | Separate non-production hosted Supabase project; verify migrations, read access to `auth.sessions`, `auth.mfa_factors`, `auth.mfa_amr_claims`, MFA flows, 15–72 character passwords, rate limits | Owner | **DEFERRED by the Owner on 2026-12-30** (register §23); resumes before the G3 request unless the Owner accepts it as open |
| M1-DEP-02 | Email (SMTP) provider and the confirmation and MFA notice templates | Owner | Hosted test |
| M1-DEP-03 | Branch protection requiring `checks` and `end-to-end`, or recorded acceptance | Owner | First merge |
| M1-DEP-04 | Independent security reviewer | Owner | G3 |
| M1-DEP-05 | HMAC key custody, external audit checkpoint, alert monitoring | Owner | Production |
| M1-DEP-06 | Privacy and legal review of retention and age safeguards | Qualified counsel | Real users |

No hosted project, provider setting or deployment is verified or authorized by this section.

## M1 security notification prerequisites (register §20)

- M1-DEP-02 (email provider and sender domain) is needed to deliver, not only to test sign-up. Until it exists events remain pending.
- A protected scheduled invocation for the worker, with its secret in the platform store and never in client bundles.
- Alert on dead-lettered security notifications. Retention of outbox and attempt records is not decided.
