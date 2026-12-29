# TDOC-06 — Billing & Entitlements Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-06  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** Plans, manual Pro purchases, payment processing, entitlements, discounts, gifts, refunds, billing security and financial records  
**Authority:** CR-037; PRD Section 09 BILL-001–BILL-015; PRD Sections 10–12; CR-003/007/009/014/015/028/033 and OD-07/OD-08.

---

## 1. Purpose and scope

This document specifies the logical billing, payment, entitlement and refund architecture for WHAT IF LAB. It defines the product-facing rules and technical contracts while leaving provider selection, legal eligibility and detailed implementation settings explicitly open where external validation is required.

The product uses Basic and Pro access. Pro is manually purchased for a defined period. Automatic renewal and automatic recurring charges are prohibited. Paid Pro, Gift Pro and Award Pro are distinct entitlement sources.

### 1.1 In scope

- Basic and Pro plan definitions and pricing.
- Centralized entitlement evaluation.
- Manual purchase and renewal lifecycle.
- Payment provider adapter and transaction verification.
- Payment and refund state separation.
- Exact-time proportional refund calculation.
- Discount campaigns and redemption.
- Owner-granted Pro gifts and award entitlements.
- Payment history, receipts and invoices.
- Failed/uncertain payment reconciliation.
- Expiration, downgrade and reminders.
- Billing security, audit, fraud signals and Owner reporting.
- Cross-module contracts and acceptance criteria.

### 1.2 Out of scope

- Physical database schema and migrations: TDOC-02.
- Authentication, account status, RBAC and MFA: TDOC-03.
- Editorial/content rules: TDOC-04/05.
- Moderation: TDOC-07.
- Notification delivery, templates and jobs: TDOC-09.
- Storage of receipts/export artifacts: TDOC-10.
- Owner-facing dashboard layout and reporting UI: TDOC-11.
- Billing API endpoint schemas: TDOC-12.
- Billing test strategy and release evidence: TDOC-13.
- Deployment, backup and recovery runbooks: TDOC-14.

TDOC-06 owns billing state and calculations. Other documents may display billing information but must not independently mutate payment, refund or entitlement state.

## 2. Governing requirements and invariants

### 2.1 Primary sources

- PRD Section 09 — BILL-001 through BILL-015.
- PRD Section 10 — Owner finance and billing oversight.
- PRD Section 11 — payment security, privacy and legal requirements.
- PRD Section 12 — TECH-010 billing/entitlement architecture.
- CR-003 — provider shortlist; final provider remains subject to external review.
- CR-007/CR-028 — centralized entitlement engine.
- CR-009 — no automatic renewal.
- CR-014 — refund processing and entitlement changes are separate.
- CR-015 — signed, idempotent payment webhooks and retry handling.
- CR-033 — UTC-first timestamps and exact event ordering.
- CR-037 approved baseline.

### 2.2 Non-negotiable invariants

1. No automatic subscription renewal or automatic recurring charge.
2. Every new Pro purchase requires an explicit user-initiated and confirmed payment.
3. Pro activates only after verified payment success or valid accepted Gift/Award entitlement.
4. Payment, refund and entitlement are independent state machines.
5. A failed refund does not automatically restore Pro.
6. A refund request and a refund success are different states.
7. Paid Pro, Gift Pro and Award Pro remain separately identifiable.
8. If any valid Pro entitlement is active, Pro access remains active.
9. Ending one entitlement must not disable another valid entitlement.
10. Gifts never become paid subscriptions and never initiate a charge.
11. No payment card number or CVV is stored by WHAT IF LAB.
12. All financial operations are server-authorized, idempotent, audited and reconciled.
13. All authoritative timestamps are UTC and preserve exact event ordering.
14. No provider is treated as production-selected until legal, seller eligibility, payout, fee, contract and compliance reviews are complete.

## 3. Plans and pricing

### 3.1 Basic

Basic is the default free plan. It provides access according to the approved product limits, including the Basic discovery/history and creation rules in the relevant PRD sections.

When Pro expires and no other valid Pro entitlement exists, the account returns to Basic entitlements. Existing content and Collections remain available; Pro expiry must not delete user-created content or collections.

### 3.2 Pro

The PRD proposed price is **$4.99 per calendar month**. A Pro period is one calendar month, not an assumed 30-day duration.

