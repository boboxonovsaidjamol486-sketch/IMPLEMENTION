# M1 documentation consistency check — 2026-12-27

**Run by:** Claude, which also wrote the changes. This is not an independent review.
**Base commit:** `6d1c320` plus the WIF-M1-READINESS-13 reconciliation changes.

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**. The reconciliation changes marked "Not run until pushed" below are now pushed.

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
| PASS | no requirement ID defined twice in one document | - |
| INFO | IDs tabled in more than one document | 13: AZ-01, AZ-02, AZ-03, AZ-04, AZ-05, AZ-06, RLS-01, RLS-02, RLS-03, RLS-04, RLS-05, RLS-06, RLS-07 |
| PASS | every canonical TDOC has an acceptance section | - |
| PASS | no stale 12-entity, not-run-CI or unresolved-transition wording | - |

The 13 IDs tabled twice are the AZ and RLS test cases, listed in TDOC-03 A.5 and TDOC-13 §19 as the same cases.

## CI and tests

| Evidence | Result |
|---|---|
| GitHub Actions run 52102858289 on `6d1c320` | Success; jobs `checks` and `end-to-end` |
| Reproduced locally (Node 22, PostgreSQL 16) | Format, lint, typecheck, build pass; unit 32, integration 16, database 78; 0 audit vulnerabilities |
| From the run logs, reported by the Owner | E2E 6 passed; audit chain 23 records verified; PostgreSQL 17.12 |
| GitHub Actions on the reconciliation changes | Not run until pushed |

Successful CI is not branch protection (not verified) or hosted Supabase verification (not verified).

## Limits

- The checks are textual. They do not prove that no two sentences contradict each other; the 14 specifications were not re-read end to end.
- Body text calling an item open is left in place and governed by each document's disposition table.
- Known difference between documents and existing code: minimum password length is 15 in the specification and 10 in the code and local configuration. The code is reference only (register §17).

---

## RECON-04 run — 2026-12-29

Run by Claude, which also wrote the changes; textual checks, not an independent review. This run supersedes the earlier table where they differ.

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
| PASS | no requirement ID defined twice in one document | - |
| INFO | IDs tabled in more than one document | 13: AZ-01, AZ-02, AZ-03, AZ-04, AZ-05, AZ-06, RLS-01, RLS-02, RLS-03, RLS-04, RLS-05, RLS-06, RLS-07 |
| PASS | every canonical TDOC has an acceptance section | - |
| PASS | no stale 12-entity, not-run-CI or unresolved-transition wording | - |

Repository checks on the same tree: format, lint, typecheck, unit and integration tests passed. Database tests, E2E and GitHub Actions were not run for this change (documentation only).

---

## G2 blocker closure run — 2026-12-29 (base `c453d55`)

Run by Claude, which also wrote earlier changes; not an independent review. **G2 remains NOT AUTHORIZED** until the Owner sends the §6 statement in `M1_G2_AUTHORIZATION_PACKAGE.md` with a commit SHA.

Corrected in this run (documentation only):

| Item | Change |
|---|---|
| README "Current gate" and "Application" paragraphs said G2 was authorized, contradicting register §17 and the README's own later "Current gate" section | Now state NOT AUTHORIZED; the 2026-12-27 G2 is history |
| Three PRD paths in TDOC-07 (source), TDOC-09 (source) and TDOC-10 differed in case or name from the files on disk, so they fail on case-sensitive systems | Paths corrected |

Checks run on this tree (Node 22.23.5; PostgreSQL 16 started locally; no Docker, so no local Supabase):

| Result | Check |
|---|---|
| PASS | `npm ci`; `npm audit --audit-level=high`: 0 vulnerabilities |
| PASS | `format:check`, `lint`, `typecheck` |
| PASS | unit 32, integration 16, database 78 |
| PASS | `npm run build`; browser tests that need no Supabase: 4 passed |
| NOT RUN | 2 Supabase-backed browser tests (sign-up/sign-in, governance/MFA) and `audit:verify`: need Docker and `supabase start`; the Owner reports `end-to-end` SUCCESS for `7632ff7` |
| PASS | relative Markdown links: 28 checked, 0 broken |
| INFO | Backtick-named files that do not exist remain only in historical planning documents (TR-003, TR-005) and in PRD-12's list of planned documents; none is a canonical TDOC reference. Not changed |
