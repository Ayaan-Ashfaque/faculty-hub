import { NextResponse, type NextRequest } from "next/server";
import { isAllowedEmail, safeNextPath } from "@/lib/auth-rules";
import { isPreviewMode } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

// The sign-up hook refuses other accounts with its own message, which mentions
// the domain. Older failures can arrive as a generic database error.
const REFUSED_ACCOUNT = /vitbhopal|database error|not allowed|refused/i;

export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  function backToSignIn(reason: "domain" | "failed") {
    const url = new URL("/signin", origin);
    url.searchParams.set("error", reason);
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }

  if (isPreviewMode) return NextResponse.redirect(new URL("/signin", origin));

  if (searchParams.get("error") || !code) {
    const description = searchParams.get("error_description") ?? "";
    return backToSignIn(REFUSED_ACCOUNT.test(description) ? "domain" : "failed");
  }

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return backToSignIn("failed");

  const { data } = await supabase.auth.getUser();
  if (!isAllowedEmail(data.user?.email)) {
    await supabase.auth.signOut();
    return backToSignIn("domain");
  }

  return NextResponse.redirect(new URL(next, origin));
}
