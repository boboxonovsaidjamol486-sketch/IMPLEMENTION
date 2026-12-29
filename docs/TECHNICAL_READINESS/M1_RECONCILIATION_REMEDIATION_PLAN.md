# M1 reconciliation remediation plan

**Task:** WIF-M1-SEMANTIC-RECONCILIATION-01\
**Date:** 2026-12-27\
**Base commit:** `6265d1a44ecde3f7d6384cbdc98e60a0103a97a6`\
**Author:** Claude, which also wrote earlier code and documents. Not an independent review. G2 is **NOT PASSED**.

## Done in this task

| ID | Correction | File |
|---|---|---|
| COR-01 | Grammar: "every Admin accounts" | TDOC-03 §7.1 |
| COR-02 | State that Owner invariants take precedence over an ordinary DENY, as §13.3 already requires | TDOC-03 §13.1 |
| COR-03 | Point §8.2 and §14 to the A.9 freshness decision | TDOC-03 |
| COR-04 | Note that "TDOC-04" in A.8 means TDOC-03 | TDOC-03 A.8 |
| COR-05 | Note that PRD 12 permission names are examples, not catalogue codes | TDOC-03 §11 |
| COR-06 | Record that canonical TDOC-10 does not itself cover the general privacy requirements | TDOC-10 |

## Remaining, in order

| # | Action | Needs |
|---|---|---|
| 1 | Resolve CON-01. Recommended: an unresolvable scope on any applicable override denies the request (A.1); amend A.8 row 6 | Owner decision: it changes an approved security rule |
| 2 | Assign a canonical owner for GAP-01. Recommended: a privacy section in canonical TDOC-10, merged from the preserved draft, with legal items left open | Owner decision; no M1 scope expansion |
| 3 | Decide where the GAP-02 material lives | Owner decision |
| 4 | Reconcile PRD 01 and 04–10, CR-037 and the source drafts, and read the remaining canonical TDOCs | Documentation task |
| 5 | IMP-01, 02, 05, 06 (IMP-03 withdrawn) | Separate implementation task; not authorised here |

## Task 02 status

Done: IMP verification; CON-01 and CON-02 analysis; CR-037 and PRD 01. Remaining, one batch per task so each is actually read: (A) PRD 04-07; (B) PRD 08-10; (C) TDOC-01, 02, 03, 13, 14 and both supplementary documents end to end; (D) TDOC-04 to 12; (E) source drafts and IP documents. Recommended order: C first, because it covers M1.

## Task 03 status

Batch C is done. Fixed: F-01 to F-06 (amendments to an approved baseline, not yet approved by the Owner). Owner decisions needed: CON-01, CON-02, and whether M1 emits security notifications (F-07; recommended: emit outbox events in M1, deliver later). Task work: F-09, F-10; account import and data classes. Rebuild or environment work: F-08, F-11, F-12, F-13. Remaining batches: A (PRD 04-07), B (PRD 08-10), D (TDOC-04 to 12), E (source drafts and IP documents). Next: D.

## Owner decisions — 2026-12-27

CON-01, CON-02 and the F-07 scope question are closed (register §19). Rebuild items added: emit security outbox events; apply the Owner exception in the database context function. Next: Batch D (TDOC-04 to 12).

## RECON-03 status — 2026-12-29

Done: PRD 04–10 compared; contradictions in TDOC-04–12 corrected (gap register F-14 to F-18); register §20 applied; matrix recounted.

Next, in order:
1. Owner: GAP-04 ownership or scope, CON-03, GAP-05.
2. Read the remaining sections of TDOC-05 to 12 end to end and re-grade rows marked “not read” or “text search”.
3. Review the source drafts and IP documents.
4. Rebuild items: outbox writer and worker; Owner exception in the database function (F-21).
5. External: email provider, legal, privacy, accounting, independent security review.
