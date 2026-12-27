# M1 semantic gap register

**Task:** WIF-M1-SEMANTIC-RECONCILIATION-01\
**Date:** 2026-12-27\
**Base commit:** `6265d1a44ecde3f7d6384cbdc98e60a0103a97a6`\
**Author:** Claude, which also wrote earlier code and documents. Not an independent review. G2 is **NOT PASSED**.

## Lost or weakened in consolidation

| ID | Finding | Evidence | Severity |
|---|---|---|---|
| GAP-01 | PRD 11.005 (processing registry) and 11.007 (retention per category, import preview and duplicates, deletion at processors and backups) have no home in the 14 TDOCs or 2 supplementary documents | The privacy draft is marked SOURCE DRAFT, NOT AUTHORITATIVE; canonical TDOC-10 covers storage and routes the registry to a privacy register and export, import and retention work to TDOC-03/12/14. The register holds an inventory and category profiles. A text search did not find the import preview and duplicate rules in TDOC-03, 12 or 14 | Medium |
| GAP-02 | Data classes, incident module, disclosure channel and provider review rest wholly or partly on a supplementary security reference that is not one of the 14 TDOCs or 2 supplementary documents (OD-04) | Header of the 11_SECURITY file | Medium |

## Conflicts

| ID | Conflict | Sections | State |
|---|---|---|---|
| CON-01 | An override with an unresolvable scope: A.1 denies the affected request; A.8 row 1 denies ambiguous input, while A.8 row 6 ignores it as a grant and lets another valid ALLOW apply | TDOC-03 A.1, A.8 | **Unresolved. Critical to authorisation.** A.8 is Owner-approved, so it was not edited |
| CON-02 | §13.1 lists explicit DENY before Owner invariants, while §13.3 says an override must not lock the Owner out. The code ignores DENY for an MFA-verified Owner | TDOC-03 §13.1, §13.3; `src/domain/authorization/policy.ts` | Clarified in §13.1 (COR-02) |

## Documented but not implemented (as far as searched)

| ID | Item |
|---|---|
| IMP-01 | Google OAuth, password reset flow, session list, data export, security emails |
| IMP-02 | Minimum password length: specification 15, code configuration 10 |
| IMP-03 | No Content-Security-Policy or clickjacking header found in `src/` or `next.config.ts` |
| IMP-04 | Branch protection is off (reported by the Owner), so failed checks do not block merging |
| IMP-05 | No secret scan, SAST or DAST in CI |

## Implemented without canonical documentation

Not assessed: the code was not reviewed file by file.

## Cannot yet be verified

Hosted Supabase behaviour, email delivery, backups and restore, independent security review, legal and privacy items.
