"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1 className="mb-3 text-3xl">This page did not load</h1>
      <p className="mb-6">Try again in a moment.</p>
      <Button onClick={reset}>Try again</Button>
    </>
  );
}
