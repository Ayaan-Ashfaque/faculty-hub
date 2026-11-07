import Link from "next/link";
import { StarIcon } from "@/components/ui/icons";
import { ratingsLabel } from "@/lib/format";
import { BAND_LABEL, formatRating } from "@/lib/ratings";
import type { FacultySummary } from "@/lib/types";
import { FacultyThumb } from "./FacultyThumb";

export function FacultyCard({ faculty }: { faculty: FacultySummary }) {
  const rated = faculty.ratingCount > 0;
  const hasScore = rated || faculty.fromEarlier;

  return (
    <article className="group min-w-0">
      <Link href={`/faculty/${faculty.slug}`} className="block">
        <FacultyThumb name={faculty.name}>
          {faculty.classAverage && (
            <span className="thumb-badge left-1.5 top-1.5 uppercase">
              {BAND_LABEL[faculty.classAverage]} avg
            </span>
          )}
          <span className="thumb-badge bottom-1.5 right-1.5">
            {hasScore ? (
              <>
                <StarIcon width={12} height={12} className="text-accent" />
                {formatRating(faculty.avgOverall)}
              </>
            ) : (
              "New"
            )}
          </span>
        </FacultyThumb>
        <h3 className="mt-2 truncate text-[15px] font-bold text-ink group-hover:text-accent-ink">
          {faculty.name}
        </h3>
      </Link>
      <p className="truncate text-[13px] text-ink-3">{faculty.department}</p>
      <p className="text-[13px] text-ink-3">{rated ? ratingsLabel(faculty.ratingCount) : faculty.fromEarlier ? "Earlier rating" : "No ratings yet"}</p>
    </article>
  );
}
