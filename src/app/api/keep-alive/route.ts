import { connection } from "next/server";
import { isPreviewMode } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

/** Called once a day so that the free database is not paused for being idle. */
export async function GET() {
  await connection();

  if (isPreviewMode) return Response.json({ ok: true });

  const { error } = await createPublicClient()
    .from("faculty")
    .select("id", { count: "exact", head: true });

  if (error) return Response.json({ ok: false }, { status: 500 });
  return Response.json({ ok: true });
}
