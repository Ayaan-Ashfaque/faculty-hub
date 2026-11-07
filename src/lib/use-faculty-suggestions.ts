"use client";

import { useEffect, useState } from "react";
import type { Band } from "./types";

export interface FacultySuggestion {
  slug: string;
  name: string;
  department: string;
  ratingCount: number;
  avgOverall: number | null;
  fromEarlier?: boolean;
  classAverage: Band | null;
}

const MIN_QUERY_LENGTH = 2;
const DELAY_MS = 250;

/** Faculty matching what is being typed. Failures show as no suggestions. */
export function useFacultySuggestions(query: string): FacultySuggestion[] {
  const [result, setResult] = useState<{ query: string; items: FacultySuggestion[] }>({
    query: "",
    items: [],
  });
  const trimmed = query.trim();
  const searchable = trimmed.length >= MIN_QUERY_LENGTH;

  useEffect(() => {
    if (!searchable) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/faculty/suggest?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        setResult({ query: trimmed, items: (await response.json()) as FacultySuggestion[] });
      } catch {
        // A cancelled or failed lookup only means no suggestions this time.
      }
    }, DELAY_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchable, trimmed]);

  return searchable && result.query === trimmed ? result.items : [];
}
