# M1: Owner bootstrap, role governance and MFA

Scope: TDOC-03 §8 (MFA), §13 (authorization), §14 (sensitive actions), §16.1 (audit). This record does not claim that gate G2 has passed.

## Owner bootstrap (operator only)

There is no web endpoint. The Owner-to-be first signs up, confirms the email address and enrolls an authenticator app. An operator then:

1. Enables the login for the bootstrap role in the database: `alter role wil_owner_bootstrap login password '<random>';`
2. On a trusted machine, sets `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BOOTSTRAP_DATABASE_URL`, `AUDIT_HMAC_KEYS`, `AUDIT_HMAC_ACTIVE_KEY`.
3. Runs `npm run owner:bootstrap -- --email <address> --reason "<why>"`.
4. Disables the login: `alter role wil_owner_bootstrap nologin;` and removes the variables.

The database refuses a second Owner assignment, including after revocation and by direct insert. The Owner row and its `owner.bootstrapped` record commit together. Refusals for a known account are recorded as `owner.bootstrap_denied`; an address with no account is only reported to the operator.

## Role and permission changes

`/admin/access` → server action → `applyChange` → `authorize()` → a database function that re-checks the actor → signed audit record, in one transaction.

- Owner only, at aal2, with a reason and an authenticator code entered for that change.
- Assignable: ADMIN, MODERATOR, CONTENT_EDITOR. No self-change; the Owner's access cannot be changed.
- Adding an ALLOW never removes a DENY. Owner-only permissions cannot be granted by override.
- Refusals by signed-in users who reach the change are recorded as `access.change_denied`. If any record cannot be written, nothing changes.

## Two-step verification

- Authenticator app (TOTP) and recovery codes, both provided by Supabase Auth. The application stores no code, secret or hash.
- A session with a verified factor cannot use protected pages or `/api/v1/me` until aal2. aal2 counts only while the Auth server still lists a verified factor.
- Owner and Admin staff permissions do not exist without aal2, and these accounts cannot turn MFA off in the application.
- Replacing an authenticator or creating codes needs a current code. A session opened with a recovery code may enroll a replacement without one (lost device).

## Evidence

- `tests/db/governance.test.ts`: bootstrap access, eligibility, concurrency, replay; allow and deny; audit-write failure; DENY precedence; chain verification.
- `tests/integration/mfa.test.ts`: the server actions with the Auth server and audit writer mocked.
- `tests/e2e/governance.spec.ts`: the flow against a local Supabase stack, in CI only.
- Results for a given commit are the CI run for that commit.

## Limitations

1. **Recovery codes are an experimental Supabase API.** Availability on the hosted project has not been checked.
2. **Supabase Auth changes are not atomic with our audit log.** Intent is recorded before using a recovery code, turning MFA off or issuing codes; enrollment is recorded after it succeeds, so a failure there can leave an unrecorded factor. Calls made directly to Supabase Auth are not in our chain.
3. **Step-up is enforced by the application.** Supabase Auth itself requires only aal2 to change factors, so a stolen aal2 token could change them directly.
4. **A privileged account without a factor can be enrolled by anyone holding its password.** It gains staff permissions once enrolled. Assigning ADMIN does not require the target to have MFA already.
5. **No replay protection for authenticator codes** was found in the Supabase Auth source (v2.200.0): a code may work again inside its validity window.
6. **The freshness window is still open** (TDOC-03 §8). No window is invented: changes ask for a code each time, and a recovery-code session stays eligible to enroll a replacement until it ends.
7. **No security notifications** are sent by this application for disable, replace or recovery.
8. **Losing both the device and every recovery code** has no self-service path. An operator procedure, including one for the Owner, is not defined.
9. **Owner succession** is not implemented.
10. **The web server's database role can call the governance functions.** A compromised server could change roles below Owner; records it could not sign correctly would fail verification.
11. The governance screens have no list of accounts; lookup is by exact email.
12. The limitations in `M1_AUDIT_WRITER_IMPLEMENTATION.md` still apply.
