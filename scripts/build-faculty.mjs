/**
 * Builds data/faculty/faculty.json from the raw research and the written summaries.
 * Run with: node scripts/build-faculty.mjs
 *
 * Only people on an official faculty page are included. Someone seen only on an
 * event or club page is left out unless they are in the owner's contact list.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { collegeEmail, initialsAgree, normalizeName, parseCsv } from "./seed-lib.mjs";

const ROOT = process.cwd();
const DATA = path.join(ROOT, "data/faculty");
const SUMMARIES = path.join(DATA, "summaries");

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const firstOf = (value) => (value ? String(value).split("; ")[0].trim() || null : null);
// The same person spelled differently on the website. Website spelling -> contact list spelling.
const SAME_PERSON = { "Dr. Pradeep Kumar Kayshap": "Dr. Pradeep Kumar Kashyap" };
// Summaries from the official bio share this link. A web-sourced one lists its own sources.
const BIO_SOURCES = [{ label: "VIT Bhopal faculty page", url: "https://vitbhopal.ac.in/faculty/" }];
// Names on a bio that differ from the roster. Each bio's own text confirms the match.
const BIO_NAME = {
  "Dr. Venkat Padhy": "Dr. Venkat Prasad Padhy",
  "Dr Prakash NB": "Dr. N. B. Prakash",
  "Dr. Abdul Rehman": "Dr. Abdul Rahman",
  "Dr. AVR Mayuri": "Dr. A. V. R. Mayuri",
  "Dr. Pradeep Kumar Kayshap": "Dr. Pradeep Kumar Kashyap",
  "Dr. S. Aanjan Kumar": "Dr. S. Aanjankumar",
  "Dr. Arunkumar K": "Dr. Arun Kumar K",
  "Dr Pankaj Kumar Jha": "Dr. Pankaj Jha",
};
const bioKey = (name) => tokenKey(BIO_NAME[name] ?? name);
const ROLE_MAILBOX = /^(pc|dean|hod|chair|office|admin|info|fr|bh|lh|cw)[._]/i;

/** Word-order and initials do not matter: "R. Shriram" and "Shriram R" match. */
export function tokenKey(name) {
  return normalizeName(String(name).replace(/^\s*(dr|prof)\.(?=\S)/i, "").replace(/^\s*dr\s+/i, ""))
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
const contactEmails = new Set(contacts.map((contact) => contact.email));
const contactByEmail = new Map(contacts.map((contact) => [contact.email, contact]));
const contactsByKey = new Map();
for (const contact of contacts) {
  const key = tokenKey(contact.name);
  contactsByKey.set(key, [...(contactsByKey.get(key) ?? []), contact]);
}

/** The contact for a name, only when exactly one person could be meant. */
function contactNamed(name) {
  const matches = (contactsByKey.get(tokenKey(name)) ?? []).filter((contact) => initialsAgree(name, contact.name));
  return matches.length === 1 ? matches[0] : undefined;
}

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

// A summary with a designation is for one of two people who share a name.
const summaries = new Map();
const summarised = new Set();
if (existsSync(SUMMARIES)) {
  for (const file of readdirSync(SUMMARIES).filter((name) => name.endsWith(".json")).sort()) {
    for (const entry of readJson(path.join(SUMMARIES, file))) {
      const key = bioKey(entry.name);
      summarised.add(key);
      const slot = entry.designation ? `${key}|${entry.designation}` : key;
      summaries.set(slot, [...(summaries.get(slot) ?? []), entry]);
    }
  }
}

/** Two people can share a key, so a summary must also agree on initials. */
const summaryFor = (slot, name) =>
  (summaries.get(slot) ?? []).find((entry) => initialsAgree(BIO_NAME[entry.name] ?? entry.name, name));

const faculty = [];
const used = new Set();
let skipped = 0;

for (const person of roster) {
  const rosterEmails = String(person.email ?? "").split("; ").map((email) => email.trim().toLowerCase());
  const contact =
    rosterEmails.map((email) => contactByEmail.get(email)).find(Boolean) ??
    contactNamed(SAME_PERSON[person.name] ?? person.name);
  const email = contact?.email ?? personalCollegeEmail(person);
  const official = /facult/i.test(String(person.source_url));
  if (!official && !contact && !contactEmails.has(email)) {
    skipped += 1;
    continue;
  }

  const key = tokenKey(SAME_PERSON[person.name] ?? person.name);
  const summary =
    summaryFor(`${key}|${firstOf(person.designation)}`, person.name) ??
    summaryFor(key, person.name) ??
    (contact ? summaryFor(tokenKey(contact.name), contact.name) : undefined);
  if (summary) used.add(summary);
  faculty.push({
    name: contact?.name ?? tidyName(person.name),
    designation: firstOf(person.designation),
    department: firstOf(person.department) ?? "Unspecified",
    school: firstOf(person.school),
    email,
    summary: summary?.summary ?? null,
    background: summary ? { sources: BIO_SOURCES, ...summary.background } : null,
    background_status: summary ? "researched" : null,
  });
}

// A summary for someone only in the contact list joins them through their email.
for (const entry of [...summaries.values()].flat()) {
  if (used.has(entry)) continue;
  const contact = contactNamed(BIO_NAME[entry.name] ?? entry.name);
  if (!contact) {
    console.log(`No faculty for summary: ${entry.name}`);
    continue;
  }
  faculty.push({
    name: contact.name,
    designation: null,
    department: "Unspecified",
    school: null,
    email: contact.email,
    summary: entry.summary,
    background: { sources: BIO_SOURCES, ...entry.background },
    background_status: "researched",
  });
}

// Bios not tied to a roster row still need a summary, so report them.
const worklist = readJson(path.join(DATA, "raw-bios.json"))
  .filter((bio) => bio.bio.length >= 80 && !summarised.has(bioKey(bio.name)))
  .map((bio) => ({ name: bio.name, bio: bio.bio }));

writeFileSync(path.join(DATA, "faculty.json"), `${JSON.stringify(faculty, null, 2)}\n`);
writeFileSync(path.join(DATA, "raw-worklist.json"), JSON.stringify(worklist, null, 1));

const matchedContacts = faculty.filter((person) => contactEmails.has(person.email)).length;
console.log(`Roster people kept: ${faculty.length}, left out: ${skipped}`);
console.log(`Of those, matched to the contact list: ${matchedContacts}`);
console.log(`With a written summary: ${faculty.filter((person) => person.summary).length}`);
console.log(`Bios still waiting for a summary: ${worklist.length}`);
console.log(`Bio text waiting: ${worklist.reduce((total, item) => total + item.bio.length, 0)} characters`);
