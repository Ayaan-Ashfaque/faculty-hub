/**
 * Builds src/data/earlier-ratings.json from data/faculty/raw-earlier-ratings.json.
 * Run with: node scripts/build-earlier-ratings.mjs
 *
 * These ratings came from another student site, with its owner's approval. They
 * are shown separately and never mixed into Faculty-hub's own averages or counts.
 * A rating is kept only on an exact, unambiguous name match. Anything unclear is
 * skipped, because a rating on the wrong teacher is worse than no rating.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { initialsAgree, normalizeName } from "./seed-lib.mjs";

const ROOT = process.cwd();
const RAW_FILE = path.join(ROOT, "data/faculty/raw-earlier-ratings.json");
const OUTPUT_FILE = path.join(ROOT, "src/data/earlier-ratings.json");
const SKIPPED_FILE = path.join(ROOT, "data/faculty/raw-earlier-skipped.json");
const REMARKS = ["Highly Recommended", "Moderately Recommended", "Might not suit everyone"];
const PATTERN =
  /Teaching:\s*([\d.]+),\s*Evaluation:\s*([\d.]+),\s*Behaviour:\s*([\d.]+),\s*Internals:\s*([\d.]+),\s*Class Average\s*:\s*([^,]*),\s*Final Remark:\s*(.*)$/i;
const BANDS = { high: "high", medium: "medium", low: "low" };

const nameKey = (name) => normalizeName(String(name).replace(/^\s*(dr|prof)\.(?=\S)/i, "")).split(" ").filter((word) => word.length > 1).sort().join(" ");
const validScore = (value) => Number.isFinite(value) && value >= 1 && value <= 5;

function readEnv() {
  return Object.fromEntries(
    readFileSync(path.join(ROOT, ".env.local"), "utf8")
      .split(/\r?\n/)
      .map((line) => line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
      .filter(Boolean)
      .map(([, key, value]) => [key, value.replace(/^["']|["']$/g, "")]),
  );
}

function parseEntry(entry) {
  const match = String(entry.review ?? "").match(PATTERN);
  if (!match) return null;
  const [teaching, evaluation, behaviour, internals] = match.slice(1, 5).map(Number);
  const overall = Number(entry.rating);
  if (![teaching, evaluation, behaviour, internals, overall].every(validScore)) return null;
  return {
    teaching,
    evaluation,
    behaviour,
    internals,
    overall,
    classAverage: BANDS[match[5].trim().toLowerCase()] ?? null,
    remark: REMARKS.find((remark) => match[6].includes(remark)) ?? null,
  };
}

const env = readEnv();
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const { data: faculty, error } = await supabase.from("faculty").select("slug,name").limit(2000);
if (error) throw new Error(error.message);

const peopleByKey = new Map();
for (const person of faculty) {
  const key = nameKey(person.name);
  peopleByKey.set(key, [...(peopleByKey.get(key) ?? []), person]);
}

const raw = JSON.parse(readFileSync(RAW_FILE, "utf8"));
const rawByKey = new Map();
for (const entry of raw) {
  const key = nameKey(entry.name);
  rawByKey.set(key, [...(rawByKey.get(key) ?? []), entry]);
}

const output = {};
const skipped = [];
for (const [key, entries] of rawByKey) {
  const name = entries[0].name;
  const sameKey = peopleByKey.get(key) ?? [];
  const slugs = sameKey.filter((person) => initialsAgree(name, person.name)).map((person) => person.slug);
  if (entries.length > 1) skipped.push({ name, reason: "listed more than once" });
  else if (sameKey.length > 0 && slugs.length === 0) skipped.push({ name, reason: "initials differ" });
  else if (slugs.length === 0) skipped.push({ name, reason: "no matching faculty" });
  else if (sameKey.length > 1) skipped.push({ name, reason: "two faculty share this name" });
  else {
    const parsed = parseEntry(entries[0]);
    if (parsed) output[slugs[0]] = parsed;
    else skipped.push({ name, reason: "unreadable entry" });
  }
}

const sorted = Object.fromEntries(Object.entries(output).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(OUTPUT_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
writeFileSync(SKIPPED_FILE, JSON.stringify(skipped, null, 1));

const reasons = {};
for (const { reason } of skipped) reasons[reason] = (reasons[reason] ?? 0) + 1;
console.log(`Source entries: ${raw.length}`);
console.log(`Matched: ${Object.keys(sorted).length} of ${faculty.length} faculty`);
console.log("Skipped:", JSON.stringify(reasons));
