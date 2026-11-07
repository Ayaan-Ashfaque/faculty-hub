import type { Band, DirectoryEntry, FacultyProfile, Remark } from "@/lib/types";

/**
 * Sample data for preview mode only. Every person here is made up, and "Demo" is
 * part of each name on purpose. Real faculty must never appear in this file,
 * because the ratings below are invented.
 */
type Row = [
  name: string,
  department: string,
  designation: string,
  ratingCount: number,
  evaluation: number,
  behaviour: number,
  internals: number,
  teaching: number,
  classAverage: Band,
];

const ROWS: Row[] = [
  ["Dr. Demo Aarav", "Computer Science", "Associate Professor", 214, 4.7, 4.8, 4.5, 4.9, "high"],
  ["Dr. Demo Meera", "Computer Science", "Assistant Professor", 186, 4.5, 4.6, 4.4, 4.6, "high"],
  ["Dr. Demo Kabir", "Mathematics", "Professor", 171, 3.9, 4.2, 3.6, 4.4, "medium"],
  ["Dr. Demo Ishita", "Physics", "Assistant Professor", 142, 4.3, 4.5, 4.2, 4.1, "medium"],
  ["Dr. Demo Rohan", "Electronics", "Senior Assistant Professor", 133, 3.4, 3.8, 3.1, 3.6, "low"],
  ["Dr. Demo Ananya", "Management", "Associate Professor", 127, 4.6, 4.7, 4.6, 4.4, "high"],
  ["Dr. Demo Vihaan", "Mechanical Engineering", "Assistant Professor", 118, 3.7, 4.0, 3.5, 3.8, "medium"],
  ["Dr. Demo Sara", "Chemistry", "Assistant Professor", 96, 4.2, 4.4, 4.0, 4.3, "medium"],
  ["Dr. Demo Advait", "Computer Science", "Assistant Professor", 88, 3.2, 3.4, 2.9, 3.5, "low"],
  ["Dr. Demo Diya", "Languages", "Associate Professor", 74, 4.8, 4.9, 4.7, 4.7, "high"],
  ["Dr. Demo Arjun", "Mathematics", "Assistant Professor", 61, 3.5, 3.9, 3.4, 3.7, "medium"],
  ["Dr. Demo Tara", "Electronics", "Assistant Professor", 47, 4.1, 4.3, 3.9, 4.2, "medium"],
  ["Dr. Demo Neil", "Physics", "Professor", 39, 3.8, 3.6, 3.7, 4.0, "medium"],
  ["Dr. Demo Riya", "Management", "Assistant Professor", 22, 4.4, 4.6, 4.3, 4.5, "high"],
  ["Dr. Demo Dev", "Mechanical Engineering", "Assistant Professor", 9, 3.0, 3.3, 2.8, 3.2, "low"],
  ["Dr. Demo Zoya", "Chemistry", "Assistant Professor", 0, 0, 0, 0, 0, "medium"],
];

function slugOf(name: string): string {
  return name
    .toLowerCase()
    .replace(/^dr\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-");
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export const DEMO_FACULTY: FacultyProfile[] = ROWS.map((row, index) => {
  const [name, department, designation, ratingCount, evaluation, behaviour, internals, teaching, band] = row;
  const rated = ratingCount > 0;
  const slug = slugOf(name);

  return {
    id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    slug,
    name,
    designation,
    department,
    school: null,
    ratingCount,
    avgEvaluation: rated ? evaluation : null,
    avgBehaviour: rated ? behaviour : null,
    avgInternals: rated ? internals : null,
    avgTeaching: rated ? teaching : null,
    avgOverall: rated ? round((evaluation + behaviour + internals + teaching) / 4) : null,
    classAverage: rated ? band : null,
    createdAt: `2026-${String((index % 9) + 1).padStart(2, "0")}-12T09:00:00.000Z`,
    email: `${slug}@example.com`,
    summary:
      index % 5 === 4
        ? null
        : `This is sample text. ${name.replace("Dr. ", "")} studied ${department.toLowerCase()} and has spent several years teaching university students. On the real site this space holds a short, jargon-free summary of a faculty member's studies and past work.`,
    background:
      index % 5 === 4
        ? {}
        : {
            education: [
              { degree: "PhD", field: department, institution: "Sample University", year: "2015" },
              { degree: "Master's", field: department, institution: "Example Institute", year: "2010" },
            ],
            experience: [
              { role: designation, organisation: "VIT Bhopal University", period: "2021 to present" },
              { role: "Lecturer", organisation: "Sample College", period: "2015 to 2021" },
            ],
            researchAreas: ["Sample topic one", "Sample topic two"],
            highlights: ["Sample highlight, shown only in preview mode."],
            sources: [{ label: "Sample source", url: "https://example.com" }],
          },
    backgroundStatus: index % 5 === 4 ? "pending" : "researched",
  };
});

const REMARK_TEXT = [
  "Sample remark: explains difficult topics patiently and is happy to take doubts after class.",
  "Sample remark: fair with marks, but expects you to attend every class.",
  "Sample remark: assignments are heavy, though the feedback is genuinely useful.",
  "Sample remark: classes move quickly, so revise the slides before each one.",
  "Sample remark: friendly and approachable, and replies to emails quickly.",
];

export function demoRemarks(facultyId: string): Remark[] {
  const faculty = DEMO_FACULTY.find((item) => item.id === facultyId);
  if (!faculty || faculty.ratingCount === 0) return [];

  return REMARK_TEXT.map((body, index) => ({
    id: `${facultyId}-${index}`,
    body,
    createdAt: `2026-${String(10 - index).padStart(2, "0")}-05T10:00:00.000Z`,
  }));
}

export const DEMO_DIRECTORY: DirectoryEntry[] = DEMO_FACULTY.slice(0, 12).map((faculty, index) => ({
  id: `demo-${index}`,
  name: faculty.name,
  department: faculty.department,
  designation: faculty.designation,
  email: faculty.email,
  facultySlug: faculty.slug,
}));

/** Sample phone numbers, keyed by directory id. Some hold two numbers. */
export const DEMO_PHONES: Record<string, string> = Object.fromEntries(
  DEMO_DIRECTORY.map((entry, index) => [
    entry.id,
    index % 4 === 3 ? `00000 000${index + 10}, 00000 000${index + 50}` : `00000 000${index + 10}`,
  ]),
);
