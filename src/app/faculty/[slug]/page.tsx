import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackgroundPanel } from "@/components/faculty/BackgroundPanel";
import { BandChip } from "@/components/faculty/BandChip";
import { EarlierRatings } from "@/components/faculty/EarlierRatings";
import { FacultyCard } from "@/components/faculty/FacultyCard";
import { facultyHref, firstParam, parsePage } from "@/components/faculty/FacultyFilters";
import { FacultyThumb } from "@/components/faculty/FacultyThumb";
import { RemarkList, RemarkListSkeleton } from "@/components/faculty/RemarkList";
import { ScoreBars } from "@/components/faculty/ScoreBars";
import { CheckIcon, ExternalIcon, StarIcon } from "@/components/ui/icons";
import { getFacultyProfile, listFaculty } from "@/lib/data";
import { getEarlierRating } from "@/lib/earlier-ratings";
import { ratingsLabel } from "@/lib/format";
import { formatRating } from "@/lib/ratings";
import type {
  EducationEntry,
  ExperienceEntry,
  FacultyBackground,
  FacultyProfile,
} from "@/lib/types";

type ProfileProps = PageProps<"/faculty/[slug]">;

const COLUMNS = "grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]";

export async function generateMetadata({ params }: ProfileProps): Promise<Metadata> {
  const { slug } = await params;
  const faculty = await getFacultyProfile(slug);
  if (!faculty) return { title: "Faculty not found" };
  return {
    title: `${faculty.name}: Student Ratings and Reviews`,
    description: `${faculty.name}, ${faculty.department} at VIT Bhopal. Anonymous student ratings for teaching, evaluation, behaviour and internals.`,
  };
}

function FiveStars({ className }: { className: string }) {
  return (
    <span className={`flex ${className}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon key={star} width={20} height={20} className="shrink-0" />
      ))}
    </span>
  );
}

/** Part-filled stars: an orange row clipped to the score, laid over a grey row. */
function Stars({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="relative inline-flex">
      <FiveStars className="text-surface-3" />
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>
        <FiveStars className="text-accent-ink" />
      </span>
    </span>
  );
}

function OverallScore({ value, label }: { value: number | null; label: string }) {
  if (value === null) {
    return <p className="mt-3 text-lg font-bold text-ink-2">Not rated yet</p>;
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="font-bold">
        <span className="text-5xl leading-none text-ink">{formatRating(value)}</span>
        <span className="ml-1.5 text-sm text-ink-3">out of 5</span>
      </p>
      <div>
        <Stars value={value} />
        <p className="text-sm text-ink-3">{label}</p>
      </div>
    </div>
  );
}

function ProfileHeader({ faculty }: { faculty: FacultyProfile }) {
  return (
    <header className="panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
      <div>
        <FacultyThumb name={faculty.name} />
      </div>
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold text-ink md:text-3xl">{faculty.name}</h1>
        {faculty.designation && <p className="mt-1 font-bold text-ink-2">{faculty.designation}</p>}
        <p className="text-sm text-ink-3">{faculty.department}</p>

        <OverallScore
          value={faculty.avgOverall}
          label={faculty.fromEarlier ? "Earlier rating" : ratingsLabel(faculty.ratingCount)}
        />

        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/faculty/${faculty.slug}/rate`} className="btn btn-primary">
            Rate this faculty
          </Link>
          <Link href={`/compare?f=${faculty.slug}`} className="btn btn-ghost">
            Compare
          </Link>
          <Link href={`/directory?q=${encodeURIComponent(faculty.name)}`} className="btn btn-ghost">
            Phone and email
          </Link>
        </div>
      </div>
    </header>
  );
}

function RatingsPanel({ faculty }: { faculty: FacultyProfile }) {
  return (
    <section aria-labelledby="ratings-title" className="panel p-4">
      <h2 id="ratings-title" className="section-title">
        Ratings
      </h2>

      {faculty.ratingCount > 0 ? (
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
          <ScoreBars faculty={faculty} />
          <div className="rounded bg-surface-2 p-3">
            <p className="mb-2 text-sm font-bold text-ink">Class average</p>
            <BandChip band={faculty.classAverage} />
            <p className="field-hint mt-2">Combined across CAT 1, CAT 2 and TEE</p>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-2 font-bold text-ink">
            {faculty.fromEarlier ? "No ratings on Faculty-hub yet" : "No ratings yet"}
          </p>
          <p className="mt-1 text-sm text-ink-2">
            Had a class with this faculty? Be the first to rate them and help other students choose.
          </p>
        </>
      )}
    </section>
  );
}

