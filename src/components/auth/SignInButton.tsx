"use client";

import { useState } from "react";
import { SITE } from "@/config/site";
import { createClientForBrowser } from "@/lib/supabase/browser";

export function SignInButton({ next }: { next: string }) {
  const [failed, setFailed] = useState(false);

  async function signIn() {
    setFailed(false);
    const { error } = await createClientForBrowser().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { hd: SITE.allowedEmailDomain, prompt: "select_account" },
      },
    });
    if (error) setFailed(true);
  }

  return (
    <>
      <button type="button" onClick={signIn} className="btn btn-primary w-full">
        Continue with Google
      </button>
      {failed && (
        <p role="alert" className="mt-2 rounded bg-danger-bg px-3 py-2 text-sm font-bold text-danger">
          Sign-in did not work. Please try again.
        </p>
      )}
    </>
  );
}
