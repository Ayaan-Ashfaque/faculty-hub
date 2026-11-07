import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cumulativeClassAverage, type BandVotes } from "@/lib/ratings";
import type { Band } from "@/lib/types";

/**
 * Runs the real supabase/schema.sql on a real Postgres engine, acting as each kind
 * of visitor. There is no live Supabase here, so its login server and web layer are
 * not covered, but every permission and rule below is enforced by the database.
 */
const SCHEMA = readFileSync(path.join(process.cwd(), "supabase/schema.sql"), "utf8");

const STAND_INS = `
  create schema extensions;
  create role anon nologin noinherit;
  create role authenticated nologin noinherit;
  create role service_role nologin noinherit bypassrls;
  create role supabase_auth_admin nologin noinherit;
  grant usage on schema public to anon, authenticated, service_role;
  grant usage on schema extensions to anon, authenticated, service_role;
  create schema auth;
  grant usage on schema auth to anon, authenticated, service_role, supabase_auth_admin;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant execute on function auth.uid() to anon, authenticated, service_role;
`;

let db: PGlite;
let student: string;
let student2: string;
let outsider: string;
let unconfirmed: string;
let trickEmail: string;
let faculty1: string;
let faculty2: string;

async function addUser(email: string, confirmed = true): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users (email, email_confirmed_at) values ($1, $2) returning id",
    [email, confirmed ? new Date().toISOString() : null],
  );
  return rows[0].id;
}

async function addFaculty(name: string, department = "Physics"): Promise<string> {
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${department.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const { rows } = await db.query<{ id: string }>(
    "insert into public.faculty (slug, name, department) values ($1, $2, $3) returning id",
    [slug, name, department],
  );
  return rows[0].id;
}

/** Runs code as a role, optionally signed in as a user, then goes back to admin. */
async function as<T>(role: "anon" | "authenticated" | "service_role" | "supabase_auth_admin", userId: string | null, run: () => Promise<T>) {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
  await db.exec(`set role ${role}`);
  try {
    return await run();
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}

const submit = (facultyId: string, scores: number[], bands: (Band | null)[] = [null, null, null], remark: string | null = null) =>
  db.query("select public.submit_rating($1, $2, $3, $4, $5, $6, $7, $8, $9)", [
    facultyId,
    ...scores,
    ...bands,
    remark,
  ]);

const facultyRow = async (id: string) =>
  (
    await db.query<{
      rating_count: number;
      avg_overall: string | null;
      avg_teaching: string | null;
      rank_score: string | null;
      class_average: Band | null;
    }>("select rating_count, avg_overall, avg_teaching, rank_score, class_average from public.faculty where id = $1", [id])
  ).rows[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto, pg_trgm } });
  await db.exec(STAND_INS);
  await db.exec(SCHEMA);

  student = await addUser("student.one@vitbhopal.ac.in");
  student2 = await addUser("student.two@vitbhopal.ac.in");
  outsider = await addUser("someone@gmail.com");
  unconfirmed = await addUser("new.student@vitbhopal.ac.in", false);
  trickEmail = await addUser("a@vitbhopal.ac.in@evil.com");
  faculty1 = await addFaculty("Dr. Test One");
  faculty2 = await addFaculty("Dr. Test Two");
});

// Tests share one database, and daily limits would otherwise carry between them.
beforeEach(async () => {
  await db.exec("delete from private.rate_limits");
});

describe("setup", () => {
  it("can be run again, keeping the secret", async () => {
    const read = async () =>
      (await db.query<{ value: string }>("select value from private.app_secrets where name = 'rater_pepper'")).rows[0].value;
    const before = await read();
    await db.exec(SCHEMA);
    expect(await read()).toBe(before);
  });
});

