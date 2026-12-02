import { daysBetween } from "./dates";
import { formatCount, formatDate } from "./format";
import type { Timeline } from "./grant";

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
}

const TREND_CLASS = {
  up: "kit-trend kit-trend--up kit-trend--good",
  down: "kit-trend kit-trend--down kit-trend--bad",
  flat: "kit-trend kit-trend--flat",
} as const;

/** The kit's trend classes for a change in euros; null (no change known) reads as flat. */
export function trendClass(change: number | null): string {
  if (change === null || change === 0) return TREND_CLASS.flat;
  return change > 0 ? TREND_CLASS.up : TREND_CLASS.down;
}

/** The words on the summary figures for each phase; the meaning never rests on colour. */
export function summaryWording(t: Timeline): SummaryWording {
  const gain = t.gainEur ?? 0;
  const trend = gain > 0 ? "up" : gain < 0 ? "down" : "flat";
  const gainWord = trend === "up" ? "(gain)" : trend === "down" ? "(loss)" : "";
  const common = { gainWord, trend, trendClass: trendClass(t.gainEur) } as const;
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
        valueLabel: "Value now",
        phaseLabel: "Vested",
        phaseValue: formatDate(t.vestDate),
        phaseMeta: "The shares are real shares now",
      };
  }
}
