# WHAT IF LAB — Security Configuration Register

**Status:** Working governance artifact — Draft 0.2; NOT APPROVED  
**Branch:** `docs/ar-01-schema-union`  
**Scope:** Security configuration and evidence register covering secret inventory, browser security headers, edge-provider capabilities, abuse controls, authentication step-up, RLS, authorization context, audit integrity, monitoring, incident readiness, CI/security tooling, origin protection, webhooks, storage scanning and vulnerability disclosure. This document must never contain secret values.

## 1. Secret inventory — metadata only

Every production secret or credential must have a register entry. Store only metadata and references to the approved secret manager; never store the secret value, a recoverable copy or a screenshot of the value.

| Field | Required content |
|---|---|
| Secret ID | Stable identifier, not the value |
| Secret class | Auth/service, database, OAuth, payment, webhook, email, edge/deployment, GitHub, encryption/signing, backup or internal |
| Purpose | Specific service/operation |
| Environment | Development / Staging / Production |
| Owner role | Accountable role; not a person's name unless formally assigned |
| Storage reference | Secret-manager path/identifier only; no value |
| Access scope | Service identities/roles and permitted operations |
| Consumers | Application, worker, CI job or provider integration |
| Created/activated | UTC timestamp and approved change reference |
| Last rotated | UTC timestamp or OPEN |
| Rotation trigger/policy | Approved cadence or event-based trigger; OPEN until approved |
| Revocation procedure | Steps/reference to controlled runbook |
| Exposure response | Containment, revoke/rotate, access review and incident linkage |
| Verification | Evidence that expected consumers work without exposing value |
| Status | PROPOSED / ACTIVE / ROTATION_DUE / REVOKED / RETIRED |

Required classes to inventory before production:
- Supabase service-role and database credentials;
- OAuth client secrets;
- payment provider API credentials;
- payment/email/storage webhook signing secrets;
- transactional email/SMTP credentials;
- Cloudflare and deployment tokens;
- GitHub Actions/integration credentials;
- encryption and signing keys;
- backup and recovery credentials;
- internal service-to-service credentials.

Controls:
- environment-specific credentials; never reuse production secrets in development;
- least-privilege scope and separate human/service identities;
- no secrets in source control, client bundles, source maps, logs, analytics, issue comments or screenshots;
- no printing a secret to verify it exists;
- access and rotation events must be audited;
- revoke/rotate immediately when exposure or compromise is suspected;
- key backup/recovery must not create a second uncontrolled copy;
- break-glass access must be restricted, justified, time-bounded and audited.

## 2. Browser security-header validation register

The final frontend/deployment configuration must explicitly evaluate the following controls. Exact values are intentionally OPEN until the deployed frontend, authentication callbacks, payment/email links and required third-party assets are known and tested.

| Control | Required validation | Evidence required | Current state |
|---|---|---|---|
| Content-Security-Policy (CSP) | Restrict script/style/connect/image/font/frame/base/form sources to required origins; avoid broad wildcards and unsafe directives unless justified | Staging response-header capture, browser console results, auth/payment/email integration tests | OPEN |
| Strict-Transport-Security (HSTS) | HTTPS-only behavior and includeSubDomains/preload decision after domain readiness review | HTTPS redirect and header test; domain/subdomain inventory | OPEN |
| frame-ancestors | Deny framing unless an explicitly approved embedding use case exists | Header capture and clickjacking test | OPEN |
| X-Content-Type-Options | Prevent MIME sniffing | Header capture and content-type tests | OPEN |
| Referrer-Policy | Minimize cross-origin referrer leakage without breaking required flows | Header capture and navigation tests | OPEN |
| Permissions-Policy | Disable browser capabilities not required by the product; allow only approved needs | Header capture and feature tests | OPEN |
| Secure / HttpOnly / SameSite cookies | Validate attributes for cookies actually used; align with OAuth/CSRF behavior | Browser cookie inspection and session/CSRF tests | OPEN |
| Cache-Control for private responses | Prevent shared caching of private/authenticated data | Response inspection and cross-account cache tests | OPEN |

CSP and cookie settings must be tested with:
- email verification and password recovery links;
- Google OAuth callback and account-linking flow;
- payment checkout/return/webhook integration;
- transactional email and any approved external asset;
- Cloudflare edge/proxy behavior and the actual production origin.

Do not deploy an untested CSP that breaks authentication or compensate by adding broad wildcard sources. A staging pass is required before production configuration.

