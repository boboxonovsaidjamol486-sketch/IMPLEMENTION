# TDOC-11 — SECURITY ARCHITECTURE, THREAT MODEL & SECURITY CONTROLS SPECIFICATION

**Project:** WHAT IF LAB  
**Document ID:** TDOC-11  
**Version:** Working Draft 0.1  
**Status:** APPROVED FOR M1 FOUNDATION SCOPE ONLY — Owner G2 authorization, 2026-12-27 (decision register §16). Later-phase content remains draft. Where the text below still says Draft or "not approved", this line governs for M1.  
**Workstream:** AR-10 — Security Architecture & Threat Model  
**Branch:** `docs/ar-01-schema-union`  
**Authority:** CR-037; approved PRD Sections 02, 03 and 11; CR-015, CR-016, CR-031, CR-036; Owner Decisions OD-01–OD-08; TDOC-02, TDOC-03, TDOC-04, TDOC-07, TDOC-09 and TDOC-10

> This specification defines defensive security architecture, security requirements and verification criteria. It is not authorization to test or access systems without permission. Security validation must be conducted only against systems and environments explicitly controlled or authorized by WHAT IF LAB. No production migrations, RLS SQL, firewall rules, secret rotation, infrastructure configuration, penetration testing, deployment or production changes are authorized by this draft.

---

## 1. Purpose and scope

This document defines the platform-wide security architecture for WHAT IF LAB. It establishes security boundaries, threat-model methodology, defensive controls, monitoring requirements, incident handling and release acceptance criteria across:

- browser/frontend;
- API and backend services;
- Supabase Auth and account lifecycle;
- authorization and PostgreSQL Row Level Security (RLS);
- database and object storage;
- background jobs, Transactional Outbox and webhooks;
- Cloudflare edge and infrastructure;
- third-party providers and software supply chain;
- administrative operations and audit;
- development, staging and production environments;
- security testing and vulnerability disclosure.

The goal is to prevent unauthorized access, privilege escalation, account takeover, data exposure, service abuse, payment-related abuse, operational compromise and accidental security regressions.

This document is cross-cutting. It does not replace domain specifications or define executable production configuration.

## 2. Governing requirements and security principles

### 2.1 Approved product baseline

CR-037 records PRD Section 11 — Security, Privacy & Legal Requirements — as Approved. Approval means the product requirements and architectural decisions have been agreed. It does not mean implementation, security testing, legal review, provider due diligence or production deployment is complete.

The PRD requires a layered security architecture covering frontend, backend, database, authentication, infrastructure and operational processes.

### 2.2 Mandatory security principles

1. **Least Privilege:** every user, service and operator receives only the access needed for its assigned task.
2. **Defense in Depth:** no single control is treated as sufficient protection.
3. **Secure by Default:** protected resources deny access unless a valid policy explicitly permits it.
4. **Zero Trust:** requests are authenticated and authorized based on current trusted context; network location alone is not trust.
5. **Privacy by Design:** security controls minimize personal-data exposure.
6. **Fail Securely:** missing, stale or uncertain authorization/security context must not result in access.
7. **Separation of Duties:** sensitive operations require appropriate role separation and review.
8. **Accountability:** security-sensitive actions produce protected audit evidence.
9. **Resilience:** controls must remain safe under retries, partial failures, concurrency and recovery.
10. **Continuous Verification:** security assumptions are tested at design, implementation, release and operation stages.

### 2.3 Threat coverage

The security program must account for:

- unauthorized access and account takeover;
- privilege escalation and broken access control;
- personal-data leakage;
- SQL injection and unsafe query construction;
- cross-site scripting (XSS);
- cross-site request forgery (CSRF);
- insecure direct object references (IDOR/BOLA);
- server-side request forgery (SSRF);
- spam, bot abuse and API abuse;
- payment fraud and webhook manipulation;
- session misuse and recovery-flow abuse;
- unsafe file handling;
- security misconfiguration;
- insider threats;
- exposed credentials and secrets;
- dependency and software supply-chain risks;
- denial-of-service and resource exhaustion;
- backup, deployment and recovery failures;
- privacy and deletion-control failures.

### 2.4 Severity model

Use four security severities:

| Severity | Meaning | Release posture |
|---|---|---|
| CRITICAL | A credible severe compromise of confidentiality, integrity or availability, such as broad unauthorized data access or privileged control. | Release blocked; immediate containment and remediation. |
| HIGH | Serious exploitable weakness with material impact on accounts, sensitive data, authorization or core platform integrity. | Release blocked until resolved or formally reclassified through documented evidence and approval. |
| MEDIUM | Meaningful weakness with limited scope or effective compensating controls. | Remediation tracked to a defined deadline before or after release according to risk approval. |
| LOW | Limited-impact weakness or hardening opportunity. | Planned remediation and tracking. |

Severity must be assigned using exploitability, affected assets, privileges required, user impact, exposure, likelihood and compensating controls. A severity label must not be lowered merely to avoid a release block.

---

## 3. Security architecture and trust boundaries

### 3.1 Logical security layers

The platform uses the following defensive layers:

1. **Edge protection:** DNS, TLS, Cloudflare controls, request filtering, bot mitigation and rate limiting where configured.
2. **Browser security:** safe rendering, secure cookies, browser security headers, input handling and minimal client-side secrets.
3. **Application/API security:** authenticated requests, centralized authorization, schema validation, safe errors, abuse controls and idempotency.
4. **Identity security:** Supabase Auth, verified email, OAuth, MFA, recovery and session revocation.
5. **Database security:** PostgreSQL RLS, least-privilege database access, constraints, transactional integrity and protected audit.
6. **Storage security:** private-by-default object access, database metadata, scoped policies and lifecycle cleanup.
7. **Asynchronous processing:** Transactional Outbox, idempotent workers, leases, bounded retries and Dead Letter Queue.
8. **Operations security:** environment separation, secret management, controlled deployments, monitoring, incident response and recovery.
9. **Governance:** role separation, audit, security review, privacy review and release gates.

The layers must reinforce one another. Edge filtering does not replace API authorization; API authorization does not replace RLS; RLS does not replace secure application design.

### 3.2 Trust-boundary model

