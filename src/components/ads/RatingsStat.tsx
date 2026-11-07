import { StarIcon } from "@/components/ui/icons";
import { EARLIER_RATINGS_TOTAL } from "@/lib/earlier-ratings";
import { formatCount } from "@/lib/format";

interface RatingsStatProps {
  totalRatings: number;
  totalFaculty: number;
}

export function RatingsStat({ totalRatings, totalFaculty }: RatingsStatProps) {
  const availableRatings = totalRatings + EARLIER_RATINGS_TOTAL;

  return (
    <div className="panel relative flex flex-col justify-center overflow-hidden p-5">
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <div>
          <dt className="text-sm font-bold text-ink-2">Available ratings</dt>
          <dd className="mt-2 text-5xl font-semibold leading-none text-ink proportional-nums">
            {formatCount(availableRatings)}
            {availableRatings > 0 && "+"}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-bold text-ink-2">Total teachers</dt>
          <dd className="mt-2 text-5xl font-semibold leading-none text-ink proportional-nums">
            {formatCount(totalFaculty)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-ink-3">
        Some ratings are taken from previous rating sites
      </p>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 flex gap-1 text-accent-ink opacity-20"
      >
        {Array.from({ length: 5 }, (_, index) => (
          <StarIcon key={index} width={22} height={22} />
        ))}
      </div>
    </div>
  );
}