## 3. Initial provider/secret coverage checklist

| Class | Expected inventory item(s) | Canonical owner(s) | Status |
|---|---|---|---|
| Identity | Supabase Auth project/service credentials | TDOC-03 / TDOC-14 | OPEN |
| Database | Database credentials and privileged service identity | TDOC-02 / TDOC-14 | OPEN |
| OAuth | Google OAuth client secret and callback configuration | TDOC-03 / TDOC-14 | OPEN |
| Payment | Selected payment provider credentials and webhook secret | TDOC-06 / TDOC-12 / TDOC-14 | OPEN — provider not selected |
| Email | Transactional email/SMTP credentials and webhook signing secret | TDOC-09 / TDOC-14 | OPEN — provider not selected |
| Edge/deployment | Cloudflare and deployment tokens | TDOC-01 / TDOC-14 | OPEN |
| Source control | GitHub Actions/integration credentials | TDOC-14 | OPEN |
| Encryption/signing | Key identifiers, ownership, use and recovery references | TDOC-01 / TDOC-10 / TDOC-14 | OPEN |
| Backup/recovery | Backup/export/recovery credentials | TDOC-14 | OPEN |
| Internal services | Any future service-to-service credentials | TDOC-01 / TDOC-14 | OPEN |

## 4. Open decisions

| ID | Decision | Status | Required resolution |
|---|---|---|---|
| SCR-01 | Selected secret manager and environment integration | OPEN | Provider capability and architecture review |
| SCR-02 | Accountable owner role for each secret class | OPEN | Owner governance |
| SCR-03 | Rotation intervals and event-triggered rotation policy | OPEN | Threat model, provider capability and operational review |
| SCR-04 | Key management, backup and recovery design | OPEN | Security review; no custom cryptography |
| SCR-05 | Break-glass access and emergency revocation procedure | OPEN | Owner-approved operations runbook |
| SCR-06 | Final CSP directives and allowed-origin inventory | OPEN | Staging frontend/OAuth/payment/email tests |
| SCR-07 | HSTS subdomain/preload decision | OPEN | Domain and subdomain readiness review |
| SCR-08 | Cookie attributes and CSRF/session compatibility | OPEN | Auth provider capability and browser testing |
| SCR-09 | Monitoring/alerting for secret access and exposure | OPEN | Provider/plan review and incident integration |

## 5. Status

All inventory rows and configuration controls remain OPEN. This register contains no secret values and does not approve a secret manager, provider, rotation interval, CSP directive, cookie setting or production configuration. It does not authorize implementation or deployment.




## 6. Edge security provider capability and plan verification — SEC-01

**Status:** OPEN — provider capability inventory only; no Cloudflare plan or production configuration is approved.

### 4.1 Required capability inventory

| Capability | Required decision/evidence | Current status |
|---|---|---|
| DNS and authoritative zone | Zone ownership, DNSSEC, record inventory, proxy status and change authority. | OPEN — actual zone/account configuration not inspected in this document. |
| CDN/cache | Public asset cache policy, private-response bypass, purge/invalidation behavior, cache-key isolation and origin fallback. | OPEN — must be tested against the deployed app and authenticated routes. |
| DDoS/network protection | Confirm included protections, limits, escalation/support and whether application-layer needs require additional services. | OPEN — plan-specific scope and operational contacts not recorded. |
| WAF/custom rules | Confirm managed ruleset availability, custom-rule count, supported expressions/actions, logging/analytics and plan/add-on dependencies. | OPEN — exact account plan and zone entitlements must be checked. |
| Rate limiting | Confirm rule count, matching dimensions, counting characteristics, mitigation actions, API availability and any advanced-rate-limiting add-on. | OPEN — cannot assume the planned number or matching capabilities. |
| Bot mitigation | Distinguish Bot Fight Mode, Super Bot Fight Mode, Bot Management and Turnstile; confirm the actual product/plan and available signals. | OPEN — no bot product selected beyond Turnstile as a candidate. |
| Turnstile | Confirm widget quota, hostname restrictions, challenge/analytics availability, pre-clearance behavior, accessibility and verification API integration. | OPEN — current documentation lists Free plan support; account/widget configuration and application verification remain untested. |
| Origin protection | Verify that origin access cannot bypass the edge controls; trusted proxy headers and direct-origin restrictions must be validated with Vercel deployment. | OPEN — no deployed-origin evidence. |
| Logging/alerts/support | Confirm event sampling, retention, alert availability, support tier and who receives actionable notifications. | OPEN — provider plan and operational ownership unresolved. |