Pro provides unlimited Topic, Connection and What If creation subject to fair-use and abuse protections, plus the other approved Pro benefits. Pro must not provide artificial community ranking advantages or unfair Discover ranking priority.

The displayed price, currency, tax treatment and supported purchase jurisdiction must be confirmed before production. This Draft does not imply that a payment provider has approved the business or seller.

### 3.3 Pricing history

Price changes must be versioned and effective-dated. A new price must not silently rewrite an existing paid period or historical transaction. A checkout must record the exact plan/price version, amount and currency shown to the user at purchase time.

## 4. Centralized entitlement engine

### 4.1 Entitlement sources

The engine supports:
- PAID_PRO — verified paid purchase.
- GIFT_PRO — Owner-granted gift accepted by recipient.
- AWARD_PRO — Pro access granted as an approved award.

Discounted Paid Pro remains a paid entitlement. A discount changes the purchase amount; it does not create a Gift or Award entitlement.

### 4.2 Entitlement evaluation

For a user and a specific evaluation timestamp, Pro access is active if at least one valid entitlement:
- belongs to that user;
- has an eligible source;
- is in an active state at the evaluation instant;
- has a valid start/end interval;
- has not been revoked or invalidated under the owning policy.

The entitlement engine is the sole authority for Pro feature access. Client-side plan labels and stale cached values cannot grant Pro.

### 4.3 Independent state machines

**Payment states:** PENDING, SUCCEEDED, FAILED.

**Refund states:** PENDING, PROCESSING, SUCCEEDED, FAILED.

**Entitlement states:** SCHEDULED, ACTIVE, EXPIRED, REVOKED.

These are separate state dimensions. A refund may be processing while an entitlement has already ended. A failed refund does not itself reactivate the entitlement. A payment success does not become Pro access until the entitlement activation transaction is validated.

### 4.4 Overlapping entitlements

If multiple valid entitlements overlap, Pro access remains active while any one is valid. Expiration/revocation of one entitlement must not disable another.

Entitlement source, start/end timestamps, activation/acceptance and revocation history must remain inspectable. The exact precedence and cancellation behavior where a payment is disputed or reversed remains subject to provider/legal rules and must be explicitly documented before implementation.

## 5. Manual purchase and renewal lifecycle

### 5.1 No automatic renewal

Automatic renewal is prohibited. The platform must not:
- automatically charge a saved payment method;
- automatically retry a declined purchase as a charge;
- create a future charge without explicit confirmation;
- treat an expiration reminder as authorization to charge.

Each new Pro period requires a separate, explicit checkout and payment confirmation.

### 5.2 Purchase flow

1. User selects Pro and sees the current price, currency, period, applicable tax/fees and purchase terms.
2. Server validates account eligibility, plan availability, price version, discount eligibility and idempotency key.
3. Server creates a pending internal purchase/payment record.
4. User is redirected to or interacts with the approved provider checkout.
5. Provider reports the result through a verified server-side channel.
6. Server validates signature/event identity, amount, currency, transaction reference and expected purchase.
7. Server reconciles provider state and idempotently marks the payment outcome.
8. Only verified success creates/activates the corresponding Paid Pro entitlement.
9. User receives an essential transaction confirmation through TDOC-09.

A browser return URL or client success message is not authoritative proof of payment.

### 5.3 Period duration and early renewal

Each paid period is one calendar month using UTC timestamps and calendar arithmetic. It must not be converted to a fixed 30-day duration.

If a user purchases Pro before the current paid period expires, the new period begins after the existing paid expiration timestamp. The new entitlement must preserve remaining paid time and must not overlap in a way that discards value.

The exact calendar-month edge behavior (for example, a purchase/expiry near month-end) must be specified consistently and tested before G2/implementation. Do not assume an unreviewed date-library default.

### 5.4 Expiration reminders

The platform sends Pro expiration reminders 10 days and 3 days before the relevant paid expiry timestamp. After expiration, inform the user that Pro ended and they may manually renew or continue with Basic.

Reminder scheduling is idempotent and must re-check the canonical entitlement before sending. If a later entitlement extends Pro, stale reminders must be suppressed or corrected.

### 5.5 Activation and expiry

Failed or unverified payment must not activate or extend Pro. At exact entitlement expiry, the entitlement becomes inactive. Basic access applies only if no other valid Paid, Gift or Award entitlement remains active.

## 6. Payment provider architecture

### 6.1 Provider adapter

