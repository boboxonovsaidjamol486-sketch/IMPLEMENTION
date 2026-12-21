# WHAT IF LAB — Security Configuration Register

**Status:** Working governance artifact — Draft 0.1; NOT APPROVED  
**Branch:** `docs/ar-01-schema-union`  
**Scope:** Secret metadata inventory and browser security-header validation register. This document must never contain secret values.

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

**END — SECURITY CONFIGURATION REGISTER DRAFT 0.1**


## 4. Edge security provider capability and plan verification — SEC-01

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

## 5. Endpoint abuse and rate-limit decision matrix — SEC-02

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

## 6. MFA freshness and sensitive-action re-authentication — SEC-03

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
