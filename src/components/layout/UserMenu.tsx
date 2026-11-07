import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/auth";
import { isPreviewMode } from "@/lib/supabase/config";

/** A sign-in link for visitors, and a sign-out button for signed-in students. */
export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href="/signin" className="btn btn-ghost">
        Sign in
      </Link>
    );
  }

  if (isPreviewMode) return null;

  return (
    <form action={signOutAction}>
      <button type="submit" className="btn btn-ghost">
        Sign out
      </button>
    </form>
  );
}