Billing uses a provider-independent internal payment model with a Payment Provider Adapter. The domain must not rely on browser-only provider state or expose provider secrets.

The adapter contract must support:
- checkout/session creation;
- server-side payment verification;
- signed webhook/event intake;
- payment status lookup/reconciliation;
- refund submission/status retrieval;
- provider fees and settlement/payout data where available;
- provider error mapping;
- idempotency and event deduplication.

Exact API and adapter schemas belong to TDOC-12.

### 6.2 Provider candidates — not a final selection

The PRD shortlist is:
1. Paddle — primary candidate.
2. Dodo Payments — backup candidate.
3. FastSpring — alternative candidate.

These are candidates, not confirmed production providers. Before selection, validate supported seller jurisdiction, age/guardian requirements, company/individual eligibility, onboarding, payout availability in the user's jurisdiction, supported currencies, fees, tax handling, refund capabilities, dispute handling, contract terms and prohibited-business policies.

PRD requires provider onboarding and legally binding financial arrangements to be handled by an eligible adult. No production provider is selected by this Draft.

### 6.3 Payment security

- Hosted checkout is preferred where supported.
- WHAT IF LAB must not store card numbers or CVV.
- Provider credentials remain server-side.
- All payment communication uses HTTPS/TLS.
- Provider webhooks require signature validation and replay protection.
- Events are deduplicated by provider event identity and/or stable idempotency key.
- Amount, currency, customer/purchase reference and transaction status are checked server-side.
- Invalid, mismatched or unverifiable events are rejected or quarantined for review.
- Provider outages must not cause unverified entitlement activation.

### 6.4 Webhook handling

Webhook processing must:
1. Verify signature against the raw request body and configured provider secret.
2. Validate event identity, timestamp/replay constraints and provider account context.
3. Persist or register the provider event idempotently.
4. Resolve the corresponding internal payment/refund record.
5. Validate amount/currency/reference consistency.
6. Apply only an allowed state transition.
7. Commit state and Outbox event atomically where applicable.
8. Reconcile uncertain or out-of-order events using provider lookup.
9. Record sanitized audit/security outcomes.

A duplicate event must not duplicate a payment, refund or entitlement.

## 7. Payment and transaction records

### 7.1 Canonical payment information

A payment record should preserve:
- internal payment ID;
- user/account reference;
- plan and price version;
- amount and currency;
- discount reference and discount amount where applicable;
- provider and provider transaction reference;
- payment state;
- checkout initiation timestamp;
- provider confirmation timestamp;
- entitlement activation reference/time;
- provider fee and tax data where available;
- idempotency reference;
- failure/reconciliation metadata.

Exact table/field names belong to TDOC-02. Sensitive payment credentials are not stored.

### 7.2 Payment status

The payment lifecycle is PENDING → SUCCEEDED or FAILED, subject to verified provider events and reconciliation.

A browser redirect is not sufficient to mark success. Uncertain provider outcomes remain pending/reconciliation-required until authoritative provider status is obtained.

### 7.3 Payment history and receipts

Users can view only their own payment history, including date, product/plan, amount, currency, discount, provider, payment status, refund information and Pro activation/expiration timestamps.

Statuses must distinguish processing, partially refunded and refunded outcomes where applicable.

Users may access a platform-generated receipt and official provider invoice when available. A platform-generated PDF must not be falsely described as an official tax invoice. Full payment card details are never shown.

Exact timestamps are retained for payment initiation, confirmation, entitlement activation/expiration, refund request and refund completion.

## 8. Refund calculation and processing

### 8.1 User choices

Because automatic renewal is disabled, users do not need to cancel recurring charges.

**Option A — Stop Pro and Continue with Basic**
- Pro access stops immediately.
- No automatic refund is issued.
- User may separately request a refund.

**Option B — Stop Pro and Request a Refund**
- Pro access stops immediately.
- Platform calculates the unused-time refund.
- Refund request is submitted for processing.

Stopping access and processing a refund are separate operations and state machines.

### 8.2 Proportional refund formula

The approved proposed formula is:

Refund = Payment Amount × (Remaining Time / Total Subscription Time)

Elapsed and remaining time are calculated in seconds using authoritative UTC timestamps.

Required inputs include:
- original payment amount and currency;
- paid entitlement start timestamp;
- paid entitlement end timestamp;
- refund calculation timestamp;
- elapsed seconds;
- remaining seconds;
- total subscription seconds;
- applicable discount/price basis;
- rounding method;
- estimated refund amount.

