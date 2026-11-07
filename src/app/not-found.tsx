import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="wrap py-6">
      <div className="panel p-6">
        <p aria-hidden="true" className="text-5xl font-bold leading-none text-accent-ink">
          404
        </p>
        <h1 className="mt-3 text-[28px] font-bold leading-tight text-ink">
          We could not find that page
        </h1>
        <p className="mt-2 text-[15px] text-ink-2">
          The link may be old or mistyped. You can search for a faculty at the top of the page, or
          head back home.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/faculty" className="btn btn-ghost">
            Browse faculty
          </Link>
        </div>
      </div>
    </div>
  );
}
