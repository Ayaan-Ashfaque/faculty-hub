import { createPublicClient } from "@/lib/supabase/public";
import type {
  Band,
  BackgroundStatus,
  DirectoryEntry,
  FacultyBackground,
  FacultyListParams,
  FacultyListResult,
  FacultyProfile,
  FacultySummary,
  Remark,
  SiteStats,
} from "@/lib/types";
import type { DataSource, PageOf } from "./source";
import { DEFAULT_PAGE_SIZE } from "./source";

// rank_score is unused by the page, but search_faculty can only sort on columns selected here.
const SUMMARY_COLUMNS =
  "id,slug,name,designation,department,school,rating_count,avg_evaluation,avg_behaviour,avg_internals,avg_teaching,avg_overall,class_average,created_at,rank_score";

const PROFILE_COLUMNS = `${SUMMARY_COLUMNS},email,summary,background,background_status`;

interface SummaryRow {
  id: string;
  slug: string;
  name: string;
  designation: string | null;
  department: string;
  school: string | null;
  rating_count: number;
  avg_evaluation: number | string | null;
  avg_behaviour: number | string | null;
  avg_internals: number | string | null;
  avg_teaching: number | string | null;
  avg_overall: number | string | null;
  class_average: Band | null;
  created_at: string;
}

interface ProfileRow extends SummaryRow {
  email: string | null;
  summary: string | null;
  background: FacultyBackground | null;
  background_status: BackgroundStatus;
}

interface DirectoryRow {
  id: string;
  name: string;
  department: string | null;
  designation: string | null;
  email: string | null;
  faculty: { slug: string } | null;
}

function numberOrNull(value: number | string | null): number | null {
  return value === null ? null : Number(value);
}

function toSummary(row: SummaryRow): FacultySummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    designation: row.designation,
    department: row.department,
    school: row.school,
    ratingCount: row.rating_count,
    avgEvaluation: numberOrNull(row.avg_evaluation),
    avgBehaviour: numberOrNull(row.avg_behaviour),
    avgInternals: numberOrNull(row.avg_internals),
    avgTeaching: numberOrNull(row.avg_teaching),
    avgOverall: numberOrNull(row.avg_overall),
    classAverage: row.class_average,
    createdAt: row.created_at,
  };
}

function toProfile(row: ProfileRow): FacultyProfile {
  return {
    ...toSummary(row),
    email: row.email,
    summary: row.summary,
    background: row.background ?? {},
    backgroundStatus: row.background_status,
  };
}

function toDirectoryEntry(row: DirectoryRow): DirectoryEntry {
  return {
    id: row.id,
    name: row.name,
    department: row.department,
    designation: row.designation,
    email: row.email,
    facultySlug: row.faculty?.slug ?? null,
  };
}

function rangeOf(page: number, pageSize: number): [number, number] {
  const from = (page - 1) * pageSize;
  return [from, from + pageSize - 1];
}