Use integer minor units or decimal-safe arithmetic. Do not use binary floating-point arithmetic for money. The rounding rule must be deterministic and documented. Applicable consumer law and provider terms override an arbitrary platform rule; legally required refunds must not be denied/reduced through an arbitrary platform fee.

### 8.3 Calculation explanation

The user-facing “How was this calculated?” explanation must show:
- payment/entitlement start timestamp;
- entitlement end timestamp;
- refund calculation timestamp;
- elapsed seconds;
- remaining seconds;
- total subscription seconds;
- formula;
- refund percentage;
- original paid amount/currency;
- rounding method;
- estimated refund amount.

Displayed timestamps may use the user's timezone, but the underlying calculation is UTC and preserves exact seconds/fractional seconds.

### 8.4 Refund state machine

Refund states are PENDING, PROCESSING, SUCCEEDED and FAILED.

The refund record must preserve calculation inputs/results, request timestamp, provider submission/reference, provider result timestamp, actual refunded amount/currency, failure reason category and reconciliation status.

A calculated estimate is not a completed refund. Provider actual result must be recorded and reconciled against the estimate. Differences must be explainable and audited.

### 8.5 Refund/entitlement separation

On user request, Pro access stops immediately according to the selected option and entitlement policy. A refund request does not mean refund success. A failed refund does not automatically restore Pro. Reinstatement, if legally or operationally required, is a separately authorized entitlement action with an audit trail.

### 8.6 Refund controls

- Owner financial actions require MFA and additional verification.
- Sensitive actions require actor, timestamp, action, target and reason in audit.
- Unusual refund patterns may be flagged for review.
- Refund processing must be idempotent.
- Duplicate provider refund events must not create duplicate refunds.
- Provider status must be reconciled before finalizing uncertain outcomes.
- Exact refund deadlines and legal exceptions require jurisdiction-specific legal review.

## 9. Discounts and special offers

### 9.1 Campaign model

Owner may create public or private discounts with:
- unique campaign ID;
- description;
- discount percentage;
- eligible product/plan;
- eligible audience;
- start and expiry timestamps;
- usage restrictions;
- activation conditions;
- redemption limits;
- associated communication reference;
- active/paused/expired status.

The PRD examples include 10%, 20%, 30%, 40%, 50% and custom percentages. Final allowed range and validation constraints must be enforced server-side.

### 9.2 Redemption

Private offers are non-transferable and protected against unauthorized reuse. A user must explicitly activate an offer where the product flow requires activation. Eligibility is revalidated at checkout and redemption.

Discount stacking is disabled unless a future approved rule explicitly introduces it. Discount purchases remain Paid Pro, not Gift Pro.

### 9.3 Historical integrity

A completed purchase preserves the exact campaign/discount terms applied at checkout. Editing or expiring a campaign must not rewrite historical payment amounts or redemptions.

## 10. Owner-granted Pro gifts and awards

### 10.1 Gift duration and delivery

The PRD lists durations:
- 7 days.
- 14 days.
- 1 month.
- 2 months.
- 3 months.
- 6 months.
- 12 months.
- Custom duration.

Gifts may be assigned individually or to selected groups. Delivery uses the platform Inbox via TDOC-09.

### 10.2 Gift lifecycle

A gift has a unique ID, status, recipient, grantor, duration, grant timestamp, acceptance timestamp, scheduled start/end and revocation history.

Gift entitlement begins when the recipient accepts it. If another valid Pro entitlement is active, the gift period starts after the current entitlement expires. Overlapping entitlements must not create duplicate Pro time.

### 10.3 Gift controls

- Gift Pro remains separate from Paid Pro and Award Pro.
- Repeated activation is prevented.
- Pending gifts may be revoked by Owner with an audit record.
- Active gift revocation requires documented reason and appropriate authorization.
- Gift access never automatically converts to a paid subscription.
- Gift expiry must not terminate another valid entitlement.

### 10.4 Award Pro

Award Pro is a distinct entitlement source and must be granted through an approved award workflow. It is not paid revenue. Award eligibility, duration and revocation rules must be consistent with the product/community award policies and explicitly defined before implementation.

## 11. Expiration and downgrade processing

