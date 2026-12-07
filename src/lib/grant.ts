import type { GrantConfig } from "./config";
import { addDays, addYears, daysBetween } from "./dates";
import { formatCount } from "./format";
import { grantFactor, partialGrant, type PartialGrant } from "./partialGrant";
import { priceOnOrBefore, type PricePoint, type PriceSeries } from "./prices";

export type Phase = "pending" | "vesting" | "vested";

export interface Reference {
  /** Price per share used for the share count. */
  price: number;
  /** First and last trading day the price comes from. */
  fromDate: string;
  toDate: string;
  /**
   * True when the rule's price does not exist yet on the view date, so the latest close stands in,
   * or when the prices were downloaded before the grant date and can miss its last closes.
   */
  estimate: boolean;
  /** True when the price is the fixed price of the real grant, not one read from the price history. */
  fixed?: boolean;
}

export interface TimelinePoint {
  date: string;
  close: number;
  /** Shares × close. */
  value: number;
  /** Dividends per share paid since the grant date, × shares. */
  dividends: number;
}

export interface Milestone {
  label: string;
  /** The calendar date of the milestone. */
  date: string;
  /** The trading day whose close is used; null when there is no close yet. */
  point: TimelinePoint | null;
}

export interface Timeline {
  asOf: string;
  phase: Phase;
  grantDate: string;
  vestDate: string;
  reference: Reference | null;
  /** The partial grant in use (D-025), or null for the full grant. */
  partial: PartialGrant | null;
  shares: number;
  /**
   * What the shares were worth at the reference price: the base for gain and loss. With whole
   * shares it is below the grant amount, as the rest of the amount buys no share.
   */
  grantedValue: number;
  /** Trading days from the grant date to the view date (or the vest date, then on to the view date). */
  points: TimelinePoint[];
  latest: TimelinePoint | null;
  /** Latest value, plus dividends when the config includes them. */
  total: number | null;
  gainEur: number | null;
  gainPct: number | null;
  /** 0–1 share of the vesting period that has passed. */
  progress: number;
  daysToVest: number;
  high: TimelinePoint | null;
  low: TimelinePoint | null;
  milestones: Milestone[];
}

export function vestDate(config: Pick<GrantConfig, "grantDate" | "vestYears">): string {
  return addYears(config.grantDate, config.vestYears);
}

/** Calendar days of price history the reference price can need before the grant date. */
export function lookbackDays(config: Pick<GrantConfig, "averageDays">): number {
  return Math.ceil(config.averageDays * 1.6) + 14;
}

/**
 * The dates of price history the tracker needs: enough before the grant date for the reference
 * price, and the days before the view date for an estimate while the grant is still ahead.
 */
export function priceWindow(config: GrantConfig, today: string, fixedPrice: number | null = null): { from: string; to: string } {
  // A fixed price needs no history before the grant date.
  const fromGrant = addDays(config.grantDate, fixedPrice ? 0 : -lookbackDays(config));
  const fromView = addDays(config.asOf || today, -14);
  return { from: fromGrant < fromView ? fromGrant : fromView, to: addDays(today, 1) };
}

/**
 * Whether the closes before the grant date are all known. Before the grant date the last close can
 * still change. Prices downloaded before the grant date can miss the last closes before it (a
 * SharePoint page saved in December, viewed in January), so they stay unsure until a download after it.
 */
function beforeGrantIsFinal(grantDate: string, asOf: string, fetchedAt: string): boolean {
  return asOf >= grantDate && fetchedAt.slice(0, 10) >= grantDate;
}

/**
 * Price per share by the config's rule, using only closes on or before `asOf`. `fetchedAt` is when
 * the prices were downloaded (or saved into the SharePoint page).
 */
