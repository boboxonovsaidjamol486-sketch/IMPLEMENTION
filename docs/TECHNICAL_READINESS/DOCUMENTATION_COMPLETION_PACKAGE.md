# Documentation completion package (short route)

**Date:** 2026-12-27
**Status:** SUPERSEDED by register §18 (2026-12-27). Never approved; kept for history. Its payment proposal was not adopted.
**Basis:** the open-issue tables of the nine remaining canonical TDOCs. The full documents were not re-reviewed, and this is not a legal review.

## 1. Approval

TDOC-04, 05, 06, 07, 08, 09, 10, 11 and 12 become the approved product baseline **with their open issues still open**. Each open issue is closed before the feature that depends on it:

- **Technical details** (limits, formats, retries, indexes, API shapes): Claude picks a conservative default when building, records it, and the Owner can change it.
- **Legal, tax, privacy and age questions:** these need a qualified professional. The affected feature stays off until answered.
- **Product choices not listed below:** Claude asks when the feature is built.

## 2. Product decisions

| # | Decision | Proposal |
|---|---|---|
| 1 | Build order | First content, Discover and search; then community; payments last |
| 2 | Who publishes (E-01, E-02) | Only the Owner |
| 3 | Payments (TDOC-06) | None at first launch; provider chosen later |
| 4 | Reporting (M07-01) | Signed-in users only |
| 5 | Media (ST10-02) | No user image uploads; team uploads PNG, JPEG or WebP, no SVG |
| 6 | Search and recommendations | PostgreSQL full-text search, English, no AI |
| 7 | Email (N09-06) | Provider chosen before launch |

## 3. Correction to the G2 package

`11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md` was listed for approval as if it were TDOC-11. It is a preserved source draft; canonical TDOC-11 is the Admin and Team Dashboard. Proposal: keep the security draft approved for M1 as a supplementary document, like the Design System.

## 4. What this does not do

It does not pass G3, authorize merge to `main` or deployment, or settle any legal question.
