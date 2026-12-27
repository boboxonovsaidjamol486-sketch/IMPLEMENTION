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
