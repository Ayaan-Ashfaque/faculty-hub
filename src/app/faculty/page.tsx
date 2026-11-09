import type { Metadata } from "next";
import { Suspense } from "react";
import {
  FacultyFilters,
  SORT_OPTIONS,
  facultyHref,
  firstParam,
  parsePage,
} from "@/components/faculty/FacultyFilters";
import { FacultyGrid, FacultyGridSkeleton } from "@/components/faculty/FacultyGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { DEFAULT_PAGE_SIZE, getDepartments, listFaculty } from "@/lib/data";
import { formatCount } from "@/lib/format";
import type { FacultyListParams } from "@/lib/types";

export const metadata: Metadata = {
  title: "All Faculty Ratings",
  description: "Search and compare anonymous student ratings for every VIT Bhopal faculty member.",
};

function parseSort(value: string) {
  return SORT_OPTIONS.find((option) => option.value === value)?.value;
}

/**
 * A page past the end comes back empty in preview mode and as an error from
 * Supabase. Either way the visitor gets the first page, and a real outage still
 * fails on that second read.
 */
async function loadFaculty(params: FacultyListParams) {
  if (params.page && params.page > 1) {
    const result = await listFaculty(params).catch(() => null);
    if (result?.items.length) return result;
  }
  return listFaculty({ ...params, page: 1 });
}

async function FacultyResults({ searchParams }: Pick<PageProps<"/faculty">, "searchParams">) {
  const params = await searchParams;
  const filters = {
    query: firstParam(params.q) || undefined,
    department: firstParam(params.department) || undefined,
    // Left undefined when absent, so that a search keeps its best-match order.
    sort: parseSort(firstParam(params.sort)),
  };

  const [result, departments] = await Promise.all([
    loadFaculty({
      ...filters,
      page: parsePage(firstParam(params.page)),
      pageSize: DEFAULT_PAGE_SIZE,
    }),
    getDepartments(),
  ]);

  return (
    <>
      <h1 className="break-words text-2xl font-bold text-ink md:text-3xl">
        {filters.query ?? "All faculty"}
      </h1>
      <p className="mt-1 text-sm text-ink-3">
        {formatCount(result.total)} faculty
        {filters.department && ` in ${filters.department}`}
      </p>

      <FacultyFilters departments={departments} filters={filters} />

      <div className="mt-5">
        {result.items.length > 0 ? (
          <>
            <h2 className="sr-only">Faculty list</h2>
            <FacultyGrid faculty={result.items} />
            <Pagination
              page={result.page}
              total={result.total}
              pageSize={result.pageSize}
              hrefFor={(page) => facultyHref(filters, page)}
            />
          </>
        ) : (
          <EmptyState
            title={filters.query ? `We could not find “${filters.query}”` : "No faculty found"}
            action={{ href: "/faculty/new", label: "Add this faculty" }}
          >
            Check the spelling or try another department. If they are not listed yet, you can add
            them so other students can rate them too.
          </EmptyState>
        )}
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading faculty
      </p>
      <div aria-hidden="true" className="mb-5">
        <div className="h-8 w-48 max-w-full rounded bg-surface-2" />
        <div className="mt-2 h-4 w-24 rounded bg-surface-2" />
        <div className="mt-5 h-10 rounded bg-surface" />
        <div className="mt-2 h-10 rounded bg-surface" />
      </div>
      <FacultyGridSkeleton count={DEFAULT_PAGE_SIZE} />
    </>
  );
}

export default function FacultyPage({ searchParams }: PageProps<"/faculty">) {
  return (
    <div className="wrap py-6">
      <Suspense fallback={<ResultsSkeleton />}>
        <FacultyResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
