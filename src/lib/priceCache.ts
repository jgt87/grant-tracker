import { SERIES_CODEC, type PriceSeries } from "./prices";

/** Prices are refetched when the cache is older than this. */
export const MAX_AGE_MS = 6 * 60 * 60 * 1000;

const key = (symbol: string) => `grant-tracker:prices:${symbol}`;

function isSeries(value: unknown): value is PriceSeries {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.symbol === "string" &&
    typeof v.from === "string" &&
    typeof v.fetchedAt === "string" &&
    Array.isArray(v.prices) &&
    Array.isArray(v.dividends)
  );
}

export function loadCached(symbol: string, storage: Pick<Storage, "getItem"> | null): PriceSeries | null {
  const text = storage?.getItem(key(symbol));
  if (!text) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    return isSeries(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveCached(series: PriceSeries, storage: Pick<Storage, "setItem"> | null): void {
  try {
    storage?.setItem(key(series.symbol), JSON.stringify(series));
  } catch {
    // A full storage only costs a refetch next time.
  }
}

/**
 * True when the cache covers `from`, is newer than MAX_AGE_MS and has the current read format (a
 * series cached before names were kept is downloaded again, D-022). It stays on screen meanwhile.
 */
export function isFresh(series: PriceSeries, from: string, now: number = Date.now()): boolean {
  const age = now - Date.parse(series.fetchedAt);
  return series.codec === SERIES_CODEC && series.from <= from && Number.isFinite(age) && age >= 0 && age < MAX_AGE_MS;
}
