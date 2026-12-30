import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
// Self-hosted fonts (DESIGN_SYSTEM §17): served from this origin, so the CSP stays 'self'.
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "./globals.css";

export const metadata: Metadata = { title: "WHAT IF LAB" };

// Reading request headers makes every page render per request, so Next.js can apply the CSP nonce.
export default async function RootLayout({ children }: { children: ReactNode }) {
  await headers();
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