function hasBackgroundDetails(background: FacultyBackground): boolean {
  const { education, experience, researchAreas, highlights, sources } = background;
  return [education, experience, researchAreas, highlights, sources].some((list) => list?.length);
}

function describeEducation({ degree, field, institution, year }: EducationEntry): string {
  const qualification = field ? `${degree} in ${field}` : degree;
  return [qualification, institution, year].filter(Boolean).join(", ");
}

function describeExperience({ role, organisation, period }: ExperienceEntry): string {
  return [role, organisation, period].filter(Boolean).join(", ");
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-2">
        {items.map((item, index) => (
          <li key={index} className="break-words">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BackgroundDetails({ background }: { background: FacultyBackground }) {
  const sources = background.sources ?? [];

  return (
    <div className="space-y-4">
      <DetailList title="Education" items={(background.education ?? []).map(describeEducation)} />
      <DetailList title="Past work" items={(background.experience ?? []).map(describeExperience)} />
      <DetailList title="Research areas" items={background.researchAreas ?? []} />
      <DetailList title="Highlights" items={background.highlights ?? []} />
      {sources.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-ink">Sources</h3>
          <ul className="text-sm">
            {sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link inline-flex min-h-10 items-center gap-1"
                >
                  {source.label}
                  <ExternalIcon width={14} height={14} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

async function MoreFromDepartment({ faculty }: { faculty: FacultyProfile }) {
  const { department, id } = faculty;
  const { items } = await listFaculty({ department, sort: "top", pageSize: 7 });
  const others = items.filter((item) => item.id !== id).slice(0, 6);

  return (
    <aside aria-labelledby="more-title" className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <h2 id="more-title" className="section-title min-w-0 break-words">
          More from {department}
        </h2>
        <Link href={facultyHref({ department })} className="btn btn-ghost shrink-0">
          See all
        </Link>
      </div>

      {others.length > 0 ? (
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-2">
          {others.map((item) => (
            <FacultyCard key={item.id} faculty={item} />
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-ink-3">No one else from this department is listed yet.</p>
      )}
    </aside>
  );
}

function SideColumnSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="h-6 w-48 max-w-full rounded bg-surface-2" />
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="aspect-video rounded bg-surface-2" />
        <div className="aspect-video rounded bg-surface-2" />
      </div>
    </div>
  );
}

async function Profile({ params, searchParams }: ProfileProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const faculty = await getFacultyProfile(slug);
  if (!faculty) notFound();
  const earlierRating = getEarlierRating(faculty.slug);

  return (
    <div className={COLUMNS}>
      <div className="min-w-0 space-y-4">
        <ProfileHeader faculty={faculty} />

        {query.rated === "1" && (
          <p
            role="status"
            className="flex items-center gap-2 rounded bg-success-bg px-3 py-2 text-sm font-bold text-success"
          >
            <CheckIcon className="shrink-0" />
            Thanks, your rating has been saved.
          </p>
        )}

        <RatingsPanel faculty={faculty} />
      {earlierRating && <EarlierRatings rating={earlierRating} />}

        <BackgroundPanel summary={faculty.summary}>
          {hasBackgroundDetails(faculty.background) ? (
            <BackgroundDetails background={faculty.background} />
          ) : null}
        </BackgroundPanel>

        <Suspense fallback={<RemarkListSkeleton />}>
          <RemarkList
            facultyId={faculty.id}
            slug={faculty.slug}
            page={parsePage(firstParam(query.remarks))}
          />
        </Suspense>
      </div>

      <Suspense fallback={<SideColumnSkeleton />}>
        <MoreFromDepartment faculty={faculty} />
      </Suspense>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading this faculty&apos;s page
      </p>
      <div aria-hidden="true" className={COLUMNS}>
        <div className="space-y-4">
          <div className="panel h-64" />
          <div className="panel h-56" />
          <div className="panel h-32" />
        </div>
        <SideColumnSkeleton />
      </div>
    </>
  );
}

export default function FacultyProfilePage({ params, searchParams }: ProfileProps) {
  return (
    <div className="wrap py-6">
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
