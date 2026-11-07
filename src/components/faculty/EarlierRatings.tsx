import { BandChip } from "@/components/faculty/BandChip";
import type { EarlierRating } from "@/lib/earlier-ratings";
import { formatRating } from "@/lib/ratings";

export function EarlierRatings({ rating }: { rating: EarlierRating }) {
  const scores = [
    { label: "Evaluation fairness", value: rating.evaluation },
    { label: "Behaviour", value: rating.behaviour },
    { label: "Internals", value: rating.internals },
    { label: "Teaching quality", value: rating.teaching },
  ];

  return (
    <section aria-labelledby="earlier-ratings-title" className="panel p-4">
      <h2 id="earlier-ratings-title" className="section-title">
        Earlier ratings
      </h2>
      <p className="mt-1 text-sm text-ink-3">
        From another student site, before Faculty-hub. The number of students is not known. Once
        students rate this faculty here, their Faculty-hub score is shown instead.
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded bg-surface-2 p-3">
          <dt className="text-sm text-ink-3">Overall</dt>
          <dd className="mt-1 text-xl font-bold text-ink">{formatRating(rating.overall)}</dd>
        </div>
        {scores.map((score) => (
          <div key={score.label} className="rounded bg-surface-2 p-3">
            <dt className="text-sm text-ink-3">{score.label}</dt>
            <dd className="mt-1 text-xl font-bold text-ink">{formatRating(score.value)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-2">
        {rating.classAverage && (
          <p className="flex items-center gap-2">
            Class average <BandChip band={rating.classAverage} />
          </p>
        )}
        {rating.remark && <p>{rating.remark}</p>}
      </div>
    </section>
  );
}