| Boundary | Trusted input | Untrusted input | Required control |
|---|---|---|---|
| Browser → Edge | Valid TLS connection and configured platform domain | Browser fields, headers, query strings, client state and automated traffic | TLS, edge policy, request limits and origin validation |
| Edge → Application | Verified platform routing context | Forwarded headers and client-controlled metadata unless explicitly normalized | Trusted proxy configuration and server-side validation |
| Browser → API | Verified Supabase Auth context after server validation | User IDs, role names, permission arrays, account status and object IDs supplied by client | Authentication, authorization, schema validation and ownership checks |
| API → Database | Server-created query context and least-privilege credentials | Any value derived from user input until validated | Parameterized queries, RLS, constraints and transaction boundaries |
| Application → Storage | Server-authorized object operation | Object path, claimed ownership, MIME type and file metadata from client | Storage policies, ownership checks and safe file validation |
| Provider → Webhook | Cryptographically verified provider event under documented scheme | Unverified body, headers, event ID and replayed requests | Signature verification, freshness/replay checks and idempotency |
| Worker → External provider | Scoped server-side credential and approved job | Queue payload until validated against trusted state | Allowlisted payloads, least privilege, idempotency and sanitized logs |
| Staff → Admin API | Authenticated staff identity and current delegated permission | Client-supplied role, target scope or claimed emergency reason | MFA, recent re-authentication, server authorization and audit |

### 3.3 Data-flow requirements

Each major feature must document:

- protected assets and data classes;
- data source and destination;
- trust boundaries crossed;
- identity and authorization context;
- third-party dependencies;
- secrets or credentials involved;
- failure modes and fallback behavior;
- audit and monitoring events;
- privacy and retention implications.

A new external integration, privileged endpoint, sensitive data category or trust-boundary change requires a security review before implementation.

### 3.4 Architecture invariants

The following invariants must remain true:

- Supabase Auth is the identity, credential and provider-managed session authority.
- The application does not create a second password/token store.
- Authorization is server-side and database-level, not UI-only.
- Protected tables use RLS where applicable.
- Supabase service-role credentials never reach a browser client.
- Roles and permissions are resolved from trusted server-side state, not user-editable metadata.
- Sensitive operations are audited through the shared append-only audit architecture.
- Secrets and unnecessary personal data are excluded from logs and audit metadata.
- Background work is retry-safe and idempotent.
- No unresolved Critical or High security issue is accepted for release.

---

## 4. Assets and security objectives

### 4.1 Protected assets

| Asset | Security objective | Classification / owner |
|---|---|---|
| Supabase Auth identities and credentials | Prevent account takeover and unauthorized identity changes | RESTRICTED / Auth |
| User profiles and private settings | Preserve confidentiality and integrity | CONFIDENTIAL / Profile |
| Roles, permissions and Owner controls | Prevent privilege escalation and unauthorized administration | RESTRICTED / Authorization |
| Published and unpublished content | Preserve integrity, provenance and visibility | PUBLIC or INTERNAL/CONFIDENTIAL by state / Content |
| Community records and moderation evidence | Protect user safety, confidentiality and decision integrity | CONFIDENTIAL/RESTRICTED / Community |
| Billing and refund records | Preserve financial integrity and confidentiality | RESTRICTED / Billing |
| Security and audit records | Preserve evidence and prevent unauthorized modification | RESTRICTED / Security |
| Notification destinations and provider metadata | Prevent disclosure and message misuse | CONFIDENTIAL/RESTRICTED / Notifications |
| Export/import artifacts | Prevent cross-account disclosure and unsafe processing | RESTRICTED / Privacy |
| Storage objects and metadata | Enforce object ownership, visibility and lifecycle | Classification follows object / Storage |
| Provider credentials and encryption keys | Prevent service compromise | RESTRICTED / Infrastructure |
| Backups and recovery records | Preserve availability, confidentiality and deletion integrity | RESTRICTED / Infrastructure |

### 4.2 Security objectives

- **Confidentiality:** only authorized subjects and services can access data.
- **Integrity:** records, permissions, content versions, financial state and audit evidence cannot be changed by unauthorized actors.
- **Availability:** platform services remain resilient against failures and abusive resource consumption.
- **Authenticity:** identity, provider events and sensitive state transitions are verified.
- **Accountability:** important actions can be attributed to a verified actor or service.
- **Privacy:** only necessary personal data is processed and disclosed.
- **Recoverability:** secure operation can be restored without reintroducing revoked access or deleted data.

---

## 5. Threat modeling methodology

### 5.1 Required assessment

Every major feature and material security change must undergo a documented threat assessment before implementation approval.

The assessment identifies:

1. feature and system boundary;
2. protected assets;
3. user, staff and service actors;
4. entry points and data flows;
5. trust boundaries;
6. threats and abuse cases;
7. existing and proposed mitigations;
8. residual risk;
9. severity and likelihood;
10. verification method;
11. responsible reviewer;
12. approval and review date.

### 5.2 Threat-model categories

Use a structured threat taxonomy such as STRIDE as a review aid:

| Category | Defensive question |
|---|---|
| Spoofing | Can an actor impersonate a user, staff member, service or provider? |
| Tampering | Can data, permissions, requests or state transitions be modified without authorization? |
| Repudiation | Can an important action occur without reliable audit evidence? |
| Information Disclosure | Can private data, credentials or internal state be exposed? |
| Denial of Service | Can an actor exhaust platform resources or prevent legitimate use? |
| Elevation of Privilege | Can an actor obtain permissions beyond their authorization? |

This taxonomy is a checklist, not a claim that all threats are fully covered by one model.

### 5.3 Risk register

Each feature assessment must maintain a risk register containing:

- unique risk ID;
- affected feature/component;
- threat description;
- asset and data class;
- pre-control severity;
- mitigation/control;
- residual severity;
- verification evidence;
- owner;
- status;
- acceptance/release decision.

Risk acceptance must be explicit, scoped and time-bounded. Critical and High risks cannot be waived to ship a release.

### 5.4 Change-triggered reassessment

Repeat or update the assessment when:

- authentication or authorization changes;
- new roles or permissions are introduced;
- a new provider or webhook is added;
- a database/storage trust boundary changes;
- public/private visibility rules change;
- a sensitive feature is introduced;
- a security incident reveals an incorrect assumption;
- a dependency or infrastructure change materially changes exposure.

---

## 6. Identity and authentication security

### 6.1 Identity authority

