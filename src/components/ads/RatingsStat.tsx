import { StarIcon } from "@/components/ui/icons";
import { formatCount } from "@/lib/format";

export function RatingsStat({ totalRatings }: { totalRatings: number }) {
  return (
    <div className="panel relative flex flex-col justify-center overflow-hidden p-5">
      <p className="text-sm font-bold text-ink-2">Numbers of available faculty ratings</p>
      <p className="mt-2 text-5xl font-semibold leading-none text-ink proportional-nums">
        {formatCount(totalRatings)}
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
