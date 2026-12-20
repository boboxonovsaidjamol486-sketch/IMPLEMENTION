# M1 Preparation — Owner Decision Register

**Project:** WHAT IF LAB  
**Document:** M1 Preparation Owner Decision Register  
**Version:** 1.0  
**Status:** OWNER DECISIONS RECORDED — implementation remains gated  
**Branch:** `docs/ar-01-schema-union`  
**Decision record date:** 2026-12-20  
**Decision authority:** Product Owner

---

## 1. Purpose

This register records the eight Owner decisions made during M1 preparation. It is the repository record of those decisions and must be used alongside the PRD, CR-037, TR-003 and the TDOC inventory reconciliation.

The decisions below record the Owner's selected options. They do not imply that technical specifications are implementation-approved or that external legal, payment-provider, infrastructure or security validations are complete.

## 2. Decision summary

| Decision | Selected option | Decision | Status |
|---|---|---|---|
| OD-01 | A | CR-037 governs the approved PRD baseline despite stale Draft/Pending headers; update those headers to cite CR-037. | OWNER-APPROVED |
| OD-02 | C | Use three stored content types and keep origin separate; Unexpected Connections is a qualifying CONNECTION grouping. | OWNER-APPROVED |
| OD-03 | A | Use one canonical account-status enum; restoration is an audited transition, not a persisted status. | OWNER-APPROVED |
| OD-04 | A | 14 canonical TDOCs plus DESIGN_SYSTEM and CLAUDE_PROJECT_RULES as supplementary documents. | OWNER-APPROVED |
| OD-05 | C | Playfair Display headings, Roboto UI, Roboto Slab accent. | OWNER-APPROVED |
| OD-06 | C | Measure navigation performance baseline first; Owner approves evidence-based budgets before G3 acceptance. | OWNER-APPROVED |
| OD-07 | B | Use phase-gated documentation approvals; M1 specifications before G2, remaining TDOCs before their respective implementation phases. | OWNER-APPROVED |
| OD-08 | A | M1 is Foundation only: Architecture, Database, Authentication, Security and Design System, with G1/G2/G3 gates. | OWNER-APPROVED |

## 3. Detailed decisions

### OD-01 — PRD baseline authority

**Selected:** A

CR-037 is the controlling approved PRD baseline. Older section headers that still say Draft or Pending must be corrected to reference the CR-037 approval record. The correction is editorial/status alignment and must not silently change approved requirements.

### OD-02 — Content type and origin model

**Selected:** C

The database stores exactly three content types:

- `TOPIC`
- `CONNECTION`
- `WHAT_IF`

Content origin is a separate attribute:

- `LAB_ORIGINAL`
- `COMMUNITY`

“Unexpected Connections” is a discovery/UI grouping, not a fourth stored content type. A qualifying item is represented as a `CONNECTION` with the appropriate qualification/flag.

### OD-03 — Canonical account status

**Selected:** A

Use one `account_status` enum:

- `ACTIVE`
- `PENDING_VERIFICATION`
- `RESTRICTED`
- `SUSPENDED`
- `BANNED`
- `DELETION_REQUESTED`
- `DELETION_SCHEDULED`
- `DELETED_ANONYMIZED`

Restoration is recorded as an audited state transition and is not a separate persisted status value.

### OD-04 — Controlled technical-document set

**Selected:** A

The controlled technical-document set contains:

- 14 canonical TDOCs.
- `DESIGN_SYSTEM` as a supplementary controlled document.
- `CLAUDE_PROJECT_RULES` as a supplementary controlled document.

The two supplementary documents do not consume TDOC-01 through TDOC-14 identifiers.

**Inventory caveat:** This decision approves the count and supplementary-document treatment. It does not, by itself, resolve the filename/subject mismatch between the older TR-003 inventory and the TDOC drafts subsequently created on the M1 branch. The working crosswalk is maintained in `M1_TDOC_INVENTORY_RECONCILIATION.md` and remains open until the canonical subject-to-ID mapping is closed.

### OD-05 — Typography

**Selected:** C

- Headings: Playfair Display.
- Primary UI: Roboto.
- Accent/editorial use: Roboto Slab.

Implementation must use the Design System as the controlled source for actual tokens, weights, sizes, fallback stacks and component usage.

### OD-06 — Navigation performance budgets

**Selected:** C

First establish and measure the navigation performance baseline. The Owner will approve evidence-based navigation budgets before G3 acceptance. No numeric navigation budget is approved by this decision record.

### OD-07 — Documentation approval sequencing

**Selected:** B

Use phase-gated documentation:

- M1-relevant specifications must be reviewed and approved before G2 / Development-Implementation Start.
- Remaining TDOCs must be reviewed and approved before the implementation phase that depends on them.
- A later-phase document does not need to block unrelated M1 Foundation work where its requirements are not in the M1 implementation scope.

**CR-037 sequencing interpretation:** This decision is the Owner's explicit phase-gated interpretation of CR-037's statement that the complete documentation package must be prepared and reviewed before implementation instructions are issued. “Complete package” is interpreted as complete and approved for the relevant implementation phase, not as a requirement to approve every later-phase TDOC before any M1 Foundation implementation can begin. This does not waive G2, permit coding before G2, or permit implementation against unapproved M1 specifications.

### OD-08 — M1 scope and stage gates

**Selected:** A

M1 is Foundation only and covers:

1. Architecture.
2. Database.
3. Authentication.
4. Security.
5. Design System.

Stage gates:

- G1 — Design Start.
- G2 — Development / Implementation Start.
- G3 — Acceptance / Final Verification.

The detailed deliverables and evidence required at each gate must be defined in the relevant M1 specifications and readiness records. Approval of this scope does not mean any gate has already passed.

## 4. Decision integrity and implementation constraints

1. These decisions establish product/architecture direction; they do not approve the current TDOC drafts for implementation.
2. Every technical specification retains its own version and approval status.
3. Open implementation details must remain explicitly open until resolved with evidence.
4. The 14-document canonical inventory must be reconciled before creating further TDOC-numbered files or changing existing filenames.
5. No production schema, migration, application code, payment integration or deployment is authorized by this register.
6. The working branch remains separate from `main`; no merge or pull request is implied.

## 5. Related records

- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md`
- `docs/TECHNICAL_READINESS/TR-003_DOCUMENTATION_MIGRATION_GITHUB_ORGANIZATION_PLAN.md`
- `docs/TECHNICAL_READINESS/TR-004_DOCUMENTATION_INTEGRITY_AND_CROSS_REFERENCE_AUDIT.md`
- `docs/TECHNICAL_READINESS/TR-005_DOCUMENTATION_INTEGRITY_AUDIT_EXECUTION_CHECKLIST.md`
- `docs/TECHNICAL_READINESS/M1_TDOC_INVENTORY_RECONCILIATION.md`

## 6. Current status

| Item | Status |
|---|---|
| OD-01 through OD-08 decision capture | Recorded |
| Canonical 14-TDOC subject/filename mapping | Open — see reconciliation register |
| Supplementary document source/path verification | Open |
| M1 TDOC implementation approval | Not granted by this register |
| G1 | Not claimed as passed |
| G2 | Not claimed as passed |
| G3 | Not claimed as passed |

**END OF OWNER DECISION REGISTER**