describe("sign-up hook", () => {
  const hook = async (email: string | null) => {
    const event = email === null ? { user: {} } : { user: { email } };
    const { rows } = await db.query<{ result: { error?: { http_code: number } } }>(
      "select public.hook_only_vitbhopal($1) as result",
      [JSON.stringify(event)],
    );
    return rows[0].result;
  };

  it.each(["a@vitbhopal.ac.in", "A.B@VITBHOPAL.AC.IN"])("allows %s", async (email) => {
    expect(await hook(email)).toEqual({});
  });

  it.each(["a@gmail.com", "a@vitbhopal.ac.in.evil.com", "a@sub.vitbhopal.ac.in", "a@b@vitbhopal.ac.in", "a@vitbhopal.ac.in@evil.com", "@vitbhopal.ac.in", "", null])(
    "refuses %s",
    async (email) => {
      expect((await hook(email)).error?.http_code).toBe(403);
    },
  );

  it("is callable by the sign-in service and nobody else", async () => {
    const call = () => db.query("select public.hook_only_vitbhopal('{}'::jsonb)");
    await expect(as("anon", null, call)).rejects.toThrow(/permission denied/);
    await expect(as("authenticated", student, call)).rejects.toThrow(/permission denied/);
    await expect(as("supabase_auth_admin", null, call)).resolves.toBeDefined();
  });
});

describe("phone numbers", () => {
  let directoryId: string;

  beforeAll(async () => {
    const { rows } = await db.query<{ id: string }>(
      "insert into public.directory (name, email) values ('Dr. Test One', 'test.one@vitbhopal.ac.in') returning id",
    );
    directoryId = rows[0].id;
    await db.query("insert into public.directory_phones (directory_id, phone) values ($1, '00000 00001')", [directoryId]);
  });

  const read = () => db.query("select * from public.directory_phones");
  const viaFunction = () => db.query<{ phone: string }>("select * from public.get_directory_phones($1)", [[directoryId]]);

  it("are not a column of the public directory", async () => {
    const { rows } = await db.query(
      "select 1 from information_schema.columns where table_schema = 'public' and table_name = 'directory' and column_name = 'phone'",
    );
    expect(rows).toHaveLength(0);
  });

  it("cannot be read directly by anyone signed out or signed in", async () => {
    await expect(as("anon", null, read)).rejects.toThrow(/permission denied/);
    await expect(as("authenticated", student, read)).rejects.toThrow(/permission denied/);
  });

  it("are refused to everyone except confirmed VIT students", async () => {
    await expect(as("anon", null, viaFunction)).rejects.toThrow(/permission denied/);
    await expect(as("authenticated", outsider, viaFunction)).rejects.toThrow(/VIT_EMAIL_REQUIRED/);
    await expect(as("authenticated", unconfirmed, viaFunction)).rejects.toThrow(/VIT_EMAIL_REQUIRED/);
    await expect(as("authenticated", trickEmail, viaFunction)).rejects.toThrow(/VIT_EMAIL_REQUIRED/);
  });

  it("reach a signed-in VIT student", async () => {
    const { rows } = await as("authenticated", student, viaFunction);
    expect(rows).toEqual([{ directory_id: directoryId, phone: "00000 00001" }]);
  });

  it("cannot be fetched in one huge request", async () => {
    const ids = Array.from({ length: 61 }, () => directoryId);
    await expect(
      as("authenticated", student, () => db.query("select * from public.get_directory_phones($1)", [ids])),
    ).rejects.toThrow(/TOO_MANY_ROWS/);
  });
});