Supabase Auth remains the sole authority for:

- account credentials;
- password verification and secure password storage;
- email verification;
- supported OAuth identity;
- provider-managed authentication sessions;
- password reset and supported recovery flows;
- MFA enrollment/challenge state where supported.

The platform profile remains separate from Auth identity. Do not duplicate passwords, password hashes, OTP secrets, recovery secrets, access tokens or refresh tokens in application tables.

### 6.2 Authentication requirements

The product baseline requires:

- email/password authentication;
- mandatory email verification;
- Google OAuth;
- time-limited, single-use password reset;
- secure account recovery;
- brute-force protection and authentication rate limits;
- password-change and suspicious-login notifications;
- new-device sign-in notifications where supported;
- individual session revocation and sign-out from all devices;
- secure password hashing managed by the trusted Auth provider.

Authentication responses must avoid unnecessary account enumeration. Error messages must be useful without confirming whether an arbitrary email/account exists.

### 6.3 Multi-factor authentication

- Owner: mandatory MFA.
- Privileged Admin: mandatory MFA.
- Moderator and Content Editor: recommended MFA under the product baseline.
- Registered User: optional unless policy or risk requires otherwise.
- Authenticator application and recovery codes are supported product requirements.

MFA recovery must be treated as a high-risk identity operation. Recovery must not be weaker than the authentication it replaces. Recovery codes must be protected by the Auth provider or an approved secure design; they must never be written to ordinary logs or exposed after their initial secure presentation.

### 6.4 Sensitive-action verification

Recent re-authentication or MFA verification is required according to action risk for:

- privileged role/permission changes;
- Owner/security configuration changes;
- bulk data export;
- account deletion and sensitive recovery;
- refunds and financially sensitive operations;
- permanent bans and high-impact moderation decisions;
- provider credential/configuration changes;
- production configuration changes;
- large-scale data operations.

The exact verification freshness window and challenge method remain open until the authentication implementation and threat model are approved. Do not invent a universal timeout in this draft.

### 6.5 OAuth and account linking

- Use provider-supported OAuth flows and validated redirect URIs.
- Validate identity-provider responses through the trusted Auth integration.
- Do not trust a client-supplied provider identity as proof of account ownership.
- Account linking must verify control of the identities being linked.
- Prevent unintended account takeover through email/provider collision.
- Unlinking must preserve at least one valid recovery/authentication route where required.
- OAuth client secrets remain server-side.

### 6.6 Password and recovery protection

- Passwords are handled only by the trusted Auth provider.
- Reset/recovery links must be time-limited and single-use.
- Recovery operations must be rate-limited and audited without recording secret values.
- A password reset must not silently bypass MFA or privileged-account controls.
- Security notifications should be sent for password and recovery changes.
- Support personnel must not ask users to disclose passwords, OTPs or recovery codes.

---

## 7. Session and device security

### 7.1 Session authority

Supabase Auth manages session credentials and supported revocation. The application must use documented Auth interfaces and must not couple its migrations to undocumented internal Auth tables.

### 7.2 Session controls

Users must be able to:

- view supported active-session/device metadata;
- review relevant sign-in activity;
- revoke an individual session where supported;
- sign out from all devices.

Session tokens must never be displayed in the UI, stored in analytics, written to logs or copied into application profile tables.

### 7.3 Session metadata

If the product requires a session-management view beyond provider-supported interfaces, a metadata-only projection may be designed. It must not store bearer tokens, refresh tokens or equivalent secrets.

Device/browser information must be minimized and retained under TDOC-10. Device labels are informational, not proof of identity.

### 7.4 Revocation and account-state checks

- High-risk actions must check current account status and authorization.
- Revoked/expired role assignments must stop authorizing subsequent requests.
- Authorization caches must not delay permission revocation beyond an explicitly approved and tested design.
- Account suspension, ban and deletion must trigger the required session/access revocation.
- A delayed background worker must not be the only enforcement mechanism for expired permissions or restricted accounts.

---

## 8. Authorization architecture

### 8.1 Canonical authority

TDOC-03 remains the sole owner of:

- canonical roles;
- permission identifiers;
- role-to-permission mapping;
- multiple-role behavior;
- DENY-overrides behavior;
- temporary grants and expiry;
- resource scope and ownership;
- sensitive-action verification;
- server-side authorization evaluation.

TDOC-11 does not introduce new role names or permission codes.

### 8.2 Authorization decision sequence

For every protected request, the server must:

1. authenticate the request and derive actor UUID from verified Supabase Auth context;
2. load current canonical account status;
3. reject prohibited account states/actions;
4. resolve current, non-expired role assignments;
5. resolve applicable grants and permission overrides;
6. apply explicit DENY-overrides behavior;
7. enforce Owner invariants and separation-of-duty constraints;
8. evaluate resource ownership, scope and visibility;
9. require recent re-authentication/MFA for sensitive actions;
10. perform the operation under least-privilege database access;
11. write an append-only audit event where required.

Missing permissions, unknown policy codes, stale identity/authorization context or failed policy dependencies must fail closed.

### 8.3 Frontend is not an authorization boundary

- Hiding a button does not authorize or deny an API operation.
- Client-side role labels are presentation only.
- Client-supplied user IDs, role names, permissions and account status are untrusted.
- Every protected API/server action must independently verify identity, permission, scope and resource ownership.
- Direct API/database access must be tested even when the UI appears correct.

### 8.4 Object-level authorization

Every read, update, delete, export or action against a resource must validate:

- the actor's identity;
- the resource's actual owner;
- current visibility;
- resource lifecycle state;
- moderation restrictions;
- account status;
- role and permission scope;
- data classification and need-to-know constraints.

An opaque UUID or difficult-to-guess identifier is not an authorization control.

### 8.5 Privileged operations

Privileged actions require:

- explicit permission;
- correct scope;
- recent authentication/MFA where required;
- reason capture where specified;
- transactionally consistent state change;
- append-only audit;
- notification/escalation where required.

Owner protection is not a blanket bypass of audit, re-authentication, law or system integrity.

---

## 9. PostgreSQL Row Level Security (RLS)

### 9.1 RLS policy principles

Applicable protected tables must use PostgreSQL RLS together with server-side authorization.

Required principles:

