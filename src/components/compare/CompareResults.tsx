import Link from "next/link";
import { BandChip } from "@/components/faculty/BandChip";
import { CheckIcon } from "@/components/ui/icons";
import { formatCount } from "@/lib/format";
import { formatRating, METRICS } from "@/lib/ratings";
import type { FacultySummary } from "@/lib/types";
import { SERIES_CLASSES } from "./series";

export interface PlacedFaculty {
  place: number;
  faculty: FacultySummary;
}

const SCORE_ROWS: { label: string; key: keyof FacultySummary }[] = [
  ...METRICS.map((metric) => ({ label: metric.label, key: metric.key })),
  { label: "Overall", key: "avgOverall" },
];

const SCALE_MAX = 5;

function score(faculty: FacultySummary, key: keyof FacultySummary): number | null {
  const value = faculty[key];
  return typeof value === "number" ? value : null;
}

function Legend({ chosen }: { chosen: PlacedFaculty[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Legend">
      {chosen.map(({ place, faculty }) => (
        <li key={faculty.id} className="flex min-w-0 items-center gap-2 text-sm text-ink-2">
          <span className={`size-3 shrink-0 rounded-sm ${SERIES_CLASSES[place]}`} />
          <span className="truncate">{faculty.name}</span>
        </li>
      ))}
    </ul>
  );
}

function ScoreBars({ label, rowKey, chosen }: { label: string; rowKey: keyof FacultySummary; chosen: PlacedFaculty[] }) {
  return (
    <figure className="min-w-0">
      <figcaption className="text-sm font-bold text-ink">{label}</figcaption>
      <div className="mt-2 flex flex-col gap-0.5 border-l border-line">
        {chosen.map(({ place, faculty }) => {
          const value = score(faculty, rowKey);

          return (
            <div key={faculty.id} className="flex h-5 items-center">
              <span className="sr-only">{faculty.name}: </span>
              {value === null ? (
                <span className="pl-2 text-[13px] text-ink-3">No ratings yet</span>
              ) : (
                <>
                  <span
                    className={`h-full rounded-r ${SERIES_CLASSES[place]}`}
                    style={{ width: `calc((100% - 3rem) * ${value / SCALE_MAX})` }}
                  />
                  <span className="pl-2 text-[13px] font-bold text-ink">{formatRating(value)}</span>
                </>
              )}
            </div>
          );
        })}
      </div>
    </figure>
  );
}

function ComparisonTable({ chosen }: { chosen: PlacedFaculty[] }) {
  const cell = "border-t border-line px-3 py-2 text-left align-middle";

  return (
    <div className="panel scroll-x mt-4">
      <table className="w-full min-w-[520px] text-sm">
        <caption className="sr-only">All ratings, side by side</caption>
        <thead>
          <tr>
            <th scope="col" className="px-3 py-2 text-left font-bold text-ink-2">
              Measure
            </th>
            {chosen.map(({ faculty }) => (
              <th key={faculty.id} scope="col" className="px-3 py-2 text-left font-bold">
                <Link href={`/faculty/${faculty.slug}`} className="link">
                  {faculty.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SCORE_ROWS.map((row) => {
            const values = chosen.map(({ faculty }) => score(faculty, row.key));
            const rated = values.filter((value): value is number => value !== null);
            const best = rated.length > 1 ? Math.max(...rated) : null;

            return (
              <tr key={row.label}>
                <th scope="row" className={`${cell} font-bold text-ink`}>
                  {row.label}
                </th>
                {chosen.map(({ faculty }, index) => (
                  <td key={faculty.id} className={`${cell} text-ink tabular-nums`}>
                    <span className="inline-flex items-center gap-1">
                      {values[index] === null ? "No ratings yet" : formatRating(values[index])}
                      {values[index] !== null && values[index] === best && (
                        <>
                          <CheckIcon width={14} height={14} className="text-success" />
                          <span className="sr-only">Best</span>
                        </>
                      )}
                    </span>
                  </td>
                ))}
              </tr>
            );
          })}
          <tr>
            <th scope="row" className={`${cell} font-bold text-ink`}>
              Class average
            </th>
            {chosen.map(({ faculty }) => (
              <td key={faculty.id} className={cell}>
                <BandChip band={faculty.classAverage} />
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className={`${cell} font-bold text-ink`}>
              Number of ratings
            </th>
            {chosen.map(({ faculty }) => (
              <td key={faculty.id} className={`${cell} text-ink tabular-nums`}>
                {faculty.fromEarlier ? "Earlier rating" : formatCount(faculty.ratingCount)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function CompareResults({ chosen }: { chosen: PlacedFaculty[] }) {
  return (
    <>
      <section aria-label="Comparison chart" className="panel mt-4 p-4">
        {chosen.length > 1 && <Legend chosen={chosen} />}
        <div className="mt-3 grid gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
          {SCORE_ROWS.map((row) => (
            <ScoreBars key={row.label} label={row.label} rowKey={row.key} chosen={chosen} />
          ))}
        </div>
        <p className="mt-4 text-[13px] text-ink-3">All scores are out of 5.</p>
      </section>
      <ComparisonTable chosen={chosen} />
    </>
  );
}
