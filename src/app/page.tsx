import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <section className="max-w-2xl">
      <h1 className="mb-5 text-4xl sm:text-5xl">Follow an idea further than you expected.</h1>
      <p className="mb-8 font-accent text-lg text-secondary">
        WHAT IF LAB is being built for unexpected connections and hypothetical questions. The library is not open yet.
      </p>
      <Button asChild>
        <Link href="/sign-up" className="!text-white !no-underline">
          Create an account
        </Link>
      </Button>
    </section>
  );
}
