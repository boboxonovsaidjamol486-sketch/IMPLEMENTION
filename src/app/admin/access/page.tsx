import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/ui/field";
import { PERMISSIONS } from "@/domain/authorization/permissions";
import { authorize } from "@/domain/authorization/policy";
import { isPrivileged, requireAccount } from "@/lib/account";
import { trusted } from "@/lib/audit/server";
import { ASSIGNABLE_ROLES } from "@/lib/governance/service";
import { findAccount } from "./actions";
import { ChangeForm } from "./forms";

export const metadata = { title: "Access" };

type Target = {
  id: string;
  displayName: string;
  status: string;
  roles: string[];
  overrides: { id: string; permission: string; effect: string }[];
  mfaApproved: boolean;
};
const words = (code: string) => code.toLowerCase().replaceAll("_", " ");
const select = "rounded-sm border border-strong bg-elevated px-3 py-2.5";

export default async function Access({ searchParams }: { searchParams: Promise<{ account?: string }> }) {
  const account = await requireAccount();
  if (isPrivileged(account) && !account.context.trustedMfa) redirect("/account/security");
  // Anyone without the permission, including an Owner who has not completed MFA, sees no such page.
  if (!authorize(account.context, "roles.view", { aal: account.aal }).allowed) notFound();

  const id = z.uuid().safeParse((await searchParams).account);
  let target: Target | null = null;
  if (id.success) {
    const [row] = await trusted()
      .sql`select governance_account(${account.context.userId}, ${account.sessionId}, ${id.data}) as a`;
    target = (row?.a as Target) ?? null;
  }

  return (
    <section className="max-w-xl">
      <h1 className="mb-6 text-3xl">Access</h1>
      <AuthForm action={findAccount} submit="Find account">
        <Field label="Account email" name="email" type="email" required />
      </AuthForm>

      {target && (
        <div className="mt-10 grid gap-6">
          <div>
            <h2 className="text-2xl">{target.displayName}</h2>
            <p data-testid="target-roles">
              Status {words(target.status)}. Roles: {target.roles.map(words).join(", ") || "none"}.
            </p>
          </div>
          {target.roles.includes("ADMIN") && (
            <div className="grid gap-3">
              <p data-testid="approval-state">
                {target.mfaApproved
                  ? "An authenticator is approved for staff permissions."
                  : "Pending: no staff permissions until you approve their authenticator."}
              </p>
              <ChangeForm
                title="Approve authenticator"
                submit="Approve"
                hidden={{ kind: "mfa.approve", targetId: target.id }}
              >
                <p>
                  Ask them for the code on their security page. Confirm it is really them, in person or on a number you
                  already know.
                </p>
                <Field label="Their confirmation code" name="confirmation" id="confirmation" required maxLength={10} />
              </ChangeForm>
            </div>
          )}
          <ChangeForm title="Assign a role" submit="Assign role" hidden={{ kind: "role.assign", targetId: target.id }}>
            <label className="grid gap-1.5 font-medium">
              Role
              <select name="role" className={select}>
                {ASSIGNABLE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {words(r)}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Ends on (optional, UTC)" name="expires" id="role-expires" type="date" />
          </ChangeForm>
          {ASSIGNABLE_ROLES.filter((r) => target.roles.includes(r)).map((r) => (
            <ChangeForm
              key={r}
              title={`Remove ${words(r)}`}
              submit="Remove role"
              hidden={{ kind: "role.revoke", targetId: target.id, role: r }}
            />
          ))}
          <ChangeForm
            title="Allow or deny a permission"
            submit="Save override"
            hidden={{ kind: "override.set", targetId: target.id }}
          >
            <label className="grid gap-1.5 font-medium">
              Permission
              <select name="permission" className={select}>
                {PERMISSIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 font-medium">
              Effect
              <select name="effect" className={select}>
                <option value="DENY">Deny</option>
                <option value="ALLOW">Allow</option>
              </select>
            </label>
            <Field label="Ends on (optional, UTC)" name="expires" id="override-expires" type="date" />
          </ChangeForm>
          {target.overrides.map((o) => (
            <ChangeForm
              key={o.id}
              title={`Remove ${words(o.effect)} on ${o.permission}`}
              submit="Remove override"
              hidden={{ kind: "override.revoke", targetId: target.id, overrideId: o.id }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
