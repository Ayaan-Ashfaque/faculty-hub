import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInButton } from "@/components/auth/SignInButton";
import { SITE } from "@/config/site";
import { safeNextPath } from "@/lib/auth-rules";
import { isPreviewMode } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

const ALLOWED_ACCOUNT = `@${SITE.allowedEmailDomain}`;

function errorMessage(error: string | string[] | undefined): string | null {
  if (error === "domain") {
    return `That account is not allowed. Please use your ${ALLOWED_ACCOUNT} account.`;
  }
  if (error === "failed") return "Sign-in did not work. Please try again.";
  return null;
}

async function SignInOptions({ searchParams }: Pick<PageProps<"/signin">, "searchParams">) {
  const { next, error } = await searchParams;

  if (isPreviewMode) {
    return (
      <p className="mt-4 rounded bg-surface-2 px-3 py-2 text-sm font-bold text-ink">
        Sign-in is switched off in preview mode.
      </p>
    );
  }

  const message = errorMessage(error);

  return (
    <div className="mt-4">
      {message && (
        <p role="alert" className="mb-3 rounded bg-danger-bg px-3 py-2 text-sm font-bold text-danger">
          {message}
        </p>
      )}
      <SignInButton next={safeNextPath(typeof next === "string" ? next : null)} />
    </div>
  );
}

export default function SignInPage({ searchParams }: PageProps<"/signin">) {
  return (
    <div className="wrap py-6">
      <section className="panel mx-auto max-w-lg p-5">
        <h1 className="text-2xl font-bold text-ink">Sign in</h1>
        <p className="mt-2 text-sm font-bold text-ink">Signing in lets you:</p>
        <ul className="mt-1 list-disc pl-5 text-sm text-ink-2">
          <li>Add a rating and an anonymous remark</li>
          <li>Add a faculty who is missing</li>
          <li>See faculty phone numbers</li>
        </ul>
        <p className="mt-3 text-sm text-ink-2">
          You do not need an account to view ratings and remarks, faculty email addresses, the slot
          matrix or the FFCS maker.
        </p>
        <p className="mt-2 text-sm text-ink-2">
          It also keeps ratings fair: one rating per student for each faculty.
        </p>
        <p className="mt-3 text-sm font-bold text-ink">Only {ALLOWED_ACCOUNT} accounts work.</p>
        <Suspense
          fallback={
            <p role="status" className="mt-4 text-sm text-ink-2">
              Loading sign-in...
            </p>
          }
        >
          <SignInOptions searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
