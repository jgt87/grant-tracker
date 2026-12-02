import { toUnixSeconds } from "./dates";
import { formatCount } from "./format";

export interface PricePoint {
  /** Trading day in the exchange's time zone. */
  date: string;
  /** Closing price in the series currency. */
  close: number;
}

export interface Dividend {
  /** Ex-dividend date. */
  date: string;
  /** Cash amount per share. */
  amount: number;
}

export interface PriceSeries {
  symbol: string;
  /** ISO code of the prices (a minor unit such as GBp is turned into its main unit on read). */
  currency: string;
  /** The company or fund name the source gives, e.g. "ASML Holding N.V."; absent in older caches. */
  name?: string;
  /** The exchange the source names, e.g. "Amsterdam"; absent in older caches. */
  exchange?: string;
  /** Read format: 2 has the name and the exchange, and minor-unit prices in the main unit. */
  codec?: number;
  prices: PricePoint[];
  dividends: Dividend[];
  /** First date the request asked for, so a cache knows what it covers. */
  from: string;
  /** ISO timestamp of the download. */
  fetchedAt: string;
}

/** Path to the price source. The dev and preview servers forward /yahoo to the chart API. */
export function chartUrl(symbol: string, from: string, to: string): string {
  const params = new URLSearchParams({
    period1: String(toUnixSeconds(from)),
    period2: String(toUnixSeconds(to)),
    interval: "1d",
    events: "div",
  });
  return `/yahoo/v8/finance/chart/${encodeURIComponent(symbol)}?${params.toString()}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Exchange-local date of a Unix timestamp, from the offset the source reports. */
function exchangeDate(seconds: number, gmtOffset: number): string {
  return new Date((seconds + gmtOffset) * 1000).toISOString().slice(0, 10);
}

/**
 * Reads a chart API answer. Keeps one close per trading day (the last one, as the source
 * repeats the running day), drops empty closes, and sorts by date.
 */
export function parseChart(json: unknown, from: string, fetchedAt: string): PriceSeries {
  const result = chartResult(json);
  const meta = result.meta as Record<string, unknown>;
  const gmtOffset = typeof meta.gmtoffset === "number" ? meta.gmtoffset : 0;
  const raw = typeof meta.currency === "string" ? meta.currency : "";
  const minor = MINOR_UNITS[raw];
  const scale = (n: number) => (minor ? n / 100 : n);
  const name = label(meta.longName) || label(meta.shortName);
  const exchange = label(meta.fullExchangeName) || label(meta.exchangeName);
  return {
    symbol: typeof meta.symbol === "string" ? meta.symbol : "",
    currency: minor ?? raw.toUpperCase(),
    ...(name ? { name } : {}),
    ...(exchange ? { exchange } : {}),
    codec: SERIES_CODEC,
    prices: readCloses(result, gmtOffset).map((p) => ({ ...p, close: scale(p.close) })),
    dividends: readDividends(result, gmtOffset).map((d) => ({ ...d, amount: scale(d.amount) })),
    from,
    fetchedAt,
  };
}

/** The read format of a series from parseChart; a cached series of an older format is downloaded again. */
export const SERIES_CODEC = 2;

/** Currencies the source quotes in hundredths (pence, cents, agorot), and their main unit. */
const MINOR_UNITS: Record<string, string> = { GBp: "GBP", GBX: "GBP", ZAc: "ZAR", ILA: "ILS" };

/** A display text from the source: printable, single spaces, at most 80 characters; "" when there is none. */
function label(value: unknown): string {
  if (typeof value !== "string") return "";
  // design: \p{C} drops control and format characters, so a name from the source cannot reorder or hide text.
  return value.replace(/\p{C}/gu, "").replace(/\s+/g, " ").trim().slice(0, 80);
}

/** The first result of an answer, or an error that says what is wrong with it. */
function chartResult(json: unknown): Record<string, unknown> {
  const chart = isRecord(json) && isRecord(json.chart) ? json.chart : null;
  if (!chart) throw new Error("Price data has an unknown format.");
  if (isRecord(chart.error)) {
    const description = typeof chart.error.description === "string" ? chart.error.description : "unknown error";
    throw new Error(`The price source refused the request: ${description}`);
  }
  const result = Array.isArray(chart.result) && isRecord(chart.result[0]) ? chart.result[0] : null;
  if (!result || !isRecord(result.meta)) throw new Error("Price data has no result.");
  return result;
}

const isClose = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

function readCloses(result: Record<string, unknown>, gmtOffset: number): PricePoint[] {
  const timestamps = Array.isArray(result.timestamp) ? result.timestamp : [];
  const indicators = isRecord(result.indicators) ? result.indicators : {};
  const quote = Array.isArray(indicators.quote) && isRecord(indicators.quote[0]) ? indicators.quote[0] : {};
  const closes = Array.isArray(quote.close) ? quote.close : [];
  const byDate = new Map<string, number>();
  timestamps.forEach((ts, i) => {
    const close: unknown = closes[i];
    if (typeof ts === "number" && isClose(close)) byDate.set(exchangeDate(ts, gmtOffset), close);
  });
  return [...byDate.entries()].map(([date, close]) => ({ date, close })).sort((a, b) => a.date.localeCompare(b.date));
}

function readDividends(result: Record<string, unknown>, gmtOffset: number): Dividend[] {
  const events = isRecord(result.events) ? result.events : {};
  const raw = isRecord(events.dividends) ? Object.values(events.dividends) : [];
  return raw
    .filter(isRecord)
    .filter((d) => typeof d.date === "number" && isClose(d.amount))
    .map((d) => ({ date: exchangeDate(d.date as number, gmtOffset), amount: d.amount as number }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * The longest wait for the price source. Without a limit a source that takes the request but never
 * answers kept "Loading prices" on screen for minutes; past the limit the saved prices stay and the
 * notice says why (operator, 2026-12-02).
 */
export const FETCH_TIMEOUT_MS = 15_000;

const isTimeout = (e: unknown): boolean => e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError");

export async function fetchPrices(
  symbol: string,
  from: string,
  to: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = FETCH_TIMEOUT_MS,
): Promise<PriceSeries> {
  try {
    const response = await fetchImpl(chartUrl(symbol, from, to), { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) throw new Error(`The price source answered with HTTP ${response.status}.`);
    return parseChart(await response.json(), from, new Date().toISOString());
  } catch (e) {
    if (isTimeout(e)) throw new Error(`The price source did not answer within ${formatCount(Math.round(timeoutMs / 1000), "second")}.`);
    throw e;
  }
}

/** Last price on or before `date`, or null. Prices must be sorted. */
export function priceOnOrBefore(prices: readonly PricePoint[], date: string): PricePoint | null {
  let found: PricePoint | null = null;
  for (const p of prices) {
    if (p.date > date) break;
    found = p;
  }
  return found;
}
