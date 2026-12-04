import { formatDate, formatMoney, formatMoneySigned, formatPctSigned } from "./format";
import { pointTotal, type Timeline, type TimelinePoint } from "./grant";

/**
 * "Share price", not "Close": the Grant row shows the reference price, which can be an average or
 * the real grant's fixed price (operator, 2026-12-02).
 */
export const MILESTONE_HEADERS = ["Milestone", "Date", "Share price", "Value", "Change vs granted value"];

export interface MilestoneRow {
  key: string;
  /** The trading day whose close is used, else the milestone's calendar date. */
  date: string;
  /** Value minus the granted value; null when there is no value yet or no granted value. */
  change: number | null;
  /**
   * The texts of the cells: milestone, date, close, value, then the change in money and in percent
   * (2 cells under the last header, after the trend arrow's cell).
   */
  cells: string[];
}

interface RowSource {
  key: string;
  label: string;
  date: string;
  point: TimelinePoint | null;
}

/**
 * Grant, anniversaries and vest, then the highest, the lowest and, while vesting, the latest value.
 * Once vested the Vest row is the last value (D-026), so there is no Latest row.
 */
function rowSources(t: Timeline): RowSource[] {
  return [
    ...t.milestones.map((m) => ({ key: m.label, label: m.label, date: m.date, point: m.point })),
    ...(t.high ? [{ key: "high", label: "Highest", date: t.high.date, point: t.high }] : []),
    ...(t.low ? [{ key: "low", label: "Lowest", date: t.low.date, point: t.low }] : []),
    ...(t.latest && t.phase === "vesting" ? [{ key: "now", label: "Latest", date: t.latest.date, point: t.latest }] : []),
  ];
}

/** The change from the granted value; none without a value or without a granted value. */
function changeFrom(total: number | null, base: number): number | null {
  return total === null || base <= 0 ? null : total - base;
}

/** The text of a cell with nothing to show yet: a price or a change before its day. */
export const NO_VALUE = "—";

/** The change in money (NO_VALUE when none) and in percent (empty when none). */
function changeCells(change: number | null, base: number, currency: string): [string, string] {
  return change === null ? [NO_VALUE, ""] : [formatMoneySigned(change, currency), formatPctSigned(change / base)];
}

function rowOf(r: RowSource, base: number, includeDividends: boolean, currency: string): MilestoneRow {
  const total = r.point ? pointTotal(r.point, includeDividends) : null;
  const change = changeFrom(total, base);
  const date = r.point?.date ?? r.date;
  return {
    key: r.key,
    date,
    change,
    cells: [
      r.label,
      formatDate(date),
      r.point ? formatMoney(r.point.close, currency) : NO_VALUE,
      total === null ? "Not yet" : formatMoney(total, currency, true),
      ...changeCells(change, base, currency),
    ],
  };
}

/**
 * design: the Grant row is the baseline the changes are measured from (operator, 2026-12-02): the
 * reference price, the granted value and a change of 0, not the first trading day's close.
 */
function baselineRow(t: Timeline, price: number, currency: string): MilestoneRow {
  return {
    key: "Grant",
    date: t.grantDate,
    change: 0,
    cells: ["Grant", formatDate(t.grantDate), formatMoney(price, currency), formatMoney(t.grantedValue, currency, true), ...changeCells(0, t.grantedValue, currency)],
  };
}

/** The rows of the milestones table: each value and its change from the granted value (D-003). */
export function milestoneRows(t: Timeline, includeDividends: boolean, currency: string): MilestoneRow[] {
  const rows = rowSources(t).map((r) => rowOf(r, t.grantedValue, includeDividends, currency));
  if (t.reference && t.grantedValue > 0) rows[0] = baselineRow(t, t.reference.price, currency);
  return rows;
}