export function referencePrice(config: GrantConfig, prices: readonly PricePoint[], asOf: string, fetchedAt: string): Reference | null {
  const known = prices.filter((p) => p.date <= asOf);
  if (known.length === 0) return null;
  const latest = known[known.length - 1]!;
  const fallback: Reference = { price: latest.close, fromDate: latest.date, toDate: latest.date, estimate: true };

  if (config.referencePrice === "close-on-or-after") {
    const p = known.find((k) => k.date >= config.grantDate);
    return p ? { price: p.close, fromDate: p.date, toDate: p.date, estimate: false } : fallback;
  }

  const before = known.filter((k) => k.date < config.grantDate);
  const final = beforeGrantIsFinal(config.grantDate, asOf, fetchedAt);
  if (config.referencePrice === "close-before") {
    const p = before[before.length - 1];
    return p ? { price: p.close, fromDate: p.date, toDate: p.date, estimate: !final } : fallback;
  }

  const window = before.slice(-config.averageDays);
  if (window.length === 0) return fallback;
  const average = window.reduce((sum, p) => sum + p.close, 0) / window.length;
  return {
    price: average,
    fromDate: window[0]!.date,
    toDate: window[window.length - 1]!.date,
    estimate: !final || window.length < config.averageDays,
  };
}

/**
 * The granted share count: the count itself for a grant given in shares (D-023), else the value
 * converted at the reference price (0 while that price is not known). `factor` is the partial
 * grant (D-025): it scales the count or the value before the conversion.
 */
export function grantedShares(config: GrantConfig, reference: Reference | null, factor = 1): number {
  if (config.grantBy === "shares") return config.shareCount * factor;
  return reference ? shareCount(config.amountEur * factor, reference.price, config.rounding) : 0;
}

export function shareCount(amountEur: number, price: number, rounding: GrantConfig["rounding"]): number {
  if (!(price > 0)) return 0;
  const exact = amountEur / price;
  // The small epsilon keeps 20000 / 500 at 40 when floating point gives 39.999999.
  return rounding === "floor" ? Math.floor(exact + 1e-9) : exact;
}

function pointAt(points: readonly TimelinePoint[], date: string): TimelinePoint | null {
  let found: TimelinePoint | null = null;
  for (const p of points) {
    if (p.date > date) break;
    found = p;
  }
  return found;
}

function phaseOn(asOf: string, grantDate: string, vest: string): Phase {
  if (asOf < grantDate) return "pending";
  return asOf < vest ? "vesting" : "vested";
}

/**
 * The last day of the timeline. The tracker follows the virtual grant from the grant date to the
 * vest date; after it the shares are real shares, so values and dividends stop there (D-026). The
 * last value is then the last close before the vest date, the same close as the Vest milestone's.
 */
function timelineEnd(asOf: string, vest: string): string {
  return asOf < vest ? asOf : addDays(vest, -1);
}

/** Value per trading day from the grant date to the view date or the vest date, with dividends paid during vesting. */
function timelinePoints(config: GrantConfig, series: PriceSeries | null, asOf: string, vest: string, shares: number): TimelinePoint[] {
  const end = timelineEnd(asOf, vest);
  const dividends = (series?.dividends ?? []).filter((d) => d.date >= config.grantDate && d.date <= vest);
  const points: TimelinePoint[] = [];
  let perShare = 0;
  let di = 0;
  for (const p of series?.prices ?? []) {
    if (p.date < config.grantDate || p.date > end) continue;
    while (di < dividends.length && dividends[di]!.date <= p.date) perShare += dividends[di++]!.amount;
    points.push({ date: p.date, close: p.close, value: shares * p.close, dividends: shares * perShare });
  }
  return points;
}

function extremes(points: readonly TimelinePoint[], includeDividends: boolean) {
  let high: TimelinePoint | null = null;
  let low: TimelinePoint | null = null;
  for (const p of points) {
    const v = pointTotal(p, includeDividends);
    if (!high || v > pointTotal(high, includeDividends)) high = p;
    if (!low || v < pointTotal(low, includeDividends)) low = p;
  }
  return { high, low };
}

