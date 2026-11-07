import type { FacultySummary } from "@/lib/types";
import { FacultyCard } from "./FacultyCard";

export function FacultyGrid({ faculty }: { faculty: FacultySummary[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {faculty.map((item) => (
        <FacultyCard key={item.id} faculty={item} />
      ))}
    </div>
  );
}

/** Placeholder tiles shown while a grid loads, so the page does not jump. */
export function FacultyGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true">
          <div className="aspect-video rounded bg-surface-2" />
          <div className="mt-2 h-4 w-3/4 rounded bg-surface-2" />
          <div className="mt-2 h-3 w-1/2 rounded bg-surface-2" />
        </div>
      ))}
    </div>
  );
}
