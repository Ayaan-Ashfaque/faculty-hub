import data from "@/data/earlier-ratings.json";
import type { Band, FacultySummary } from "@/lib/types";

/**
 * Ratings from another student site, used with its owner's approval. A faculty's
 * earlier rating stands in only until students rate them here, and always shows
 * as earlier. Never blend it into Faculty-hub averages or per-faculty rating counts.
 * Rebuild with: node scripts/build-earlier-ratings.mjs
 */
export interface EarlierRating {
  teaching: number;
  evaluation: number;
  behaviour: number;
  internals: number;
  overall: number;
  classAverage: Band | null;
  remark: string | null;
}

const ratings = data as Record<string, EarlierRating>;

export const EARLIER_RATINGS_TOTAL = Object.keys(ratings).length;

export function getEarlierRating(slug: string): EarlierRating | null {
  return Object.hasOwn(ratings, slug) ? ratings[slug] : null;
}

/** Fills in the scores of a faculty nobody has rated here, and marks them as earlier. */
export function withEarlierRating<T extends FacultySummary>(faculty: T): T {
  const earlier = faculty.ratingCount > 0 ? null : getEarlierRating(faculty.slug);
  if (!earlier) return faculty;
  return {
    ...faculty,
    avgEvaluation: earlier.evaluation,
    avgBehaviour: earlier.behaviour,
    avgInternals: earlier.internals,
    avgTeaching: earlier.teaching,
    avgOverall: earlier.overall,
    classAverage: earlier.classAverage,
    fromEarlier: true,
  };
}
