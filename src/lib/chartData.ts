import { addDays } from "./dates";
import { formatDate } from "./format";
import { pointTotal, type Timeline } from "./grant";

export interface ValueChartData {
  /** One label per trading day ("2 Jan 2023"). */
  labels: string[];
  /** Grant value per day; null for the days still ahead of the vest date. */
  values: (number | null)[];
  /** Index of each quarterly close: the last trading day of a quarter that has a later close. */
  quarterCloses: number[];
}

/** "2023-03-31" → a number that is the same for every day in one calendar quarter. */
function quarterOf(iso: string): number {
  return Number(iso.slice(0, 4)) * 4 + Math.floor((Number(iso.slice(5, 7)) - 1) / 3);
}

/** Indexes of the last date of each quarter; a quarter counts as closed only when a later date follows. */
export function quarterCloseIndexes(dates: string[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < dates.length - 1; i++) {
    if (quarterOf(dates[i]!) !== quarterOf(dates[i + 1]!)) out.push(i);
  }
  return out;
}

/**
 * The value line for the shared kit's line chart. While vesting, the axis runs on to the vest date
 * with empty weekdays, so the remaining period shows as room on the right.
 */
export function valueChartData(t: Timeline, includeDividends: boolean): ValueChartData {
  const labels = t.points.map((p) => formatDate(p.date));
  const values: (number | null)[] = t.points.map((p) => pointTotal(p, includeDividends));
  const last = t.points[t.points.length - 1];
  if (t.phase === "vesting" && last) {
    for (let d = addDays(last.date, 1); d < t.vestDate; d = addDays(d, 1)) {
      const day = new Date(`${d}T00:00:00Z`).getUTCDay();
      if (day === 0 || day === 6) continue;
      labels.push(formatDate(d));
      values.push(null);
    }
  }
  return { labels, values, quarterCloses: quarterCloseIndexes(t.points.map((p) => p.date)) };
}
