/**
 * Lets earlier ratings take part in the "Top rated" order.
 * Run with: node scripts/apply-earlier-rank.mjs
 *
 * Only touches faculty with no Faculty-hub ratings. Each earlier rating is weighted
 * as one rating, using the same formula as the database. The first real rating
 * replaces the value. Never prints contact details.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const ROOT = process.cwd();
const env = Object.fromEntries(
  readFileSync(path.join(ROOT, ".env.local"), "utf8")
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
    .filter(Boolean)
    .map(([, key, value]) => [key, value.replace(/^["']|["']$/g, "")]),
);
const earlier = JSON.parse(readFileSync(path.join(ROOT, "src/data/earlier-ratings.json"), "utf8"));
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

let updated = 0;
for (const [slug, rating] of Object.entries(earlier)) {
  const rankScore = Math.round(((5 * 3.5 + rating.overall) / 6) * 1000) / 1000;
  const { data, error } = await supabase
    .from("faculty")
    .update({ rank_score: rankScore })
    .eq("slug", slug)
    .eq("rating_count", 0)
    .select("id");
  if (error) throw new Error(`Update failed: ${error.message}`);
  updated += data.length;
}
console.log(`Top rated order updated for ${updated} of ${Object.keys(earlier).length} faculty`);

// A faculty who no longer has an earlier rating, and no real ones, has no place in the order.
const { data: ranked, error: rankedError } = await supabase
  .from("faculty")
  .select("slug")
  .eq("rating_count", 0)
  .not("rank_score", "is", null)
  .limit(5000);
if (rankedError) throw new Error(`Read failed: ${rankedError.message}`);

const stale = ranked.map((row) => row.slug).filter((slug) => !Object.hasOwn(earlier, slug));
if (stale.length > 0) {
  const { error: clearError } = await supabase.from("faculty").update({ rank_score: null }).in("slug", stale);
  if (clearError) throw new Error(`Clear failed: ${clearError.message}`);
}
console.log(`Cleared ${stale.length} old rank values`);
