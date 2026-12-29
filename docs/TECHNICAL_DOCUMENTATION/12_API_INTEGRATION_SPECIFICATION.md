# TDOC-12 — API & Integration Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-12  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** REST API conventions, endpoint inventory governance, request/response contracts, validation, authorization integration, external provider interfaces and API reliability  
**Authority:** CR-037; PRD Section 12 TECH-004/006/007/010/011/015/018; PRD Sections 09/11; CR-015/019/030/035; TDOC-01/02/03/04/05/06/07/08/09/10/11.

---

## 1. Purpose and scope

This document defines the API and integration contract standards for the WHAT IF LAB modular monolith. It establishes consistent request handling, validation, authentication/authorization, response envelopes, error semantics, pagination, idempotency, webhook processing and provider-adapter boundaries.

The MVP uses Next.js Route Handlers and REST-style JSON APIs with versioned paths beginning at /api/v1/. Detailed endpoint schemas must be derived from the canonical domain specifications and implemented only after the relevant phase approval.

### 1.1 In scope

- REST API conventions and versioning.
- Request parsing and runtime validation.
- Authentication, authorization and RLS integration.
- Standard success/error response shape.
- HTTP status-code policy.
- Pagination, filtering and sorting.
- Idempotency and concurrency.
- Rate limiting, request-size limits and abuse controls.
- Webhook verification and event handling.
- External provider adapter contracts.
- API documentation, observability and compatibility.
- Cross-domain API ownership and acceptance criteria.

### 1.2 Out of scope

- Physical database schema and SQL: TDOC-02.
- Authentication/account lifecycle/RBAC semantics: TDOC-03.
- Domain-specific business rules: TDOC-04 through TDOC-11.
- Storage object policy: TDOC-10.
- Owner dashboard product behavior: TDOC-11.
- Test strategy and release evidence: TDOC-13.
- Deployment, secrets infrastructure and backup runbooks: TDOC-14.

TDOC-12 owns the API contract conventions and cross-domain interface inventory. It does not become the source of truth for domain state machines.

## 2. Governing architecture and principles

### 2.1 Primary sources

- PRD Section 12 TECH-004 — Backend Architecture.
- PRD Section 12 TECH-006 — Authentication & Authorization.
- PRD Section 12 TECH-007 — API Design & Standards.
- PRD Section 12 TECH-010/011/012/013/014 — Billing, jobs, storage, search and Owner operations.
- PRD Section 11 — security, privacy and vulnerability protection.
- CR-015 — signed payment webhooks, idempotency and retry handling.
- CR-019 — notification idempotency, retries and failure monitoring.
- CR-030/035 — Transactional Outbox and PostgreSQL job queue.
- CR-037 approved baseline.
- OD-07/OD-08 phase-gated documentation and M1 Foundation scope.

### 2.2 API principles

- Server-side authorization on every protected request.
- Runtime validation of all untrusted input.
- Stable, documented response/error contracts.
- Domain service owns business rules and state transitions.
- Database transaction protects critical writes.
- Idempotency protects retryable/sensitive operations.
- Safe errors never disclose secrets, SQL, stack traces or private data.
- Pagination and bounded response sizes protect reliability.
- Webhook authenticity and event deduplication are mandatory.
- API contracts are versioned and backward compatibility is deliberate.
- Frontend visibility is not authorization.
- Provider-specific details are isolated behind adapters.

## 3. API architecture and routing

### 3.1 MVP style

- Next.js Route Handlers.
- REST-style resources and commands.
- JSON request and response bodies where applicable.
- Version prefix: /api/v1/.
- HTTPS for all production API traffic.

GraphQL, gRPC and a separate API gateway are not required by the MVP baseline. A future change requires measurable justification and Owner approval.

### 3.2 Route organization

Routes should be grouped by domain/resource and delegate to application use cases. Route handlers must remain thin: parse, validate, authenticate, authorize, call use case, map outcome and return a safe response.

Do not place complex billing, entitlement, moderation, content publication or account lifecycle logic directly in route files.

### 3.3 Endpoint inventory

The following are examples inherited from PRD Section 12, not a complete approved route list:
- GET /api/v1/topics
- GET /api/v1/topics/{id}
- POST /api/v1/topics
- PATCH /api/v1/topics/{id}
- DELETE /api/v1/topics/{id}
- GET /api/v1/connections
- POST /api/v1/what-if
- GET /api/v1/notifications

