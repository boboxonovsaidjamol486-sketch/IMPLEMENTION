# CLAUDE HANDOFF — M0 REPOSITORY AUDIT (READ-ONLY)

**Project:** WHAT IF LAB  
**Repository:** https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION  
**Branch:** main  
**Purpose:** Establish an evidence-based M0 technical-readiness assessment before any implementation work.  
**Authorization:** READ-ONLY AUDIT ONLY. This prompt does not authorize coding, schema changes, deployment, or production actions.

---

## 1. ROLE

Act as a senior software architect and technical auditor. Inspect the actual repository contents, not assumptions or summaries. Treat the repository as the source of truth for what is currently present.

## 2. STRICT OPERATING RULES

1. Start by inspecting the complete repository tree and reading every relevant Markdown document.
2. Do not assume that a document exists merely because another document references it.
3. Do not invent missing requirements, decisions, approvals, test results, credentials, integrations, or infrastructure.
4. Distinguish clearly between:
   - Verified in repository
   - Proposed
   - Undecided
   - Missing
   - Contradictory
   - Requires Owner approval
5. Preserve the current repository. Do not edit, delete, rename, generate, or commit files.
6. Do not write application code, migrations, SQL, API implementations, CI workflows, or deployment configuration.
7. Do not mark any draft or open review as approved.
8. Where information is absent, state exactly what is missing and why it blocks or does not block M0.
9. Cite every finding with the repository file path and relevant heading or section. Include line numbers when available.
10. Do not request secrets or personal credentials. Never expose secrets if encountered; report only the file path and type of exposure.

## 3. VERIFIED BASELINE PROVIDED TO YOU

The repository was independently checked at commit:

`2896616c2c1b8e4af2fe8a1d8431069b4a72b80d`

The verified tree contained:
- `README.md`
- 12 files under `docs/PRD/`
- `docs/CONSISTENCY_REVIEW/CR-037_FINAL_CROSS_CHECK_REPORT.md`
- 3 files under `docs/TECHNICAL_READINESS/`:
  - `TR-003_DOCUMENTATION_MIGRATION_GITHUB_ORGANIZATION_PLAN.md`
  - `TR-004_DOCUMENTATION_INTEGRITY_AND_CROSS_REFERENCE_AUDIT.md`
  - `TR-005_DOCUMENTATION_INTEGRITY_AUDIT_EXECUTION_CHECKLIST.md`

This baseline is a starting point only. Re-fetch the current tree before relying on it.

The following groups were not present in that verified tree:
- Technical specifications TDOC-01–14
- Technical cross-reviews CR-040–052
- Implementation plans IP-001–008
- Gap-management documents TG-001–003
- Technical readiness documents TR-001 and TR-002

Do not create substitute documents or infer their full contents from this list.

## 4. AUDIT TASKS

### A. Repository inventory
- Fetch the current tree and record the current commit SHA.
- List all documents by directory.
- Identify missing, duplicate, or inconsistently named files.
- Check README links against actual paths.

### B. PRD review
- Read all 12 PRD sections and CR-037.
- Extract the product's actual MVP scope, roles, core user flows, business rules, and acceptance criteria.
- Identify contradictions, ambiguous requirements, and requirements lacking acceptance criteria.
- Do not silently reinterpret requirements.

### C. Technical readiness review
Evaluate whether the available documentation is sufficient to begin implementation safely in these areas:
- Database and data model
- Authentication, authorization, and RLS
- API contracts
- Content and knowledge graph
- What If behavior and search
- Billing, entitlements, payments, and financial ledger
- Background jobs and notifications
- File storage and access control
- Admin/team permissions
- Testing and acceptance evidence
- Deployment, backup, recovery, and monitoring
- Security, privacy, age and jurisdiction compliance

For each area, state what evidence exists, what is missing, the severity, and the specific decision or artifact needed.

### D. Decision register
Create a table of material technical decisions with one of these statuses:
- Approved (only with explicit evidence)
- Proposed
- Undecided
- Deferred

Do not choose providers or architecture on behalf of the Owner. You may recommend options, but label them as recommendations and explain trade-offs.

### E. M0 readiness gate
Assess whether the project is ready for:
1. Documentation consolidation
2. Architecture decisions
3. Development handoff
4. Actual implementation

Use READY / CONDITIONALLY READY / NOT READY for each gate and justify every result with evidence.

Prioritize blockers by:
- Critical — must be resolved before affected implementation
- High — must be resolved before the relevant module begins
- Medium — can be resolved during planned implementation without unsafe assumptions
- Low — documentation quality or maintenance issue

### F. Minimum path to Claude coding handoff
Provide the shortest responsible sequence from the current state to a coding handoff. Avoid creating unnecessary documentation. Prefer consolidating findings into a single prioritized action list and a compact decision log.

## 5. REQUIRED OUTPUT

Return one report with these sections:

1. Executive verdict (maximum 10 bullets)
2. Current repository inventory and commit SHA
3. PRD and CR-037 findings
4. Technical readiness matrix
5. Critical and high blockers
6. Proposed vs undecided technical decisions
7. Owner decisions required (only concrete decisions)
8. Minimum M0 closure plan, ordered by dependency
9. Explicit handoff verdict: whether a coding prompt is authorized yet
10. A concise draft of the next implementation-handoff prompt, but label it NOT AUTHORIZED if blockers remain

For each blocker, include:
- Unique ID
- Severity
- Evidence and source path
- Why it matters
- Exact closure action
- Who must decide or execute it (Owner / architect / developer / legal reviewer)

## 6. COMPLETION CRITERIA

The audit is complete only when:
- The current repository tree has been inspected.
- All available PRD documents and CR-037 have been reviewed.
- Findings cite actual source documents.
- Missing documents are distinguished from missing decisions.
- M0 gates are assessed explicitly.
- The shortest responsible next-step sequence is stated.

## 7. FINAL INSTRUCTION

Do not start implementation. Do not modify the repository. Your task is to establish an accurate, evidence-backed M0 readiness verdict so the Owner can make an informed authorization decision.

**END OF READ-ONLY AUDIT PROMPT**
