/**
 * THE SLOT MATRIX, as supplied by the site owner. To update it, edit `periods`
 * and `cells` below. The slot page, the downloads and the FFCS maker all read
 * from this file, so nothing else needs changing.
 *
 * Each cell is a list because one time can hold more than one code, for example
 * a theory code and a lab code that share the same period.
 */
export interface SlotPeriod {
  start: string;
  end: string;
}

export interface SlotMatrix {
  days: readonly string[];
  periods: readonly SlotPeriod[];
  /** cells[period][day] */
  cells: ReadonlyArray<ReadonlyArray<readonly string[]>>;
  /** The lunch break is drawn after this period (counting from 0). */
  lunchAfterPeriod: number;
}

export const SLOT_MATRIX: SlotMatrix = {
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  periods: [
    { start: "08:30", end: "10:00" },
    { start: "10:05", end: "11:35" },
    { start: "11:40", end: "13:10" },
    { start: "13:15", end: "14:45" },
    { start: "14:50", end: "16:20" },
    { start: "16:25", end: "17:55" },
    { start: "18:00", end: "19:30" },
  ],
  cells: [
    [["A11"], ["D11"], ["A12"], ["D12"], ["A13"], ["D13"]],
    [["B11"], ["E11"], ["B12"], ["E12"], ["B13"], ["E13"]],
    [["C11"], ["F11"], ["C12"], ["F12"], ["C13"], ["F13"]],
    [["A21"], ["D21"], ["A22"], ["D22"], ["A23"], ["D23"]],
    [["A14"], ["E14"], ["B14"], ["F14"], ["C14"], ["D14"]],
    [["B21"], ["E21"], ["B22"], ["E22"], ["B23"], ["D24"]],
    [["C21"], ["F21"], ["A24"], ["F22"], ["B24"], ["E23"]],
  ],
  lunchAfterPeriod: 2,
};