The full route inventory, HTTP methods, request schemas, response schemas, permission codes and lifecycle effects must be produced from the owning TDOCs. No endpoint is authorized merely because it appears in this illustrative list.

### 3.4 Resource naming

- Use consistent plural resource nouns where practical.
- Use path parameters for resource identity.
- Use query parameters for filtering, sorting and pagination.
- Use explicit command endpoints or well-defined PATCH semantics for state transitions.
- Avoid ambiguous overloaded endpoints.
- Do not expose internal table names as public API contracts by default.

## 4. Request processing pipeline

Every API request follows the applicable stages:

1. Assign or propagate a request/correlation ID.
2. Enforce transport and edge controls.
3. Apply request-size and content-type constraints.
4. Parse and validate path, query, headers and body.
5. Authenticate the actor using trusted Supabase Auth context where required.
6. Resolve account status and restrictions.
7. Resolve role, permission, explicit deny and resource scope.
8. Apply rate limits and abuse controls.
9. Invoke the owning application/domain use case.
10. Execute database operations within defined transaction boundaries.
11. Write required audit and Outbox events.
12. Map domain outcome to documented HTTP status and response envelope.
13. Emit sanitized structured telemetry.

Not every public read requires an authenticated user, but every protected operation must enforce the full authorization contract. Unknown permission, missing context or unresolved policy dependency fails closed.

## 5. Authentication and authorization integration

### 5.1 Identity

Supabase Auth is the identity/credential authority. The server derives the actor identity from the verified provider session. A client-supplied user ID is not proof of identity.

### 5.2 Authorization

Protected requests must apply TDOC-03:
- authenticated identity;
- canonical account status;
- active roles and unexpired temporary assignments;
- granular permissions and explicit deny;
- protected Owner invariants;
- resource ownership and scope;
- entitlement checks where the domain requires them;
- sensitive-action verification where required.

Pro entitlement never grants staff privileges. A staff role does not override account suspension, resource visibility or legal restrictions.

### 5.3 RLS

Application authorization and PostgreSQL RLS work together. The server must use the approved trusted database context. Never expose Supabase service-role credentials to the browser. Do not rely on user-editable JWT metadata for privileged role/permission decisions.

Exact RLS helper functions, claims/context and SQL policies are defined through TDOC-02/03 implementation review.

### 5.4 Public and private resources

Public resources may be read without authentication only where the domain visibility rules permit. Private/user-owned resources require authentication and record-level authorization. Responses must not reveal whether an inaccessible private resource exists where that would disclose protected information.

## 6. Request validation and data handling

### 6.1 Runtime validation

Zod is the approved runtime validation baseline. Validate:
- path parameters;
- query parameters;
- request headers used for security/behavior;
- JSON bodies;
- webhook payloads after signature verification;
- external provider responses before domain use.

Typescript compile-time types do not validate runtime input.

### 6.2 Validation rules

- Reject unknown or unsupported state transitions.
- Apply allowlists to writable fields.
- Ignore or reject client-supplied authoritative fields such as actor ID, role, account status, price, payment state, entitlement state, ownership, audit actor or publication state.
- Normalize and constrain strings.
- Validate identifiers and enum values.
- Enforce field length, array length and payload size.
- Validate numeric range and money representation.
- Validate date/time input and normalize authoritative timestamps to UTC.
- Prevent mass assignment and over-posting.
- Treat imported/provider data as untrusted until validated.

### 6.3 Safe parsing and output

Do not return raw database rows if they contain internal or sensitive fields. Use explicit response DTOs and field allowlists. Escape or safely render user-provided content at the appropriate presentation boundary.

## 7. Standard response envelope

### 7.1 Success

PRD Section 12 defines this standard success structure:

{
  "success": true,
  "data": {},
  "meta": {
    "requestId": "example-id"
  }
}

The data object is resource/use-case specific. Metadata may include pagination or freshness information where relevant.

### 7.2 Error

PRD Section 12 defines this standard error structure:

{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request."
  },
  "meta": {
    "requestId": "example-id"
  }
}

Error messages must be safe for the caller. Detailed internal causes belong in sanitized server logs linked by request ID.

### 7.3 Response consistency

- All API responses use the agreed envelope unless a protocol/provider specification requires otherwise.
- No stack traces, SQL text, secret values or raw provider credentials.
- Error codes are stable machine-readable identifiers.
- Human-readable messages are not the only source of programmatic meaning.
- Validation errors may include safe field-level details without echoing sensitive values.
- Do not return success until the owning domain confirms the operation.

