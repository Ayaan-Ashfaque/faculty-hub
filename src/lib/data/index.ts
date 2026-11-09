/**
 * The only way pages read data. Results are public, identical for every visitor,
 * and cached for a few minutes, which keeps the site fast and within the free
 * hosting limits. Nothing here may read cookies or anything about the visitor.
 *
 * After a write, call updateTag(DATA_TAG) in the Server Action so that new ratings
 * appear straight away.
 */
import { cacheLife, cacheTag } from "next/cache";
import { withEarlierRating } from "@/lib/earlier-ratings";
import { isPreviewMode } from "@/lib/supabase/config";
import type { FacultyListParams } from "@/lib/types";
import { demoSource } from "./demo-source";
import { DEFAULT_PAGE_SIZE, type DataSource } from "./source";
import { supabaseSource } from "./supabase-source";

export { DEFAULT_PAGE_SIZE };
export type { PageOf } from "./source";

export const DATA_TAG = "faculty-data";

const source: DataSource = isPreviewMode ? demoSource : supabaseSource;

export async function listFaculty(params: FacultyListParams = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag(DATA_TAG);
  const result = await source.listFaculty(params);
  return { ...result, items: result.items.map(withEarlierRating) };
}

export async function getFacultyProfile(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(DATA_TAG);
  const profile = await source.getFacultyProfile(slug);
  return profile && withEarlierRating(profile);
}

export async function getFacultyBySlugs(slugs: string[]) {
  "use cache";
  cacheLife("minutes");
  cacheTag(DATA_TAG);
  return (await source.getFacultyBySlugs(slugs)).map(withEarlierRating);
}

export async function suggestFaculty(query: string, limit = 8) {
  "use cache";
  cacheLife("minutes");
  cacheTag(DATA_TAG);
  return (await source.suggestFaculty(query, limit)).map(withEarlierRating);
}

export async function getDepartments() {
  "use cache";
  cacheLife("hours");
  cacheTag(DATA_TAG);
  return source.getDepartments();
}

export async function getSiteStats() {
  "use cache";
  cacheLife("minutes");
  cacheTag(DATA_TAG);
  return source.getSiteStats();
}

export async function listFacultySlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(DATA_TAG);
  return source.listFacultySlugs();
}

export async function getRemarks(facultyId: string, page = 1, pageSize = 20) {
  "use cache";
  cacheLife("minutes");
  cacheTag(DATA_TAG);
  return source.getRemarks(facultyId, page, pageSize);
}

export async function listDirectory(query = "", page = 1, pageSize = 50) {
  "use cache";
  cacheLife("hours");
  cacheTag(DATA_TAG);
  return source.listDirectory(query, page, pageSize);
}
