import { describe, expect, it } from "vitest";
import { SLOT_MATRIX } from "@/data/slot-matrix";
import { isAllowedEmail, safeNextPath } from "@/lib/auth-rules";
import { cumulativeClassAverage, type BandVotes } from "@/lib/ratings";
import {
  describeSlot,
  findClashes,
  lunchWarnings,
  parseSlotInput,
  type FfcsEntry,
} from "@/lib/slots";

const vote = (cat1Band: BandVotes["cat1Band"], cat2Band: BandVotes["cat2Band"], teeBand: BandVotes["teeBand"]) => ({
  cat1Band,
  cat2Band,
  teeBand,
});

const entry = (id: string, slots: string[]): FfcsEntry => ({
  id,
  subject: `Subject ${id}`,
  facultyName: "Dr. Demo Person",
  venue: "AB-1",
  slots,
});

describe("cumulative class average", () => {
  it("has no answer without votes", () => {
    expect(cumulativeClassAverage([])).toBeNull();
    expect(cumulativeClassAverage([vote(null, null, null)])).toBeNull();
  });

  it("gives the band when all exams agree", () => {
    expect(cumulativeClassAverage([vote("low", "low", "low")])).toBe("low");
    expect(cumulativeClassAverage([vote("medium", "medium", "medium")])).toBe("medium");
    expect(cumulativeClassAverage([vote("high", "high", "high")])).toBe("high");
  });

  it("counts TEE twice as much as a CAT", () => {
    // (1 + 1 + 3 * 2) / 4 = 2, which is medium. Equal weights would give 1.67 and the same band,
    // so this second case is the one that proves the weighting: (3 + 3 + 1 * 2) / 4 = 2.
    expect(cumulativeClassAverage([vote("low", "low", "high")])).toBe("medium");
    expect(cumulativeClassAverage([vote("high", "high", "low")])).toBe("medium");
    // (2 + 2 + 3 * 2) / 4 = 2.5 rounds up to high. Equal weights would give 2.33, medium.
    expect(cumulativeClassAverage([vote("medium", "medium", "high")])).toBe("high");
  });

  it("leaves out an exam nobody reported", () => {
    expect(cumulativeClassAverage([vote("high", null, null)])).toBe("high");
    expect(cumulativeClassAverage([vote(null, null, "low")])).toBe("low");
  });
});

describe("slot matrix", () => {
  it("matches the owner's chart", () => {
    const codes = SLOT_MATRIX.cells.flat(2);
    expect(codes).toHaveLength(42);
    expect(new Set(codes).size).toBe(42);
    expect(SLOT_MATRIX.cells.every((row) => row.length === 6)).toBe(true);
    expect(SLOT_MATRIX.cells.map((row) => row[0][0])).toEqual(["A11", "B11", "C11", "A21", "A14", "B21", "C21"]);
    expect(SLOT_MATRIX.cells.map((row) => row[5][0])).toEqual(["D13", "E13", "F13", "D23", "D14", "D24", "E23"]);
    expect(describeSlot("A11")).toBe("Monday 08:30 to 10:00");
  });
});

describe("slot input", () => {
  it("reads bundles in any case and flags unknown codes", () => {
    expect(parseSlotInput("a21 + A22,a23")).toEqual({ codes: ["A21", "A22", "A23"], unknown: [] });
    expect(parseSlotInput("A11+L31").unknown).toEqual(["L31"]);
    expect(parseSlotInput("A11+a11").codes).toEqual(["A11"]);
    expect(parseSlotInput("").codes).toEqual([]);
  });
});

describe("clashes", () => {
  it("finds a clash and names the subject", () => {
    const clashes = findClashes(["A11", "B11"], [entry("x", ["A11"])]);
    expect(clashes).toHaveLength(1);
    expect(clashes[0].code).toBe("A11");
    expect(clashes[0].entry.id).toBe("x");
  });

  it("ignores different cells, and the subject being edited", () => {
    expect(findClashes(["A12"], [entry("x", ["A11"])])).toHaveLength(0);
    expect(findClashes(["A11"], [entry("x", ["A11"])], "x")).toHaveLength(0);
  });
});

describe("lunch warnings", () => {
  it("warns in both directions, and inside one bundle", () => {
    expect(lunchWarnings(["A21"], [entry("x", ["C11"])])).toEqual([{ day: "Monday", before: "C11", after: "A21" }]);
    expect(lunchWarnings(["C11"], [entry("x", ["A21"])])).toEqual([{ day: "Monday", before: "C11", after: "A21" }]);
    expect(lunchWarnings(["F12", "D22"], [])).toEqual([{ day: "Thursday", before: "F12", after: "D22" }]);
  });

  it("stays quiet on different days, and when not adding to that pair", () => {
    expect(lunchWarnings(["C11", "D21"], [])).toEqual([]);
    expect(lunchWarnings(["A11"], [entry("x", ["C11", "A21"])])).toEqual([]);
    expect(lunchWarnings(["A21"], [entry("x", ["C11"])], "x")).toEqual([]);
  });
});

describe("email rule", () => {
  it.each(["a@vitbhopal.ac.in", "First.24BCE10@VITBHOPAL.AC.IN", " a@vitbhopal.ac.in "])("allows %s", (email) => {
    expect(isAllowedEmail(email)).toBe(true);
  });

  it.each([
    "a@gmail.com",
    "a@vitbhopal.ac.in.evil.com",
    "a@evil.vitbhopal.ac.in",
    "a@b@vitbhopal.ac.in",
    "a@vitbhopal.ac.in@evil.com",
    "@vitbhopal.ac.in",
    "",
    null,
    undefined,
  ])("refuses %s", (email) => {
    expect(isAllowedEmail(email)).toBe(false);
  });
});

describe("return path after sign-in", () => {
  it.each(["/", "/faculty/new", "/faculty/demo/rate?existing=1"])("keeps %s", (path) => {
    expect(safeNextPath(path)).toBe(path);
  });

  it.each(["//evil.com", "https://evil.com", String.raw`/\evil.com`, String.raw`\\evil.com`, "evil.com", "", null, undefined])(
    "sends %s home",
    (path) => {
      expect(safeNextPath(path)).toBe("/");
    },
  );
});

describe("earlier ratings", () => {
  it("are complete, in range, and never carry a numeric class average", async () => {
    const { default: data } = await import("../src/data/earlier-ratings.json");
    for (const rating of Object.values(data)) {
      for (const score of [rating.teaching, rating.evaluation, rating.behaviour, rating.internals, rating.overall]) {
        expect(score).toBeGreaterThanOrEqual(1);
        expect(score).toBeLessThanOrEqual(5);
      }
      expect(["high", "medium", "low", null]).toContain(rating.classAverage);
    }
  });
});
