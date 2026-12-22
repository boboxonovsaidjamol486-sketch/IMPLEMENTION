# WHAT IF LAB — Legal Policy Readiness Register

**Document type:** Technical-readiness register  
**Version:** Working Draft 0.1  
**Status:** DRAFT — NOT LEGAL APPROVAL  
**Authority:** Owner decision D3 (2026-12-22), CR-037, applicable PRD requirements  
**Scope:** Track policy documents, jurisdictional reviews and legal-operational dependencies. This register does not draft legal advice or establish legal compliance.

## 1. Purpose and controls

This register records legal/policy work that must be assigned, reviewed and evidenced before the relevant feature, data processing or release activity. D3 establishes document placement only:

- Legal policy requirements are tracked here.
- Copyright takedown and counter-notice workflow belongs in TDOC-07.
- Legal substance, jurisdiction-specific wording, statutory timelines and applicability require qualified legal review.

No entry may be marked approved based solely on an AI-generated draft, a repository commit or the existence of a policy placeholder.

## 2. Readiness items

| ID | Policy / review item | Intended destination | Current status | Required evidence / open dependency |
|---|---|---|---|---|
| LEG-01 | Terms of Service / Terms of Use | Public legal policy set | OPEN | Applicable jurisdiction(s), contracting entity, age/eligibility rules, user obligations, termination and dispute terms; qualified legal review |
| LEG-02 | Privacy Policy / Privacy Notice | Public legal policy set | OPEN | Data inventory, purposes, legal bases where applicable, rights, retention, processors, regions, transfers and contact route; reconcile with PRIV register |
| LEG-03 | Cookie / browser storage notice and controls | Public legal policy set and consent UX specification | OPEN | Cookie/storage inventory, categories, consent/refusal behavior, withdrawal, browser behavior and jurisdictional applicability |
| LEG-04 | Acceptable Use Policy / Community Guidelines | Public legal policy set; operational rules in TDOC-07 | OPEN | Prohibited conduct, enforcement, appeals, user notice and consistency with moderation policy |
| LEG-05 | Copyright / intellectual-property notice | Public legal policy set; workflow in TDOC-07 | OPEN | Designated contact/channel, required notice content, authority verification, applicable jurisdiction and legal review |
| LEG-06 | Copyright counter-notice and restoration policy | TDOC-07 workflow; public contact/policy reference | OPEN | Eligibility, required statements, forwarding/disclosure, waiting periods, restoration conditions and statutory timelines require legal review |
| LEG-07 | Age, minor eligibility, parental consent and safeguarding | Privacy/authentication policy set and product requirements | OPEN | Target jurisdictions, minimum age, age-assurance approach, parental-consent obligations and safeguarding controls |
| LEG-08 | Data retention, deletion, anonymization and legal holds | Privacy Policy plus PRIV retention register / TDOC-03/10/14 | OPEN | Category-level purposes, retention triggers/durations, lawful exceptions, deletion propagation and accountable owner |
| LEG-09 | Processor / subprocessor disclosures and agreements | Privacy Policy and vendor register | OPEN | Actual provider entities, processing regions, DPA/contract terms, transfer mechanisms and current subprocessor list |
| LEG-10 | Pro purchase, cancellation, refund and consumer disclosures | Billing policy and TDOC-06 | OPEN — later phase | Seller eligibility, consumer jurisdiction, tax/accounting treatment, refund/cancellation wording and provider contracts |
| LEG-11 | Security/privacy contact and responsible disclosure route | Public policy/contact page and TDOC-13 | OPEN | Monitored channel, accountable responder, escalation and response process |
| LEG-12 | Policy versioning, acceptance and change notice | Policy records / TDOC-03 and TDOC-09 | OPEN | Version identifiers, effective dates, required re-acceptance, evidence retention and notification triggers |

## 3. Ownership and jurisdiction

- Legal reviewer: NOT ASSIGNED.
- Accountable internal Owner for this register: NOT ASSIGNED.
- Target operating/seller jurisdiction(s): NOT CONFIRMED.
- Target user jurisdictions: NOT CONFIRMED.
- Policy language and translation owner: NOT ASSIGNED.
- Review cadence and approval evidence: OPEN.

These are explicit readiness gaps, not assumptions. Do not infer jurisdiction from the Owner's location or from a provider's availability.

## 4. Relationship to technical specifications

- TDOC-03 owns authentication, account lifecycle, verification, age/consent integration points and policy acknowledgement records.
- TDOC-07 owns community rules enforcement, copyright notice intake, takedown case handling, counter-notice handling and appeal/reversal workflow.
- TDOC-10 owns storage/media controls and privacy-related data handling contracts.
- TDOC-13 owns testable legal/privacy acceptance evidence and responsible-disclosure test coverage.
- TDOC-14 owns environment, backup, restore and operational evidence.
- PRIV retention and SEC configuration/risk registers remain separate technical-readiness records.

## 5. Gate handling

- No legal policy is approved by this register.
- No statutory deadline, legal test, jurisdictional conclusion or policy wording may be invented.
- A relevant policy/legal dependency must be resolved before the feature or processing activity that depends on it is enabled.
- Applicable legal, age, jurisdiction, seller and consumer requirements must be reviewed before production release.
- G2 remains NOT PASSED; this register does not grant implementation authorization.

**END — LEGAL POLICY READINESS REGISTER — DRAFT**