The backend monitors each entitlement's exact expiration timestamp. Expiration processing:
1. identifies due entitlements;
2. rechecks authoritative UTC time and entitlement state;
3. marks only the due entitlement expired;
4. evaluates whether another valid Pro entitlement remains;
5. applies Basic only when no active Pro entitlement remains;
6. sends required status notification through TDOC-09;
7. records audit/operational event where required.

Expiration jobs must be idempotent and concurrency-safe. Delayed jobs must not extend access beyond the entitlement end timestamp. Access checks evaluate the timestamp directly rather than relying solely on a scheduled job to flip a status.

## 12. Failed payments and recovery

Failure categories may include payment declined, provider unavailable, invalid/mismatched provider event, timeout/unknown result and provider reconciliation mismatch.

Requirements:
- Failed payment is recorded.
- No Pro activation occurs without verified success.
- No automatic payment retries or charges occur.
- User may explicitly initiate a new checkout after the previous outcome is safely reconciled.
- Uncertain transactions are reconciled with the provider before another attempt to prevent duplicate charges.
- Relevant notifications and audit events are recorded.
- Provider outage must not create a false success or duplicate purchase.

## 13. Billing security and fraud prevention

Controls include:
- HTTPS/TLS.
- Server-side provider secrets.
- Server-side payment verification.
- Webhook signature validation and replay protection.
- Idempotency and duplicate-event prevention.
- Rejection/quarantine of invalid or unverified payment events.
- Secure audit history.
- Monitoring for unusual refunds, discount abuse, gift activation abuse, disputed payments and invalid webhook attempts.
- Suspicious activity may be flagged or temporarily held for review where appropriate; do not automatically delete or permanently block every flagged case.
- Owner financial actions require MFA and appropriate additional verification.
- Financial records are restricted by TDOC-03 permissions and Owner governance.

## 14. Billing analytics and financial reporting

### 14.1 Core measures

The Owner may inspect:
- Active Pro users.
- Active Paid Pro.
- Active Gift Pro.
- Active Award Pro.
- Basic users.
- New Pro purchases.
- Basic-to-Pro conversion.
- Pro-to-Basic transitions.
- Refund totals and refund rate.
- Discount campaigns and discounted purchases.
- Gift grants, acceptance and expiry.
- Gross sales/revenue.
- Processor fees.
- Taxes and obligations.
- Refunds.
- Net payout.
- Operating costs.
- Net profit.

### 14.2 Revenue classification

Gift Pro and Award Pro are not paid revenue. Discounted Paid Pro remains paid revenue at the actual paid amount. Gross sales, gross revenue, taxes, processor fees, refunds, payout and profit must remain distinct.

MRR/ARR, if shown, are analytical monthly/annualized equivalents of active paid subscription value because there is no automatic renewal. They must not be represented as contractual recurring revenue.

### 14.3 Data accuracy

All analytics use real, verified platform data. No fabricated demo metrics appear in production. All underlying timestamps are stored in UTC; reporting may display the selected timezone. Metric formulas and reporting boundaries are owned jointly with TDOC-11 and must be documented before implementation.

## 15. Owner billing management

The Owner-facing billing interface, specified in TDOC-11, may provide:
- Active Pro users and entitlement source breakdown.
- Payment provider, payment status, amount and currency.
- Provider fees, refunds and disputes.
- Refund requests and calculation breakdown.
- Gift grants and acceptance.
- Discount campaigns and redemptions.
- Provider status and reconciliation errors.
- Financial reports and audited exports.

Financial data/actions are Owner-only by default. A future finance role requires explicit Owner approval and a reviewed granular permission model. Moderator and Content Editor receive no financial access by default.

## 16. Data ownership and API contracts

TDOC-02 owns physical schema; TDOC-12 owns routes and payload contracts.

Logical records must represent:
- plan and price versions;
- payment transactions and provider references;
- payment events/webhook deduplication;
- entitlement source/state/time intervals;
- refund requests/calculation inputs/results/provider outcomes;
- discount campaigns/redemptions;
- gifts and awards;
- billing audit and reconciliation records.

Clients cannot set payment success, entitlement state, refund success, price, currency, provider event validity or financial totals. All values are validated/derived server-side.

## 17. Failure handling and reconciliation

