import { daysBetween } from "./dates";
import { formatCount, formatDate, formatPct } from "./format";
import type { Reference, Timeline } from "./grant";
import type { PartialGrant } from "./partialGrant";

/**
 * Where the share count's price comes from, for the note under the share count: "fixed grant price
 * of 1 Jan 2027", "close of 30 Dec 2022" or "average 1 Dec 2022 to 30 Dec 2022", with " (estimate)"
 * when the price is not there yet on the view date.
 */
export function referenceSource(r: Reference): string {
  const source = r.fixed
    ? `fixed grant price of ${formatDate(r.toDate)}`
    : r.fromDate === r.toDate
      ? `close of ${formatDate(r.toDate)}`
      : `average ${formatDate(r.fromDate)} to ${formatDate(r.toDate)}`;
  return r.estimate ? `${source} (estimate)` : source;
}

/**
 * The line under the share count for a partial grant (D-025), or null for the full grant:
 * "40,0% of the full grant: 80,0% part time × 50,0% of the period worked". A factor of 1 is left out.
 */
export function partialLine(p: PartialGrant | null): string | null {
  if (!p) return null;
  const parts = [p.partTime < 1 ? `${formatPct(p.partTime)} part time` : "", p.worked < 1 ? `${formatPct(p.worked)} of the period worked` : ""].filter(Boolean);
  return `${formatPct(p.factor)} of the full grant${parts.length ? `: ${parts.join(" × ")}` : ""}`;
}

export interface SummaryWording {
  valueLabel: string;
  gainWord: string;
  /** The direction for the kit's trend mark. */
  trend: "up" | "down" | "flat";
  /** The kit's trend classes: direction and, for a gain or a loss, its colour (D-011). */
  trendClass: string;
  phaseLabel: string;
  phaseValue: string;
  phaseMeta: string;
  /** Before the grant: the vest date alone, for under the live countdown that replaces "in N days". */
  vestNote: string;
}

const TREND_CLASS = {
  up: "kit-trend kit-trend--up kit-trend--good",
  down: "kit-trend kit-trend--down kit-trend--bad",
  flat: "kit-trend kit-trend--flat",
} as const;

/** The colour of a change's text without the arrow, where the arrow has a cell of its own. */
const TREND_COLOR = { up: "kit-trend--good", down: "kit-trend--bad", flat: "kit-muted" } as const;

const trendOf = (change: number | null): keyof typeof TREND_CLASS =>
  change === null || change === 0 ? "flat" : change > 0 ? "up" : "down";

/** The kit's trend classes for a change in euros; null (no change known) reads as flat. */
export function trendClass(change: number | null): string {
  return TREND_CLASS[trendOf(change)];
}

/** The colour class for a change's text when the arrow is drawn apart (the milestones table). */
export function trendColorClass(change: number | null): string {
  return TREND_COLOR[trendOf(change)];
}

/** The words on the summary figures for each phase; the meaning never rests on colour. */
export function summaryWording(t: Timeline): SummaryWording {
  const gain = t.gainEur ?? 0;
  const trend = gain > 0 ? "up" : gain < 0 ? "down" : "flat";
  const gainWord = trend === "up" ? "(gain)" : trend === "down" ? "(loss)" : "";
  const common = { gainWord, trend, trendClass: trendClass(t.gainEur), vestNote: `vests ${formatDate(t.vestDate)}` } as const;
  switch (t.phase) {
    case "pending":
      return {
        ...common,
        valueLabel: "Estimated value at today's price",
        phaseLabel: "Grant starts",
        phaseValue: formatDate(t.grantDate),
        phaseMeta: `in ${formatCount(Math.max(0, daysBetween(t.asOf, t.grantDate)), "day")}; vests ${formatDate(t.vestDate)}`,
      };
    case "vesting":
      return {
        ...common,
        valueLabel: "Value now",
        phaseLabel: "Vests",
        phaseValue: formatDate(t.vestDate),
        phaseMeta: `${Math.round(t.progress * 100)}% of the period passed, ${formatCount(t.daysToVest, "day")} to go`,
      };
    case "vested":
      return {
        ...common,
        // The page ends at the vest date (D-026): the figures are the values on that day.
        valueLabel: "Value at vest",
        phaseLabel: "Vested",
        phaseValue: formatDate(t.vestDate),
        phaseMeta: "The shares are real shares now",
      };
  }
}
