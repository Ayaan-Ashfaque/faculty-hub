/**
 * Builds data/faculty/faculty.json from the raw research and the written summaries.
 * Run with: node scripts/build-faculty.mjs
 *
 * Only people on an official faculty page are included. Someone seen only on an
 * event or club page is left out unless they are in the owner's contact list.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { collegeEmail, normalizeName, parseCsv } from "./seed-lib.mjs";

const ROOT = process.cwd();
const DATA = path.join(ROOT, "data/faculty");
const SUMMARIES = path.join(DATA, "summaries");

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const firstOf = (value) => (value ? String(value).split("; ")[0].trim() || null : null);
// The same person spelled differently on the website. Website spelling -> contact list spelling.
const SAME_PERSON = { "Dr. Pradeep Kumar Kayshap": "Dr. Pradeep Kumar Kashyap" };
const ROLE_MAILBOX = /^(pc|dean|hod|chair|office|admin|info|fr|bh|lh|cw)[._]/i;

/** Word-order and initials do not matter: "R. Shriram" and "Shriram R" match. */
export function tokenKey(name) {
  return normalizeName(name)
    .split(" ")
    .filter((word) => word.length > 1)
    .sort()
    .join(" ");
}

function tidyName(name) {
  const clean = name.replace(/^Dr\.?\s*Dr\.?\s*/i, "Dr. ").replace(/\s+/g, " ").trim();
  return clean === clean.toUpperCase() || /[A-Z]{4,}/.test(clean)
    ? clean.replace(/[A-Za-z]+/g, (word) =>
        word.length > 2 ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word,
      )
    : clean;
}

const roster = readJson(path.join(DATA, "raw-roster.json"));
const contacts = parseCsv(readFileSync(path.join(ROOT, "data/private/faculty-contacts.csv"), "utf8"));
const contactByKey = new Map(contacts.map((contact) => [tokenKey(contact.name), contact]));
const contactEmails = new Set(contacts.map((contact) => contact.email));

const emailUse = new Map();
for (const person of roster) {
  for (const email of String(person.email ?? "").split("; ")) {
    const key = email.trim().toLowerCase();
    if (key) emailUse.set(key, (emailUse.get(key) ?? 0) + 1);
  }
}

/** The person's own college address: never a shared or role mailbox. */
function personalCollegeEmail(person) {
  const emails = String(person.email ?? "").split("; ").map((email) => email.trim().toLowerCase());
  return emails.find((email) => collegeEmail(email) && !ROLE_MAILBOX.test(email) && emailUse.get(email) === 1) ?? null;
}

const summaries = new Map();
if (existsSync(SUMMARIES)) {
  for (const file of readdirSync(SUMMARIES).filter((name) => name.endsWith(".json")).sort()) {
    for (const entry of readJson(path.join(SUMMARIES, file))) summaries.set(tokenKey(entry.name), entry);
  }
}

const faculty = [];
let skipped = 0;

for (const person of roster) {
  const contact = contactByKey.get(tokenKey(SAME_PERSON[person.name] ?? person.name));
  const email = contact?.email ?? personalCollegeEmail(person);
  const official = /facult/i.test(String(person.source_url));
  if (!official && !contact && !contactEmails.has(email)) {
    skipped += 1;
    continue;
  }

  const summary = summaries.get(tokenKey(person.name));
  faculty.push({
    name: contact?.name ?? tidyName(person.name),
    designation: firstOf(person.designation),
    department: firstOf(person.department) ?? "Unspecified",
    school: firstOf(person.school),
    email,
    summary: summary?.summary ?? null,
    background: summary?.background ?? null,
    background_status: summary ? "researched" : null,
  });
}

// Bios not tied to a roster row still need a summary, so report them.
const worklist = readJson(path.join(DATA, "raw-bios.json"))
  .filter((bio) => bio.bio.length >= 80 && !summaries.has(tokenKey(bio.name)))
  .map((bio) => ({ name: bio.name, bio: bio.bio }));

writeFileSync(path.join(DATA, "faculty.json"), `${JSON.stringify(faculty, null, 2)}\n`);
writeFileSync(path.join(DATA, "raw-worklist.json"), JSON.stringify(worklist, null, 1));

const matchedContacts = faculty.filter((person) => contactEmails.has(person.email)).length;
console.log(`Roster people kept: ${faculty.length}, left out: ${skipped}`);
console.log(`Of those, matched to the contact list: ${matchedContacts}`);
console.log(`With a written summary: ${faculty.filter((person) => person.summary).length}`);
console.log(`Bios still waiting for a summary: ${worklist.length}`);
console.log(`Bio text waiting: ${worklist.reduce((total, item) => total + item.bio.length, 0)} characters`);
