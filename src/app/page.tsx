import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>WHAT IF LAB</h1>
      <p>M1 Foundation. Accounts only; no other features are built yet.</p>
      <p>
        <Link href="/sign-up">Create an account</Link> or <Link href="/sign-in">sign in</Link>
      </p>
    </main>
  );
}