function milestonesOf(config: GrantConfig, points: readonly TimelinePoint[], asOf: string): Milestone[] {
  const milestones: Milestone[] = [{ label: "Grant", date: config.grantDate, point: points[0] ?? null }];
  for (let y = 1; y <= config.vestYears; y++) {
    const date = addYears(config.grantDate, y);
    // The values and their changes count from the grant, not from the year before or from 1 January
    // (operator, 2026-12-02: "Year 1" read as year to date or year on year), so the label says so.
    const label = y === config.vestYears ? "Vest" : `${formatCount(y, "year")} since grant`;
    // The value on an anniversary is the last close before it (the day itself may be a holiday).
    const point = date <= asOf ? (pointAt(points, addDays(date, -1)) ?? pointAt(points, date)) : null;
    milestones.push({ label, date, point });
  }
  return milestones;
}

/** The latest point; before the grant date, what the shares would be worth at the latest close. */
function latestPoint(points: readonly TimelinePoint[], prices: readonly PricePoint[], asOf: string, shares: number): TimelinePoint | null {
  const last = points[points.length - 1];
  if (last) return last;
  const close = priceOnOrBefore(prices, asOf);
  return close && shares > 0 ? { date: close.date, close: close.close, value: shares * close.close, dividends: 0 } : null;
}

/** Change from the granted value, in euros and as a fraction (D-003). */
function gain(total: number | null, grantedValue: number): { gainEur: number | null; gainPct: number | null } {
  if (total === null || grantedValue <= 0) return { gainEur: null, gainPct: null };
  return { gainEur: total - grantedValue, gainPct: (total - grantedValue) / grantedValue };
}

/** The fixed price as a final reference, dated on the grant date. */
function fixedReference(config: GrantConfig, price: number): Reference {
  return { price, fromDate: config.grantDate, toDate: config.grantDate, estimate: false, fixed: true };
}

/** The fixed price when set, else the price rule's reference from the price series. */
function referenceFor(config: GrantConfig, series: PriceSeries | null, asOf: string, fixedPrice: number | null): Reference | null {
  if (fixedPrice) return fixedReference(config, fixedPrice);
  return series ? referencePrice(config, series.prices, asOf, series.fetchedAt) : null;
}

/**
 * The whole timeline on the view date. `fixedPrice` (the real grant's known price, see
 * config.fixedPriceFor) replaces the price rule when set.
 */
export function buildTimeline(config: GrantConfig, series: PriceSeries | null, today: string, fixedPrice: number | null = null): Timeline {
  const asOf = config.asOf || today;
  const vest = vestDate(config);
  const phase = phaseOn(asOf, config.grantDate, vest);
  const prices = series?.prices ?? [];
  const reference = referenceFor(config, series, asOf, fixedPrice);
  const partial = partialGrant(config, vest);
  const shares = grantedShares(config, reference, grantFactor(partial));
  const points = phase === "pending" ? [] : timelinePoints(config, series, asOf, vest, shares);
  const latest = latestPoint(points, prices, asOf, shares);
  const total = latest ? pointTotal(latest, config.includeDividends) : null;
  const grantedValue = reference ? shares * reference.price : 0;
  const elapsed = daysBetween(config.grantDate, asOf) / daysBetween(config.grantDate, vest);

  return {
    asOf,
    phase,
    grantDate: config.grantDate,
    vestDate: vest,
    reference,
    partial,
    shares,
    points,
    latest,
    total,
    grantedValue,
    ...gain(total, grantedValue),
    progress: Math.min(1, Math.max(0, elapsed)),
    daysToVest: Math.max(0, daysBetween(asOf, vest)),
    ...extremes(points, config.includeDividends),
    milestones: milestonesOf(config, points, asOf),
  };
}

/** The value of a point as the timeline counts it (with or without dividends). */
export function pointTotal(point: TimelinePoint, includeDividends: boolean): number {
  return point.value + (includeDividends ? point.dividends : 0);
}
