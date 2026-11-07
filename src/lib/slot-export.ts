import { SLOT_MATRIX } from "@/data/slot-matrix";
import { cellKey, occupiedCells, type FfcsEntry } from "./slots";

/** Browser only. Draws the timetable for printing, so it ignores the site theme. */

const PALETTE = {
  page: "#ffffff",
  ink: "#111111",
  muted: "#555555",
  line: "#bdbdbd",
  header: "#ededed",
  filled: "#ffe2b8",
  lunch: "#f6f6f6",
};

const MARGIN = 32;
const TITLE_HEIGHT = 52;
const HEADER_HEIGHT = 40;
const DAY_WIDTH = 72;
const PERIOD_WIDTH = 158;
const LUNCH_WIDTH = 60;
const EMPTY_ROW_HEIGHT = 56;
const FILLED_ROW_HEIGHT = 112;
const SCALE = 2;

function font(size: number, bold = false): string {
  return `${bold ? "bold " : ""}${size}px Arial, Helvetica, sans-serif`;
}

/** Splits text into lines that fit, ending with an ellipsis if it runs out of room. */
function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  let current = "";

  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (context.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines.map((line) => fitLine(context, line, maxWidth));

  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = fitLine(context, `${kept[maxLines - 1]}...`, maxWidth);
  return kept.map((line) => fitLine(context, line, maxWidth));
}

function fitLine(context: CanvasRenderingContext2D, line: string, maxWidth: number): string {
  if (context.measureText(line).width <= maxWidth) return line;
  let shortened = line;
  while (shortened.length > 1 && context.measureText(`${shortened}...`).width > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}...`;
}

function drawBox(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
) {
  context.fillStyle = fill;
  context.fillRect(x, y, width, height);
  context.strokeStyle = PALETTE.line;
  context.lineWidth = 1;
  context.strokeRect(x, y, width, height);
}

function drawCentred(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  style: string,
  colour = PALETTE.ink,
) {
  context.font = style;
  context.fillStyle = colour;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(fitLine(context, text, width - 8), x + width / 2, y + height / 2);
}

function drawFilledCell(
  context: CanvasRenderingContext2D,
  entry: FfcsEntry,
  code: string,
  x: number,
  y: number,
  width: number,
) {
  const textWidth = width - 12;
  context.textAlign = "left";
  context.textBaseline = "top";
  let cursor = y + 6;

  const write = (text: string, style: string, colour: string, lineHeight: number, maxLines: number) => {
    context.font = style;
    context.fillStyle = colour;
    for (const line of wrapText(context, text, textWidth, maxLines)) {
      context.fillText(line, x + 6, cursor);
      cursor += lineHeight;
    }
  };

  write(code, font(12, true), PALETTE.muted, 15, 1);
  write(entry.subject, font(13, true), PALETTE.ink, 16, 2);
  write(entry.facultyName, font(12), PALETTE.ink, 15, 2);
  write(entry.venue, font(12), PALETTE.muted, 15, 1);
}

function renderTimetable(title: string, entries: readonly FfcsEntry[]): HTMLCanvasElement {
  const { days, periods, cells, lunchAfterPeriod } = SLOT_MATRIX;
  const occupied = occupiedCells(entries);
  const rowHeight = entries.length > 0 ? FILLED_ROW_HEIGHT : EMPTY_ROW_HEIGHT;
  const tableWidth = DAY_WIDTH + periods.length * PERIOD_WIDTH + LUNCH_WIDTH;
  const tableHeight = HEADER_HEIGHT + days.length * rowHeight;

  const canvas = document.createElement("canvas");
  canvas.width = (tableWidth + MARGIN * 2) * SCALE;
  canvas.height = (tableHeight + TITLE_HEIGHT + MARGIN * 2) * SCALE;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not draw the timetable.");
  context.scale(SCALE, SCALE);

  context.fillStyle = PALETTE.page;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.font = font(24, true);
  context.fillStyle = PALETTE.ink;
  context.textAlign = "left";
  context.textBaseline = "top";
  context.fillText(title, MARGIN, MARGIN);

  const top = MARGIN + TITLE_HEIGHT;
  let x = MARGIN;

  drawBox(context, x, top, DAY_WIDTH, HEADER_HEIGHT, PALETTE.header);
  drawCentred(context, "Day", x, top, DAY_WIDTH, HEADER_HEIGHT, font(13, true));
  x += DAY_WIDTH;

  periods.forEach((period, periodIndex) => {
    drawBox(context, x, top, PERIOD_WIDTH, HEADER_HEIGHT, PALETTE.header);
    drawCentred(context, `${period.start}-${period.end}`, x, top, PERIOD_WIDTH, HEADER_HEIGHT, font(13, true));
    x += PERIOD_WIDTH;

    if (periodIndex === lunchAfterPeriod) {
      drawBox(context, x, top, LUNCH_WIDTH, HEADER_HEIGHT, PALETTE.header);
      drawCentred(context, "Lunch", x, top, LUNCH_WIDTH, HEADER_HEIGHT, font(13, true));
      x += LUNCH_WIDTH;
    }
  });

  days.forEach((day, dayIndex) => {
    const y = top + HEADER_HEIGHT + dayIndex * rowHeight;
    let cellX = MARGIN;

    drawBox(context, cellX, y, DAY_WIDTH, rowHeight, PALETTE.header);
    drawCentred(context, day.slice(0, 3), cellX, y, DAY_WIDTH, rowHeight, font(13, true));
    cellX += DAY_WIDTH;

    periods.forEach((_, periodIndex) => {
      const code = cells[periodIndex][dayIndex].join(" / ");
      const entry = occupied.get(cellKey(dayIndex, periodIndex));

      drawBox(context, cellX, y, PERIOD_WIDTH, rowHeight, entry ? PALETTE.filled : PALETTE.page);
      if (entry) drawFilledCell(context, entry, code, cellX, y, PERIOD_WIDTH);
      else drawCentred(context, code, cellX, y, PERIOD_WIDTH, rowHeight, font(14, true));
      cellX += PERIOD_WIDTH;

      if (periodIndex === lunchAfterPeriod) {
        drawBox(context, cellX, y, LUNCH_WIDTH, rowHeight, PALETTE.lunch);
        cellX += LUNCH_WIDTH;
      }
    });
  });

  return canvas;
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export interface TimetableExport {
  title: string;
  fileName: string;
  entries?: readonly FfcsEntry[];
}

export async function downloadPng({ title, fileName, entries = [] }: TimetableExport) {
  const canvas = renderTimetable(title, entries);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("This browser could not create the image.");
  saveBlob(blob, `${fileName}.png`);
}

export async function downloadPdf({ title, fileName, entries = [] }: TimetableExport) {
  const { jsPDF } = await import("jspdf");
  const canvas = renderTimetable(title, entries);

  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const ratio = Math.min(
    (pageWidth - margin * 2) / canvas.width,
    (pageHeight - margin * 2) / canvas.height,
  );
  const width = canvas.width * ratio;
  const height = canvas.height * ratio;

  pdf.addImage(canvas.toDataURL("image/png"), "PNG", (pageWidth - width) / 2, margin, width, height);
  saveBlob(pdf.output("blob"), `${fileName}.pdf`);
}
