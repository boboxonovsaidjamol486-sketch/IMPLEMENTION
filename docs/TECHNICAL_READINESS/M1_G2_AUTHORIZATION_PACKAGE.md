# M1 G2 authorization package (short route)

**Date:** 2026-12-27
**Status:** AUTHORIZED by the Owner on 2026-12-27 (register §16). Later the same day new Development was put on hold pending a new G2 (register §17).
**Prepared by:** Claude, which also wrote the code. This is not an independent review.
**Evidence:** `M1_G2_EVIDENCE_REVIEW.md` and `M1_REQUIREMENT_TEST_TRACEABILITY.md`. Code reviewed: `10c187b`.

## 1. What the Owner approves

For **M1 Foundation scope only** (OD-08). Later-phase content in these files is not approved.

- `01_TECHNICAL_ARCHITECTURE_SPECIFICATION.md`
- `02_DATABASE_SCHEMA_SPECIFICATION.md` (13 entities)
- `03_AUTHENTICATION_AUTHORIZATION_SPECIFICATION.md`
- `11_SECURITY_ARCHITECTURE_THREAT_MODEL_AND_SECURITY_CONTROLS_SPECIFICATION.md`
- `13_TESTING_ACCEPTANCE_SPECIFICATION.md`, including the CI check set in §19.2
- `14_DEPLOYMENT_BACKUP_RECOVERY_SPECIFICATION.md` (no deployment is authorized)
- `DESIGN_SYSTEM.md`, including the candidate palette in §3.3, which the code already uses

`03_AUTHENTICATION_AND_AUTHORIZATION_SPECIFICATION.md` and `04_ACCOUNT_LIFECYCLE_AND_AUTHENTICATION_FLOWS.md` are marked superseded by TDOC-03. References to "TDOC-04" for account lifecycle mean TDOC-03.

## 2. What the Owner accepts as still open

These are exceptions. IP-007 asks for external dependencies to be validated; TDOC-03 §23 also allows them to be explicitly accepted.

| Open item | Risk | Must be closed |
|---|---|---|
| Hosted Supabase is untested | Auth and MFA may behave differently; work may have to be redone | First Development task, before further auth work |
| No independent security review | Flaws the author cannot see | Before G3 |
| Recovery codes off in M1 | A lost authenticator needs the manual recovery procedure | Revisit when Supabase supports them |
| TD03-OPEN 03, 05, 06, 07, 10, 11, 14 | See decision register §15.2 | Before the feature that needs each one; 10 and 14 before launch |
| Evidence review differences 4 and 5 | Restricted accounts read their own profile row; cancel, support and appeal routes missing | Before G3. The own-row read is proposed as allowed |
| Gaps in evidence review §3 | Listed there | Disposition before G3 |
| Pre-G2 items in TDOC-02: ERD, migration ordering record, audit retention, FK action sign-off | Design record incomplete | Before G3 |
| Feature TDOCs not reconciled with TDOC-03 §25 | A later feature may need a new permission | Before that feature |
| 15-character password minimum not implemented | Code enforces 10 | With the password work, first Development phase |
| M1 code written before G2 on Owner instruction | Departs from IP-002 rule 4 and OD-07 | Recorded and accepted by this authorization |

## 3. One action outside this document

TDOC-14 expects branch protection that requires the `checks` and `end-to-end` jobs. Neither `main` nor the working branch was protected on 2026-12-27. The Owner can enable it in the GitHub repository settings, or state that it is accepted as open until the first merge to `main`.

## 4. What G2 does not authorize

Merging to `main`, production deployment, production migrations, or work beyond M1 Foundation.

## 5. Authorization statement

The Owner authorizes by sending this sentence, with any changes:

> I approve sections 1 and 2 of M1_G2_AUTHORIZATION_PACKAGE.md and authorize G2 for M1 Foundation.

## 6. New G2 request after documentation completion — 2026-12-27

**Status:** AUTHORIZED by the Owner on 2026-12-29 at commit `ad6352c` (§7). It was NOT AUTHORIZED until then. Sections 1–5 are history; §5 cannot be reused.

**Approves for M1 scope:** TDOC-01, 02, 03, 13, 14, the M1 interface in TDOC-12 §21, `DESIGN_SYSTEM.md`, `CLAUDE_PROJECT_RULES.md` and the supplementary security reference, as they stand at the commit the Owner names. TDOC-04–11 and the rest of TDOC-12 are not approved by this.

**Accepts as open:** no hosted Supabase test (first task, M1-SEQ-03); no independent security review (before G3); the *Verify at build* and *External* rows that touch M1; branch protection not verified; semantic source-to-canonical reconciliation and package-wide audit remaining; no repository secret scan in CI.

**Starts:** M1 Foundation written from zero per TDOC-13 §20. Existing code is reference only.

**Does not authorize:** merge to `main`, deployment, production migrations or work beyond M1.

**Statement the Owner would send:**

> I approve section 6 of M1_G2_AUTHORIZATION_PACKAGE.md at commit <SHA> and authorize G2 for M1 Foundation.

**Evidence at 2026-12-27:** CI run 52102858289 succeeded on `6d1c320`. Current review: `M1_G2_EVIDENCE_REVIEW.md` §0. Name the commit you are approving, after its own CI run has passed.

**Current evidence, 2026-12-27 (WIF-M1-READINESS-14):** commit `7632ff7aed6082e03c028cd998a2f3e21ff5430f`, [run 52104537026](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52104537026): `checks` SUCCESS, `end-to-end` SUCCESS, as reported by the Owner. Logs not retrieved; test counts for this run are not verified. Earlier run and commit references are history. G2 remains **NOT PASSED**.

## 7. Owner G2 authorization — 2026-12-29

**Recorded by:** Claude, from the Owner's official M1 Foundation development handoff of 2026-12-29 (Asia/Tashkent). Lines 7–8 and the "NOT PASSED"/"NOT AUTHORIZED" statements above are history for 2026-12-27 and the period before this authorization.

**Owner's exact statement:**

> I approve section 6 of M1_G2_AUTHORIZATION_PACKAGE.md at commit ad6352ca8c6b956e4471b5fc559f154b5b30703b and authorize G2 for M1 Foundation.

| Item | Record |
|---|---|
| Approved commit | `ad6352ca8c6b956e4471b5fc559f154b5b30703b` (branch `closure/g2-blocker-closure`, pull request 2) |
| CI for that commit | [Run 52521117583](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52521117583): `checks` success, `end-to-end` success. Run head SHA and job results read from the GitHub API by Claude on 2026-12-29 |
| Scope | M1 Foundation only; the §6 list. TDOC-04–11 and the rest of TDOC-12 are not approved |
| Accepted as open | As listed in §6 |

**Distinctions that stay in force.** This is a G2 authorization. It is not CI evidence, G3 acceptance, approval to merge into `main`, or production approval. CI success on the approved commit is evidence only. The Owner approved the exact SHA above; later commits, including the commits that record this authorization, are authorization-record updates and are not themselves approved by the Owner.

**Starts:** M1-SEQ-01 to M1-SEQ-10 in TDOC-13 §20.1, in order, on a dedicated Foundation branch.

**Update 2026-12-30:** the Owner deferred the hosted Supabase test (M1-DEP-01), which §6 had set as the first task. See decision register §23. Everything else in §7 is unchanged.