The final error-code catalog and exact validation-error payload remain open for the API implementation plan.

## 8. HTTP status-code policy

The PRD baseline includes:

| Status | Meaning | Typical use |
|---|---|---|
| 200 | OK | Successful read/update or command with response |
| 201 | Created | Resource created |
| 204 | No Content | Successful operation with no response body, if envelope exception is approved |
| 400 | Bad Request | Malformed request |
| 401 | Unauthorized | Missing/invalid authentication |
| 403 | Forbidden | Authenticated but not permitted |
| 404 | Not Found | Missing or intentionally undisclosed inaccessible resource |
| 409 | Conflict | State conflict, duplicate or concurrency conflict |
| 422 | Validation Error | Well-formed request with invalid domain input |
| 429 | Rate Limited | Request limit exceeded |
| 500 | Internal Server Error | Unexpected internal failure |
| 503 | Service Unavailable | Temporary dependency/service unavailability |

The precise mapping of domain errors to statuses must be documented. Do not leak private resource existence through different error behavior.

## 9. Pagination, filtering and sorting

### 9.1 Pagination

- Small bounded collections may use page/limit pagination where justified.
- Large or frequently changing collections should use cursor/keyset pagination.
- Enforce a server-side maximum page size.
- Return continuation metadata rather than requiring clients to infer offsets.
- Apply stable ordering with a unique tie-breaker.
- Do not allow unbounded result sets.

Exact default/max page sizes remain open until query patterns and load testing are reviewed.

### 9.2 Filtering and sorting

- Only documented filter fields are accepted.
- Only allowlisted sort keys/directions are accepted.
- Validate date ranges and maximum range.
- Apply authorization before returning records.
- Ensure filters do not bypass visibility, ownership or moderation restrictions.
- Avoid exposing arbitrary SQL/order expressions.

### 9.3 Search endpoints

Search API behavior follows TDOC-08. Query length, filters, result limits and pagination must be bounded. Search snippets and ranking signals must not reveal private or restricted content.

## 10. Idempotency and concurrency

### 10.1 Idempotency requirements

Idempotency is required for sensitive/retryable commands, including:
- payment checkout creation where duplicate attempts could create duplicate charges;
- payment/refund provider event processing;
- refund submission;
- gift activation;
- discount redemption;
- account deletion scheduling/cancellation;
- content publication transitions where duplicate effects are possible;
- notification/job dispatch;
- export/import job creation;
- other commands explicitly designated by their domain TDOC.

### 10.2 Idempotency contract

The exact header name, key format, scope, retention period and replay response must be defined before implementation. A key must be bound to actor, operation and relevant request semantics so that unrelated commands cannot collide.

A repeated identical request returns the prior authoritative outcome or a documented in-progress response. Reusing a key with materially different payload must be rejected as a conflict.

### 10.3 Concurrency

Critical operations require database-level transaction/constraint/locking strategy appropriate to the domain. Application-level read-then-write checks alone are insufficient for quota, entitlement, payment, discount and role-conflict invariants.

### 10.4 Time and ordering

Persist authoritative timestamps in UTC. Use server-side time for security/financial deadlines and event ordering. Client timestamps are informational only unless explicitly validated for a product use case.

## 11. Rate limiting and abuse controls

Apply layered rate limits at edge and application layers where appropriate. Controls must consider:
- IP/network signal with privacy safeguards;
- authenticated actor/account;
- endpoint/operation risk;
- resource scope;
- provider callback identity;
- abuse/failure patterns.

High-risk operations (authentication, verification, password recovery, payment, refund, discount redemption, reports and privileged administration) require risk-appropriate limits and monitoring.

Rate limits must not expose secrets or allow easy account enumeration. Exact thresholds, windows and escalation behavior remain open and require threat-model and load-test validation.

## 12. Webhook and provider integration contracts

### 12.1 Webhook intake

Provider webhooks are server-to-server inputs and must be treated as untrusted until verified.

Required controls:
- HTTPS endpoint.
- Provider signature verification using raw request bytes and server-held secret.
- Replay/timestamp protection where supported.
- Event ID deduplication.
- Provider account/environment validation.
- Schema validation after signature verification.
- Amount/currency/resource-reference checks.
- Idempotent state transition.
- Sanitized audit/security event.
- Safe acknowledgement/retry semantics.

### 12.2 Payment webhooks

