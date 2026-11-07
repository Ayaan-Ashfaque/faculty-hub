import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAllowedEmail } from "./auth-rules";
import { isPreviewMode } from "./supabase/config";
import { createSessionClient } from "./supabase/server";

export interface CurrentUser {
  email: string;
}

/**
 * The signed-in student, or null. Reads the request, so call it only from inside
 * a Suspense boundary or a Server Action, and never from a `use cache` function.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Always decided per request, so preview mode cannot be built into a static page.
  await connection();

  if (isPreviewMode) {
    // Set this to test what signed-out visitors see, using the sample data.
    return process.env.PREVIEW_SIGNED_OUT === "1" ? null : { email: "preview@vitbhopal.ac.in" };
  }

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getClaims();
  const email = data?.claims?.email;
  if (error || typeof email !== "string" || !isAllowedEmail(email)) return null;
  return { email };
}

/** Sends a visitor to sign in, returning them to `next` afterwards. */
export async function requireUser(next: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/signin?next=${encodeURIComponent(next)}`);
  return user;
}
