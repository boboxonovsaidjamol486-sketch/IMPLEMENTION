# IP-008 — Claude Development Handoff Package

**Project:** WHAT IF LAB  
**Version:** Working Draft 1.0 — 2026-12-27  
**Status:** G2 AUTHORIZED 2026-12-29 at `ad6352c` for M1 Foundation only; HANDED OFF (register §22)  
**Branch:** `docs/ar-01-schema-union` (`main` is read-only)

Earlier working notes are in Git history.

## 1. Where things stand

The Owner authorized G2 on 2026-12-27 (register §16), put Development on hold the same day (§17), and authorized a new G2 on 2026-12-29 at commit `ad6352c` (register §22). M1 Foundation is built from zero on a dedicated branch; earlier code is reference only. This is not G3, merge or production approval.

## 2. Read order and precedence

1. Current Owner instruction and `TECHNICAL_READINESS/M1_PREPARATION_DECISION_REGISTER.md`.
2. CR-037, then the approved PRD.
3. Canonical TDOCs and `DESIGN_SYSTEM.md`, at their stated status.
4. `CLAUDE_PROJECT_RULES.md`, IP documents, readiness registers.
5. Source drafts: history only.

## 3. Scope

M1 Foundation: Architecture, Database, Authentication, Security, Design System (OD-08). Everything else, including content, community, search, billing and dashboards, is later.

## 4. What to read for M1

| Topic | Document |
|---|---|
| Stack, structure, routes | TDOC-01 §§4–5 |
| Schema, RLS, audit | TDOC-02 §§15, 17, 18 |
| Accounts, roles, permissions, MFA | TDOC-03, including A.9 and §25 |
| Server interface | TDOC-12 §21 |
| Tests, sequence, acceptance | TDOC-13 §§19–20 |
| Environments, CI, operations | TDOC-14 §19 |
| UI | `DESIGN_SYSTEM.md` |

## 5. Fixed rules

- 13 Foundation entities.
- MFA mandatory for Owner and every Admin, with an approved factor on the current `aal2` session.
- Any matching DENY wins. `CONTENT_EDITOR` has no `content.review` or `content.publish` by default.
- Minimum password length 15.
- Critical and High security issues cannot be waived.
- No merge to `main`, deployment or production change without separate authorization.

## 6. First tasks after G2

Follow TDOC-13 §20.1 (M1-SEQ-01 to 10) in order; each step is done when its exit check passes.

## 7. G2 conditions

| Condition | State |
|---|---|
| Owner authorization naming a commit (G2 package §6) | Given 2026-12-29 at `ad6352c` (package §7) |
| M1 documents approved as amended | Part of that authorization |
| Acceptance criteria testable | Written: TDOC-13 §20.2 |
| Test environment and synthetic-data rules | Written: TDOC-13 §5, TDOC-14 |
| CI check set defined | Written: TDOC-13 §19; run 52102858289 succeeded on `6d1c320` |
| External dependencies validated or explicitly accepted | Hosted Supabase untested; branch protection not verified; acceptance requested in §6 |

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**.

## 8. Handoff decision record

Owner decision: G2 authorized for M1 Foundation, 2026-12-29. Starting commit: `ad6352ca8c6b956e4471b5fc559f154b5b30703b`. Record: register §22; G2 package §7.

**END — IP-008**
