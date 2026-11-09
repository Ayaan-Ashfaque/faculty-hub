import type {
  DirectoryEntry,
  FacultyListParams,
  FacultyListResult,
  FacultyProfile,
  FacultySummary,
  Remark,
  SiteStats,
} from "@/lib/types";

export const DEFAULT_PAGE_SIZE = 24;

export interface PageOf<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Every read the site makes. Implemented by Supabase and by the preview sample data. */
export interface DataSource {
  listFaculty(params: FacultyListParams): Promise<FacultyListResult>;
  getFacultyProfile(slug: string): Promise<FacultyProfile | null>;
  getFacultyBySlugs(slugs: string[]): Promise<FacultySummary[]>;
  suggestFaculty(query: string, limit: number): Promise<FacultySummary[]>;
  getDepartments(): Promise<string[]>;
  getSiteStats(): Promise<SiteStats>;
  /** Every visible faculty, for the sitemap. */
  listFacultySlugs(): Promise<{ slug: string; updatedAt: string }[]>;
  getRemarks(facultyId: string, page: number, pageSize: number): Promise<PageOf<Remark>>;
  listDirectory(query: string, page: number, pageSize: number): Promise<PageOf<DirectoryEntry>>;
}
