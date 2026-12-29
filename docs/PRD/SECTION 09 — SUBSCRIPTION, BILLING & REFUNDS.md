# SECTION 09 — SUBSCRIPTION, BILLING & REFUNDS

**Product:** WHAT IF LAB  
**Document Type:** Product Requirements Document (PRD)  
**Version:** 1.0  
**Status:** Pending Final Approval  
**Section:** 09 of 12

---

## 1. PURPOSE

This section defines the complete subscription, payment, entitlement, discount, gift, refund, billing security, financial analytics, and Owner billing management system for WHAT IF LAB.

The system must provide a transparent, secure, reliable, and user-controlled payment experience.

A strict business rule applies throughout the platform:

**WHAT IF LAB does not use automatic subscription renewal or automatic recurring charges.**

Users must explicitly initiate and confirm every new Pro purchase.

## 2. SUBSCRIPTION PLANS & PRICING ARCHITECTURE

### BILL-001 — Subscription Plans & Pricing

The platform provides two primary plans:

**Basic**
- Free access.
- Two Topic creations per rolling 72-hour period.
- Two Connection creations per rolling 72-hour period.
- Two What If scenario creations per rolling 72-hour period.
- Access to Discover and Community.
- Access to ordinary community discussions.
- Starting Collection allowance.
- Basic discovery history.

**Pro**
- Proposed price: $4.99 per month.
- Unlimited Topic, Connection, and What If creations, subject to fair-use and anti-abuse protections.
- Advanced search and filters.
- Unlimited personal Collections.
- Full content history.
- Additional profile illustrations.
- Early access to selected new features.

Pro must not provide unfair community ranking advantages.

Basic users must not be aggressively pressured to purchase Pro.

When Pro expires, existing content and Collections remain available. The account returns to Basic entitlements and applicable creation limits.

### BILL-002 — Pro Benefits & Entitlement Management

The platform must use a centralized entitlement system.

Entitlements determine which features a user can access.

Supported entitlement sources:
- Paid Pro.
- Gift Pro.
- Award Pro.

The system must distinguish entitlement sources rather than treating all Pro access as a single payment record.

Pro activates only after the relevant entitlement has been validated.

Entitlement checks must be enforced server-side.

### BILL-003 — Subscription Lifecycle & Manual Renewal

Automatic renewal is prohibited.

Each subscription period requires a new, explicitly initiated payment.

Requirements:
- No automatic charges.
- No automatic payment retries.
- No silent subscription extension.
- Saving a payment method must never authorize a future charge without explicit confirmation.
- Each renewal creates a new payment transaction.
- Users can continue using Pro until the recorded expiration timestamp.
- Users may manually purchase another Pro period.

The platform must send an expiration reminder 10 days before expiry.

After expiration, users must be informed that Pro has ended and that they can manually renew or continue with Basic.

Post-expiration reminders must be limited and sent only according to user notification preferences.

### BILL-004 — Payment Processing & Provider Integration

The platform must use a secure Payment Provider Adapter architecture.

Provider evaluation shortlist:

1. Paddle — primary candidate.
2. Dodo Payments — backup candidate.
3. FastSpring — third alternative.

These are candidates, not confirmed production providers.

Final selection depends on:
- Seller eligibility.
- Country support.
- Identity and business verification.
- Payout availability.
- Payment processing fees.
- Contract terms.
- Tax and legal compliance.
- Support and refund capabilities.

Provider onboarding and legally binding financial arrangements must be handled by an eligible adult.

Technical requirements:
- Secure hosted checkout.
- Server-side payment verification.
- Webhook signature verification.
- Idempotent payment processing.
- Secure API key storage.
- Transaction status tracking.
- Refund support.
- Provider-independent internal payment records.

Payment card numbers and CVV data must not be stored by WHAT IF LAB.

### BILL-005 — Subscription Activation & Renewal

Pro activation requires verified payment success.

Each Pro period represents one calendar month, not an assumed 30-day period.

The system must:
- Store exact activation and expiration timestamps.
- Use UTC for database timestamps.
- Display dates in the user's configured timezone.
- Handle different calendar month lengths.
- Handle leap years and daylight-saving transitions where relevant.
- Preserve remaining subscription time during early renewal.

When a user purchases Pro before their current paid period expires, the new period must begin after the existing paid expiration timestamp.

Failed or unverified payments must not activate or extend Pro.

Reminder schedule:
- 10 days before expiry.
- 3 days before expiry.
- On the expiration date.

Notifications must be deduplicated across the subscription lifecycle.

### BILL-006 — Cancellation & Refund System

Because automatic renewal is disabled, users do not need to cancel recurring charges.

Users may choose:

**Option A — Stop Pro and Continue with Basic**
- Pro access stops immediately.
- No automatic refund is issued.
- The user may separately request a refund.