- Provider timeout: preserve pending/unknown state and reconcile; do not assume failure or success without evidence.
- Invalid webhook: reject/quarantine and emit sanitized security event.
- Duplicate webhook: deduplicate idempotently.
- Out-of-order webhook: compare authoritative provider state and allowed transitions.
- Database failure: do not report purchase/refund success; safely retry through idempotent processing.
- Entitlement write failure after verified payment: keep a recoverable pending activation workflow and alert; do not charge again.
- Refund provider failure: retain FAILED/PROCESSING status as confirmed; do not restore entitlement automatically.
- Expiration job delayed: access checks still enforce the exact end timestamp.
- Gift acceptance duplicated: only one activation/entitlement schedule may be created.
- Analytics delayed: show stale/partial data rather than fabricated values.
- Provider reconciliation mismatch: hold finalization and require review.

## 18. Acceptance criteria

### Plans and entitlement
- [ ] Basic and Pro rules match the approved PRD.
- [ ] Pro price is presented as the approved current price/version.
- [ ] No automatic renewal or automatic recurring charge exists.
- [ ] Every new purchase requires explicit user confirmation.
- [ ] Paid, Gift and Award Pro are distinct entitlement sources.
- [ ] Entitlement engine is the single authority for Pro access.
- [ ] A valid remaining entitlement keeps Pro active when another ends.
- [ ] Pro expires at exact UTC timestamp and Basic applies only if no other valid Pro remains.
- [ ] Existing content and Collections remain available after Pro expiry.

### Payments and refunds
- [ ] Pro activates only after verified payment success.
- [ ] Webhooks are signature-verified, deduplicated and idempotent.
- [ ] Uncertain transactions reconcile before another checkout is allowed.
- [ ] Refund and entitlement states remain separate.
- [ ] Refund formula uses exact UTC timestamps and elapsed/remaining seconds.
- [ ] Money arithmetic uses integer minor units or decimal-safe representation.
- [ ] User can inspect timestamps, seconds, formula, percentage and rounding.
- [ ] Provider actual refund result is reconciled and recorded.
- [ ] Failed refund does not automatically restore Pro.
- [ ] No card number/CVV is stored by WHAT IF LAB.

### Discounts, gifts and analytics
- [ ] Discounts are validated at activation and checkout.
- [ ] Discount stacking is disabled by default.
- [ ] Gift requires acceptance and cannot create duplicate time.
- [ ] Gift never becomes paid/automatic renewal.
- [ ] Gift/Award Pro are excluded from paid revenue.
- [ ] Analytics use real verified data and documented metric definitions.
- [ ] Financial actions and sensitive exports are audited.

### Production readiness
- [ ] Provider selection and eligibility are externally verified.
- [ ] Test payments, webhooks, refunds and reconciliation pass.
- [ ] Automatic renewal is verified disabled.
- [ ] Monitoring, audit and failure recovery are operational.
- [ ] Owner explicitly approves billing production release.

## 19. Open decisions and external dependencies

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| BILL06-01 | Final payment provider selection. | External | Billing disabled; no checkout exists. | Owner with Qualified legal reviewer (engaged by Owner) | Provider approved after eligibility check |
| BILL06-02 | Supported seller country/business structure and eligible adult onboarding. | External | Not assumed eligible. | Owner with Qualified legal reviewer (engaged by Owner) | Eligible business structure confirmed |
| BILL06-03 | Supported currencies, FX display and settlement accounting. | Default adopted | USD only; integer minor units. | — | Closed |
| BILL06-04 | Tax/VAT collection, display, invoicing and reporting. | External | No sale without tax treatment. | Qualified tax/accounting adviser (engaged by Owner) | Written tax advice recorded |
| BILL06-05 | Exact calendar-month end-of-month arithmetic. | Default adopted | Same day next month; if missing, the last day of that month, at the same UTC time. | — | Closed |
| BILL06-06 | Refund rounding rule and minor-unit handling for each currency. | Corrected (RECON-03) | Round to the nearest cent (PRD-09 BILL-006). Mandatory legal rights override the result. | Qualified legal reviewer (engaged by Owner) | Refund calculation confirmed for launch jurisdictions |
| BILL06-07 | Refund eligibility windows and mandatory legal exceptions. | External | No refund window is published yet; mandatory legal rights always apply. | Qualified legal reviewer (engaged by Owner) | Written refund policy approved by Owner |
| BILL06-08 | Partial refund/dispute/chargeback interaction with entitlements. | Corrected (RECON-03) | A dispute or chargeback revokes the affected entitlement (§4.3 has no suspended state); if the dispute is won, a new audited entitlement restores the remaining time. | — | Closed |
| BILL06-09 | Payment reconciliation timeout and manual-review workflow. | Default adopted | An unconfirmed payment never grants access; after 24 hours it goes to manual review. | — | Closed |
| BILL06-10 | Discount stacking exceptions, maximum percentage and redemption limits. | Default adopted | No discount stacking; one redemption per account per code. | — | Closed |
| BILL06-11 | Award Pro duration and revocation policy. | Default adopted | Award Pro only by Owner action with a fixed end date; revocable with reason and audit. | — | Closed |
| BILL06-12 | Gift acceptance expiry and active-gift revocation conditions. | Default adopted | Unaccepted gifts expire after 30 days; an active gift is revoked only for fraud, chargeback or abuse, with audit. | — | Closed |
| BILL06-13 | Exact payment/refund provider event retention. | External | Events kept restricted; no purge. | Qualified tax/accounting adviser (engaged by Owner) and Qualified legal reviewer (engaged by Owner) | Retention period approved |
| BILL06-14 | Financial reporting/accounting treatment for fees, taxes, refunds and profit. | External | No profit figure is shown from unreviewed rules. | Qualified tax/accounting adviser (engaged by Owner) | Accounting treatment recorded |
| BILL06-15 | Provider test/sandbox and production credential management. | Verify at build | Sandbox and production credentials are separate secrets. | Development agent | Provider onboarding done (BILL06-01) |