describe("what visitors can do", () => {
  it("lets anyone read faculty, the directory and site totals", async () => {
    await as("anon", null, async () => {
      await db.query("select name from public.faculty");
      await db.query("select name from public.directory");
      await db.query("select * from public.site_stats()");
      await db.query("select * from public.faculty_departments()");
    });
  });

  it.each(["anon", "authenticated"] as const)("stops %s changing any table directly", async (role) => {
    await as(role, role === "anon" ? null : student, async () => {
      await expect(db.query("insert into public.faculty (slug, name) values ('x', 'Dr. X')")).rejects.toThrow(/permission denied/);
      await expect(db.query("update public.faculty set rating_count = 999")).rejects.toThrow(/permission denied/);
      await expect(db.query("delete from public.faculty")).rejects.toThrow(/permission denied/);
      await expect(db.query("delete from public.remarks")).rejects.toThrow(/permission denied/);
      await expect(db.query("insert into public.directory (name) values ('x')")).rejects.toThrow(/permission denied/);
    });
  });

  it.each(["anon", "authenticated"] as const)("keeps private data away from %s", async (role) => {
    await as(role, role === "anon" ? null : student, async () => {
      await expect(db.query("select * from private.ratings")).rejects.toThrow(/permission denied/);
      await expect(db.query("select * from private.app_secrets")).rejects.toThrow(/permission denied/);
      await expect(db.query("select private.one_way_code('x')")).rejects.toThrow(/permission denied/);
    });
  });

  it("makes rating functions unavailable when signed out", async () => {
    await as("anon", null, async () => {
      await expect(submit(faculty1, [5, 5, 5, 5])).rejects.toThrow(/permission denied/);
      await expect(db.query("select * from public.my_rating($1)", [faculty1])).rejects.toThrow(/permission denied/);
    });
  });

  it("hides moderation details of remarks and hidden items", async () => {
    await as("authenticated", student, () => submit(faculty2, [4, 4, 4, 4], [null, null, null], "Clear and patient teacher."));
    await db.query("update public.remarks set hidden = true where body = 'Clear and patient teacher.'");
    const hiddenFaculty = await addFaculty("Dr. Hidden Person");
    await db.query("update public.faculty set hidden = true where id = $1", [hiddenFaculty]);

    await as("anon", null, async () => {
      await db.query("select id, faculty_id, body, created_at from public.remarks");
      await expect(db.query("select report_count from public.remarks")).rejects.toThrow(/permission denied/);
      await expect(db.query("select hidden from public.remarks")).rejects.toThrow(/permission denied/);
      await expect(db.query("select rating_id from public.remarks")).rejects.toThrow(/permission denied/);
      await expect(db.query("select * from public.remarks")).rejects.toThrow(/permission denied/);

      const remarks = await db.query("select body from public.remarks where body = 'Clear and patient teacher.'");
      expect(remarks.rows).toHaveLength(0);
      const people = await db.query("select name from public.faculty where id = $1", [hiddenFaculty]);
      expect(people.rows).toHaveLength(0);
    });
  });
});

describe("submitting a rating", () => {
  it("refuses anyone who is not a confirmed VIT student", async () => {
    const attempt = () => submit(faculty1, [5, 5, 5, 5]);
    await expect(as("authenticated", null, attempt)).rejects.toThrow(/SIGN_IN_REQUIRED/);
    await expect(as("authenticated", outsider, attempt)).rejects.toThrow(/VIT_EMAIL_REQUIRED/);
    await expect(as("authenticated", unconfirmed, attempt)).rejects.toThrow(/VIT_EMAIL_REQUIRED/);
    await expect(as("authenticated", trickEmail, attempt)).rejects.toThrow(/VIT_EMAIL_REQUIRED/);
  });

  it("counts one rating per student, and averages across students", async () => {
    const id = await addFaculty("Dr. Average Case");

    await as("authenticated", student, () => submit(id, [5, 5, 5, 5]));
    expect((await facultyRow(id)).rating_count).toBe(1);

    await as("authenticated", student, () => submit(id, [3, 3, 3, 3]));
    let row = await facultyRow(id);
    expect(row.rating_count).toBe(1);
    expect(Number(row.avg_overall)).toBe(3);

    await as("authenticated", student2, () => submit(id, [5, 5, 5, 5]));
    row = await facultyRow(id);
    expect(row.rating_count).toBe(2);
    expect(Number(row.avg_overall)).toBe(4);
  });

  it("refuses bad values", async () => {
    await as("authenticated", student, async () => {
      await expect(submit(faculty1, [6, 5, 5, 5])).rejects.toThrow();
      await expect(submit(faculty1, [0, 5, 5, 5])).rejects.toThrow();
      await expect(submit(faculty1, [5, 5, 5, 5], ["huge" as Band, null, null])).rejects.toThrow();
    });
  });

  it("stores no identity, and one student's ratings cannot be linked", async () => {
    await as("authenticated", student, async () => {
      await submit(faculty1, [4, 4, 4, 4]);
      await submit(faculty2, [4, 4, 4, 4]);
    });

    const columns = await db.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_schema = 'private' and table_name = 'ratings'",
    );
    const names = columns.rows.map((row) => row.column_name);
    expect(names).not.toContain("user_id");
    expect(names).not.toContain("email");

    const codes = await db.query<{ rater_code: string }>("select rater_code from private.ratings");
    expect(new Set(codes.rows.map((row) => row.rater_code)).size).toBe(codes.rows.length);
  });

  it("removes a remark when sent empty, and shows a student only their own rating", async () => {
    const id = await addFaculty("Dr. Own Rating");
    await as("authenticated", student, () => submit(id, [2, 2, 2, 2], ["low", null, null], "Needs slower pace."));

    const mine = await as("authenticated", student, () =>
      db.query<{ behaviour: number; remark: string }>("select * from public.my_rating($1)", [id]),
    );
    expect(mine.rows[0]).toMatchObject({ behaviour: 2, remark: "Needs slower pace." });

    const other = await as("authenticated", student2, () => db.query("select * from public.my_rating($1)", [id]));
    expect(other.rows).toHaveLength(0);

    await as("authenticated", student, () => submit(id, [2, 2, 2, 2], ["low", null, null], ""));
    const remarks = await db.query("select 1 from public.remarks where faculty_id = $1", [id]);
    expect(remarks.rows).toHaveLength(0);
  });
});