### 4.2 Current public documentation snapshot (2026-12-21)

The following is a planning snapshot from Cloudflare's public documentation, not proof of entitlement on the WHAT IF LAB account. Feature names, limits, add-ons and plan packaging may change; re-check the selected account/zone and current contract before procurement or production use.

- Cloudflare WAF overview states that WAF is available on all plans; its feature matrix distinguishes Free Managed Ruleset from broader managed-rule availability, lists one rate-limiting rule on Free, and lists Advanced Rate Limiting as unavailable on Free/Pro/Business unless purchased as a paid add-on.
- Cloudflare Turnstile plans documentation lists a Free plan with up to 20 widgets, all widget types, unlimited challenges and 10 hostnames per widget; Enterprise has higher hostname/analytics and additional options.
- Cloudflare Application Services plan comparison lists plan-dependent features such as Super Bot Fight Mode, Bot Management, rate-limit rule counts, Waiting Room and other controls. The exact product/plan comparison must be checked against the selected account because plan pages and feature-specific documentation can describe different product layers.

Official references:
- WAF overview and feature availability: https://developers.cloudflare.com/waf/
- Turnstile plan availability: https://developers.cloudflare.com/turnstile/plans/
- Application Services plan comparison: https://www.cloudflare.com/plans/application-services/
- Rate limiting rules: https://developers.cloudflare.com/waf/rate-limiting-rules/

### 4.3 Required verification before approval

1. Record the actual Cloudflare account/zone plan and any separately purchased add-ons; do not store account secrets.
2. Capture a feature-by-feature entitlement check for WAF managed rules, custom rules, rate-limit rules, Turnstile, bot features, DDoS, analytics/logging, support and Workers where relevant.
3. Confirm quotas, request/inspection limits, sampling, retention and support commitments from the current account UI/contract.
4. Map each selected edge control to a threat, protected route/resource, origin behavior, owner and fallback.
5. Test legitimate traffic, false positives, direct-origin attempts, authenticated/private cache isolation and application-level enforcement in Staging.
6. Record evidence, date, plan, zone, configuration revision and reviewer. Revalidate after plan/provider changes.

**Approval blockers:** actual plan/add-on inventory; origin topology; required feature set; provider limits; logging/alert access; test evidence; accountable operator. Do not claim the platform is protected merely because DNS is proxied or Turnstile is displayed in the UI.

## 7. Endpoint abuse and rate-limit decision matrix — SEC-02

**Status:** OPEN — policy structure defined; numeric thresholds, burst allowances and lockout durations are not approved.

| Endpoint class | Examples | Required dimensions to evaluate | Required control and recovery evidence |
|---|---|---|---|
| Authentication | Sign-in, registration, OAuth initiation/callback | IP/network, account identifier in privacy-preserving form, route, failure pattern and risk signals | Layered edge + application limits; generic responses; no account enumeration; progressive challenge where appropriate; safe recovery from false positives. |
| Verification/recovery | Email OTP resend/verify, password reset, MFA recovery | Account, destination, IP/network, challenge/session and recent failure pattern | Separate limits for send vs verify; resend cooldown and attempt controls; generic responses; abuse monitoring; no raw OTP/token logging. |
| Payment/financial | Checkout creation, refund requests, discount redemption, webhook ingress | Authenticated actor, transaction/entitlement, provider event ID and endpoint | User-action limits; idempotency and provider signature verification; do not rate-limit trusted webhook retries as ordinary browser traffic. |
| Community | Reports, comments, reactions, appeals, support submissions | Account, resource, route, IP/network and duplicate-content pattern | Prevent spam/harassment bursts while preserving legitimate reporting and appeal access; report limits must not suppress urgent safety escalation. |
| Privileged administration | Role changes, bulk export, security settings, sensitive account actions | Actor, permission, resource scope, session/MFA freshness and operation risk | Strong authorization and re-authentication; stricter limits; audit every denial/allow; alert on unusual bulk patterns. |
| General read/API | Search, Discover, public content, profile reads | IP/network, authenticated account where applicable, route and query/resource cost | Resource-aware quotas; pagination/query bounds; protect service capacity without exposing private resource existence. |
| Content creation | Topic/Connection/What If submissions, edits, comments | Account, resource ownership, route and moderation state | Per-account and per-operation controls; idempotency for retryable submissions; abuse handling separated from content-quality moderation. |

