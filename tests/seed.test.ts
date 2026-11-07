import { describe, expect, it } from "vitest";
import { assignSlugs, collegeEmail, initialsAgree, mergePeople, normalizeName, parseCsv, slugify } from "../scripts/seed-lib.mjs";

const contact = (name: string, email: string, phone = "") => ({
  name,
  school_code: "SCSE",
  phone,
  email,
});

describe("reading the contact list", () => {
  it("keeps commas inside quoted fields, and allows empty phones", () => {
    const rows = parseCsv('name,school_code,phone,email\nDr. Demo A,SCSE,"00000, 11111",a@vitbhopal.ac.in\r\nDr. Demo B,SEEE,,b@vitbhopal.ac.in\n');
    expect(rows).toEqual([
      { name: "Dr. Demo A", school_code: "SCSE", phone: "00000, 11111", email: "a@vitbhopal.ac.in" },
      { name: "Dr. Demo B", school_code: "SEEE", phone: "", email: "b@vitbhopal.ac.in" },
    ]);
  });
});

describe("names and addresses", () => {
  it("strips titles the same way the database does", () => {
    expect(normalizeName("Dr. A.V.R Mayuri")).toBe("a v r mayuri");
    expect(normalizeName("Prof. Dr. Demo Name")).toBe("demo name");
    expect(slugify(normalizeName("Dr. A.V.R Mayuri"))).toBe("a-v-r-mayuri");
  });

  it("drops anything that is not a college address", () => {
    expect(collegeEmail("Someone@VITBHOPAL.ac.in")).toBe("someone@vitbhopal.ac.in");
    expect(collegeEmail("someone@gmail.com")).toBeNull();
    expect(collegeEmail("a@vitbhopal.ac.in.evil.com")).toBeNull();
    expect(collegeEmail(null)).toBeNull();
  });
});

describe("merging people", () => {
  it("joins on email, then on name, without doubling anyone", () => {
    const people = mergePeople(
      [contact("Dr. Demo Alpha", "alpha@vitbhopal.ac.in", "00000"), contact("Dr. Demo Beta", "beta@vitbhopal.ac.in")],
      [
        { name: "Dr Demo A", email: "alpha@vitbhopal.ac.in", summary: "Alpha summary", designation: "Professor" },
        { name: "Dr. Demo Beta", email: null, summary: "Beta summary" },
        { name: "Dr. Demo Gamma", email: "gamma@gmail.com", department: "Physics" },
      ],
    );

    expect(people).toHaveLength(3);
    expect(people[0]).toMatchObject({ name: "Dr. Demo Alpha", summary: "Alpha summary", designation: "Professor", phone: "00000" });
    expect(people[1]).toMatchObject({ name: "Dr. Demo Beta", summary: "Beta summary" });
    expect(people[2]).toMatchObject({ name: "Dr. Demo Gamma", email: null, phone: null, inContactList: false });
  });

  it("refuses an unknown school code instead of guessing", () => {
    expect(() => mergePeople([{ ...contact("Dr. Demo X", "x@vitbhopal.ac.in"), school_code: "NOPE" }])).toThrow(/NOPE/);
  });

  it("gives two people with one name separate addresses", () => {
    const people = assignSlugs(
      mergePeople(
        [],
        [
          { name: "Dr. Demo Twin", email: "one@vitbhopal.ac.in", department: "Physics" },
          { name: "Dr. Demo Twin", email: "two@vitbhopal.ac.in", department: "Physics" },
        ].slice(0, 1),
      ).concat(mergePeople([], [{ name: "Dr. Demo Twin", email: "two@vitbhopal.ac.in", department: "Physics" }])),
    );
    expect(people.map((person: { slug: string }) => person.slug)).toEqual(["demo-twin", "demo-twin-2"]);
  });
});

describe("two people with the same name", () => {
  it("stay as two profiles, each with their own background", () => {
    const people = assignSlugs(
      mergePeople([], [
        { name: "Dr. Sample Person", department: "Physics", summary: "First summary" },
        { name: "Dr. Sample Person", department: "Physics", summary: "Second summary" },
      ]),
    );
    expect(people.map((person: { slug: string }) => person.slug)).toEqual(["sample-person", "sample-person-2"]);
    expect(people.map((person: { summary: string }) => person.summary)).toEqual(["First summary", "Second summary"]);
  });

  it("still joins a contact to their single research entry", () => {
    const listed = contact("Dr. Sample Person", "sample@vitbhopal.ac.in");
    const people = mergePeople([listed], [{ name: "Dr. Sample Person", summary: "Only summary" }]);
    expect(people).toHaveLength(1);
    expect(people[0].summary).toBe("Only summary");
  });
});

describe("matching initials", () => {
  it("keeps apart two people whose initials differ", () => {
    expect(initialsAgree("Dr. D. Sample", "Dr. Sample J")).toBe(false);
  });

  it("accepts the same initial in a different place", () => {
    expect(initialsAgree("Dr. S. Sample", "Dr. Sample S")).toBe(true);
  });

  it("accepts a name with no initial, because nothing disagrees", () => {
    expect(initialsAgree("Dr. Sample", "Dr. Sample J")).toBe(true);
  });
});
