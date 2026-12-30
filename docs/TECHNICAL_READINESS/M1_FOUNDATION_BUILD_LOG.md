# M1 Foundation build log

Authorization: G2 for M1 Foundation only, at commit `ad6352c` (register §22). Steps follow TDOC-13 §20.1. Written by Claude, which also wrote the code; not an independent review. This log is not G3 evidence, merge approval or production approval.

Branch: `m1-foundation/g2-fresh-build`.

## M1-SEQ-01 — clean Foundation branch

| Item | Record |
|---|---|
| Commits | `409860a` (authorization-record sync), `c95ed85` (code removed) |
| Result | Only documentation, `README.md` and `.gitignore` remained; `main` untouched (`1d077ad`) |

## M1-SEQ-02 — toolchain, configuration validation, CI skeleton

| Item | Record |
|---|---|
| Commits | `568d5a5` (first attempt), `870db20` (fix) |
| Toolchain | Node 22 (`.nvmrc`), `package-lock.json`, Next.js 16, TypeScript strict, ESLint, Prettier, Vitest, Playwright |
| Configuration | `src/lib/config/validate.ts` implements TDOC-14 §19.1 and fails closed; errors name variables, never values; no service-role key accepted; `BOOTSTRAP_DATABASE_URL` and `AUDIT_VERIFY_DATABASE_URL` are rejected on the web server; `NEXT_PUBLIC_` variables with secret-like names are rejected; the server does not start with invalid configuration (instrumentation hook) |
| Secrets | `scan:secrets` scans tracked files; `scan:bundles` scans `.next/static` for secret names and values and fails when nothing was scanned. CI creates throwaway keys and passwords at run time and masks them |
| CI | `.github/workflows/ci.yml`: jobs `checks` and `end-to-end` on pull requests and pushes to this branch |

**CI evidence (read from the GitHub API by Claude on 2026-12-30)**

| Run | Commit | Result |
|---|---|---|
| [52705075569](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52705075569) | `568d5a5` | `checks` failure (secret scan flagged synthetic test fixtures), `end-to-end` success |
| [52705203551](https://github.com/boboxonovsaidjamol486-sketch/IMPLEMENTION/actions/runs/52705203551) | `870db20` | `checks` success, `end-to-end` success |

Counts in run 52705203551, from its logs: 0 audit vulnerabilities; unit 24; integration 2; database 2; bundle scan 9 files; Playwright 3.

**Limitations**

- Database tests only prove connectivity and PostgreSQL 16 or newer. Schema, RLS and triggers start at M1-SEQ-04.
- The `end-to-end` job starts local Supabase with a minimal `supabase/config.toml` and no migrations. Audit logins do not exist yet, so the audit URL is only validated, never connected. Audit-chain verification joins at M1-SEQ-05.
- The HTTP security baseline (TDOC-14 §19.3: nonce CSP, headers) is not built in this step. It is not assigned to a named step in TDOC-13 §20.1; it is built with the first screens unless the Owner assigns it elsewhere.
- Local Supabase auth settings (15-character minimum, confirmation, templates) are added with M1-SEQ-07.
- Branch protection (M1-DEP-03) is not verified.
- The secret scan is a repository-owned pattern scan, not a third-party scanner; it is not exhaustive.
- Locally Playwright could not run because the sandbox browser build differs; the CI run is the evidence for browser tests.