**Design constraints**
- Use layered edge and application controls; edge IP limits are not a substitute for account/resource-aware server controls.
- Consider shared networks, school networks, mobile carrier NAT, VPNs and accessibility so that one user's activity does not indiscriminately block unrelated users.
- Use generic responses where account existence or verification state could otherwise be enumerated.
- Keep limits separate for request creation, code/email sending, code verification and sensitive state changes.
- Define escalating responses (observe, slow, challenge, temporary deny, human review) and safe recovery/appeal; do not make permanent account restrictions an automatic consequence of a single rate-limit event.
- Record aggregate abuse telemetry with minimized identifiers; protect raw security signals and define retention under the privacy register.
- Numeric thresholds must be selected from baseline traffic, abuse simulations, provider capabilities, load testing and false-positive review. Do not copy arbitrary industry defaults.

**Required evidence:** per-route matrix; load/abuse test results; false-positive and shared-network tests; account-enumeration tests; retry/idempotency behavior; alert thresholds; owner and rollback procedure.

## 8. MFA freshness and sensitive-action re-authentication — SEC-03

**Status:** OPEN — risk-based policy contract; no universal freshness timeout is approved.

| Action class | Baseline requirement to define | Required decision/evidence |
|---|---|---|
| Ordinary low-risk navigation/read | Existing authenticated session may suffice, subject to account status and session policy. | Confirm no sensitive data or state change is exposed by the route. |
| Profile/privacy changes | Re-authentication strength based on sensitivity and risk; verify ownership of the affected account. | Define which changes trigger a fresh challenge and how concurrent sessions are handled. |
| Account security | Password/email change, MFA enrollment/disable/recovery, session revocation and account deletion confirmation require strong recent authentication; MFA for Owner/privileged Admin per baseline. | Define factor requirements, freshness by action, recovery safeguards, notification and session invalidation behavior. |
| Privileged administration | Role/permission grants, Owner recovery, security configuration, bulk exports and sensitive user actions require MFA and recent re-authentication. | Define whether step-up authentication is repeated per action or for a bounded workflow; audit actor, factor class and result without recording secrets. |
| Financial/high-impact actions | Refunds, payment configuration, bulk entitlement changes and sensitive financial exports require risk-appropriate step-up authentication and permission checks. | Align with TDOC-06/03; define transaction confirmation, replay protection and audit evidence. |

**Policy requirements**
- Freshness must be action-risk-based, not one universal timeout for all actions.
- The server determines authentication age from trusted provider/session metadata; client clocks and UI flags are not authoritative.
- A successful MFA challenge does not override account status, explicit DENY, resource scope or legal restrictions.
- Recovery must not be weaker than the factor it replaces. Factor reset/replacement, lost-device recovery and recovery-code use require a separately reviewed flow.
- Sensitive operations must fail closed when required freshness/factor metadata is absent or unverifiable.
- Define session invalidation and notification behavior after credential/factor changes.
- Store only minimal audit evidence (actor, action, timestamp, factor class/result, correlation ID); never log OTPs, recovery codes, shared secrets or tokens.

**Required evidence:** action-to-risk matrix; trusted provider metadata capability; freshness decision and Owner/security approval; MFA recovery threat assessment; step-up tests at just-before/at/after the chosen threshold; concurrent-session and revoked-session tests; audit/log redaction tests.

**Open decisions:** exact freshness windows by action; accepted MFA factors and fallback; provider support and metadata; recovery proof; re-challenge behavior for multi-step flows; permission codes; named policy owner and approval record.


## 9. PostgreSQL RLS policy-matrix contract — SEC-04

**Status:** OPEN — policy design requirements are consolidated; no executable SQL or production policy is approved.

The policy matrix must be maintained per protected table and operation, with at least:
- table/view/function and data classification;
- canonical domain owner and data owner role;
- operation (SELECT/INSERT/UPDATE/DELETE or approved RPC);
- subject class (anonymous, authenticated user, staff role, service/worker);
- account-status preconditions;
- row ownership, visibility, relationship and resource-scope predicate;
- required TDOC-03 permission identifier and DENY precedence;
- trusted identity/context source;
- whether a narrowly scoped server/service path is required and why;
- expected allow and deny outcomes;
- audit requirement;
- positive, negative, cross-account, revoked-role and direct API/database test IDs;
- reviewer, migration reference and approval state.