**Option B — Stop Pro and Request a Refund**
- Pro access stops immediately.
- The platform calculates the unused-time refund.
- The refund request is submitted for processing.

The proposed proportional refund formula is:

`Refund = Payment Amount × (Remaining Time / Total Subscription Time)`

The calculation must use exact timestamps:

- `subscription_started_at`
- `subscription_expires_at`
- `cancellation_requested_at`
- `refund_calculated_at`

Calculation requirements:
- Calculate elapsed time in seconds.
- Use the actual subscription period length.
- Do not assume every month contains 30 days.
- Use decimal-safe arithmetic or integer cents.
- Round the final monetary result to the nearest cent.
- Store calculation inputs and results for auditing.

The cancellation preview must display:
- Subscription start timestamp.
- Subscription expiration timestamp.
- Cancellation request timestamp.
- Total subscription duration.
- Used duration.
- Remaining duration.
- Used and remaining percentages.
- Estimated refund amount.
- Relevant provider processing information.

A **How was this calculated?** explanation must show the timestamps, elapsed seconds, formula, percentage, and rounding method.

Refunds must comply with applicable consumer law and provider terms. Legally required refunds must not be denied or reduced through an arbitrary platform fee.

The platform must record the provider's actual refund result and reconcile it with the calculated amount.

### BILL-007 — Discount Codes & Special Offers

Owners can create and manage discount campaigns.

Supported campaign types:
- Public Discount.
- Private Discount.
- Limited Campaign.

Owner-configurable fields:
- Campaign name.
- Description.
- Discount percentage.
- Start and expiration dates.
- Eligible products or plans.
- Total redemption limit.
- Per-user redemption limit.
- Active or inactive status.

Special offers may be sent through the platform Inbox.

An offer can include:
- Title.
- Personal message.
- Original price.
- Discount percentage.
- Final price.
- Expiration date.
- Activate Offer action.

Activating an offer does not charge the user.

The user must separately initiate and confirm the purchase.

Private offers must be non-transferable and protected against unauthorized reuse.

Discount stacking is disabled unless explicitly introduced through a future approved rule.

Discount purchases remain separate from free Pro gifts.

### BILL-008 — Owner-Granted Free Pro Gifts

The Owner can grant free Pro access.

Supported durations:
- 7 days.
- 14 days.
- 1 month.
- 2 months.
- 3 months.
- 6 months.
- 12 months.
- Custom duration.

Gifts can be assigned individually or to selected groups.

Gift delivery uses the platform Inbox.

Each gift includes:
- Unique gift ID.
- Title and message.
- Duration.
- Activation deadline.
- Acceptance or rejection controls.
- Gift status.

Gift lifecycle:
`Created → Sent → Pending → Accepted / Rejected / Expired → Active → Completed`

Gift entitlement begins when the recipient accepts it.

If another valid Pro entitlement is already active, the gift period starts after the current entitlement expires. Overlapping entitlements must not create duplicate Pro time.

Gift Pro must:
- Remain separate from Paid Pro.
- Remain separate from Award Pro.
- Never trigger an automatic paid subscription.
- Be non-transferable.
- Be protected against repeated activation.

The Owner can manage pending gifts and revoke them with an audit record. Active gift revocation requires a documented reason and appropriate authorization.

### BILL-009 — Payment History & Invoices

Users must have access to their own payment history.

Each transaction record should include:
- Transaction ID.
- Purchase timestamp.
- Plan.
- Amount.
- Currency.
- Discount information.
- Payment provider.
- Transaction status.
- Refund information.
- Pro activation and expiration timestamps.

Supported transaction statuses:
- Pending.
- Processing.
- Paid.
- Failed.
- Cancelled.
- Partially Refunded.
- Refunded.
- Disputed.

Users may access available receipts and official provider invoices.

The platform must distinguish between:
- A platform-generated payment receipt.
- An official invoice issued by the payment provider.

A platform-generated PDF must not be falsely represented as an official tax invoice.

Exact timestamps should be retained for payment initiation, payment confirmation, entitlement activation, expiration, refund requests, and refund completion.

Users must never see full payment card details.

### BILL-010 — Failed Payments & Recovery

Failed payments must be detected and recorded.

Failure categories may include:
- Insufficient funds.
- Payment declined.
- Provider unavailable.
- Network interruption.
- Additional authentication required.
- User cancelled checkout.
- Unknown failure.

The interface should explain the known failure reason in understandable language.

Recovery rules:
- Only user-initiated retries.
- Every retry receives a new transaction ID.
- No automatic retries or charges.
- No Pro activation without verified payment.
- Reconcile uncertain transactions with the provider before allowing another attempt.
- Prevent duplicate charges through idempotency and transaction reconciliation.