/** Keeps a typed search from changing the filter that PostgREST receives. */
function escapeSearch(text: string): string {
  return text.replace(/[\\%_,()*"]/g, " ").trim();
}

export const supabaseSource: DataSource = {
  async listFaculty(params: FacultyListParams): Promise<FacultyListResult> {
    const { query, department, sort, page = 1, pageSize = DEFAULT_PAGE_SIZE } = params;
    const searching = Boolean(query?.trim());

    let request = createPublicClient()
      .rpc("search_faculty", { p_q: searching ? query!.trim() : null }, { count: "exact" })
      .select(SUMMARY_COLUMNS);

    if (department) request = request.eq("department", department);

    const order = sort ?? (searching ? undefined : "top");
    if (order === "top") {
      request = request.order("rank_score", { ascending: false, nullsFirst: false }).order("name");
    } else if (order === "reviews") {
      request = request.order("rating_count", { ascending: false }).order("name");
    } else if (order === "newest") {
      request = request.order("created_at", { ascending: false }).order("name");
    } else if (order === "name") {
      request = request.order("name");
    }

    const [from, to] = rangeOf(page, pageSize);
    const { data, count, error } = await request.range(from, to);
    if (error) throw new Error(`listFaculty failed: ${error.message}`);

    return {
      items: ((data ?? []) as unknown as SummaryRow[]).map(toSummary),
      total: count ?? 0,
      page,
      pageSize,
    };
  },

  async getFacultyProfile(slug: string): Promise<FacultyProfile | null> {
    const { data, error } = await createPublicClient()
      .from("faculty")
      .select(PROFILE_COLUMNS)
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(`getFacultyProfile failed: ${error.message}`);
    return data ? toProfile(data as unknown as ProfileRow) : null;
  },

  async getFacultyBySlugs(slugs: string[]): Promise<FacultySummary[]> {
    if (slugs.length === 0) return [];
    const { data, error } = await createPublicClient()
      .from("faculty")
      .select(SUMMARY_COLUMNS)
      .in("slug", slugs);
    if (error) throw new Error(`getFacultyBySlugs failed: ${error.message}`);

    const found = ((data ?? []) as unknown as SummaryRow[]).map(toSummary);
    return slugs.flatMap((slug) => found.filter((faculty) => faculty.slug === slug));
  },

  async suggestFaculty(query: string, limit: number): Promise<FacultySummary[]> {
    if (!query.trim()) return [];
    const { data, error } = await createPublicClient()
      .rpc("search_faculty", { p_q: query.trim() })
      .select(SUMMARY_COLUMNS)
      .limit(limit);
    if (error) throw new Error(`suggestFaculty failed: ${error.message}`);
    return ((data ?? []) as unknown as SummaryRow[]).map(toSummary);
  },

  async getDepartments(): Promise<string[]> {
    const { data, error } = await createPublicClient().rpc("faculty_departments");
    if (error) throw new Error(`getDepartments failed: ${error.message}`);
    return ((data ?? []) as { department: string }[]).map((row) => row.department);
  },

  async listFacultySlugs() {
    const { data, error } = await createPublicClient().from("faculty").select("slug,updated_at").limit(5000);
    if (error) throw new Error(`listFacultySlugs failed: ${error.message}`);
    return ((data ?? []) as { slug: string; updated_at: string }[]).map((row) => ({ slug: row.slug, updatedAt: row.updated_at }));
  },

  async getSiteStats(): Promise<SiteStats> {
    const { data, error } = await createPublicClient().rpc("site_stats");
    if (error) throw new Error(`getSiteStats failed: ${error.message}`);
    const [row] = (data ?? []) as { total_ratings: number; total_faculty: number }[];
    return {
      totalRatings: Number(row?.total_ratings ?? 0),
      totalFaculty: Number(row?.total_faculty ?? 0),
    };
  },

  async getRemarks(facultyId: string, page: number, pageSize: number): Promise<PageOf<Remark>> {
    const [from, to] = rangeOf(page, pageSize);
    const { data, count, error } = await createPublicClient()
      .from("remarks")
      .select("id,body,created_at", { count: "exact" })
      .eq("faculty_id", facultyId)
      .order("created_at", { ascending: false })
      .range(from, to);
    if (error) throw new Error(`getRemarks failed: ${error.message}`);

    const rows = (data ?? []) as { id: string; body: string; created_at: string }[];
    return {
      items: rows.map((row) => ({ id: row.id, body: row.body, createdAt: row.created_at })),
      total: count ?? 0,
      page,
      pageSize,
    };
  },

  async listDirectory(query: string, page: number, pageSize: number): Promise<PageOf<DirectoryEntry>> {
    let request = createPublicClient()
      .from("directory")
      .select("id,name,department,designation,email,faculty:faculty_id(slug)", {
        count: "exact",
      })
      .order("name");

    const needle = escapeSearch(query);
    if (needle) {
      request = request.or(
        `name.ilike.*${needle}*,department.ilike.*${needle}*,email.ilike.*${needle}*`,
      );
    }

    const [from, to] = rangeOf(page, pageSize);
    const { data, count, error } = await request.range(from, to);
    if (error) throw new Error(`listDirectory failed: ${error.message}`);

    return {
      items: ((data ?? []) as unknown as DirectoryRow[]).map(toDirectoryEntry),
      total: count ?? 0,
      page,
      pageSize,
    };
  },
};
