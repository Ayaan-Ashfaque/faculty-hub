import type { Band, FacultySummary } from "./types";

/** The four things rated out of 5. Used by the form, the profile and Compare. */
export const METRICS = [
  {
    key: "avgEvaluation",
    inputKey: "evaluationFairness",
    label: "Evaluation fairness",
    hint: "Are papers and assignments checked fairly?",
  },
  {
    key: "avgBehaviour",
    inputKey: "behaviour",
    label: "Behaviour",
    hint: "Respectful, approachable and helpful with students?",
  },
  {
    key: "avgInternals",
    inputKey: "internals",
    label: "Internals",
    hint: "How fair and reasonable are internal marks?",
  },
  {
    key: "avgTeaching",
    inputKey: "teachingQuality",
    label: "Teaching quality",
    hint: "Are classes clear, useful and worth attending?",
  },
] as const satisfies ReadonlyArray<{
  key: keyof FacultySummary;
  inputKey: string;
  label: string;
  hint: string;
}>;

/** The band ranges from the brief. TEE uses the same percentages as CAT. */
export const EXAMS = [
  {
    key: "cat1Band",
    label: "CAT 1",
    maxMarks: 50,
    ranges: { low: "Below 25", medium: "25 to 35", high: "35 to 50" },
  },
  {
    key: "cat2Band",
    label: "CAT 2",
    maxMarks: 50,
    ranges: { low: "Below 25", medium: "25 to 35", high: "35 to 50" },
  },
  {
    key: "teeBand",
    label: "TEE",
    maxMarks: 100,
    ranges: { low: "Below 50", medium: "50 to 70", high: "70 to 100" },
  },
] as const;

export const BAND_LABEL: Record<Band, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const BAND_SCORE: Record<Band, number> = { low: 1, medium: 2, high: 3 };

export interface BandVotes {
  cat1Band: Band | null;
  cat2Band: Band | null;
  teeBand: Band | null;
}

function averageScore(bands: Array<Band | null>): number | null {
  const present = bands.filter((band): band is Band => band !== null);
  if (present.length === 0) return null;
  return present.reduce((sum, band) => sum + BAND_SCORE[band], 0) / present.length;
}

/**
 * The cumulative class average, shown only as High, Medium or Low.
 *
 * Each exam is averaged across students, then the exams are combined by their
 * marks, so TEE (out of 100) counts twice as much as CAT 1 or CAT 2 (out of 50).
 * The result rounds to the nearest band. An exam nobody reported on is left out.
 *
 * This must match private.refresh_faculty_stats in supabase/schema.sql. The
 * tests in tests/schema.test.ts run both on the same inputs to confirm they agree.
 */
export function cumulativeClassAverage(votes: BandVotes[]): Band | null {
  let score = 0;
  let weight = 0;

  for (const exam of EXAMS) {
    const mean = averageScore(votes.map((vote) => vote[exam.key]));
    if (mean === null) continue;
    const examWeight = exam.maxMarks / 50;
    score += mean * examWeight;
    weight += examWeight;
  }

  if (weight === 0) return null;
  const result = score / weight;
  if (result < 1.5) return "low";
  if (result < 2.5) return "medium";
  return "high";
}

/** "4.3" for a rating, or a dash when nobody has rated yet. */
export function formatRating(value: number | null | undefined): string {
  return value === null || value === undefined ? "–" : value.toFixed(1);
}