**Mandatory policy families:** profiles/private settings; Collections and private activity; content drafts/editorial records; comments/reactions/blocks; reports/moderation cases/evidence/appeals; billing/payment/refund/entitlements; notifications/preferences; support; consent/export/deletion; security/audit; storage metadata/private object references; roles/permissions/platform settings/job administration.

**Non-negotiable constraints:** deny by default; public reads only for currently public/published/visible records; do not trust user-editable JWT metadata for staff permissions; no service-role credential in browser; ordinary user requests must not depend on broad service-role bypass; audit rows are not mutable by ordinary application roles. Reviewed database functions must constrain execution privileges and search path.

**Required evidence:** complete table-operation policy matrix; schema-to-policy coverage report; reviewed SQL/migration; automated allow/deny and cross-account tests; staff-scope and account-state tests; staging evidence. Final policy SQL depends on approved schema and TDOC-03 permission catalog.

**Open decisions:** final table inventory; exact policy predicates; Supabase JWT/DB context contract; function ownership/search_path; migration reviewer and test runner; approved service-role exceptions.

## 10. Central authorization and trusted database context — SEC-05

**Status:** OPEN — canonical decision flow is specified; implementation pattern and trusted context are not selected or tested.

For each protected request, the server must authenticate using verified Supabase Auth context, derive actor UUID server-side, load current account status and role/grant state, apply DENY-overrides, check resource ownership/visibility/scope, require step-up authentication where applicable, and execute under least privilege. Client-supplied user IDs, role labels, permission arrays, account status and ownership claims are untrusted. Frontend visibility is never an authorization control.

The architecture decision must compare supported server-side patterns for passing trusted identity/context into PostgreSQL, including the security properties and limitations of Supabase request JWT claims, narrowly scoped database functions and server-mediated data access. It must explicitly cover transaction boundaries, connection pooling, context reset/isolation, RPC execution grants, function search_path, service-role use, stale authorization and immediate revocation behavior.

**Required evidence:** architecture decision record; trust-boundary/data-flow diagram; permission-evaluation contract owned by TDOC-03; tests for forged client claims, cross-user object access, stale/revoked roles, restricted accounts, pooled-connection context leakage, function privilege escalation and fail-closed dependency failures.

**Open decisions:** selected context propagation pattern; trusted claims/metadata source; server-only/service-role exception inventory; cache invalidation/revocation strategy; database function conventions; code ownership and review.

## 11. CSP and browser security-header policy — SEC-06

**Status:** OPEN — header families and validation scope are defined; exact directives and deployed evidence remain unapproved.

The Staging policy must cover Content-Security-Policy (including an explicit script/style strategy and source allowlist), HSTS, frame-ancestors/clickjacking protection, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and secure cookie attributes. The final CSP must be derived from actual application assets and approved integrations, not copied as a generic permissive wildcard policy.

Maintain a directive register containing directive, intended source, business/technical reason, owning integration, whether it permits script execution or framing, report-only/enforce state, exception owner, review date and test evidence. Inventory Auth/OAuth, transactional email links, payment UI/webhooks, analytics (if approved), Cloudflare challenges and any third-party scripts. Validate redirects, callback routes, embedded content and error pages.

**Rollout:** collect Staging report-only evidence first; resolve violations and false positives; obtain security review; then approve enforcement and regression tests. Do not enable HSTS preload or broad subdomain coverage without domain/subdomain inventory and rollback review.

**Required evidence:** exact header snapshot per environment; CSP violation report review; browser tests for XSS defense, framing, MIME sniffing, referrer leakage, cookie flags and legitimate integrations; rollback plan.

**Open decisions:** nonce/hash versus other script authorization strategy; exact source allowlist/directives; report endpoint and privacy-safe retention; HSTS max-age/includeSubDomains/preload; cookie scope/SameSite/Secure/HttpOnly values; enforcement approval.

## 12. Secret manager, key ownership and rotation — SEC-07

**Status:** OPEN — metadata inventory exists; manager, key custody and operational schedule are not selected.

Every secret entry must identify stable secret ID/class, purpose, consuming service, environment, accountable owner role, secret-manager reference (not value), access scope, authorized identities, last-rotation/activation metadata, rotation trigger, revocation procedure, exposure response and verification evidence. Cover database/service-role credentials, OAuth client secrets, payment/email credentials, webhook signing secrets, Cloudflare/deployment/GitHub credentials, encryption/signing keys and backup/recovery credentials.

