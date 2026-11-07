import { METRICS, formatRating } from "@/lib/ratings";
import type { FacultySummary } from "@/lib/types";

const MAX_SCORE = 5;

/** The four scores out of 5. Each number is written out, so the bars are decoration for screen readers. */
export function ScoreBars({ faculty }: { faculty: FacultySummary }) {
  return (
    <ul className="space-y-3">
      {METRICS.map((metric) => {
        const value = faculty[metric.key];

        return (
          <li key={metric.key}>
            <div className="flex items-baseline justify-between gap-3 text-sm font-bold text-ink">
              <span className="min-w-0">{metric.label}</span>
              <span className="shrink-0">
                {formatRating(value)} <span className="font-normal text-ink-3">out of 5</span>
              </span>
            </div>
            <div aria-hidden="true" className="mt-1 h-3 overflow-hidden rounded bg-surface-2">
              <div
                className="h-full rounded-r bg-accent"
                style={{ width: `${((value ?? 0) / MAX_SCORE) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