- deny by default;
- allow only explicit operations and scopes;
- enforce row ownership and visibility;
- use trusted server-side identity context;
- avoid trusting user-editable JWT metadata for staff roles or permissions;
- separate private profile, billing, moderation, support and audit access paths;
- prevent ordinary application roles from modifying append-only audit records;
- keep service-role credentials server-side.

### 9.2 Tables requiring protection

RLS must be evaluated for all applicable:

- user/profile and privacy-setting tables;
- Collections and private activity;
- content drafts and restricted editorial records;
- comments, reactions and block relationships;
- moderation reports, cases, evidence and appeals;
- billing, subscription, payment and refund records;
- notification records and preferences;
- support records;
- consent, export/import and deletion requests;
- security and audit records;
- storage metadata and private object references;
- platform settings, roles, permissions and job administration.

Public read access must be explicitly limited to records that are currently public, published and visible under the relevant domain policy.

### 9.3 Policy design and testing

- RLS policies must align with TDOC-03 permission and account-status rules.
- Avoid broad policies that unintentionally grant access to every row.
- Avoid relying on a service-role bypass for ordinary user requests.
- Use reviewed database functions only when their execution privileges and search path are safely constrained.
- Verify policy behavior for anonymous, authenticated, staff, restricted and revoked contexts.
- Test both allowed and denied paths.
- Test direct database/API access, not just application UI behavior.

### 9.4 RLS acceptance

No protected table may enter production without:
- documented owner and classification;
- policy matrix;
- reviewed SQL/migration;
- positive tests;
- negative tests;
- cross-account isolation tests;
- staff-scope tests;
- audit verification where required.

Executable RLS policy SQL is intentionally deferred until schema, permission catalog and Supabase execution context are jointly approved.

---

## 10. API and application security

### 10.1 Input validation

Every API/server action must validate:

- type;
- length;
- format;
- allowed values;
- object relationships;
- ownership/scope;
- current state;
- request size;
- content-specific constraints.

Validation must be server-side. Client validation is usability support only.

### 10.2 Safe database access

- Use parameterized queries or safe query-builder operations.
- Never construct SQL by concatenating untrusted input.
- Use database constraints to protect invariants even when application validation exists.
- Apply least-privilege database credentials.
- Keep transaction boundaries around multi-record state changes.
- Avoid returning internal SQL, stack traces or secrets in client-facing errors.

### 10.3 API authentication and authorization

- Protected endpoints require a verified identity context.
- Authorization must be checked on every request.
- Resource IDs supplied by clients must be resolved under ownership and scope rules.
- Administrative endpoints require explicit privileged permissions.
- Sensitive operations require re-authentication/MFA as applicable.
- Internal service endpoints must authenticate the calling service and constrain its scope.
- CORS is not an authentication or authorization mechanism.

### 10.4 Rate limiting and resource controls

Rate limiting is required for at least:

- sign-in and authentication attempts;
- email verification and resend;
- password reset and recovery;
- OAuth linking;
- MFA challenge/recovery;
- comments, reactions and mentions where abuse is possible;
- reports and appeals;
- search and discovery endpoints where resource-intensive;
- imports and exports;
- sensitive administrative operations;
- payment and provider webhook processing.

Controls should use layered signals such as account, IP/network and endpoint/action context. Avoid relying on a single signal as the sole abuse control.

Exact thresholds, windows, burst allowances, lockout behavior and escalation rules remain open. They must be established through measured load/abuse testing, privacy review and Owner approval. Do not copy arbitrary numeric limits into production.

### 10.5 Request and response controls

- Enforce request-size limits.
- Validate content type and schema.
- Use safe, consistent error responses.
- Avoid leaking account existence, private object existence or internal security state.
- Apply appropriate CORS allowlists.
- Use CSRF protections for cookie-authenticated state-changing flows as applicable.
- Avoid open redirects; validate redirect destinations.
- Apply safe caching rules to private and authenticated responses.
- Use appropriate security headers and CSP.
- Prevent clickjacking using appropriate browser controls.
- Do not expose internal service URLs or privileged operational details unnecessarily.

### 10.6 File and import security

- Validate file type, size and structure server-side.
- Do not trust filename extensions or client-supplied MIME type alone.
- Treat imported content as untrusted data.
- Never execute uploaded scripts, macros or active content.
- Prevent unsafe archive/path handling.
- Use approved scanning controls where supported and proportionate.
- Store private files in private buckets with scoped access.
- Keep temporary import/export artifacts isolated and expire them under TDOC-10.
- The MVP restriction on user image uploads remains in force.

### 10.7 SSRF and outbound requests

Any server-side feature that fetches external URLs must be separately threat-assessed. Prefer fixed provider endpoints and allowlisted destinations. Do not allow arbitrary user-supplied URLs to become unrestricted server-side fetch targets. Validate destinations and redirects, constrain network access and avoid exposing internal service metadata.

The initial MVP should avoid arbitrary URL-fetch features unless a documented product requirement and security review justify them.

---

## 11. Browser and frontend security

### 11.1 Safe rendering

- Treat user-generated content as untrusted.
- Escape/encode content for its output context.
- Use safe rendering components.
- Avoid injecting raw HTML unless a separately reviewed sanitization design exists.
- Sanitize supported rich-text content using an allowlist model.
- Prevent untrusted data from becoming executable script or markup.

### 11.2 Browser security headers

The deployment/security configuration must define appropriate:

- Content Security Policy (CSP);
- Strict-Transport-Security (HSTS);
- frame-ancestors or equivalent clickjacking protection;
- X-Content-Type-Options;
- Referrer-Policy;
- Permissions-Policy;
- secure cookie attributes where cookies are used.

Exact directives and values must be validated against the final frontend, OAuth callbacks, email links, payment integrations and required third-party assets. Do not publish an untested CSP that breaks authentication or weakens security through broad wildcards.

### 11.3 Client-side secret boundary

Never include in browser bundles, public source maps, client environment variables or browser storage:

- Supabase service-role key;
- database credentials;
- payment-provider secret;
- email-provider secret;
- webhook signing secret;
- deployment token;
- private encryption key;
- privileged internal API credential.

Only intentionally public client configuration may be exposed. Public configuration is not a substitute for authorization.

### 11.4 Local storage and browser state

