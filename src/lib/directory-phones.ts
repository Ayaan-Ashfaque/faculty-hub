import "server-only";
import { DEMO_PHONES } from "@/data/demo";
import { isPreviewMode } from "./supabase/config";
import { createSessionClient } from "./supabase/server";

/**
 * Phone numbers for directory rows, keyed by directory id, for the signed-in
 * student only. Returns null if they could not be loaded.
 *
 * Personal data: never call this from a `use cache` function and never move it
 * into src/lib/data, because cached results are shared between all visitors.
 * The database refuses this for anyone without an @vitbhopal.ac.in account.
 */
export async function getDirectoryPhones(ids: string[]): Promise<Record<string, string> | null> {
  if (ids.length === 0) return {};

  if (isPreviewMode) {
    return Object.fromEntries(ids.flatMap((id) => (DEMO_PHONES[id] ? [[id, DEMO_PHONES[id]]] : [])));
  }

  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("get_directory_phones", { p_ids: ids });
  if (error) return null;

  const rows = (data ?? []) as { directory_id: string; phone: string }[];
  return Object.fromEntries(rows.map((row) => [row.directory_id, row.phone]));
}
