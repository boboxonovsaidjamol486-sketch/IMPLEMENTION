# M1 package-wide consistency audit

**Task:** WIF-M1-SEMANTIC-RECONCILIATION-01\
**Date:** 2026-12-27\
**Base commit:** `6265d1a44ecde3f7d6384cbdc98e60a0103a97a6`\
**Author:** Claude, which also wrote earlier code and documents. Not an independent review. G2 is **NOT PASSED**.

**Verdict: NOT COMPLETE.** Targeted searches and selected sections were checked; the 16 documents were not read end to end. TDOC-04 to 09, 11 and 12 and `CLAUDE_PROJECT_RULES.md` were not read in this task.

| Topic | Result | Basis |
|---|---|---|
| MFA for every Admin (D1) | Consistent in sections checked | TDOC-03 §8.1; PRD wording "privileged Admin" is superseded |
| `content.review` not default (D2), publish needs Owner | Consistent | TDOC-03 §12.2, §25.3; `policy.ts` |
| Explicit DENY over ALLOW | Consistent, except CON-01 | TDOC-03 §13, A.1, A.8 |
| Eight account statuses (OD-03) | Consistent in TDOC-02/03; PRD 12 lists five (superseded) | Earlier scripted check; PRD 12 TECH-006 |
| 13 Foundation entities | Not re-verified here | Earlier consistency check records it |
| Permission names | PRD 12 examples differ from the catalogue | COR-05 |
| Error envelope | TDOC-12 §7 matches PRD 12 TECH-007 by search | Text search |
| Typography (OD-05, D5) | Not re-verified here | Earlier consistency check |
| Sensitive-action freshness | A.9 decides 2 minutes while §8.2 and §14 still read as open | COR-03 |
| References to "TDOC-04" for account lifecycle | Stale in A.8 | COR-04 |
| Retention and privacy ownership | Inconsistent | GAP-01 |

## Task 02 update

**Conclusion unchanged: NOT COMPLETE.** Added: CR-037 and PRD 01 read in full; IMP and CON items checked against code. CR-037 §2 approves all PRD sections, so stale draft headers are superseded, and CR-037 §4.2 supersedes PRD 01's four content types. "Explicit DENY over ALLOW" is consistent only subject to CON-01 and CON-02.

Not yet read in full: PRD 04-10, IP documents, preserved source drafts, the 14 TDOCs end to end, `DESIGN_SYSTEM.md`, `CLAUDE_PROJECT_RULES.md`.

## Task 03 update — Batch C

Read end to end: TDOC-01, 02, 03, 13, 14, `DESIGN_SYSTEM.md`, `CLAUDE_PROJECT_RULES.md`.

| Topic | Result for these seven |
|---|---|
| 13 Foundation entities | Consistent after F-01. The 12-entity text in TDOC-02 §3 is explicitly superseded by §17 |
| Eight account statuses and deletion cancel-return | Consistent |
| Authorization precedence and Owner invariants | Consistent except CON-01, CON-02 |
| Factor approval | Consistent after F-02 |
| Audit rules | Consistent after F-06; custody and anchoring open |
| MFA for every Admin, D2, typography | Consistent after F-05 |
| Scope of security notifications and required CI checks | Not consistent: F-07, F-09 |

**Package-wide conclusion: NOT COMPLETE.** TDOC-04 to 12, PRD 04-10, IP documents and source drafts have not been read end to end.

## Owner decisions — 2026-12-27

CON-01 and CON-02 are resolved (decision register §19), as is the documentation side of F-07. F-09 and the unread documents remain. Conclusion unchanged: **NOT COMPLETE**.

## RECON-03 — 2026-12-29

| Topic | Result |
|---|---|
| Authorization precedence, Owner permissions, scope | Consistent in documents after A.8.1; code differs (F-21) |
| MFA and factor approval | No new conflict found in the sections read |
| Account lifecycle | OD-03 states used by TDOC-07 §12.3 |
| Audit and outbox | TDOC-09 M1 section added; not implemented |
| Rate limiting | Values remain verify-at-build or external; not fully cross-checked |
| Storage and media | No new conflict found |
| Privacy and legal | External; GAP-01, F-20 |
| Backup, recovery, deployment | TDOC-14 unchanged apart from the notification prerequisite |
| Testing | M1-AC-12, 13 added |
| Entity count | 13 |
| Report lifecycle | CON-03 open |

**Verdict: NOT COMPLETE.** See the matrix scope note.
