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