describe("remark language filter", () => {
  it.each(["what a sh1t class", "fuuuck this", "total BASTARD"])("blocks %s", async (remark) => {
    await expect(as("authenticated", student, () => submit(faculty1, [3, 3, 3, 3], [null, null, null], remark))).rejects.toThrow(
      /REMARK_BLOCKED/,
    );
  });

  it.each([
    "Fair assessment in every class because of clear rubrics",
    "Great at mechanics and thermodynamics",
    "Starts from the abc of the topic",
    "MC questions in the quiz were fair",
    "Covers topics from 300 BC in the history unit",
    "Dick Tracy was used as an example",
  ])("allows %s", async (remark) => {
    await as("authenticated", student, () => submit(faculty1, [3, 3, 3, 3], [null, null, null], remark));
  });
});

describe("class average", () => {
  const BANDS: (Band | null)[] = ["low", "medium", "high", null];

  it("always agrees with the website's own calculation", async () => {
    const student3 = await addUser("student.three@vitbhopal.ac.in");
    const voters = [student, student2, student3];
    // Every pair of votes on exams, chosen so that all rounding edges are hit.
    const cases: BandVotes[][] = [];
    for (const c1 of BANDS) {
      for (const c2 of BANDS) {
        for (const tee of BANDS) {
          cases.push([
            { cat1Band: c1, cat2Band: c2, teeBand: tee },
            { cat1Band: tee, cat2Band: c1, teeBand: c2 },
          ]);
        }
      }
    }

    for (const [index, votes] of cases.entries()) {
      await db.exec("delete from private.rate_limits");
      const id = await addFaculty(`Dr. Parity Case ${index}`);
      for (const [voter, vote] of votes.entries()) {
        await as("authenticated", voters[voter], () => submit(id, [3, 3, 3, 3], [vote.cat1Band, vote.cat2Band, vote.teeBand]));
      }
      expect((await facultyRow(id)).class_average, JSON.stringify(votes)).toBe(cumulativeClassAverage(votes));
    }
  });
});

describe("top rated order", () => {
  it("does not let one 5-star rating beat a well-reviewed faculty", async () => {
    const lucky = await addFaculty("Dr. Lucky Single");
    await as("authenticated", student, () => submit(lucky, [5, 5, 5, 5]));

    const proven = await addFaculty("Dr. Proven Many");
    await db.query(
      `insert into private.ratings (faculty_id, rater_code, evaluation_fairness, behaviour, internals, teaching_quality)
       select $1, 'code-' || n, case when n % 5 = 0 then 4 else 5 end, 5, 4, 5 from generate_series(1, 50) n`,
      [proven],
    );

    const luckyScore = Number((await facultyRow(lucky)).rank_score);
    const provenScore = Number((await facultyRow(proven)).rank_score);
    expect(provenScore).toBeGreaterThan(luckyScore);
  });
});