- Do not place high-value secrets in localStorage or other script-readable storage.
- Use provider-supported secure session handling.
- Do not cache sensitive API responses in shared/public caches.
- Clear user-specific state on sign-out/account switch.
- Avoid persisting unnecessary private profile or moderation data in browser storage.
- Ensure logout and session revocation are reflected in protected API access.

---

## 12. Edge, infrastructure and network security

### 12.1 Cloudflare edge

Cloudflare is part of the planned infrastructure architecture. Exact feature availability and configuration depend on the selected plan and deployment.

The edge-security design should consider:

- TLS enforcement and secure origin configuration;
- DNS and domain protection;
- rate limiting and bot mitigation;
- request-size and protocol controls;
- origin access restrictions where supported;
- security event visibility;
- protection against abusive traffic;
- safe cache behavior for authenticated/private responses.

Edge controls supplement, not replace, application authentication, authorization and database RLS.

### 12.2 Origin protection

- Restrict direct origin access where the deployment architecture supports it.
- Trust forwarded headers only from known, correctly configured proxies.
- Do not treat arbitrary client-provided forwarding headers as verified IP or identity.
- Ensure origin TLS and certificate configuration are maintained.
- Avoid exposing database or internal service ports publicly unless explicitly required and secured.

### 12.3 Environment separation

Development, Staging and Production must use separate:

- credentials and secrets;
- OAuth application configuration where appropriate;
- database projects or isolated databases;
- storage buckets;
- webhook endpoints;
- provider test/live credentials;
- deployment permissions;
- logging/monitoring access.

Production data must not be copied into lower environments by default. See TDOC-10.

### 12.4 Deployment security

- Restrict production deployment permissions.
- Require reviewed changes and protected branch controls appropriate to team size.
- Keep secrets out of source control and build logs.
- Pin and review build/deployment dependencies.
- Maintain reproducible deployment records.
- Use staged rollout/rollback procedures where supported.
- Verify migrations and backups before high-impact changes.
- Audit production configuration changes.
- Do not permit unreviewed changes to bypass release gates.

---

## 13. Secrets and cryptographic controls

### 13.1 Secret inventory

The secret inventory must include, where applicable:

- Supabase service-role keys;
- database credentials;
- OAuth client secrets;
- payment-provider credentials;
- webhook signing secrets;
- email-provider credentials;
- Cloudflare/deployment tokens;
- GitHub integration credentials;
- encryption keys;
- backup credentials;
- internal service credentials.

Each secret must have an owner, purpose, storage location, access scope, rotation/revocation procedure and exposure-response plan.

### 13.2 Storage and access

- Store secrets only in approved server-side secret management.
- Limit access to the services/operators that require them.
- Never place secrets in frontend code, public repositories, issue comments, screenshots, analytics or unrestricted logs.
- Use separate credentials for Development, Staging and Production.
- Prefer scoped credentials over broad account-level tokens.
- Review provider permissions and remove unused credentials.

### 13.3 Rotation and exposure response

- Define rotation procedures before production launch.
- Revoke exposed credentials promptly.
- Replace affected credentials and verify dependent services.
- Review logs and access history for potential misuse.
- Record the incident and resulting changes.
- Do not treat a secret as safe merely because it was deleted from the latest source revision; exposed credentials must be rotated/revoked.

### 13.4 Encryption

- Use HTTPS/TLS for data in transit.
- Use encryption at rest for databases, storage and backups where supported.
- Protect encryption keys separately from the data they protect.
- Define key access, rotation, backup and recovery.
- Avoid custom cryptographic algorithms.
- Use provider-supported, reviewed cryptographic mechanisms.
- Do not log plaintext secrets or sensitive cryptographic material.

Exact cipher suites, key sizes, rotation intervals and key-management provider are implementation/security decisions requiring current provider documentation and review.

---

## 14. Webhook and external integration security

### 14.1 General rules

Every provider integration must document:

- provider identity and purpose;
- data shared;
- credentials and scopes;
- trust boundary;
- authentication method;
- webhook behavior;
- retry/idempotency model;
- error handling;
- monitoring;
- data retention and deletion;
- provider exit/revocation plan.

### 14.2 Webhook verification

For each provider webhook:

- verify signatures using the provider's documented method;
- validate timestamp/freshness or replay protections where supported;
- reject malformed or unauthenticated requests;
- do not trust client/browser claims of provider status;
- process event IDs idempotently;
- validate event type and expected state transition;
- avoid logging full payloads containing personal data or secrets;
- restrict endpoint behavior to the minimum required operations.

### 14.3 Payment webhooks

CR-015 requires payment webhooks to use signature verification, idempotency and retry handling.

Payment-provider events must not directly grant entitlements solely because a browser redirects to a success page. The server must reconcile verified provider events with the platform's billing state machine and audit relevant transitions.

Payment-provider selection and legal/merchant eligibility remain outside this document. Do not assume Paddle or any other provider has been contractually approved or configured.

### 14.4 Email-provider webhooks

Email-provider events must be authenticated and deduplicated. Delivery, bounce and complaint state must not be accepted from a client-side report. Do not place OTPs, recovery links or sensitive account details in unrestricted provider logs.

### 14.5 Provider failure

If verification fails, event identity is unknown, or the state transition is invalid:
- do not perform the privileged side effect;
- record a sanitized security event;
- return the provider-appropriate response;
- allow safe retry only under the documented idempotency design;
- alert operators for repeated suspicious failures.

---

## 15. Background jobs, Outbox and asynchronous security

### 15.1 Shared architecture

Use the shared Transactional Outbox and job infrastructure defined in TDOC-02. Do not create a separate competing queue or event authority for security-sensitive work without an approved architecture decision.

### 15.2 Worker controls

- Workers use scoped server-side credentials.
- Queue payloads are treated as untrusted until validated against authoritative state.
- Jobs use idempotency keys and leases.
- Retries are bounded and observable.
- Dead-letter replay is explicitly authorized and audited.
- Logs contain sanitized error codes, not secrets or raw personal data.
- Workers re-check current account status and authorization before sensitive side effects.
- A delayed worker must not be the only control enforcing expired permissions or revoked sessions.

### 15.3 Job integrity

A job must not be able to select arbitrary users, records, provider operations or destinations merely by changing an untrusted payload. The worker must resolve the target from a trusted record and validate that the requested action is allowed.

### 15.4 Concurrency and recovery

