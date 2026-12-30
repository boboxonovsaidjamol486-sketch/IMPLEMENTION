# M1 audit writer — implementation record

**Date:** 2026-12-24; rebuilt 2026-12-30 (M1-SEQ-05). **Implements:** TDOC-02 §15.3 (approved by the Owner, see decision register §11).
**State:** rebuilt on `m1-foundation/g2-fresh-build`; tested locally, CI pending (build log). Where “activate a verified account” or manual-effect statements below refer to database functions, those arrive with SEQ-07 and 08. Not deployed. Not independently security-reviewed.

The log is **tamper-evident, not tamper-proof**.

## How it works

- One stream (`platform`). Each record stores sequence, previous hash, algorithm, key version and
  `HMAC-SHA-256(key, "wil:audit:v1\n" + RFC 8785 canonical JSON of the record)`.
- The trusted server signs (`src/lib/audit`). The database never receives a key.
- A transaction-level advisory lock serializes writers; a trigger enforces sequence, linkage and
  non-decreasing key version; a unique constraint backs it up.
- Account status, role, override and factor-approval changes cannot commit without an audit record in the same transaction that states the change (migration `…0006`).
- Events are allowlisted with strict schemas (`events.ts`), so unlisted fields cannot be recorded.

## Roles

| Database role | Can | Cannot |
|---|---|---|
| `anon`, `authenticated` | nothing on `audit_logs` | read or write |
| `service_role` | read | insert, update, delete, truncate |
| `wil_audit_writer` | read, append, activate a verified account | update, delete, read other tables |
| `wil_audit_verifier` | read | write |

Both audit roles are created without a password or login. Enable per environment, outside Git:
`alter role wil_audit_writer login password '<generated>';`

## What it detects, and what it does not

Detected by `npm run audit:verify`: edited fields, records removed from the middle, reordering,
records added without the key, key-version rollback, and history rewritten with a wrong key.

Not detected or not prevented:

1. **Removal of the newest records**, or replacing the whole table with an older copy, unless you compare
   with a checkpoint stored elsewhere.
2. **Anyone holding a signing key** can forge. HMAC is symmetric, so whoever runs verification can also sign.
   It gives no non-repudiation.
3. **A compromised application server** has the key and the writer login. It can append false records, or
   make changes and describe them falsely.
4. **A database superuser** can disable triggers and delete data. That is detectable as above, not preventable.
5. **Omitted events.** The database checks the changed values against the record, not the actor or reason.
   Profile creation, `role_permissions`, `platform_settings`, sign-in events and job replay are not audited yet.
6. **Timestamps** come from the application server's clock.
7. Before appending, the writer verifies only the head record, not the whole chain.
8. Values that parse identically (such as JSON `1` and `1.0`) are treated as equal. `db_txid` is not signed.

## Secrets

`AUDIT_HMAC_KEYS`, `AUDIT_HMAC_ACTIVE_KEY` and `AUDIT_DATABASE_URL` are server-only environment variables.
Keys are at least 32 random bytes (`openssl rand -base64 32`). CI fails if they appear in browser bundles.
**Provisional:** environment variables in the host's secret store. TDOC-02 asks for an approved managed
secret/key service, which is not yet selected; select it before production.

## Key rotation

1. Add the new version to `AUDIT_HMAC_KEYS` everywhere (writers and verifier), keeping the old ones.
2. Verify the chain and save a checkpoint.
3. Set `AUDIT_HMAC_ACTIVE_KEY` to the new version and redeploy. The next write appends `audit.key_rotated`.
4. Instances still on the old version are refused (they fail closed), so switch them together.

Keep retired keys as long as their records are retained. **If a key may be exposed:** rotate at once, verify
against the last checkpoint taken before the exposure, and treat later records under the old key as suspect.
Records after your last trusted checkpoint cannot be proven genuine.

## Checkpoints (manual until an anchor store is chosen)

    AUDIT_VERIFY_DATABASE_URL=... npm run audit:verify -- --save-checkpoint cp-2026-12-24.json
    AUDIT_VERIFY_DATABASE_URL=... npm run audit:verify -- --checkpoint cp-2026-12-24.json

Store checkpoints where database and application administrators cannot alter them. No automatic schedule,
alerting or immutable store exists yet.

## Failure behaviour and recovery

If signing or writing fails, the protected change rolls back; a verified user stays `PENDING_VERIFICATION`
and activation is retried on their next account request. A head that fails verification stops all audited
writes until investigated. There is no automated repair: preserve the table as evidence.

## Effect on operations

Manual SQL that changes account status or roles is now rejected. Owner bootstrap and role assignment need an
audited tool, which is not built yet.
