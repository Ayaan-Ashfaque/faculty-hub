"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertIcon } from "@/components/ui/icons";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap py-6">
      <div className="panel p-6">
        <AlertIcon width={40} height={40} className="text-accent-ink" />
        <h1 className="mt-3 text-[28px] font-bold leading-tight text-ink">Something went wrong</h1>
        <p className="mt-2 text-[15px] text-ink-2">
          This page could not load just now. It is usually a short hiccup, so please try again.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => retry()} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