Relevant notifications and audit events must be recorded.

### BILL-011 — Subscription Expiration & Downgrade Management

The backend must monitor each entitlement's exact expiration timestamp.

At expiration:
- The relevant Pro entitlement becomes inactive.
- Basic access becomes effective if no other valid Pro entitlement remains.
- Existing content and Collections remain saved.
- Basic creation limits apply.
- Community access remains available.
- No automatic payment is initiated.

If another Paid, Gift, or Award entitlement remains active, Pro access must continue.

The system must use reliable server-side scheduling and idempotent expiration processing.

Supported user-facing subscription statuses:
- Active.
- Expiring Soon.
- Expired.
- Gift Active.
- Refunded.
- Suspended.

### BILL-012 — Billing Security & Fraud Prevention

The billing system must apply strong security controls.

Security requirements:
- HTTPS for all payment-related communication.
- Server-side storage of provider secrets.
- Hosted checkout where supported.
- No storage of card numbers or CVV.
- Server-side payment verification.
- Webhook signature validation.
- Duplicate event detection.
- Idempotency protection.
- Rejection of invalid or unverified payment events.
- Secure audit history.

The platform should monitor suspicious patterns:
- Repeated failed transactions.
- Suspicious duplicate transactions.
- Unusual refund activity.
- Discount abuse.
- Gift activation abuse.
- Disputed payments.
- Invalid webhook attempts.

Suspicious activity should be flagged and temporarily held for review where appropriate, rather than automatically deleted or permanently blocked in every case.

The Owner must have access to billing security alerts.

Owner financial actions require MFA and appropriate additional verification.

Sensitive actions must be audited with actor, timestamp, action, target, and reason.

### BILL-013 — Owner Billing Dashboard

The Owner Control Center must include a dedicated **Finance & Billing** area.

Dashboard capabilities:

**Billing Overview**
- Active Pro users.
- Gross revenue.
- Refund totals.
- Net payout.
- Relevant payment and subscription statuses.

**Subscription Management**
- Paid Pro.
- Gift Pro.
- Award Pro.
- Basic users.
- Subscription start and expiration.
- Subscription status.
- User search and filters.

**Payment Management**
- Transaction history.
- Provider.
- Payment status.
- Amount and currency.
- Provider fees.
- Refunds and disputes.
- Payout status.

**Owner Controls**
- Grant Pro gifts.
- Manage discount campaigns.
- Review refund requests.
- Review suspicious payments.
- Manage billing settings.
- Monitor payment provider status.

**Financial Reporting**

The dashboard must distinguish:
1. Gross Revenue.
2. Taxes and applicable obligations.
3. Payment Provider Fees.
4. Refunds.
5. Net Payout.
6. Other Operating Costs.
7. Net Profit.

Calculations must avoid double-counting expenses and must distinguish accounting revenue from actual cash received.

**Filters and Exports**
- Date range.
- Transaction status.
- Payment provider.
- Subscription type.
- User.
- Refund status.

Supported exports:
- CSV.
- Excel.
- PDF.

Only authorized Owner accounts may access sensitive financial records and exports.

All sensitive exports must be audited.

### BILL-014 — Revenue & Subscription Analytics

The Owner must have access to financial and subscription analytics.

**Revenue Metrics**
- Gross Revenue.
- Net Revenue.
- Net Payout.
- Net Profit.
- Refund Rate.
- Average Revenue Per Paying User (ARPPU).

Every metric must have a documented definition and calculation method.

**Subscription Metrics**
- Total Pro users.
- Active Paid Pro.
- Active Gift Pro.
- Active Award Pro.
- New Pro purchases.
- Expired subscriptions.
- Basic-to-Pro conversion.
- Pro-to-Basic transitions.

**MRR and ARR**

Because automatic renewal is disabled, MRR and ARR must be presented as analytical monthly and annualized equivalents of active paid subscription value.

They must not be described as guaranteed recurring revenue or guaranteed future cash flow.

Actual collected revenue must remain a separate metric.

**Conversion Funnel**

The platform must track:
`Registered User → Basic User → Pro Checkout Started → Paid Pro Activated`

The system must distinguish checkout initiation from successful payment and entitlement activation.

**Discount and Gift Analytics**
- Discount campaigns created.
- Offers delivered.
- Offers activated.
- Discounted purchases completed.
- Gift Pro grants.
- Gift acceptance rate.
- Gift expiration and completion.

Gift and Award Pro must not be counted as paid revenue.

**Time-Based Analytics**

Supported reporting periods:
- Daily.
- Weekly.
- Monthly.
- Quarterly.
- Yearly.
- Custom date range.

The Owner can compare periods and view changes over time.

All underlying timestamps must be stored in UTC, with reporting displayed in the selected timezone.

