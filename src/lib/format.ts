/** "Dr. Priya K. Sharma" becomes "PS". Titles are skipped. */
export function initials(name: string): string {
  const words = name
    .replace(/^\s*((dr|prof|professor|mr|mrs|ms|shri|smt)\.?\s+)+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}

/** A stable colour angle for a name, so each tile looks different but never changes. */
export function hueFromText(text: string): number {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 360;
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** "6 Nov 2026" */
export function formatDate(iso: string): string {
  return DATE_FORMAT.format(new Date(iso));
}

const COUNT_FORMAT = new Intl.NumberFormat("en-IN");

export function formatCount(value: number): string {
  return COUNT_FORMAT.format(value);
}

/** "1 rating" or "12 ratings" */
export function ratingsLabel(count: number): string {
  return `${formatCount(count)} ${count === 1 ? "rating" : "ratings"}`;
}
