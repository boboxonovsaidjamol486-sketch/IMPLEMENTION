# M1: password reset, password change and sign-out-all

Scope: PRD AUTH-004 and AUTH-005, TDOC-03 §7. This record does not claim that gate G2 has passed.

## Behaviour

- **Request** (`/forgot-password`): the same answer whether or not the account exists.
- **Reset** (`/auth/reset`): Supabase Auth issues the time-limited, single-use link. It is redeemed and the password set in one request, so no recovery session remains. An account with two-step verification also needs its authenticator code. Every session is ended afterwards.
- **Change** (`/account/password`): needs the current password, plus a fresh authenticator code when two-step verification is on. Owner and Admin must have it set up. Other sessions are ended.
- **Sign out on every device**: on the account page.
- **Audit**: `password.change_started` is written before Supabase Auth is called; no record means no change. The result is written after; if that fails, a `SECURITY_ALERT` line is logged.
- **Notification**: Supabase Auth's password-changed email.

## Limitations

1. A person who has lost both the password and the authenticator cannot reset here. The factor must first be removed through the Supabase project (see the governance record).
2. Recovery codes are not accepted during a reset.
3. Reset *requests* are not in the application's audit chain, only completed or attempted changes.
4. Rate limits are Supabase Auth's. Hosted values, link lifetime, the email template and the notification toggle must be set and checked in the dashboard.
5. Access tokens already issued stay valid at Supabase Auth until they expire; this application checks the session with the Auth server on each protected request.
6. The reset token is in the link's query string, so hosting access logs must be treated as sensitive.
7. Changing a password directly through the Supabase API is not in the audit chain and does not ask for the current password.
8. Google sign-in, new-device notifications and a session list (TDOC-03 §6, §9) are not built.
