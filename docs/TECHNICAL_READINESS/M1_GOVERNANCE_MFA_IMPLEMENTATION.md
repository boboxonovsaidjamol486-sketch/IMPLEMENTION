# M1: Owner bootstrap, role governance and MFA

Scope: TDOC-03 §8 (MFA), §13 (authorization), §14 (sensitive actions), §16.1 (audit). This record does not claim that gate G2 has passed.

## Staged privileged activation

A verified factor shows only that someone holding the session added an authenticator. Owner and Admin permissions exist only when **all** of these hold, checked inside `my_authorization_context()` and the governance functions:

- the live Supabase session (`auth.sessions`) belongs to the user and is at aal2;
- it was opened with the exact TOTP factor recorded in `privileged_factor_approvals`;
- that factor still exists and is verified.

An Admin is approved by the Owner; the Owner by an operator. The approver types a 10-character confirmation code that the person reads from their own security page. The code is derived from the factor id. It is not a secret: its purpose is to tie the approval to the authenticator the person really holds, so the approver must confirm identity through a channel they already trust.

A new Admin assignment always starts pending. Removing the Admin role revokes the approval. An ALLOW override beyond what Moderator, Content Editor or Registered User roles hold can only be set for an Admin, and takes effect only with approved MFA. DENY always applies. MFA stays optional for non-privileged accounts.

`privileged_factor_approvals` is Owner-approved as the 13th logical M1 Foundation entity (2026-12-26); TDOC-02 §13 and M1 Preparation Decision Register §14 record the decision. Physical-schema/security review and G2 evidence remain open.

## Operator procedures

There is no web endpoint for these.

**First Owner.** The person signs up, confirms the email, enrolls an authenticator and reads the confirmation code from the security page. The operator then:

1. `alter role wil_owner_bootstrap login password '<random>';`
2. On a trusted machine sets `BOOTSTRAP_DATABASE_URL`, `AUDIT_HMAC_KEYS`, `AUDIT_HMAC_ACTIVE_KEY`. No service-role key is needed.
3. `npm run owner:bootstrap -- --email <address> --code <code> --reason "<why>"`
4. `alter role wil_owner_bootstrap nologin;` and removes the variables.

**Owner replaced or lost an authenticator.** Sign in (with a recovery code if needed), set up the new authenticator, read its code, then the same steps with `npm run owner:approve-mfa`.

**Owner lost the authenticator and every recovery code.** A person with access to the Supabase project removes the factor in the dashboard or Admin API. The Owner signs in with the password, enrolls again, and the operator runs `owner:approve-mfa`. This makes Supabase project access an Owner-recovery authority, so protect it with MFA. The factor removal is not in this application's audit chain.

**Admin lost an authenticator.** Same removal or recovery-code sign-in, then the Owner approves the new one.

A second Owner is refused by the database. **Owner succession is not implemented.**

## Role and permission changes

`/admin/access` → server action → `applyChange` → `authorize()` → database function → signed audit record, in one transaction.

- Owner only, unexpired and unrevoked, with a reason and an authenticator code entered for that change.
- The database function independently requires the actor's live, approved aal2 session and a code verified in it within the last two minutes. Two minutes bounds "a code for this action"; it does not decide the open freshness window.
- Assignable: ADMIN, MODERATOR, CONTENT_EDITOR. No self-change; the Owner's access cannot be changed.
- Refusals are recorded as `access.change_denied`. If a record cannot be written, nothing changes.

## Recovery codes

| Question | Answer |
|---|---|
| SDK | `experimental.recoveryCodes` only unlocks the client methods. It does not enable anything on a server. |
| Auth server | Off by default (`GOTRUE_MFA_RECOVERY_CODES_*`). |
| Local and CI | Enabled in `supabase/config.toml`, CLI 3.8.0. Exercised by the browser test. |
| Hosted project | **Not verified, and apparently not available.** [supabase/auth#2979](https://github.com/supabase/auth/issues/2979) reports no Management API or dashboard setting. |

The application therefore offers recovery codes only when `MFA_RECOVERY_CODES=enabled`. The default is `disabled`. Set it only after generating and redeeming a code on the target project.

A code is spent as soon as Supabase Auth accepts it. The attempt is recorded first. If recording the result then fails (three tries), the application signs the user out everywhere, says the code is used up and logs `SECURITY_ALERT`. If the Auth server's answer is unknown, the user is told to treat the code as used. `npm run audit:verify` warns about attempts with no recorded result. A recovery-code session never carries staff permissions.

## Evidence

- `tests/db/governance.test.ts`: bootstrap, staged activation, session and freshness checks, Owner expiry and revocation, DENY precedence, audit-write failure.
- `tests/integration/mfa.test.ts`: server actions with the Auth server and audit writer mocked, including each recovery failure.
- `tests/e2e/governance.spec.ts`: local Supabase in CI, including direct Auth API enrollment and removal, and the notification emails.
- Results for a commit are the CI run for that commit.

## Limitations

1. **Direct Supabase Auth calls cannot be blocked here.** A stolen aal2 session can add or remove factors. It cannot gain staff permissions with a new factor, but it can take over a non-privileged account's MFA or lock an Owner or Admin out of staff permissions.
2. **A stolen session that is already approved keeps the holder's permissions until it ends.** Session time-box and inactivity limits are not configured.
3. **Anyone with the password can enroll the first factor** on an account that has none. It grants nothing privileged, but can lock the real person out until the factor is removed through Supabase. Never approve a code you cannot tie to the person.
4. **The database cannot authenticate the end user itself.** The web server passes the actor and session ids. An actor id alone is refused, but a compromised server that observes a live Owner session could use it.
5. **It depends on Supabase's internal `auth` tables** (`sessions`, `mfa_factors`, `mfa_amr_claims`), read only. A Supabase upgrade could change them; access then fails closed or errors.
6. **Notifications** cover factor added and removed, not recovery-code use. On a hosted project they must be enabled in the dashboard with working email delivery.
7. **Security alerts are log lines.** Nothing monitors them yet.
8. **Enrollment is not atomic with the audit chain**, and direct Auth calls are not in it.
9. **No replay protection for authenticator codes** was found in Supabase Auth v2.200.0.
10. **MFA is not required for Moderator or Content Editor** (TDOC-03 recommends it).
11. The freshness window is still open (TDOC-03 §8).
12. The limitations in `M1_AUDIT_WRITER_IMPLEMENTATION.md` still apply.