- Use transactional state transitions or safe compare-and-set logic.
- Prevent duplicate financial, moderation, account or notification side effects.
- Handle provider timeouts where the external outcome is uncertain.
- Reconcile external state before repeating a potentially non-idempotent operation.
- Ensure restore/replay does not re-enable revoked permissions or restore deleted personal data.

---

## 16. Logging, audit and security monitoring

### 16.1 Security event monitoring

The platform must monitor:

- suspicious authentication activity;
- repeated authentication failures;
- unauthorized API access;
- permission and role changes;
- sensitive database access;
- payment anomalies;
- secret exposure;
- server errors;
- backup failures;
- deployment failures;
- unusual export/import activity;
- webhook verification failures;
- repeated rate-limit or abuse events;
- unexpected privileged configuration changes.

### 16.2 Logging minimization

Operational logs must not contain:

- passwords or password hashes;
- OTPs or recovery codes;
- access/refresh/session tokens;
- provider API keys or webhook secrets;
- full payment credentials;
- unnecessary personal data;
- complete private moderation evidence;
- full export package contents.

Use correlation IDs and sanitized event fields. Apply retention and access rules under TDOC-10.

### 16.3 Audit architecture

CR-031 and TDOC-02 define one shared append-only, tamper-evident audit architecture.

Audit events should capture, where relevant:

- actor/service identity;
- action;
- target reference;
- timestamp;
- outcome;
- reason;
- correlation/request reference;
- allowlisted before/after metadata where justified.

Ordinary application roles and administrators must not modify or delete canonical audit records. Audit metadata must not contain secrets or unnecessary personal data.

The exact hash construction, canonical serialization, key management, verification process, partitioning and retention require detailed implementation design and approval.

### 16.4 Monitoring and alerting

- Critical security events must trigger appropriate Owner notifications.
- Alert routes must remain available if the primary notification provider fails.
- Alerts should contain enough context to respond without exposing secrets or unnecessary personal data.
- Repeated false positives must be tuned through documented review, not by disabling important controls.
- Monitoring access must be role-scoped and audited.

### 16.5 Owner Security Incidents module

The Owner Control Center must support incident records containing:

- incident ID;
- severity;
- detection time;
- affected systems;
- current status;
- responsible team member;
- investigation notes;
- resolution details;
- follow-up actions.

Statuses:

`DETECTED → INVESTIGATING → CONTAINED → RECOVERING → RESOLVED → REVIEWED`

The persisted values and allowed transitions must be reconciled with the Owner Control Center schema before implementation. Critical incidents trigger Owner notification and escalation.

---

## 17. Incident response

### 17.1 Incident lifecycle

`Detection → Triage → Containment → Investigation → Recovery → Post-Incident Review`

### 17.2 Initial response requirements

For a suspected security incident:

1. identify the affected asset and trust boundary;
2. classify severity and immediate user impact;
3. contain the exposure using approved procedures;
4. preserve necessary evidence safely;
5. revoke or rotate affected credentials where indicated;
6. restrict compromised accounts/services;
7. assess data confidentiality, integrity and availability impact;
8. identify affected users and providers where possible;
9. restore secure operation;
10. document the incident and corrective actions.

### 17.3 Evidence handling

- Preserve evidence with restricted access.
- Avoid collecting unrelated personal data.
- Record who accessed or changed incident evidence.
- Do not alter canonical audit records.
- Sanitize screenshots, logs and reports before sharing externally.
- Follow legal hold and privacy requirements under TDOC-10.

### 17.4 Communications and legal obligations

Critical incidents must trigger Owner notifications and appropriate escalation. Applicable legal notification obligations must be assessed with qualified counsel. This document does not invent a universal legal notification deadline.

User/provider communications must be accurate and avoid claiming containment or deletion before verified.

### 17.5 Post-incident review

The review must record:

- root cause and contributing factors;
- detection/response effectiveness;
- affected controls and assumptions;
- user/system impact;
- remediation and prevention;
- required documentation/test updates;
- accountable owner and target date;
- residual risk and closure evidence.

---

## 18. Software supply-chain and dependency security

### 18.1 Dependency controls

- Maintain lockfiles for application dependencies.
- Prefer actively maintained dependencies with a clear purpose.
- Review dependency ownership, permissions and update history.
- Scan dependencies for known vulnerabilities.
- Track transitive dependencies.
- Remove unused packages.
- Avoid unreviewed scripts and packages from untrusted sources.
- Review high-impact framework, authentication, database and cryptographic updates before adoption.

### 18.2 Source repository security

- Keep secrets out of source control.
- Enable secret scanning where available.
- Restrict repository and branch permissions.
- Protect important branches and review changes.
- Record dependency and build changes.
- Treat issue attachments, logs and test fixtures as possible data-leak paths.
- Do not commit production database exports or real user data.

### 18.3 CI/CD security

Security checks should be integrated into CI/CD, including as appropriate:

- dependency vulnerability scanning;
- secret scanning;
- static application security testing (SAST);
- type/schema validation;
- unit and integration security tests;
- RLS policy tests;
- API authorization tests;
- migration review;
- build artifact checks.

A passing pipeline is evidence for the checks it actually runs; it is not proof that the entire application is secure.

---

## 19. Security testing and verification

### 19.1 Required test categories

The PRD requires:

- Unit Security Testing;
- Integration Security Testing;
- API Security Testing;
- Authentication and Authorization Testing;
- Database RLS Testing;
- Dependency Vulnerability Scanning;
- Static Application Security Testing (SAST);
- Dynamic Application Security Testing (DAST);
- Pre-release Security Review.

### 19.2 Test environment and authorization

- Perform security validation only against systems and environments explicitly controlled or authorized by WHAT IF LAB.
- Prefer isolated Development or Staging environments with synthetic test data.
- Do not conduct harmful testing against live users or unrelated systems.
- Do not attempt unauthorized access to third-party infrastructure.
- Any production validation requires an approved scope, timing, safeguards and rollback/stop conditions.

### 19.3 Core security test matrix

