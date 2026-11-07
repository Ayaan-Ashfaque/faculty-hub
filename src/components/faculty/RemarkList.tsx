import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { getRemarks } from "@/lib/data";
import { formatCount, formatDate } from "@/lib/format";
import { ReportButton } from "./ReportButton";

function remarksHref(slug: string, page: number): string {
  const search = page > 1 ? `?remarks=${page}` : "";
  return `/faculty/${slug}${search}#remarks`;
}

/**
 * A page past the end comes back empty in preview mode and as an error from
 * Supabase. Either way the visitor gets the first page, and a real outage still
 * fails on that second read.
 */
async function loadRemarks(facultyId: string, page: number) {
  if (page > 1) {
    const result = await getRemarks(facultyId, page).catch(() => null);
    if (result?.items.length) return result;
  }
  return getRemarks(facultyId, 1);
}

interface RemarkListProps {
  facultyId: string;
  slug: string;
  page: number;
}

export async function RemarkList({ facultyId, slug, page }: RemarkListProps) {
  const remarks = await loadRemarks(facultyId, page);

  return (
    <section id="remarks" aria-labelledby="remarks-title">
      <h2 id="remarks-title" className="section-title">
        What students say <span className="font-normal text-ink-3">({formatCount(remarks.total)})</span>
      </h2>

      {remarks.items.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            title="No remarks yet"
            action={{ href: `/faculty/${slug}/rate`, label: "Rate and leave a remark" }}
          >
            Remarks are added along with a rating, and they are always anonymous.
          </EmptyState>
        </div>
      ) : (
        <>
          <ol className="mt-3 space-y-2">
            {remarks.items.map((remark) => (
              <li key={remark.id} className="panel p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] text-ink-3">
                  <span className="font-bold text-ink-2">Anonymous student</span>
                  <time dateTime={remark.createdAt}>{formatDate(remark.createdAt)}</time>
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-[15px] text-ink">
                  {remark.body}
                </p>
                <div className="mt-3">
                  <ReportButton remarkId={remark.id} />
                </div>
              </li>
            ))}
          </ol>
          <Pagination
            page={remarks.page}
            total={remarks.total}
            pageSize={remarks.pageSize}
            hrefFor={(value) => remarksHref(slug, value)}
          />
        </>
      )}
    </section>
  );
}

export function RemarkListSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading remarks
      </p>
      <div aria-hidden="true" className="space-y-2">
        <div className="h-6 w-48 rounded bg-surface-2" />
        <div className="panel h-28" />
        <div className="panel h-28" />
      </div>
    </div>
  );
}
