import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RateForm } from "@/components/faculty/RateForm";
import { requireUser } from "@/lib/auth";
import { getFacultyProfile } from "@/lib/data";
import { isPreviewMode } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";
import type { Band, RatingInput } from "@/lib/types";

export const metadata: Metadata = {
  title: "Rate a faculty",
  robots: { index: false, follow: false },
};

interface EarlierRatingRow {
  evaluation_fairness: number;
  behaviour: number;
  internals: number;
  teaching_quality: number;
  cat1_band: Band | null;
  cat2_band: Band | null;
  tee_band: Band | null;
  remark: string | null;
}

async function loadEarlierRating(facultyId: string): Promise<RatingInput | null> {
  if (isPreviewMode) return null;

  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("my_rating", { p_faculty_id: facultyId });
  const row = (data as EarlierRatingRow[] | null)?.[0];
  if (error || !row) return null;

  return {
    evaluationFairness: row.evaluation_fairness,
    behaviour: row.behaviour,
    internals: row.internals,
    teachingQuality: row.teaching_quality,
    cat1Band: row.cat1_band,
    cat2Band: row.cat2_band,
    teeBand: row.tee_band,
    remark: row.remark ?? "",
  };
}

async function RateContent({ params, searchParams }: PageProps<"/faculty/[slug]/rate">) {
  const { slug } = await params;
  const { existing } = await searchParams;

  const faculty = await getFacultyProfile(slug);
  if (!faculty) notFound();

  await requireUser(`/faculty/${slug}/rate`);
  const earlier = await loadEarlierRating(faculty.id);

  return (
    <>
      <h1 className="text-[28px] font-bold leading-tight text-ink">Rate {faculty.name}</h1>
      <p className="mt-1 text-sm text-ink-3">{faculty.department}</p>
      <p className="mt-3 text-sm text-ink-2">
        Your name and email are never shown with your rating. Please read the{" "}
        <Link href="/guidelines" className="link">
          guidelines
        </Link>{" "}
        first.
      </p>
      {existing === "1" && (
        <p role="status" className="mt-3 rounded bg-surface-2 px-3 py-2 text-sm font-bold text-ink">
          This faculty is already listed, so you can rate them here.
        </p>
      )}
      {earlier && (
        <p role="status" className="mt-3 rounded bg-surface-2 px-3 py-2 text-sm font-bold text-ink">
          You have rated this faculty before. Saving will replace it.
        </p>
      )}
      <RateForm facultyId={faculty.id} slug={faculty.slug} defaults={earlier ?? undefined} />
    </>
  );
}

export default function RatePage(props: PageProps<"/faculty/[slug]/rate">) {
  return (
    <div className="wrap max-w-3xl py-6">
      <Suspense fallback={<p role="status" className="text-sm text-ink-2">Loading the form...</p>}>
        <RateContent {...props} />
      </Suspense>
    </div>
  );
}
