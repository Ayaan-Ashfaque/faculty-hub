"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FacultySearchField } from "@/components/faculty/FacultySearchField";
import { CloseIcon } from "@/components/ui/icons";
import { MAX_PLACES, SERIES_CLASSES } from "./series";

export interface ChosenFaculty {
  place: number;
  slug: string;
  name: string;
}

function compareUrl(places: (string | null)[]): string {
  const value = places.map((slug) => slug ?? "").join(",").replace(/,+$/, "");
  return value ? `/compare?f=${value}` : "/compare";
}

/** The list of chosen faculty lives in the address, so a comparison can be shared. */
export function ComparePicker({ places, chosen }: { places: (string | null)[]; chosen: ChosenFaculty[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const firstEmpty = Array.from({ length: MAX_PLACES }, (_, place) => place).find(
    (place) => !places[place],
  );

  function add(slug: string) {
    if (firstEmpty === undefined) return;
    const next = Array.from({ length: MAX_PLACES }, (_, place) => places[place] ?? null);
    next[firstEmpty] = slug;
    setText("");
    router.push(compareUrl(next));
  }

  function remove(place: number) {
    router.push(compareUrl(places.map((slug, index) => (index === place ? null : slug))));
  }

  return (
    <div className="panel mt-4 p-4">
      {firstEmpty === undefined ? (
        <p className="text-sm text-ink-2">
          You can compare four at a time. Remove someone to add another.
        </p>
      ) : (
        <FacultySearchField
          id="compare-search"
          label="Add a faculty to compare"
          value={text}
          onChange={setText}
          onPick={(faculty) => add(faculty.slug)}
          placeholder="Search by name or department"
          excludeSlugs={chosen.map((faculty) => faculty.slug)}
        />
      )}

      {chosen.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Chosen faculty">
          {chosen.map((faculty) => (
            <li key={faculty.slug}>
              <button
                type="button"
                onClick={() => remove(faculty.place)}
                aria-label={`Remove ${faculty.name}`}
                className="inline-flex min-h-10 max-w-full items-center gap-2 rounded bg-surface-2 px-3 text-[13px] font-bold text-ink hover:bg-surface-3"
              >
                <span className={`size-3 shrink-0 rounded-sm ${SERIES_CLASSES[faculty.place]}`} />
                <span className="truncate">{faculty.name}</span>
                <CloseIcon width={14} height={14} className="shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