## 20. Source traceability

| PRD requirement | TDOC-06 coverage |
|---|---|
| BILL-001 Plans/pricing | Sections 3, 18 |
| BILL-002 Entitlement management | Sections 4, 18 |
| BILL-003 Manual renewal/no automatic charges | Sections 5, 18 |
| BILL-004 Provider integration | Sections 6, 19 |
| BILL-005 Activation/renewal | Sections 5, 11 |
| BILL-006 Cancellation/refund | Section 8 |
| BILL-007 Discounts | Section 9 |
| BILL-008 Gifts | Section 10 |
| BILL-009 History/invoices | Section 7 |
| BILL-010 Failed payments | Section 12 |
| BILL-011 Expiration/downgrade | Section 11 |
| BILL-012 Security/fraud | Section 13 |
| BILL-013 Owner billing dashboard | Section 15 |
| BILL-014 Analytics | Section 14 |
| BILL-015 Integration/acceptance | Sections 16–19 |

Additional sources:
- PRD Section 10 — Owner finance/billing oversight.
- PRD Section 11 — security, privacy, minors and legal safeguards.
- PRD Section 12 TECH-010 — billing/entitlement architecture.
- CR-003/007/009/014/015/028/033 and CR-037.
- TDOC-02/03/09/10/11/12/13/14.

---

**Document status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Implementation authorization:** None. No payment provider has been selected or activated; no checkout, webhook, entitlement migration, refund operation, financial account or production credential has been configured by this document.

**END — TDOC-06 WORKING DRAFT 0.1**

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

Requirements restored from the approved sources. Their data model and flows are not yet designed.

- Basic creation limit: 2 Topics, 2 Connections and 2 What If scenarios per rolling 72 hours each; Pro unlimited subject to fair use. Enforced server-side, safe under concurrency; failed creations use no quota (PRD-09 BILL-001, PRD-05 CONNECTION-004).
- Basic Collections: at most 2 created within any 3 consecutive calendar days (register §21; not a 72-hour window) and at most 5 in total (CR-001). Pro unlimited. Rules and open questions: TDOC-04 §19.4.
- Gift lifecycle: Created, Sent, Pending, then Accepted, Rejected or Expired; an accepted gift becomes Active, then Completed. Each gift has an activation deadline and the recipient may reject it (PRD-09 BILL-008).
- Reminders at 10 days, 3 days and on the expiry date, deduplicated (BILL-005).
- User-facing transaction statuses: Pending, Processing, Paid, Failed, Cancelled, Partially Refunded, Refunded, Disputed (BILL-009). Subscription statuses: Active, Expiring Soon, Expired, Gift Active, Refunded, Suspended (BILL-011). These are views over the §4.3 states; the mapping is not yet defined.
- Owner financial reports export to CSV, Excel and PDF, Owner-only and audited (BILL-013, 014).

---

## Failed-payment and fraud additions (BILL-010, BILL-012)

Every user-initiated retry gets a new transaction ID and the failure reason is explained where known. Monitoring also covers repeated failed and suspicious duplicate transactions, and the Owner receives billing security alerts.