Payment webhook domain rules belong to TDOC-06. Invalid signatures, mismatched amounts/currency or unknown transactions must not activate entitlements. Out-of-order/duplicate events require provider reconciliation and allowed state-transition validation.

### 12.3 Email/provider webhooks

Email delivery/bounce/suppression webhooks belong to TDOC-09. Signature verification, deduplication and safe status transitions are required. A provider callback cannot independently change account verification or user consent.

### 12.4 Provider adapter boundary

Each provider adapter exposes an internal, provider-neutral interface to its owning domain. Provider-specific payloads are mapped into validated internal events/results. Do not leak provider SDK types throughout domain code.

## 13. File and export API integration

File upload/download behavior follows TDOC-10:
- server-authorized object operations;
- server-generated storage keys;
- validation and processing status;
- object metadata and ownership;
- private export artifact handling;
- short-lived signed URL or authenticated delivery;
- retention and deletion reconciliation.

An object path or signed URL supplied by the client is not sufficient authorization. Exact routes and payloads are deferred to TDOC-10/12 implementation contracts.

## 14. API security and privacy

- HTTPS/TLS in transit.
- Authentication and server-side authorization.
- RLS and scoped data access.
- Zod/runtime input validation.
- SQL injection prevention through parameterized queries/approved tooling.
- XSS and output-encoding safeguards.
- CSRF protections where applicable.
- CORS allowlist and credential policy.
- Request-size limits.
- Rate limiting.
- SSRF protection: allowlist outbound destinations; never fetch an unvalidated user-supplied URL (PRD 11.009).
- Open-redirect protection: validate every redirect destination against an allowlist (PRD 11.009).
- Safe error handling.
- Secret management and rotation.
- Dependency/security checks.
- Audit for privileged operations and sensitive exports.
- Data minimization in requests, responses and logs.

Do not log passwords, OTPs, recovery codes, access/refresh tokens, payment credentials, signed URL tokens or full private payloads. Privacy and retention details are owned by TDOC-03/10/14 and PRD Section 11.

## 15. Observability and operational behavior

Each request should have a request/correlation ID. Structured logs should include timestamp, environment, route/operation, status, duration, sanitized error category and correlation ID.

Monitor:
- request volume and latency;
- error rates by route/domain;
- 401/403/429 patterns;
- provider timeout/signature failures;
- database and dependency errors;
- idempotency conflicts;
- webhook lag and reconciliation backlog;
- background job outcomes;
- rate-limit triggers.

Do not include secrets or unnecessary personal data. Alert thresholds and log retention remain open under security/operations review.

## 16. API documentation and compatibility

Every production API operation must document:
- purpose and owning domain;
- method/path;
- authentication requirement;
- permission code and resource scope;
- path/query/header/body schema;
- success response;
- error codes/statuses;
- idempotency behavior;
- rate-limit class;
- audit behavior;
- side effects/events;
- pagination and freshness semantics;
- version/deprecation status.

The API specification must be generated or maintained in a reviewable format and validated against implementation where tooling permits. Breaking changes require a documented migration/deprecation plan and tests for supported clients.

## 17. Failure handling

- Invalid request: reject before domain mutation.
- Auth/authorization unavailable: fail closed for protected operations.
- Database unavailable: return safe temporary failure; do not claim mutation succeeded.
- Provider timeout: preserve unknown/pending state and reconcile; do not invent success/failure.
- Duplicate request: return documented idempotent outcome.
- Conflicting idempotency key: reject with conflict.
- Webhook invalid: reject/quarantine and log sanitized security event.
- Outbox/job backlog: accept only transactions whose reliability guarantees are maintained; expose operational backlog.
- Partial cross-domain failure: preserve owning-domain state and retry/reconcile via documented workflow.
- Rate limit exceeded: return 429 with safe retry guidance where appropriate.
- Serialization/validation mismatch: fail safely and alert engineering; do not silently coerce authoritative fields.

## 18. Acceptance criteria

### API conventions
- [ ] MVP APIs use Next.js Route Handlers and REST-style JSON under /api/v1/.
- [ ] Route handlers delegate business rules to domain/application services.
- [ ] Success/error envelopes are consistent and documented.
- [ ] HTTP status mappings are stable and tested.
- [ ] Endpoint inventory is traceable to owning domain requirements.

### Validation and authorization
- [ ] Runtime validation covers path, query, headers and body.
- [ ] Client-supplied authoritative fields are rejected/ignored safely.
- [ ] Every protected request enforces account status, permission and resource scope.
- [ ] RLS and server authorization are both tested.
- [ ] Unauthorized API calls fail even if frontend controls are bypassed.
- [ ] Secrets and private data are not exposed in responses/logs.

