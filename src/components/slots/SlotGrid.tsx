import { Fragment, type ReactNode } from "react";
import { SLOT_MATRIX } from "@/data/slot-matrix";

export interface GridCell {
  code: string;
  dayIndex: number;
  periodIndex: number;
}

const HEADER_CELL = "border border-line bg-surface-2 px-2 py-2 text-[13px] font-bold text-ink";

/** The timetable layout. `renderCell` decides what goes inside each slot. */
export function SlotGrid({ renderCell }: { renderCell: (cell: GridCell) => ReactNode }) {
  const { days, periods, cells, lunchAfterPeriod } = SLOT_MATRIX;

  return (
    <div className="scroll-x rounded bg-surface">
      <table className="w-full min-w-[900px] table-fixed border-collapse text-sm">
        <caption className="sr-only">Slot matrix, by day and class time</caption>
        <thead>
          <tr>
            <th scope="col" className={`${HEADER_CELL} w-16`}>
              Day
            </th>
            {periods.map((period, periodIndex) => (
              <Fragment key={period.start}>
                <th scope="col" className={HEADER_CELL}>
                  {period.start}-{period.end}
                </th>
                {periodIndex === lunchAfterPeriod && (
                  <th scope="col" className={`${HEADER_CELL} w-16`}>
                    Lunch
                  </th>
                )}
              </Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((day, dayIndex) => (
            <tr key={day}>
              <th scope="row" className={`${HEADER_CELL} text-accent-ink`}>
                <abbr title={day} className="no-underline">
                  {day.slice(0, 3).toUpperCase()}
                </abbr>
              </th>
              {periods.map((period, periodIndex) => (
                <Fragment key={period.start}>
                  <td className="h-14 border border-line p-0 text-center">
                    {renderCell({
                      code: cells[periodIndex][dayIndex].join(" / "),
                      dayIndex,
                      periodIndex,
                    })}
                  </td>
                  {periodIndex === lunchAfterPeriod && (
                    <td className="border border-line bg-surface-2 text-center text-xs italic text-ink-3">
                      Lunch
                    </td>
                  )}
                </Fragment>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
