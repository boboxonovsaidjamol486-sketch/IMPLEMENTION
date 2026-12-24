import { confirmEmail } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Confirm email", referrer: "no-referrer" };

export default async function Confirm({ searchParams }: { searchParams: Promise<{ token_hash?: string | string[] }> }) {
  const { token_hash } = await searchParams;
  return (
    <section className="max-w-sm">
      <h1 className="mb-6 text-3xl">Confirm your email</h1>
      <AuthForm action={confirmEmail} submit="Confirm email">
        <input type="hidden" name="tokenHash" value={typeof token_hash === "string" ? token_hash : ""} />
      </AuthForm>
    </section>
  );
}
