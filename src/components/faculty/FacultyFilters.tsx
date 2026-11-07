import Link from "next/link";
import type { ReactNode } from "react";
import type { FacultySort } from "@/lib/types";

export const SORT_OPTIONS: { value: FacultySort; label: string }[] = [
  { value: "top", label: "Top rated" },
  { value: "reviews", label: "Most reviewed" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "A to Z" },
];

export interface FacultyFilterState {
  query?: string;
  department?: string;
  sort?: FacultySort;
}

/** A repeated URL parameter arrives as a list, so only the first one counts. */
export function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** Anything that is not a whole number from 1 upwards means the first page. */
export function parsePage(value: string): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

/** The /faculty link for a set of filters. Without a page number it opens the first page. */
export function facultyHref({ query, department, sort }: FacultyFilterState, page = 1): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (department) params.set("department", department);
  if (sort) params.set("sort", sort);
  if (page > 1) params.set("page", String(page));

  const search = params.toString();
  return search ? `/faculty?${search}` : "/faculty";
}

function FilterChip({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: ReactNode;
}) {
  return (
    <Link href={href} aria-current={current ? "true" : undefined} className="chip min-h-10">
      {children}
    </Link>
  );
}

// The padding keeps the focus outline from being cut off by the scrolling row.
const ROW = "scroll-x -mx-1 flex items-center gap-2 p-1";

export function FacultyFilters({
  departments,
  filters,
}: {
  departments: string[];
  filters: FacultyFilterState;
}) {
  const { query, department, sort } = filters;
  // Without a search the list is top rated by default. A search stays in best-match order.
  const activeSort = sort ?? (query ? undefined : "top");

  return (
    <div className="mt-4 space-y-1">
      <nav aria-label="Filter by department" className={ROW}>
        <FilterChip href={facultyHref({ query, sort })} current={!department}>
          All departments
        </FilterChip>
        {departments.map((name) => (
          <FilterChip
            key={name}
            href={facultyHref({ query, department: name, sort })}
            current={name === department}
          >
            {name}
          </FilterChip>
        ))}
      </nav>

      <nav aria-label="Sort faculty" className={ROW}>
        <span className="shrink-0 text-[13px] font-bold text-ink-3">Sort by</span>
        {SORT_OPTIONS.map((option) => (
          <FilterChip
            key={option.value}
            href={facultyHref({ query, department, sort: option.value })}
            current={option.value === activeSort}
          >
            {option.label}
          </FilterChip>
        ))}
      </nav>
    </div>
  );
}
