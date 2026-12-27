# M1 documentation consistency check — 2026-12-27

**Run by:** Claude, which also wrote the changes. This is not an independent review.
**Base commit:** `4c5577a` plus the documentation completion changes.

## Scripted checks

| Result | Check | Findings |
|---|---|---|
| PASS | 14 canonical TDOCs exist | - |
| PASS | supplementary documents exist | - |
| PASS | 217 disposition rows, expected 217 | - |
| PASS | every External/Verify row has owner and closing condition | - |
| PASS | no TBD/TODO in canonical or supplementary | - |
| PASS | no privileged-Admin-only MFA wording | - |
| PASS | D2 stated | - |
| PASS | D5 IBM Plex Mono in design system | - |
| PASS | 13th entity in TDOC-02 | - |
| PASS | account statuses: 8 in TDOC-02 and TDOC-03 | - |
| PASS | no duplicate section numbers | - |
| PASS | relative links resolve | - |
| PASS | existing code has 13 tables (information: spec 13) | - |

## Repository checks (local, Node v22.24.0)

| Command | Result |
|---|---|
| `npm ci`, `format:check`, `lint`, `typecheck`, `build` | Passed |
| `npm audit --audit-level=high` | 0 vulnerabilities |
| `npm test` | 32 passed |
| `npm run test:integration` | 16 passed |
| `npm run test:db` (PostgreSQL 16; CI uses 17) | 78 passed |
| `npm run test:e2e` | NOT RUN: needs a local Supabase stack |
| GitHub Actions on these changes | NOT RUN: not pushed |

The code tested is the pre-G2 code, unchanged.

## Limits

- The checks are textual. They do not prove that no two sentences contradict each other; the 14 specifications were not re-read end to end.
- Body text calling an item open is left in place and governed by each document's disposition table.
- Known difference between documents and existing code: minimum password length is 15 in the specification and 10 in the code and local configuration. The code is reference only (register §17).
