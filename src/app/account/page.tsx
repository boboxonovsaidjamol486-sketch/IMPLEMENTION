import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { authorize } from "@/domain/authorization/policy";
import { isPrivileged, requireAccount } from "@/lib/account";

export const metadata = { title: "Account" };

const words = (code: string) => code.toLowerCase().replaceAll("_", " ");

export default async function AccountPage() {
  const account = await requireAccount();
  const { context } = account;
  return (
    <section className="max-w-md">
      <h1 className="mb-6 text-3xl">{context.displayName}</h1>
      <dl className="mb-8 grid grid-cols-[8rem_1fr] gap-y-2">
        <dt className="text-secondary">Status</dt>
        <dd>{words(context.status)}</dd>
        <dt className="text-secondary">Roles</dt>
        <dd>{context.roles.map(words).join(", ") || "none yet"}</dd>
      </dl>
      {isPrivileged(account) && !context.trustedMfa && (
        <p role="alert" className="mb-6 border-l-4 border-danger pl-4">
          {account.totpFactorId
            ? "Staff permissions are locked until your authenticator is approved. See two-step verification."
            : "Your role requires two-step verification. Staff permissions are locked until you set it up."}
        </p>
      )}
      <ul className="mb-8 grid gap-2">
        <li>
          <Link href="/account/security">Two-step verification</Link>
        </li>
        {authorize(context, "roles.view", { aal: account.aal }).allowed && (
          <li>
            <Link href="/admin/access">Manage access</Link>
          </li>
        )}
      </ul>
      <form action={signOut}>
        <Button variant="secondary">Sign out</Button>
      </form>
    </section>
  );
}
