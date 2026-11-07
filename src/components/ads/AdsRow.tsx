import { PromotionsAd } from "./PromotionsAd";
import { RatingsStat } from "./RatingsStat";
import { SwayamvarAd } from "./SwayamvarAd";

export function AdsRow({ totalRatings, totalFaculty }: { totalRatings: number; totalFaculty: number }) {
  return (
    <section
      aria-label="Announcements"
      className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
    >
      <SwayamvarAd />
      {/* Grid gaps only exist between rows, so a hidden promotions block leaves none behind. */}
      <div className="grid auto-rows-fr gap-3">
        <RatingsStat totalRatings={totalRatings} totalFaculty={totalFaculty} />
        <PromotionsAd />
      </div>
    </section>
  );
}
