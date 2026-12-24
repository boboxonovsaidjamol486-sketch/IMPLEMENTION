import "@fontsource/playfair-display/700.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto-slab/400.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: { default: "WHAT IF LAB", template: "%s | WHAT IF LAB" },
  description: "An idea exploration platform for unexpected connections and hypothetical scenarios.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection(); // render per request so the CSP nonce applies
  return (
    <html lang="en">
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only">
          Skip to content
        </a>
        <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 border-b-2 border-brand px-5 py-4">
          <Link href="/" className="font-display text-xl font-bold !text-ink !no-underline">
            WHAT IF LAB
          </Link>
          <nav aria-label="Main" className="flex gap-5">
            <Link href="/account">Account</Link>
            <Link href="/sign-in">Sign in</Link>
          </nav>
        </header>
        <main id="main" className="mx-auto max-w-5xl px-5 py-12">
          {children}
        </main>
      </body>
    </html>
  );
}