### Reliability and integration
- [ ] Sensitive/retryable operations have documented idempotency semantics.
- [ ] Concurrency-sensitive invariants are enforced transactionally.
- [ ] Webhooks are signature-verified and deduplicated.
- [ ] Provider failures and unknown outcomes are reconciled.
- [ ] Rate limits and request-size limits are tested.
- [ ] Pagination is bounded and stable.
- [ ] API documentation matches implementation.

## 19. Open decisions and dependencies

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| API12-01 | Full endpoint inventory by domain and release phase. | Default adopted | M1 inventory is §21; each later feature adds its endpoints before it is built. | — | Closed |
| API12-02 | Exact success/error envelope details and field-level validation format. | Default adopted | Envelope in §7 with field errors keyed by field name. | — | Closed |
| API12-03 | Final error-code catalog and domain-to-HTTP mapping. | Default adopted | Stable lower_snake_case codes, as in §21.1, mapped by §8. | — | Closed |
| API12-04 | Idempotency header/key format, scope, retention and replay semantics. | Default adopted | Idempotency-Key header, scoped to actor and operation, kept 24 hours; key reuse with a different body is rejected. | — | Closed |
| API12-05 | Pagination defaults/maxima and cursor encoding. | Default adopted | Cursor pagination; default 20, maximum 50. | — | Closed |
| API12-06 | Rate-limit thresholds/windows by operation. | Verify at build | Start with provider limits plus 60 writes per minute per account. | Development agent | Abuse tests pass on Staging |
| API12-07 | CORS/CSRF policy for deployed domains and auth cookie/session model. | Verify at build | Same-origin only; no cross-origin access; CSRF protection on state changes; secure cookies. | Development agent | Verified on the deployed domain |
| API12-08 | API schema publication format and contract-test tooling. | Default adopted | Zod schemas are the source; contract tests run in Vitest. | — | Closed |
| API12-09 | Webhook acknowledgement/retry contract per provider. | External | No webhook endpoint exists. | Development agent | Provider selected and contract documented |
| API12-10 | Request/body size limits and upload initiation flow. | Verify at build | 1 MB request body; uploads per ST10-03. | Development agent | Limit tests pass |
| API12-11 | API version deprecation and support policy. | Default adopted | A replaced version stays for 90 days once external clients exist. | — | Closed |
| API12-12 | Trusted database execution context for API requests. | Default adopted | As TDOC-03 A.8. | — | Closed |
| API12-13 | Public-resource 404/403 anti-enumeration policy. | Default adopted | Return 404 for resources the caller may not know about. | — | Closed |
| API12-14 | API telemetry/log retention and sensitive-field redaction. | Default adopted | Redact secrets, tokens and personal fields; keep application logs 30 days where the platform allows. | — | Closed |

## 20. Source traceability

| PRD requirement | TDOC-12 coverage |
|---|---|
| TECH-004 Backend architecture | Sections 3–5 |
| TECH-006 Authentication/authorization | Section 5 |
| TECH-007 API design and standards | Sections 3–11, 14–18 |
| TECH-010 Billing/provider integration | Sections 12 and 17 |
| TECH-011 Notifications/jobs | Sections 12 and 17 |
| TECH-012 File storage/media | Section 13 |
| TECH-014 Owner Control Center | Sections 5, 16 |
| TECH-015 Security/privacy | Sections 5, 11, 12, 14, 15 |
| TECH-018 CI/CD and environments | Sections 15–16 and TDOC-14 |

Additional sources:
- PRD Section 09 — billing/payment/refund/provider requirements.
- PRD Section 11 — security, privacy and vulnerability protection.
- PRD Section 12 TECH-007 and related integration requirements.
- CR-015/019/030/035 and CR-037.
- TDOC-01/02/03/04/05/06/07/08/09/10/11/13/14.

---

**Document status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Implementation authorization:** None. No API routes, provider webhooks, rate limits, secrets, deployment configuration or production integration have been created by this document.

**END — TDOC-12 WORKING DRAFT 0.1**

## 21. M1 Foundation interface contract (2026-12-27)

This section is the complete M1 surface. Later-phase sections above remain draft. Source: `src/` at `9440e2d`.

### 21.1 HTTP endpoints

