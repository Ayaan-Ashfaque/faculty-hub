import { isSlotCode, type FfcsEntry } from "@/lib/slots";

/**
 * The practice timetable, kept in this browser only. If saving is blocked, it
 * still works for the current visit.
 */
const STORAGE_KEY = "ffcs-entries-v1";
const NO_ENTRIES: FfcsEntry[] = [];

const listeners = new Set<() => void>();
let storageBlocked = false;
let memory: string | null = null;
let parsedFrom: string | null = null;
let parsed: FfcsEntry[] = NO_ENTRIES;

function readRaw(): string | null {
  if (storageBlocked) return memory;
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    storageBlocked = true;
    return memory;
  }
}

/** Saved data can be old or edited by hand, so nothing in it is trusted. */
function parseEntries(raw: string | null): FfcsEntry[] {
  if (!raw) return NO_ENTRIES;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return NO_ENTRIES;

    return value.flatMap((item: Partial<FfcsEntry> | null) => {
      if (
        typeof item?.id !== "string" ||
        typeof item.subject !== "string" ||
        typeof item.facultyName !== "string" ||
        typeof item.venue !== "string" ||
        !Array.isArray(item.slots)
      ) {
        return [];
      }
      const slots = item.slots.filter((code) => typeof code === "string" && isSlotCode(code));
      return slots.length > 0
        ? [{ id: item.id, subject: item.subject, facultyName: item.facultyName, venue: item.venue, slots }]
        : [];
    });
  } catch {
    return NO_ENTRIES;
  }
}

export function getEntries(): FfcsEntry[] {
  const raw = readRaw();
  if (raw !== parsedFrom) {
    parsedFrom = raw;
    parsed = parseEntries(raw);
  }
  return parsed;
}

export function getNoEntries(): FfcsEntry[] {
  return NO_ENTRIES;
}

export function saveEntries(entries: FfcsEntry[]) {
  memory = JSON.stringify(entries);
  try {
    localStorage.setItem(STORAGE_KEY, memory);
  } catch {
    storageBlocked = true;
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToEntries(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
