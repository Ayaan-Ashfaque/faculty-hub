import data from "@/data/earlier-ratings.json";
import type { Band } from "@/lib/types";

/**
 * Ratings from another student site, used with its owner's approval. They stay
 * apart from Faculty-hub's own ratings: never add them to averages, counts or ranking.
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
