/**
 * Loads faculty and contact details into Supabase. Run with: npm run seed
 * Safe to run again: ratings are never touched, and saved backgrounds are kept.
 * Never prints phone numbers or email addresses.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { assignSlugs, mergePeople, parseCsv } from "./seed-lib.mjs";

const ROOT = process.cwd();
const CONTACTS_FILE = path.join(ROOT, "data/private/faculty-contacts.csv");
const FACULTY_FILE = path.join(ROOT, "data/faculty/faculty.json");
const ENV_FILE = path.join(ROOT, ".env.local");
const BATCH_SIZE = 200;

function readEnv() {
  if (!existsSync(ENV_FILE)) return {};
  return Object.fromEntries(
    readFileSync(ENV_FILE, "utf8")
      .split(/\r?\n/)
      .map((line) => line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
      .filter(Boolean)
      .map(([, key, value]) => [key, value.replace(/^["']|["']$/g, "")]),
  );
}

function batches(items) {
  const groups = [];
  for (let index = 0; index < items.length; index += BATCH_SIZE) {
    groups.push(items.slice(index, index + BATCH_SIZE));
  }
  return groups;
}

async function main() {
  const env = readEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    console.error("Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local first.");
    process.exit(1);
  }
  if (!existsSync(CONTACTS_FILE)) {
    console.error("The contact list is missing: data/private/faculty-contacts.csv");
    process.exit(1);
  }

  const contacts = parseCsv(readFileSync(CONTACTS_FILE, "utf8"));
  const researched = existsSync(FACULTY_FILE) ? JSON.parse(readFileSync(FACULTY_FILE, "utf8")) : [];
  const people = assignSlugs(mergePeople(contacts, researched));
  const supabase = createClient(url, secretKey, { auth: { persistSession: false } });

  const baseRow = (person) => ({
    slug: person.slug,
    name: person.name,
    department: person.department,
    school: person.school,
    designation: person.designation,
    email: person.email,
    source: "official",
  });

  // Two groups, so that a re-run without background data leaves saved backgrounds alone.
  const withBackground = people.filter((person) => person.background || person.summary);
  const withoutBackground = people.filter((person) => !person.background && !person.summary);

  for (const group of batches(withoutBackground)) {
    const { error } = await supabase.from("faculty").upsert(group.map(baseRow), { onConflict: "slug" });
    if (error) throw new Error(`Could not save faculty: ${error.message}`);
  }

  for (const group of batches(withBackground)) {
    const rows = group.map((person) => ({
      ...baseRow(person),
      summary: person.summary,
      background: person.background ?? {},
      background_status: person.backgroundStatus ?? "researched",
    }));
    const { error } = await supabase.from("faculty").upsert(rows, { onConflict: "slug" });
    if (error) throw new Error(`Could not save faculty: ${error.message}`);
  }

  const { data: saved, error: readError } = await supabase.from("faculty").select("id,slug").limit(5000);
  if (readError) throw new Error(`Could not read faculty: ${readError.message}`);
  const idBySlug = new Map(saved.map((row) => [row.slug, row.id]));

  const listed = people.filter((person) => person.inContactList && person.email);
  let phones = 0;

  for (const group of batches(listed)) {
    const { data, error } = await supabase
      .from("directory")
      .upsert(
        group.map((person) => ({
          name: person.name,
          department: person.department,
          designation: person.designation,
          email: person.email,
          faculty_id: idBySlug.get(person.slug) ?? null,
        })),
        { onConflict: "email" },
      )
      .select("id,email");
    if (error) throw new Error(`Could not save the directory: ${error.message}`);

    const idByEmail = new Map(data.map((row) => [row.email, row.id]));
    const withPhone = group.filter((person) => person.phone);
    const withoutPhone = group.filter((person) => !person.phone);

    const { error: phoneError } = await supabase.from("directory_phones").upsert(
      withPhone.map((person) => ({ directory_id: idByEmail.get(person.email), phone: person.phone })),
      { onConflict: "directory_id" },
    );
    if (phoneError) throw new Error(`Could not save phone numbers: ${phoneError.message}`);
    phones += withPhone.length;

    if (withoutPhone.length > 0) {
      const { error: clearError } = await supabase
        .from("directory_phones")
        .delete()
        .in("directory_id", withoutPhone.map((person) => idByEmail.get(person.email)));
      if (clearError) throw new Error(`Could not clear old phone numbers: ${clearError.message}`);
    }
  }

  console.log(`Faculty saved: ${people.length} (${withBackground.length} with a background)`);
  console.log(`Directory entries saved: ${listed.length} (${phones} with a phone number)`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