Secrets must be environment-separated, least-privilege, unavailable to browser bundles and excluded from source, logs, analytics, screenshots and tickets. Rotation must support staged replacement where the provider permits, consumer update, verification, old-key revocation and incident linkage. Do not invent a universal rotation interval; use provider capability, exposure risk and key purpose.

**Required evidence:** selected manager/provider capability review; access-control matrix; key ownership and recovery model; rotation/revocation runbook; staging rotation rehearsal; secret-scanning CI tests; audit evidence.

**Open decisions:** manager product; key custodians and separation of duties; rotation intervals/triggers by class; KMS/HSM need; break-glass access; backup-key recovery and dual-control rules.

## 13. Append-only audit integrity and verification — SEC-08

**Status:** OPEN — immutable/auditable event requirements exist; cryptographic construction is not selected.

The audit design must specify canonical event serialization, encoding, field ordering, timestamp normalization, null/omitted-field treatment, hash algorithm, chain/genesis or checkpoint model, key use if signatures/MACs are selected, key rotation, verification procedure, tamper detection, concurrency ordering, partitioning/retention interaction and recovery after backup restore. Hashing alone does not prove authenticity if an attacker can rewrite both records and hashes; the trust anchor and restricted write path must be explicit.

Do not store secrets or unnecessary personal data in the event payload. Define how verification reports gaps, invalid links, missing checkpoints and authorized maintenance without silently rewriting history.

**Required evidence:** design decision record; deterministic serialization test vectors; concurrent append tests; tamper/alter/delete/reorder detection tests; key rotation/recovery tests if keyed; restore/continuity test; restricted audit-write permission review.

**Open decisions:** hash/signature algorithm; canonical serialization standard; chain vs periodic signed checkpoints; key custody; partition and retention compatibility; verification job ownership and alert routing.

## 14. Security monitoring provider, signals and retention — SEC-09

**Status:** OPEN — monitoring requirements are routed; provider, signal catalogue and retention remain unselected.

Create a monitoring inventory across edge/WAF, authentication, API/application, database/RLS denials, storage, privileged administration, secrets/deployments, dependencies, payment/webhook verification, background jobs and backups. Each signal must state source, event schema, severity, privacy classification, minimization/redaction, sampling, destination, alert condition, responder role, retention profile and test method.

Separate operational telemetry from append-only audit and restricted incident evidence. Do not treat dashboard metrics as a substitute for raw incident evidence. Avoid logging tokens, passwords, OTPs, payment secrets or full sensitive payloads. Provider selection must include regional processing, subprocessors, access control, export/deletion, outage behavior and cost.

**Required evidence:** provider/plan review; source-to-signal coverage matrix; alert routing tests; detection simulation; log-redaction tests; retention/deletion verification; access review.

**Open decisions:** monitoring/SIEM provider; event sources and sampling; alert thresholds; retention periods; on-call routing; privacy/legal approval and budget.

## 15. Incident severity targets and on-call coverage — SEC-10

**Status:** OPEN — lifecycle and record contract exist; response-time objectives and staffing are not approved.

Define an operational severity-response matrix for Critical/High/Medium/Low with detection/acknowledgement, triage, containment, escalation, status update and recovery objectives; coverage hours; primary/backup incident commander roles; Owner escalation; provider escalation; handover; absence/holiday coverage; and post-incident review deadline. Objectives must be feasible for the actual team and provider support tier. Do not fabricate 24/7 coverage or response SLAs.

**Required evidence:** approved rota/role coverage; contact and escalation tree; provider support entitlements; tabletop exercise; alert-to-acknowledgement timestamps; incident record completeness; post-incident action tracking.

**Open decisions:** response targets by severity; operating hours; named role assignments; backup coverage; external response provider; escalation channels; review cadence.

## 16. Security scanning and CI enforcement — SEC-11

**Status:** OPEN — required security checks are described; tools, thresholds and enforcement workflow remain unselected.

The CI security control plan must define source-code/static analysis, dependency and license review, secret scanning, infrastructure/configuration checks, container/build artifact scanning if applicable, dynamic testing in authorized Staging, and manual review for high-risk changes. Each check must specify tool/version, trigger, scope, severity mapping, failure behavior, suppression/exception process, evidence retention and owner.

