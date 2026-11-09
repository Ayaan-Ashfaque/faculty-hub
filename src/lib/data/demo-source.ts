import { DEMO_DIRECTORY, DEMO_FACULTY, demoRemarks } from "@/data/demo";
import type {
  DirectoryEntry,
  FacultyListParams,
  FacultyListResult,
  FacultyProfile,
  FacultySummary,
  Remark,
  SiteStats,
} from "@/lib/types";
import type { DataSource, PageOf } from "./source";
import { DEFAULT_PAGE_SIZE } from "./source";

function sortFaculty(items: FacultySummary[], sort: FacultyListParams["sort"]): FacultySummary[] {
  const sorted = [...items];
  if (sort === "reviews") sorted.sort((a, b) => b.ratingCount - a.ratingCount);
  else if (sort === "newest") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
  else sorted.sort((a, b) => (b.avgOverall ?? -1) - (a.avgOverall ?? -1));
  return sorted;
}

function matches(faculty: FacultySummary, query: string): boolean {
  const text = `${faculty.name} ${faculty.department} ${faculty.designation ?? ""}`.toLowerCase();
  return text.includes(query.trim().toLowerCase());
}

function paginate<T>(items: T[], page: number, pageSize: number): PageOf<T> {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
}

export const demoSource: DataSource = {
  async listFaculty(params: FacultyListParams): Promise<FacultyListResult> {
    const { query, department, sort, page = 1, pageSize = DEFAULT_PAGE_SIZE } = params;
    let items: FacultySummary[] = DEMO_FACULTY;
    if (query?.trim()) items = items.filter((faculty) => matches(faculty, query));
    if (department) items = items.filter((faculty) => faculty.department === department);
    return paginate(sortFaculty(items, sort), page, pageSize);
  },

  async getFacultyProfile(slug: string): Promise<FacultyProfile | null> {
    return DEMO_FACULTY.find((faculty) => faculty.slug === slug) ?? null;
  },

  async getFacultyBySlugs(slugs: string[]): Promise<FacultySummary[]> {
    return slugs.flatMap((slug) => DEMO_FACULTY.filter((faculty) => faculty.slug === slug));
  },

  async suggestFaculty(query: string, limit: number): Promise<FacultySummary[]> {
    if (!query.trim()) return [];
    return DEMO_FACULTY.filter((faculty) => matches(faculty, query)).slice(0, limit);
  },

  async getDepartments(): Promise<string[]> {
    return [...new Set(DEMO_FACULTY.map((faculty) => faculty.department))].sort();
  },

  async listFacultySlugs() {
    return DEMO_FACULTY.map((faculty) => ({ slug: faculty.slug, updatedAt: faculty.createdAt }));
  },

  async getSiteStats(): Promise<SiteStats> {
    return {
      totalRatings: DEMO_FACULTY.reduce((sum, faculty) => sum + faculty.ratingCount, 0),
      totalFaculty: DEMO_FACULTY.length,
    };
  },

  async getRemarks(facultyId: string, page: number, pageSize: number): Promise<PageOf<Remark>> {
    return paginate(demoRemarks(facultyId), page, pageSize);
  },

  async listDirectory(query: string, page: number, pageSize: number): Promise<PageOf<DirectoryEntry>> {
    const needle = query.trim().toLowerCase();
    const items = needle
      ? DEMO_DIRECTORY.filter((entry) =>
          `${entry.name} ${entry.department ?? ""} ${entry.email ?? ""}`.toLowerCase().includes(needle),
        )
      : DEMO_DIRECTORY;
    return paginate(items, page, pageSize);
  },
};
