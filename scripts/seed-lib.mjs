/** Pure helpers for scripts/seed.mjs, kept apart so they can be tested without a database. */

const SASL = "School of Advanced Sciences and Languages";

/** School codes used in the contact list. Edit here if a label needs changing. */
export const SCHOOLS = {
  "SASL-Maths": { department: "Mathematics", school: SASL },
  "SASL-Chemistry": { department: "Chemistry", school: SASL },
  "SASL-Physics": { department: "Physics", school: SASL },
  "SASL-English": { department: "English", school: SASL },
  SCSE: { department: "Computing Science and Engineering", school: "School of Computing Science and Engineering" },
  SEEE: { department: "Electrical and Electronics Engineering", school: "School of Electrical and Electronics Engineering" },
  SMEC: { department: "Mechanical Engineering", school: "School of Mechanical Engineering" },
  SBE: { department: "Biosciences and Bioengineering", school: "School of Biosciences, Engineering and Technology" },
  VITBS: { department: "VIT Business School", school: "VIT Business School" },
  SOA: { department: "Architecture", school: "School of Architecture" },
};

const COLLEGE_EMAIL = /^[^@\s]+@vitbhopal\.ac\.in$/i;

/** Personal addresses must never reach the site, so anything else becomes null. */
export function collegeEmail(value) {
  const email = String(value ?? "").trim().toLowerCase();
  return COLLEGE_EMAIL.test(email) ? email : null;
}

/** Must match private.normalize_name in supabase/schema.sql. */
export function normalizeName(name) {
  return String(name ?? "")
    .toLowerCase()
    .replace(/^\s*((dr|prof|professor|mr|mrs|ms|shri|smt)\.?\s+)+/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** "D. Saravanan" and "Saravanan J" differ only by initial, and those initials make them two people. */
export function initialsAgree(first, second) {
  const initials = (name) => normalizeName(name).split(" ").filter((word) => word.length === 1);
  const [a, b] = [initials(first), initials(second)];
  if (a.length === 0 || b.length === 0) return true;
  const [fewer, more] = a.length <= b.length ? [a, b] : [b, a];
  return fewer.every((letter) => more.includes(letter));
}

/** Must match private.slugify in supabase/schema.sql. */
export function slugify(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** A small CSV reader: handles quoted fields that contain commas. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field || row.length > 0) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  const [header, ...body] = rows;
  return body
    .filter((cells) => cells.some((cell) => cell.trim() !== ""))
    .map((cells) => Object.fromEntries(header.map((key, index) => [key.trim(), (cells[index] ?? "").trim()])));
}

/**
 * Joins the contact list and the researched faculty file, so nobody appears twice.
 * A person matches on college email first, then on name.
 */
export function mergePeople(contacts, researched = []) {
  const people = [];
  const byEmail = new Map();
  const byName = new Map();
  const claimed = new Set();

  const remember = (person) => {
    if (person.email) byEmail.set(person.email, person);
    const key = normalizeName(person.name);
    if (!byName.has(key)) byName.set(key, person);
  };

  for (const contact of contacts) {
    const school = SCHOOLS[contact.school_code];
    if (!school) throw new Error(`Unknown school code: ${contact.school_code}`);

    const person = {
      name: contact.name,
      department: school.department,
      school: school.school,
      designation: null,
      email: collegeEmail(contact.email),
      phone: contact.phone || null,
      inContactList: true,
      summary: null,
      background: null,
      backgroundStatus: null,
    };
    people.push(person);
    remember(person);
  }

  for (const entry of researched) {
    const email = collegeEmail(entry.email);
    const byEmailMatch = email ? byEmail.get(email) : undefined;
    const byNameMatch = byName.get(normalizeName(entry.name));
    // A second person with the same name and no shared email is someone else.
    const match = byEmailMatch ?? (claimed.has(byNameMatch) ? undefined : byNameMatch);

    if (match) {
      claimed.add(match);
      // The contact list is newer for names and departments, so only fill the gaps.
      match.designation ??= entry.designation ?? null;
      match.email ??= email;
      match.summary = entry.summary ?? match.summary;
      match.background = entry.background ?? match.background;
      match.backgroundStatus = entry.background_status ?? match.backgroundStatus;
      remember(match);
      continue;
    }

    const person = {
      name: entry.name,
      department: entry.department || "Unspecified",
      school: entry.school ?? null,
      designation: entry.designation ?? null,
      email,
      phone: null,
      inContactList: false,
      summary: entry.summary ?? null,
      background: entry.background ?? null,
      backgroundStatus: entry.background_status ?? null,
    };
    people.push(person);
    claimed.add(person);
    remember(person);
  }

  return people;
}

/** Gives each person a stable address. Two people can share a name, so the second gets -2. */
export function assignSlugs(people) {
  const used = new Map();

  return people.map((person) => {
    const base = slugify(normalizeName(person.name));
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return { ...person, slug: count === 1 ? base : `${base}-${count}` };
  });
}
