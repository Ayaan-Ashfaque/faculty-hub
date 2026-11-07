import Link from "next/link";

interface PaginationProps {
  page: number;
  total: number;
  pageSize: number;
  /** Builds the link for a page, keeping any search and filters. */
  hrefFor: (page: number) => string;
}

function visiblePages(page: number, last: number): number[] {
  const pages = new Set([1, last, page - 1, page, page + 1]);
  return [...pages].filter((value) => value >= 1 && value <= last).sort((a, b) => a - b);
}

export function Pagination({ page, total, pageSize, hrefFor }: PaginationProps) {
  const last = Math.ceil(total / pageSize);
  if (last <= 1) return null;

  const pages = visiblePages(page, last);

  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className="page-button">
          Previous
        </Link>
      )}
      {pages.map((value, index) => (
        <span key={value} className="contents">
          {index > 0 && value - pages[index - 1] > 1 && <span className="px-1 text-ink-3">…</span>}
          <Link
            href={hrefFor(value)}
            aria-current={value === page ? "page" : undefined}
            className="page-button"
          >
            {value}
          </Link>
        </span>
      ))}
      {page < last && (
        <Link href={hrefFor(page + 1)} className="page-button">
          Next
        </Link>
      )}
    </nav>
  );
}
