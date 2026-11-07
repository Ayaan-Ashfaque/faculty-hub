import { SLOT_MATRIX, type SlotMatrix } from "@/data/slot-matrix";

export interface SlotPosition {
  dayIndex: number;
  periodIndex: number;
}

/** One subject a student has added to the FFCS maker. */
export interface FfcsEntry {
  id: string;
  subject: string;
  facultyName: string;
  venue: string;
  slots: string[];
}

export interface SlotClash {
  code: string;
  entry: FfcsEntry;
}

const cellId = ({ dayIndex, periodIndex }: SlotPosition) => `${dayIndex}:${periodIndex}`;

/** Maps every slot code to where it sits in the grid. */
export function buildSlotIndex(matrix: SlotMatrix = SLOT_MATRIX): Map<string, SlotPosition[]> {
  const index = new Map<string, SlotPosition[]>();
  matrix.cells.forEach((row, periodIndex) => {
    row.forEach((codes, dayIndex) => {
      for (const code of codes) {
        const positions = index.get(code) ?? [];
        positions.push({ dayIndex, periodIndex });
        index.set(code, positions);
      }
    });
  });
  return index;
}

const SLOT_INDEX = buildSlotIndex();

export const ALL_SLOT_CODES: readonly string[] = [...SLOT_INDEX.keys()];

export function isSlotCode(code: string): boolean {
  return SLOT_INDEX.has(code);
}

export function slotPositions(code: string): SlotPosition[] {
  return SLOT_INDEX.get(code) ?? [];
}

/** "Monday 08:30 to 10:00" for a slot code, or null when the code is unknown. */
export function describeSlot(code: string, matrix: SlotMatrix = SLOT_MATRIX): string | null {
  const [position] = slotPositions(code);
  if (!position) return null;
  const period = matrix.periods[position.periodIndex];
  return `${matrix.days[position.dayIndex]} ${period.start} to ${period.end}`;
}

/**
 * Reads what a student typed, such as "a11 + A12, a13", into slot codes.
 * Codes are upper-cased and duplicates removed. Anything that is not a slot code
 * comes back in `unknown` so the form can point it out.
 */
export function parseSlotInput(text: string): { codes: string[]; unknown: string[] } {
  const tokens = text
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean);
  const unique = [...new Set(tokens)];
  return {
    codes: unique.filter(isSlotCode),
    unknown: unique.filter((token) => !isSlotCode(token)),
  };
}

/**
 * Which existing subjects would clash with these slot codes. Clashes compare grid
 * positions, not codes, so two different codes at the same time are still a clash.
 */
export function findClashes(
  codes: readonly string[],
  entries: readonly FfcsEntry[],
  ignoreEntryId?: string,
): SlotClash[] {
  const wanted = new Map<string, string>();
  for (const code of codes) {
    for (const position of slotPositions(code)) wanted.set(cellId(position), code);
  }

  const clashes: SlotClash[] = [];
  for (const entry of entries) {
    if (entry.id === ignoreEntryId) continue;
    for (const taken of entry.slots) {
      for (const position of slotPositions(taken)) {
        const code = wanted.get(cellId(position));
        if (code) clashes.push({ code, entry });
      }
    }
  }
  return clashes;
}

/** The subject occupying each grid cell, keyed by day and period. */
export function occupiedCells(entries: readonly FfcsEntry[]): Map<string, FfcsEntry> {
  const occupied = new Map<string, FfcsEntry>();
  for (const entry of entries) {
    for (const code of entry.slots) {
      for (const position of slotPositions(code)) occupied.set(cellId(position), entry);
    }
  }
  return occupied;
}

export function cellKey(dayIndex: number, periodIndex: number): string {
  return cellId({ dayIndex, periodIndex });
}

export interface LunchWarning {
  day: string;
  before: string;
  after: string;
}

/**
 * Days where these codes, together with existing subjects, fill the periods on
 * both sides of lunch. Students can hold such pairs, but VTOP sometimes flags
 * them and there is no real break, so the maker warns without blocking.
 */
export function lunchWarnings(
  codes: readonly string[],
  entries: readonly FfcsEntry[],
  ignoreEntryId?: string,
  matrix: SlotMatrix = SLOT_MATRIX,
): LunchWarning[] {
  const wanted = new Set(codes.flatMap((code) => slotPositions(code).map(cellId)));
  const taken = new Set(
    entries
      .filter((entry) => entry.id !== ignoreEntryId)
      .flatMap((entry) => entry.slots.flatMap((code) => slotPositions(code).map(cellId))),
  );
  const beforePeriod = matrix.lunchAfterPeriod;
  const afterPeriod = beforePeriod + 1;

  return matrix.days.flatMap((day, dayIndex) => {
    const before = cellKey(dayIndex, beforePeriod);
    const after = cellKey(dayIndex, afterPeriod);
    const touched = wanted.has(before) || wanted.has(after);
    const bothFilled =
      (wanted.has(before) || taken.has(before)) && (wanted.has(after) || taken.has(after));
    if (!touched || !bothFilled) return [];

    return [
      {
        day,
        before: matrix.cells[beforePeriod][dayIndex][0],
        after: matrix.cells[afterPeriod][dayIndex][0],
      },
    ];
  });
}
