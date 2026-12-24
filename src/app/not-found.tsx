import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="mb-3 text-3xl">Page not found</h1>
      <p>
        <Link href="/">Go to the home page</Link>
      </p>
    </>
  );
}
