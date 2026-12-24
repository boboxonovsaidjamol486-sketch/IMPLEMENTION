import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { currentAccount } from "@/lib/account";

export const metadata = { title: "Account" };

const words = (code: string) => code.toLowerCase().replaceAll("_", " ");

export default async function AccountPage() {
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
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
      <form action={signOut}>
        <Button variant="secondary">Sign out</Button>
      </form>
    </section>
  );
}
