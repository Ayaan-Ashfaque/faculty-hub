import Link from "next/link";
import type { ReactNode } from "react";
import { AdsRow } from "@/components/ads/AdsRow";
import { LoginBenefits } from "@/components/auth/LoginBenefits";
import { FacultyGrid } from "@/components/faculty/FacultyGrid";
import { SITE } from "@/config/site";
import { getDepartments, getSiteStats, listFaculty } from "@/lib/data";
import type { FacultySort, FacultySummary } from "@/lib/types";

const ROW_SIZE = 10;

interface Row {
  title: string;
  sort: FacultySort;
  seeAllHref: string;
}

const RANKED_ROWS: Row[] = [
  { title: "Top rated faculty", sort: "top", seeAllHref: "/faculty?sort=top" },
  { title: "Most reviewed", sort: "reviews", seeAllHref: "/faculty?sort=reviews" },
  { title: "Recently added", sort: "newest", seeAllHref: "/faculty?sort=newest" },
];

// With no ratings all three ranked rows would show the same people in the same order.
const UNRANKED_ROWS: Row[] = [{ title: "Faculty", sort: "name", seeAllHref: "/faculty" }];

function DepartmentChips({ departments }: { departments: string[] }) {
  if (departments.length === 0) return null;

  return (
    <nav aria-label="Browse by department" className="scroll-x -mx-1 mt-3 [scrollbar-width:thin]">
      <ul className="flex w-max gap-2 p-1">
        {departments.map((department) => (
          <li key={department}>
            <Link
              href={`/faculty?department=${encodeURIComponent(department)}`}
              className="chip min-h-10"
            >
              {department}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FacultyRow({
  row,
  faculty,
  children,
}: {
  row: Row;
  faculty: FacultySummary[];
  children?: ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="section-title">{row.title}</h2>
        <Link
          href={row.seeAllHref}
          aria-label={`See all: ${row.title}`}
          className="btn btn-ghost shrink-0 text-[13px]"
        >
          See all
        </Link>
      </div>
      {children}
      <FacultyGrid faculty={faculty} />
    </section>
  );
}

function RateFirstInvite() {
  return (
    <p className="mb-3 text-[15px] text-ink-2">
      Nobody has rated a faculty yet. Pick someone who has taught you and be the first.
    </p>
  );
}

function NoFacultyYet() {
  return (
    <div className="panel p-5">
      <p className="font-bold text-ink">No faculty have been added yet</p>
      <p className="mt-1 text-[15px] text-ink-2">
        Sign in with your college account to add the first one.
      </p>
      <Link href="/faculty/new" className="btn btn-primary mt-4">
        Add a faculty
      </Link>
    </div>
  );
}

export default async function HomePage() {
  const [stats, departments] = await Promise.all([getSiteStats(), getDepartments()]);
  const hasRatings = stats.totalRatings > 0;
  const rows = hasRatings ? RANKED_ROWS : UNRANKED_ROWS;
  const lists = await Promise.all(
    rows.map((row) => listFaculty({ sort: row.sort, pageSize: ROW_SIZE })),
  );

  return (
    <div className="wrap py-6">
      <h1 className="sr-only">{SITE.name}: faculty ratings for VIT Bhopal students</h1>
      <AdsRow totalRatings={stats.totalRatings} totalFaculty={stats.totalFaculty} />
      <div className="mt-3">
        <LoginBenefits />
      </div>
      <DepartmentChips departments={departments} />
      <div className="mt-7 space-y-8">
        {stats.totalFaculty === 0 ? (
          <NoFacultyYet />
        ) : (
          rows.map((row, index) => (
            <FacultyRow key={row.sort} row={row} faculty={lists[index].items}>
              {!hasRatings && <RateFirstInvite />}
            </FacultyRow>
          ))
        )}
      </div>
    </div>
  );
}