| Test area | Required verification |
|---|---|
| Authentication | Invalid/expired verification and recovery states are rejected; account enumeration is minimized. |
| MFA | Privileged accounts cannot complete protected actions without required MFA/re-authentication. |
| Session | Revoked sessions lose protected access; tokens are never exposed in UI/logs. |
| Authorization | A user cannot perform actions outside current role, permission, account status or resource scope. |
| RLS | Cross-account reads/writes are denied; private records remain private through direct data access. |
| Owner/Admin separation | Staff boundaries and Owner invariants are enforced server-side. |
| IDOR/BOLA | Changing a resource identifier does not grant access to another user's resource. |
| Input handling | Malformed/unexpected input is rejected safely; user content is rendered as data, not executable markup. |
| CSRF/CORS | Browser-origin protections match the chosen authentication and deployment model. |
| Rate limits | Abuse controls apply consistently and do not rely only on client behavior. |
| Webhooks | Invalid signatures, replayed events and duplicate IDs do not trigger unauthorized side effects. |
| Idempotency | Retries and concurrent processing do not duplicate sensitive operations. |
| Storage | Private objects cannot be read through unauthorized paths; ownership and lifecycle are enforced. |
| Secrets | No privileged credential appears in browser bundles, repository, logs or build output. |
| Export/import | Exports are account-scoped; imports cannot introduce credentials or bypass editorial/security controls. |
| Audit | Sensitive actions create the expected protected audit evidence without secret leakage. |
| Recovery | Restore procedures do not re-enable revoked access or resurrect deleted data. |
| Supply chain | Dependency and secret scanning results are reviewed and release-blocking findings resolved. |

### 19.4 Vulnerability severity and release policy

| Severity | Required response |
|---|---|
| CRITICAL | Release blocked; immediate remediation and verification. |
| HIGH | Release blocked until resolved and retested. |
| MEDIUM | Remediation within a defined timeframe; residual risk and compensating controls documented. |
| LOW | Planned security update and tracking. |

No unresolved Critical or High vulnerability may pass a release gate.

### 19.5 Vulnerability disclosure

A Security Contact page must provide a responsible reporting channel.

Reports should include:
- affected component;
- concise description;
- safe evidence;
- potential impact;
- severity assessment if known.

The platform must track investigation and resolution. Researchers must not access other users' data, disrupt service or perform harmful testing against the live platform. Confirmed issues may be disclosed appropriately after remediation.

---

## 20. Security configuration and operational controls

### 20.1 Administrative security

- Mandatory MFA for Owner and privileged Admin accounts.
- Recent re-authentication for sensitive actions.
- Server-side authorization for every administrative dashboard/API.
- No public administrative registration.
- Access limited to assigned permissions.
- Temporary permissions include purpose and expiration.
- Privilege changes are audited.
- Ordinary administrators cannot change canonical audit records.
- Emergency access is scoped, time-limited and audited.

### 20.2 Production change control

Changes to security settings, production credentials, RLS policies, authentication configuration, provider webhooks, network exposure or audit behavior require:

- documented purpose;
- change owner;
- impact/threat review;
- backup/rollback plan where applicable;
- peer/Owner approval according to scope;
- controlled deployment;
- post-change verification;
- audit record.

### 20.3 Security configuration inventory

Maintain an inventory of:

- domains and TLS configuration;
- edge/WAF/rate-limit rules;
- Auth provider settings;
- OAuth redirect allowlists;
- MFA policy;
- RLS enablement and policy versions;
- database roles and grants;
- storage buckets and policies;
- CORS and browser security headers;
- secrets and credential owners;
- webhook endpoints and signing configuration;
- monitoring and alert routes;
- backup and restore settings;
- CI/CD permissions and security checks.

The inventory must not expose secret values.

---

## 21. Security metrics and Owner oversight

The Owner/authorized security dashboard should show aggregated operational measures:

- authentication failure trends;
- suspicious sign-in events;
- MFA coverage for privileged accounts;
- session revocation outcomes;
- authorization denials;
- RLS test status;
- rate-limit and abuse events;
- webhook verification failures;
- secret scanning findings;
- dependency vulnerabilities by severity;
- open security incidents;
- unresolved vulnerabilities by severity;
- backup/deployment security failures;
- security-test and release-gate status.

Metrics must not reveal unnecessary personal data or expose sensitive security detection logic to unauthorized users.

A metric is meaningful only when its collection method, time window and denominator are defined.

---

## 22. Open decisions and dependencies

| ID | Open item | Required resolution |
|---|---|---|
| SEC-01 | Exact Cloudflare edge products/features and plan availability. | Provider/plan review and architecture decision. |
| SEC-02 | Numeric rate limits, burst allowances and lockout policy by endpoint. | Abuse/load testing, privacy review and Owner approval. |
| SEC-03 | Exact MFA freshness/re-authentication windows. | Auth threat assessment and implementation design. |
| SEC-04 | Final RLS policy matrix and SQL. | Final schema + TDOC-03 permission mapping; automated tests. |
| SEC-05 | Central authorization implementation pattern and trusted DB context. | Supabase/PostgreSQL design review. |
| SEC-06 | CSP and browser-header directives. | Final frontend/provider integration testing. |
| SEC-07 | Secret manager, key ownership and rotation schedule. | Provider selection and operational design. |
| SEC-08 | Audit hash algorithm, canonical serialization, key management and verification. | CR-031 implementation design. |
| SEC-09 | Security monitoring/alert provider and retention. | Provider and TDOC-10 review. |
| SEC-10 | Incident severity response targets and on-call coverage. | Operational readiness and Owner approval. |
| SEC-11 | DAST/SAST/scanner tools and CI enforcement configuration. | Tooling review and CI/CD specification. |
| SEC-12 | Dependency update cadence and exception process. | Engineering operations policy. |
| SEC-13 | Production origin restriction and edge topology. | Deployment architecture and provider capability review. |
| SEC-14 | Webhook provider-specific verification and replay windows. | Each provider's current documentation and integration test. |
| SEC-15 | Exact storage malware/content scanning capability. | Storage/provider review and feature-scope decision. |
| SEC-16 | Security Contact channel and vulnerability disclosure response workflow. | Owner operations/legal policy. |
| SEC-17 | Formal security review cadence and independent assessment scope. | Release governance and capacity/budget approval. |
| SEC-18 | Security dashboard permissions and incident workflow schema. | TDOC-03 and Owner Control Center reconciliation. |

No open item in this table is silently treated as approved.

---

## 23. Cross-document reconciliation

Before implementation:

