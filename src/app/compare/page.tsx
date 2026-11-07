import type { Metadata } from "next";
import { Suspense } from "react";
import { ComparePicker } from "@/components/compare/ComparePicker";
import { CompareResults, type PlacedFaculty } from "@/components/compare/CompareResults";
import { MAX_PLACES } from "@/components/compare/series";
import { getFacultyBySlugs } from "@/lib/data";

export const metadata: Metadata = {
  title: "Compare faculty",
  description: "Compare faculty side by side on ratings and class average.",
};

/** Reads f=a,,c into four places, ignoring repeats and anything past the fourth. */
function parsePlaces(value: string | string[] | undefined): (string | null)[] {
  if (typeof value !== "string") return [];
  const seen = new Set<string>();

  return value
    .split(",")
    .slice(0, MAX_PLACES)
    .map((slug) => {
      const clean = slug.trim();
      if (!clean || seen.has(clean)) return null;
      seen.add(clean);
      return clean;
    });
}

async function CompareContent({ searchParams }: Pick<PageProps<"/compare">, "searchParams">) {
  const { f } = await searchParams;
  const places = parsePlaces(f);
  const slugs = places.filter((slug): slug is string => slug !== null);
  const found = await getFacultyBySlugs(slugs);

  const chosen: PlacedFaculty[] = places.flatMap((slug, place) => {
    const faculty = found.find((item) => item.slug === slug);
    return faculty ? [{ place, faculty }] : [];
  });
  const missing = slugs.length - chosen.length;

  return (
    <>
      <ComparePicker
        places={places}
        chosen={chosen.map(({ place, faculty }) => ({ place, slug: faculty.slug, name: faculty.name }))}
      />
      {missing > 0 && (
        <p className="mt-3 text-sm text-ink-3">
          {missing === 1 ? "One faculty" : `${missing} faculty`} in this link could not be found.
        </p>
      )}
      {chosen.length === 0 ? (
        <p className="panel mt-4 p-4 text-sm text-ink-2">
          Search for a faculty above to start. You can compare up to four, side by side.
        </p>
      ) : (
        <>
          {chosen.length === 1 && (
            <p className="mt-3 text-sm text-ink-2">Add one more faculty to compare them.</p>
          )}
          <CompareResults chosen={chosen} />
        </>
      )}
    </>
  );
}

export default function ComparePage({ searchParams }: PageProps<"/compare">) {
  return (
    <div className="wrap py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Compare faculty</h1>
      <Suspense fallback={<p role="status" className="mt-4 text-sm text-ink-2">Loading...</p>}>
        <CompareContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