Every JSON response sends `cache-control: no-store` and `x-request-id` (UUID). Success is `{"data": …}`; failure is `{"error": {"code", "message", "requestId"}}`.

| ID | Endpoint | Access | Success | Failures |
|---|---|---|---|---|
| M1-API-01 | `GET /api/v1/health` | Public | 200 `{status: "up"}`; liveness only, no dependency check | — |
| M1-API-02 | `GET /api/v1/me` | Signed in | 200 `{userId, displayName, status, roles}` | 401 `unauthenticated`; 403 `mfa_required` when a verified factor exists and the session is not `aal2` |

### 21.2 Pages

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing |
| `/sign-up`, `/sign-in` | Public | Registration and sign-in |
| `/auth/confirm?token_hash=…` | Public | Email confirmation on button press; referrer suppressed |
| `/mfa`, `/mfa/recover` | Signed in | Second factor and recovery code |
| `/account` | Signed in, `aal2` if enrolled | Own account |
| `/account/security` | Signed in, `aal2` if enrolled | Enroll, replace or disable TOTP |
| `/admin/access` | `roles.view`; changes need the Owner | Role, override and factor-approval governance |

### 21.3 Server actions

| ID | Action | Input rules | Behavior |
|---|---|---|---|
| M1-ACT-01 | `signUp` | email; display name 1–50 trimmed; password per TDOC-03 A.9 (minimum 15, maximum 72) | Same “check your email” result for a registered address |
| M1-ACT-02 | `signIn` | email; password 1–72 | One message for wrong credentials and unconfirmed email |
| M1-ACT-03 | `confirmEmail` | token hash 10–200 characters | One message for invalid or expired |
| M1-ACT-04 | `signOut` | none | Ends the current session only |
| M1-ACT-05 | `verifyChallenge` | 6 digits | Raises the session to `aal2` |
| M1-ACT-06 | `securityAction` | `start`, `confirm`, `codes`, `disable` | `ACTIVE` accounts only; a current code is required to replace (except after recovery) or disable; Owner and Admin cannot disable |
| M1-ACT-07 | `redeemRecoveryCode` | 10–80 characters | Off unless `MFA_RECOVERY_CODES=enabled`; attempt audited first; if use cannot be recorded, sessions are ended |
| M1-ACT-08 | `findAccount` | email | Requires `roles.view` |
| M1-ACT-09 | `changeAccess` | `role.assign`, `role.revoke`, `override.set`, `override.revoke`, `mfa.approve`; target UUID; reason (cut to 500); 6-digit code | Refusals are audited as `access.change_denied`; change and audit commit together |

Auth provider rate limiting returns a “wait and try again” message. An unreachable provider returns a generic unavailability message.

### 21.4 Audit events

Only these actions may be written, each with a strict schema (`src/lib/audit/events.ts`): `account.activated`, `owner.bootstrapped`, `owner.bootstrap_denied`, `owner.mfa_approved`, `owner.mfa_approval_denied`, `mfa.factor_approved`, `role.assigned`, `role.revoked`, `permission.override_set`, `permission.override_revoked`, `access.change_denied`, `mfa.enrolled`, `mfa.disable_authorized`, `mfa.recovery_codes_requested`, `mfa.recovery_attempted`, `mfa.recovery_used`, `mfa.recovery_denied`, `audit.key_rotated`.

### 21.5 Background processing

M1 creates `outbox_events`, `background_jobs`, `job_attempts` and `dead_letter_jobs` only. No producer, worker or scheduler is in M1 scope. Retry, lease and concurrency values stay open (TDOC-09) and must be set before the first producer ships.

### 21.6 Not in M1

Password reset and change, Google OAuth, session list, profile editing screen, account restriction, suspension, ban, export and deletion, and all content, community, search, notification and billing interfaces.

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

M1 security actions never wait for notification delivery: they commit with an outbox record and return (TDOC-09). No notification endpoint is part of M1; the scheduled worker route is internal and protected. Endpoints for profiles, Collections, sharing, challenges and awards are not specified (GAP-04).

---

## 22. Contract requirements for the MVP features of register §21

No endpoint is defined yet; contracts are written before each phase (API12-01).

- Collection creation checks authentication, account status, entitlement, both Basic limits and idempotency in one transaction and returns a distinct documented error when a limit is reached.
- Public read operations return allowlisted fields only; share-token reads fail at once after revocation.
- Report operations expose only the five statuses and refuse unlisted transitions.
- Analytics operations return the caller's own data; event and award writes are server-authorized and audited.