**Reports**
- Revenue Report.
- Subscription Report.
- Refund Report.
- Discount Campaign Report.
- Gift Report.
- Monthly Financial Summary.

Supported formats: CSV, Excel, and PDF.

All analytics must use real, verified platform data. No fabricated demonstration metrics may appear in production.

### BILL-015 — Final Integration & Acceptance Criteria

All billing functionality must operate as one integrated system.

**Centralized Entitlement Engine**

The entitlement engine must evaluate:
- Paid Pro.
- Gift Pro.
- Award Pro.
- Discounted Paid Pro.

Discounted Paid Pro remains a paid entitlement.

If any valid Pro entitlement is active, the user retains Pro access.

Ending one entitlement must not incorrectly disable another valid entitlement.

**Database Requirements**

The billing database should include the following core entities:

| Table | Purpose |
|---|---|
| `subscription_plans` | Basic and Pro plan definitions |
| `subscriptions` | Subscription records |
| `entitlements` | Paid, Gift, and Award Pro access |
| `payments` | Payment transactions |
| `refunds` | Refund records |
| `payment_events` | Provider webhook events |
| `discount_campaigns` | Discount campaigns |
| `discount_redemptions` | Discount usage records |
| `pro_gifts` | Owner-granted gifts |
| `invoices` | Receipt and invoice metadata |
| `billing_audit_logs` | Financial audit records |

The final schema must be reviewed against the platform's full database architecture before implementation.

**Core Business Rules**
1. Automatic renewal is prohibited.
2. Every new purchase requires explicit user confirmation.
3. Pro activates only after verified payment.
4. Refund calculations use exact timestamps.
5. Existing content and Collections are retained after Pro expiration.
6. Gift and Award Pro are not counted as paid revenue.
7. Discount stacking is disabled by default.
8. Duplicate payments and webhook events must be prevented.
9. Financial Owner actions must be audited.
10. Users may access only their own billing information.
11. Provider secrets must remain server-side.
12. Refunds and payment processing must comply with applicable law and provider requirements.

**Testing Requirements**
- Unit tests for pricing, duration, refunds, and entitlements.
- Integration tests for payment providers and webhooks.
- Security tests for RLS, RBAC, and fraud prevention.
- End-to-end purchase and activation tests.
- Timezone, calendar-month, leap-year, and DST tests.
- Failure tests for network interruptions and duplicate events.
- Refund reconciliation tests.
- Gift, Award, and Paid Pro interaction tests.

**Production Release Gates**

Billing must not enter production until:
- A payment provider is confirmed and approved.
- Legal and financial requirements have been reviewed.
- Test payments succeed.
- Refund tests succeed.
- Automatic renewal is verified to be disabled.
- Owner Billing Dashboard is operational.
- Audit logging and monitoring are operational.
- Security tests pass.
- Main billing flows are verified.
- Founder/Product Owner approves the release.

---

## 3. CROSS-SECTION DEPENDENCIES

This section integrates with:

- **Section 02 — Authentication & User Accounts:** Account identity, secure sessions, account deletion, and user data access.
- **Section 03 — User Roles & Permissions:** Owner-only financial permissions and server-side authorization.
- **Section 05 — Connections & What If:** Awards, nominations, free Pro rewards, and Owner Inbox offers.
- **Section 07 — User Profiles & Collections:** Pro Collection limits and subscription-based access.
- **Section 08 — Search, Recommendations & Notifications:** Expiration reminders, payment notifications, and Owner Inbox delivery.
- **Section 10 — Owner Control Center & Analytics:** Centralized financial controls and business reporting.
- **Section 11 — Security, Privacy & Legal Requirements:** Payment security, data protection, consumer rights, and legal compliance.
- **Section 12 — Technical Architecture & Acceptance Criteria:** Database, API, infrastructure, integration, and release testing.

## 4. FINAL PRODUCT PRINCIPLES

WHAT IF LAB billing must follow these principles:

1. **User Control:** No automatic charges or hidden renewals.
2. **Transparency:** Prices, discounts, durations, and refunds are clearly explained.
3. **Accuracy:** Subscription and refund calculations use exact timestamps.
4. **Security:** Payment verification and entitlement enforcement happen server-side.
5. **Fairness:** Basic users retain meaningful platform access.
6. **Separation:** Paid, Gift, and Award entitlements remain distinguishable.
7. **Accountability:** Financial actions are logged and reviewable.
8. **Compliance:** Payment operations depend on verified legal and provider eligibility.

**End of Section 09.**

---

## Owner amendment — 2026-12-29 (decision register §21)

**Collection limit.** A Basic user may create at most 2 Collections within any 3 consecutive calendar days, in addition to the CR-001 maximum of 5. The 72-hour quotas for Topics, Connections and What If are unchanged. The time zone of a calendar day is not yet decided.
