import { describe, expect, it } from "vitest";
import { MAX_AGE_MS, isFresh, loadCached, saveCached } from "./priceCache";
import { SERIES_CODEC, type PriceSeries } from "./prices";

const series: PriceSeries = {
  symbol: "TEST.AS",
  currency: "EUR",
  codec: SERIES_CODEC,
  prices: [{ date: "2024-01-02", close: 100 }],
  dividends: [],
  from: "2023-11-01",
  fetchedAt: "2024-01-03T10:00:00.000Z",
};

describe("price cache", () => {
  it("round-trips a series per symbol", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    saveCached(series, storage);
    expect(loadCached("TEST.AS", storage)).toEqual(series);
    expect(loadCached("OTHER", storage)).toBeNull();
  });

  it("ignores broken or foreign data", () => {
    expect(loadCached("TEST.AS", { getItem: () => "{bad" })).toBeNull();
    expect(loadCached("TEST.AS", { getItem: () => '{"symbol":1}' })).toBeNull();
  });

  it("is fresh only when new enough and covering the start date", () => {
    const fetched = Date.parse(series.fetchedAt);
    expect(isFresh(series, "2023-12-01", fetched + 1000)).toBe(true);
    expect(isFresh(series, "2023-10-01", fetched + 1000)).toBe(false);
    expect(isFresh(series, "2023-12-01", fetched + MAX_AGE_MS + 1)).toBe(false);
  });

  it("is old when it was cached before names were kept, so the name loads", () => {
    const fetched = Date.parse(series.fetchedAt);
    const { codec: _codec, ...older } = series;
    expect(isFresh(older, "2023-12-01", fetched + 1000)).toBe(false);
  });
});