describe("adding a faculty", () => {
  const add = (name: string, department: string, remark: string | null = null) =>
    db.query<{ slug: string; already_existed: boolean }>(
      "select * from public.add_faculty_with_rating($1, $2, $3, 4, 4, 4, 4, null, null, null, $4)",
      [name, department, null, remark],
    );

  it("creates the faculty with the rating, and spots duplicates", async () => {
    const first = await as("authenticated", student, () => add("Dr. A Kumar", "Chemistry"));
    expect(first.rows[0]).toEqual({ slug: "a-kumar", already_existed: false });

    const { rows } = await db.query<{ rating_count: number; source: string }>(
      "select rating_count, source from public.faculty where slug = 'a-kumar'",
    );
    expect(rows[0]).toEqual({ rating_count: 1, source: "student" });

    const again = await as("authenticated", student2, () => add("a kumar", "chemistry"));
    expect(again.rows[0]).toEqual({ slug: "a-kumar", already_existed: true });
    expect((await db.query("select 1 from public.faculty where slug like 'a-kumar%'")).rows).toHaveLength(1);
  });

  it("allows the same name in another department, with its own address", async () => {
    const other = await as("authenticated", student, () => add("Dr. A Kumar", "Mathematics"));
    expect(other.rows[0]).toEqual({ slug: "a-kumar-2", already_existed: false });
  });

  it("refuses bad names and leaves nothing behind when the rating fails", async () => {
    await as("authenticated", student2, async () => {
      await expect(add("12", "Physics")).rejects.toThrow(/NAME_INVALID/);
      await expect(add("Dr. <script>", "Physics")).rejects.toThrow(/NAME_INVALID/);
      await expect(add("Dr. Bitch", "Physics")).rejects.toThrow(/NAME_BLOCKED/);
      await expect(add("Dr. Left Behind", "Physics", "this is shit")).rejects.toThrow(/REMARK_BLOCKED/);
    });
    expect((await db.query("select 1 from public.faculty where name = 'Dr. Left Behind'")).rows).toHaveLength(0);
  });
});

describe("reporting a remark", () => {
  let remarkId: string;

  const reportFrom = (ip: string) =>
    as("anon", null, async () => {
      await db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ "cf-connecting-ip": ip })]);
      await db.query("select public.report_remark($1)", [remarkId]);
    });

  const state = async () =>
    (await db.query<{ report_count: number; hidden: boolean }>("select report_count, hidden from public.remarks where id = $1", [remarkId])).rows[0];

  const newRemark = async (body: string) => {
    const id = await addFaculty(`Dr. Reported ${body}`);
    await as("authenticated", student, () => submit(id, [3, 3, 3, 3], [null, null, null], `A remark about ${body}.`));
    return (await db.query<{ id: string }>("select id from public.remarks where faculty_id = $1", [id])).rows[0].id;
  };

  it("counts each visitor once and hides after five", async () => {
    remarkId = await newRemark("Alpha");
    await reportFrom("10.0.0.1");
    await reportFrom("10.0.0.1");
    expect(await state()).toEqual({ report_count: 1, hidden: false });

    for (const ip of ["10.0.0.2", "10.0.0.3", "10.0.0.4"]) await reportFrom(ip);
    expect((await state()).hidden).toBe(false);

    await reportFrom("10.0.0.5");
    expect(await state()).toEqual({ report_count: 5, hidden: true });
  });

  it("never auto-hides a remark that has been checked", async () => {
    remarkId = await newRemark("Beta");
    await db.query("update public.remarks set reviewed = true where id = $1", [remarkId]);
    for (const ip of ["10.0.1.1", "10.0.1.2", "10.0.1.3", "10.0.1.4", "10.0.1.5", "10.0.1.6"]) await reportFrom(ip);
    expect((await state()).hidden).toBe(false);
  });
});

describe("rate limits", () => {
  it("stop a student at the daily limit", async () => {
    const heavy = await addUser("busy.student@vitbhopal.ac.in");
    const id = await addFaculty("Dr. Limit Check");
    await as("authenticated", heavy, async () => {
      for (let count = 0; count < 60; count += 1) await submit(id, [3, 3, 3, 3]);
      await expect(submit(id, [3, 3, 3, 3])).rejects.toThrow(/RATE_LIMITED/);
    });
  });
});

describe("search", () => {
  beforeAll(async () => {
    await addFaculty("Dr. Sivasankaran Venkat", "Electronics");
  });

  const search = (query: string) =>
    as("anon", null, async () => (await db.query<{ name: string }>("select name from public.search_faculty($1)", [query])).rows.map((row) => row.name));

  it("finds exact, partial and misspelled names", async () => {
    expect(await search("Sivasankaran")).toContain("Dr. Sivasankaran Venkat");
    expect(await search("sivasan")).toContain("Dr. Sivasankaran Venkat");
    expect(await search("Shivasankaran")).toContain("Dr. Sivasankaran Venkat");
  });

  it("is safe with special characters", async () => {
    await search("100% '; drop table public.faculty; --");
    expect(await search("Sivasankaran")).toContain("Dr. Sivasankaran Venkat");
  });
});
