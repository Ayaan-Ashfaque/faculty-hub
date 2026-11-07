/** Shared data shapes. Column-to-field mapping lives in src/lib/data/supabase-source.ts. */

export type Band = "low" | "medium" | "high";

export type FacultySort = "top" | "reviews" | "newest" | "name";

export interface FacultySummary {
  id: string;
  slug: string;
  name: string;
  designation: string | null;
  department: string;
  school: string | null;
  ratingCount: number;
  avgEvaluation: number | null;
  avgBehaviour: number | null;
  avgInternals: number | null;
  avgTeaching: number | null;
  avgOverall: number | null;
  /** Cumulative across CAT 1, CAT 2 and TEE. Never shown as a number. */
  classAverage: Band | null;
  createdAt: string;
  /** Scores above come from an earlier rating, because nobody has rated them here yet. */
  fromEarlier?: boolean;
}

export interface EducationEntry {
  degree: string;
  field?: string | null;
  institution?: string | null;
  year?: string | null;
}

export interface ExperienceEntry {
  role: string;
  organisation?: string | null;
  period?: string | null;
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface FacultyBackground {
  education?: EducationEntry[];
  experience?: ExperienceEntry[];
  researchAreas?: string[];
  highlights?: string[];
  sources?: SourceLink[];
}

export type BackgroundStatus = "pending" | "researched" | "verified";

export interface FacultyProfile extends FacultySummary {
  email: string | null;
  /** Plain-language background, written without technical jargon. */
  summary: string | null;
  background: FacultyBackground;
  backgroundStatus: BackgroundStatus;
}

export interface Remark {
  id: string;
  body: string;
  createdAt: string;
}

export interface DirectoryEntry {
  id: string;
  name: string;
  department: string | null;
  designation: string | null;
  email: string | null;
  /** Set when this person also has a profile on the site. */
  facultySlug: string | null;
}

export interface SiteStats {
  totalRatings: number;
  totalFaculty: number;
}

export interface FacultyListParams {
  query?: string;
  department?: string;
  sort?: FacultySort;
  page?: number;
  pageSize?: number;
}

export interface FacultyListResult {
  items: FacultySummary[];
  total: number;
  page: number;
  pageSize: number;
}

/** What a student fills in on the rating form. */
export interface RatingInput {
  evaluationFairness: number;
  behaviour: number;
  internals: number;
  teachingQuality: number;
  cat1Band: Band | null;
  cat2Band: Band | null;
  teeBand: Band | null;
  remark: string;
}