- **TDOC-02:** finalize foundational schema, database roles, RLS boundaries, audit integrity, outbox/job behavior and constraints.
- **TDOC-03:** remain the sole authority for roles, permissions, authorization algorithm, scope, temporary grants and sensitive-action verification.
- **TDOC-04:** own account status, authentication lifecycle, session/recovery behavior and deletion-related access revocation.
- **TDOC-07:** align moderator/report/appeal access, reporter confidentiality and evidence protection.
- **TDOC-09:** align notification authorization, provider webhooks, delivery logs and security notification behavior.
- **TDOC-10:** align data classification, retention, export/import, privacy incident response and provider deletion.
- **Billing specification:** align payment webhooks, entitlement state, financial audit and refund authorization.
- **Storage/media specification:** define bucket policies, object ownership, metadata and deletion controls.
- **API specification:** define endpoint authentication, authorization, validation, error behavior, rate limits and idempotency.
- **Deployment/recovery specification:** define edge/origin configuration, environment separation, backup security and restore validation.
- **CI/CD specification:** define security scanning, branch protection, release gates and deployment permissions.
- **Owner Control Center specification:** align security incidents, dashboard permissions and audit review.

Any conflicting permission, account status, audit source, secret store or security policy must be resolved in the owning document rather than duplicated here.

---

## 24. Acceptance criteria

### 24.1 Architecture

- [ ] Layered security architecture covers frontend, backend, database, authentication, infrastructure and operations.
- [ ] Trust boundaries and protected assets are documented.
- [ ] Major features have threat assessments.
- [ ] Least privilege, defense in depth, secure defaults and fail-secure behavior are applied.
- [ ] No unresolved Critical or High security issue is accepted for release.

### 24.2 Authentication and authorization

- [ ] Supabase Auth remains the identity/session authority.
- [ ] Passwords, tokens and recovery secrets are not duplicated in application tables.
- [ ] Mandatory privileged-account MFA is enforced.
- [ ] Sensitive actions require appropriate re-authentication/MFA.
- [ ] Server-side authorization is enforced for every protected operation.
- [ ] Canonical roles/permissions are sourced from TDOC-03.
- [ ] Owner/staff boundaries and DENY-overrides behavior are tested.
- [ ] Revoked/expired access stops authorizing subsequent requests.

### 24.3 Database, API and browser

- [ ] Applicable protected tables have reviewed RLS policies.
- [ ] RLS and server-side authorization work together.
- [ ] Cross-account access tests pass.
- [ ] Service-role credentials are never exposed to the browser.
- [ ] Input validation, parameterized database access and safe error handling are implemented.
- [ ] IDOR/BOLA, XSS, CSRF, SSRF, unsafe file handling and open-redirect risks are assessed and mitigated.
- [ ] CORS and browser security headers are reviewed against the deployed architecture.
- [ ] Rate limiting and request-size controls are implemented and tested.

### 24.4 Infrastructure and secrets

- [ ] Development, Staging and Production credentials/configurations are separated.
- [ ] TLS and secure origin configuration are verified.
- [ ] Secrets are stored server-side and have owners/rotation procedures.
- [ ] Exposed secrets can be revoked and replaced.
- [ ] Dependency and secret scanning are integrated into CI/CD.
- [ ] Production deployment and security configuration changes are controlled and audited.

### 24.5 Providers, jobs and audit

- [ ] Provider webhooks are verified and idempotent.
- [ ] Payment webhooks follow CR-015.
- [ ] Background jobs use shared Outbox/queue architecture, leases and safe retries.
- [ ] Sensitive jobs re-check current trusted state.
- [ ] Audit records are append-only and tamper-evident under CR-031.
- [ ] Logs do not contain passwords, OTPs, tokens or unnecessary personal data.
- [ ] Security events and critical incidents trigger appropriate alerts.

### 24.6 Testing and operations

- [ ] Unit, integration, API, authentication, authorization and RLS tests pass.
- [ ] Dependency scanning, SAST and DAST are performed.
- [ ] Pre-release security review is completed.
- [ ] Critical/High vulnerabilities block release.
- [ ] Incident response and credential exposure procedures are documented and tested.
- [ ] Backup restore validation includes security and deletion reconciliation.
- [ ] Vulnerability disclosure channel exists and reports are tracked.

---

## 25. Source documents

- `docs/PRD/SECTION 11 — SECURITY, PRIVACY & LEGAL REQUIREMENTS.md` — security architecture, authentication, RBAC/RLS, encryption, application security, infrastructure, monitoring, testing and administrative audit.
- `docs/PRD/SECTION 03 — USER ROLES & PERMISSIONS.md` — canonical roles, server-side authorization, database controls and privileged-action verification.
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md` — CR-015 payment webhook security, CR-016 RBAC/backend authorization/RLS, CR-031 audit integrity, CR-036 backup/recovery.
- `docs/TECHNICAL_DOCUMENTATION/02_DATABASE_SCHEMA_SPECIFICATION.md` — Supabase Auth boundary, RLS, service-role protection, audit, Outbox and job architecture.
- `docs/TECHNICAL_DOCUMENTATION/03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` — role/permission authority, authorization algorithm, Owner invariants, sensitive actions and RLS.
- `docs/TECHNICAL_DOCUMENTATION/04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` — authentication, MFA, sessions, recovery, security notifications and account lifecycle.
- `docs/TECHNICAL_DOCUMENTATION/07_COMMUNITY_MODERATION_AND_APPEALS_SPECIFICATION.md` — moderation confidentiality, access boundaries and audit.
- `docs/TECHNICAL_DOCUMENTATION/09_NOTIFICATION_SYSTEM_SPECIFICATION.md` — provider webhook verification, recipient authorization, RLS and notification security.
- `docs/TECHNICAL_DOCUMENTATION/10_PRIVACY_DATA_RETENTION_AND_USER_DATA_MANAGEMENT_SPECIFICATION.md` — data classification, privacy, export/import, retention, deletion and incident privacy controls.

---

**Document status:** Working Draft 0.1 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No production RLS policies, API code, rate-limit values, edge rules, secret rotation, provider configuration, CI/CD changes, penetration testing, migrations or deployments are included.  
**Next review:** Cross-document consistency review with TDOC-02/03/04/07/09/10, billing, storage, API, deployment/recovery and CI/CD specifications, followed by threat-model review and the applicable Owner approval gate.
