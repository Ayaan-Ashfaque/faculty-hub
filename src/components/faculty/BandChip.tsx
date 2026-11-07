import { BAND_LABEL } from "@/lib/ratings";
import type { Band } from "@/lib/types";

const STYLES: Record<Band, string> = {
  high: "bg-band-high-bg text-band-high",
  medium: "bg-band-medium-bg text-band-medium",
  low: "bg-band-low-bg text-band-low",
};

/** The cumulative class average. It is only ever shown as a word, never a number. */
export function BandChip({ band }: { band: Band | null }) {
  if (!band) {
    return (
      <span className="inline-flex rounded bg-surface-2 px-2 py-1 text-xs font-bold text-ink-3">
        Not enough data
      </span>
    );
  }

  return (
    <span className={`inline-flex rounded px-2 py-1 text-xs font-bold ${STYLES[band]}`}>
      {BAND_LABEL[band]}
    </span>
  );
}
