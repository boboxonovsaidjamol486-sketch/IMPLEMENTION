# M1 hosted Supabase test (staging)

**Status:** NOT RUN. First development task after G2 (decision register §16).

Use a new Supabase project that holds no real data. This is not production. Run the commands on your own computer. **Never paste passwords, keys or connection strings into chat, issues or commits.**

## 1. Project

1. Create a project named `what-if-lab-staging`. Keep the database password in a password manager.
2. From a clean checkout of `docs/ar-01-schema-union`: `nvm use && npm ci`
3. `npx supabase@3.8.0 login`, then `npx supabase@3.8.0 link --project-ref <ref>`
4. `npx supabase@3.8.0 db push` applies the migrations. Keep the output, including any permission error.

## 2. Auth settings (dashboard)

- Site URL `http://localhost:3000`; email confirmation on.
- Minimum password length 10.
- TOTP enrolment and verification on. Leave recovery codes off.
- Copy the "Confirm signup" subject and template from `supabase/templates/confirmation.html`.
- Enable the "factor enrolled" and "factor unenrolled" notices with the matching templates.

The built-in email sender is heavily limited. Use it only for your own test address, or configure SMTP first.

## 3. Database logins

In the SQL editor, set three strong, different passwords:

    alter role wil_audit_writer login password '<writer>';
    alter role wil_audit_verifier login password '<verifier>';
    alter role wil_owner_bootstrap login password '<bootstrap>';

## 4. `.env.local`

Copy `.env.example`. Set `APP_ENV=staging`, `APP_URL=http://localhost:3000`, the project URL and anon key, `AUDIT_DATABASE_URL` for the writer, a new `AUDIT_HMAC_KEYS` value (`openssl rand -base64 32`) and `MFA_RECOVERY_CODES=disabled`. Run `npm run build && npm start`.

`APP_ENV=staging` marks cookies Secure. If the browser refuses them on `http://localhost`, record it and use `APP_ENV=local` for this local run.

## 5. Checks

Record pass or fail, with the error text (secrets removed).

| # | Check | Result |
|---|---|---|
| 1 | All migrations apply | NOT RUN |
| 2 | Sign-up sends the email; the link activates the account | NOT RUN |
| 3 | The audit writer login connects (direct or pooler address) | NOT RUN |
| 4 | Account page loads: database functions can read the `auth` tables | NOT RUN |
| 5 | TOTP enrolment, then sign-in with the code | NOT RUN |
| 6 | `npm run owner:bootstrap` creates the Owner; then run `alter role wil_owner_bootstrap nologin;` | NOT RUN |
| 7 | An Admin gets no permissions until the Owner approves the authenticator | NOT RUN |
| 8 | Factor added and removed: both notice emails arrive | NOT RUN |
| 9 | With the anon key, the REST API returns no rows from `roles`, `user_roles` or `audit_logs` | NOT RUN |
| 10 | Repeated wrong passwords are rate limited | NOT RUN |
| 11 | `AUDIT_VERIFY_DATABASE_URL` set to the verifier, then `npm run audit:verify -- --min-records 1` | NOT RUN |

For check 6, `BOOTSTRAP_DATABASE_URL` is set only in the terminal that runs the command.
