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

/** Free space above and below the values, as a share of the axis height (the kit's `data.room`). */
export interface AxisRoom {
  top: number;
  bottom: number;
}

/** The free space on the side where the line goes farthest from the granted value (D-027, operator 2026-12-02). */
export const DEEP_ROOM = 0.238;
/** The free space on the other side: the kit's default, 8 % of the value range (0.08 / 1.16). */
export const NEAR_ROOM = 0.08 / 1.16;

/**
 * The room for the value axis: 23.8 % of the plot free on the side where the line goes farthest
 * from the granted value (the top for a gain, the bottom for a loss), the kit's default on the other.
 */
export function axisRoom(values: readonly (number | null)[], granted: number): AxisRoom {
  let above = 0;
  let below = 0;
  for (const v of values) {
    if (v === null) continue;
    above = Math.max(above, v - granted);
    below = Math.max(below, granted - v);
  }
  return below > above ? { top: NEAR_ROOM, bottom: DEEP_ROOM } : { top: DEEP_ROOM, bottom: NEAR_ROOM };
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