Critical/High findings block release; they cannot be waived by risk acceptance. Only evidence-based severity reclassification may change that posture. Medium/Low exceptions must be scoped, time-bounded and approved under governance, without overriding legal/provider obligations. DAST must run only against explicitly authorized project environments.

**Required evidence:** tool-selection record; sample CI run; seeded-finding tests proving pipeline failure; suppression audit; authorized Staging DAST report; artifact/log redaction review.

**Open decisions:** toolchain and licensing; scan frequency; severity mapping; merge/deploy gate; exception approver; DAST environment and credentials; evidence retention.

## 17. Dependency update cadence and exceptions — SEC-12

**Status:** OPEN — supply-chain governance is required; cadence and exception authority are not approved.

Maintain an inventory of direct/transitive dependencies, runtime/toolchain, maintainer/source, license, current version, known vulnerability state, reachable usage where assessed and update owner. Define risk-based triage for actively exploited/Critical/High vulnerabilities, ordinary security fixes, routine updates and unsupported packages. The policy must include supported-version monitoring, lockfile integrity, provenance/signature checks where available, automated update PRs, compatibility testing, rollback and end-of-life response.

Exceptions require affected package/version, vulnerability/advisory, reason, exposure/reachability assessment, compensating control, accountable approver, expiry/review date and remediation plan. No permanent silent exception.

**Required evidence:** SBOM/dependency inventory; update PR workflow; vulnerability triage exercise; lockfile/provenance checks; expiry alerts; unsupported dependency report.

**Open decisions:** exact cadence and response SLAs; advisory sources; tool/provider; package-owner roles; exception permission; EOL policy; license review scope.

## 18. Production origin restriction and edge topology — SEC-13

**Status:** OPEN — logical edge boundary is documented; deployed origin isolation is unverified.

The deployment decision must document DNS/proxy topology, Vercel origin behavior, trusted proxy/header normalization, TLS mode and certificate lifecycle, direct-origin exposure, allowed ingress paths, health-check exceptions, preview/development separation, emergency access and edge-control failure behavior. Public traffic must not bypass controls merely by addressing an origin hostname/IP or an alternate deployment URL. Do not assume Cloudflare proxying alone hides or protects every origin path.

**Required evidence:** architecture diagram; provider capability/plan evidence; Staging direct-origin bypass tests; forwarded-header spoof tests; TLS/redirect/certificate tests; preview-host isolation; monitored configuration drift and rollback procedure.

**Open decisions:** final Vercel/Cloudflare topology; origin restriction mechanism supported by selected plan; trusted proxy list; preview deployment policy; health-check exceptions; operator access and failover.

## 19. Provider webhook verification and replay controls — SEC-14

**Status:** OPEN — provider-neutral contract exists; provider-specific cryptographic and freshness details remain unverified.

For each payment, email and other inbound provider webhook, maintain a provider-specific profile: official verification method and secret/key source; exact signed bytes/canonicalization; signature header/version; timestamp/freshness rules; replay/idempotency key; event-ID uniqueness; endpoint path; expected event types; account/environment binding; response behavior; retry semantics; secret rotation; failure logging and alerting. Verify signatures before trusting payload fields or performing state changes. Process events idempotently and reconcile against provider-authoritative state for financially sensitive effects.

Do not invent a universal replay window or signature algorithm; use the provider's current official specification and test vectors. Raw payload retention must be minimized and secrets redacted.

**Required evidence:** provider docs/version snapshot; valid/invalid signature tests; altered-body tests; stale/replayed/duplicate event tests; out-of-order delivery tests; sandbox reconciliation; secret rotation rehearsal.

**Open decisions:** final providers; per-provider signing algorithm/headers/timestamp tolerance; event allowlist; idempotency retention; retry/response contract; credential owner.

## 20. Storage malware/content scanning capability — SEC-15

**Status:** OPEN — safe-ingestion requirements exist; scanning provider and coverage are unverified.

The storage pipeline must define accepted file categories (including the MVP no-user-uploaded-media constraint), trusted admin/content-ingestion paths, quarantine state, maximum size/type policy, MIME/content signature validation, archive/decompression limits where applicable, malware/content scanning capability, scan timeout/failure behavior, re-scan on signature updates, safe transformation/metadata stripping, release decision, audit and deletion. Unscanned or scan-failed content must not be made publicly accessible unless an explicitly reviewed low-risk exception is approved for the relevant content class.

Do not assume Supabase Storage supplies a specific malware-scanning capability without provider evidence. If no supported scanner is selected, document the operational fallback and keep the affected ingestion path disabled or restricted.

