"use server";

import { redirect } from "next/navigation";
import { isPreviewMode } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

export async function signOutAction() {
  if (!isPreviewMode) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