**Required evidence:** provider/scanner capability and contract; isolated quarantine workflow; benign/malicious test corpus results in authorized Staging; MIME spoof/polyglot/oversize/archive-limit tests; failure-closed behavior; scan result audit and cleanup.

**Open decisions:** scanner/provider; supported content categories; scanning for admin-managed assets; file limits; quarantine location/access; timeout/retry; fallback and approval.

## 21. Security contact and vulnerability disclosure workflow — SEC-16

**Status:** OPEN — public contact and response process are not established.

Define a monitored security contact channel (for example, a dedicated security email or web form) and public disclosure policy that explains authorized testing boundaries, report contents, acknowledgement expectations, safe harbor/coordination language where legally approved, confidentiality, prohibited data access, coordinated disclosure and status communication. Define intake triage, severity assessment, duplicate handling, reproduction in controlled environments, evidence minimization, reporter communication, remediation tracking and disclosure approval.

Do not publish an address or response promise until the channel is provisioned, monitored and staffed. Do not invite testing against production or third-party systems without explicit authorization.

**Required evidence:** verified channel ownership and delivery test; approved disclosure policy; intake template; triage/response role; tabletop exercise; legal review; public-page review.

**Open decisions:** channel/address; accountable monitored role; acknowledgement/triage targets; disclosure/safe-harbor wording; legal reviewer; escalation and publication authority.

## 22. Security review cadence and independent assessment — SEC-17

**Status:** OPEN — review triggers exist; recurring schedule and external scope are not approved.

Define security review at minimum for material architecture/authentication/authorization/schema/provider changes, before G2/G3 gate decisions, before production launch and after material incidents. Establish periodic review frequency only after team capacity, system change rate, threat exposure and budget are assessed. Independent assessment scope should cover identity/session, authorization/RLS, privacy boundaries, APIs/webhooks, storage, infrastructure/origin, CI/CD/supply chain, incident readiness and recovery. Assessors must be authorized, independent of the controls they assess, and bound by written scope and data-handling terms.

**Required evidence:** approved review calendar; change-trigger checklist; assessor scope/authorization; findings register; remediation/retest records; Owner gate decision.

**Open decisions:** periodic cadence; internal reviewer roles; external assessor and budget; assessment timing/scope; remediation SLAs; independence/conflict rules.

## 23. Security dashboard permissions and incident workflow schema — SEC-18

**Status:** OPEN — incident record contract and dashboard projection exist; complete permission/schema mapping remains unresolved.

The security dashboard is a restricted operational projection, not the authoritative incident lifecycle or evidence store. Define data fields and access by role for incident list/detail, severity, affected services/data classes, assignments, response phase, containment/recovery milestones, evidence references, communications/legal assessment, corrective actions and closure evidence. Sensitive evidence payloads remain in a separate restricted store; dashboard users see only metadata permitted by TDOC-03.

Create a role-action matrix for Owner, Security/Incident Commander role (if approved), Admin, Moderator, Content Editor and ordinary users, including view/list, assign, classify, escalate, add sanitized notes, attach evidence references, export, close/reopen and change retention/hold. Enforce server-side permissions, least privilege, separation of duties and append-only audit. A dashboard status must never silently mark a security incident resolved or alter the canonical audit trail.

**Required evidence:** TDOC-03 permission IDs; TDOC-02 logical schema and relationships; TDOC-11 screen/data contract; restricted evidence-store linkage; RLS/server authorization tests; audit and cross-role access tests.

**Open decisions:** incident-specific permission catalog; role assignments and deputies; schema fields/state transition ownership; evidence reference model; export authority; close/reopen approval; retention/hold permissions.

## 24. SEC-04–SEC-18 consolidated disposition

All 15 issue profiles above are **PARTIAL / OPEN**. This is a substantive requirements consolidation, not implementation or closure. No RLS SQL, authorization middleware, CSP values, secret manager, cryptographic audit scheme, monitoring provider, incident rota, scanner toolchain, dependency policy, origin restriction, webhook verification code, malware scanner, public security contact or dashboard schema has been configured or deployed.

The following remain explicit approval/evidence dependencies: final schema and permission catalog; provider/plan capability; environment-specific Staging tests; named accountable roles; operational staffing; legal review; tool/provider procurement; Owner-approved policy decisions.

**END — SECURITY CONFIGURATION REGISTER DRAFT 0.2**
