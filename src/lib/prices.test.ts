import { describe, expect, it } from "vitest";
import { chartUrl, FETCH_TIMEOUT_MS, fetchPrices, parseChart, priceOnOrBefore } from "./prices";

// Invented answer in the chart API's shape: 09:00 CET opening timestamps, gmtoffset 3600.
const answer = {
  chart: {
    result: [
      {
        meta: { symbol: "TEST.AS", currency: "EUR", gmtoffset: 3600 },
        timestamp: [1704182400, 1704268800, 1704355200, 1704355260],
        indicators: { quote: [{ close: [100, null, 102, 103] }] },
        events: { dividends: { "1704268800": { date: 1704268800, amount: 1.5 }, x: { date: 1704182400, amount: 0 } } },
      },
    ],
    error: null,
  },
};

describe("parseChart", () => {
  it("reads closes by exchange date, drops empty ones and keeps the last close of a day", () => {
    const s = parseChart(answer, "2024-01-01", "t");
    expect(s.symbol).toBe("TEST.AS");
    expect(s.currency).toBe("EUR");
    expect(s.prices).toEqual([
      { date: "2024-01-02", close: 100 },
      { date: "2024-01-04", close: 103 },
    ]);
    expect(s.dividends).toEqual([{ date: "2024-01-03", amount: 1.5 }]);
    expect(s.from).toBe("2024-01-01");
  });

  it("reads the name and the exchange as plain, short text", () => {
    const meta = { ...answer.chart.result[0].meta, longName: "Test  Holding\u0007 N.V.", fullExchangeName: "Amsterdam" };
    const s = parseChart({ chart: { result: [{ ...answer.chart.result[0], meta }] } }, "2024-01-01", "t");
    expect(s.name).toBe("Test Holding N.V.");
    expect(s.exchange).toBe("Amsterdam");
    const long = { ...meta, longName: undefined, shortName: "X".repeat(200) };
    expect(parseChart({ chart: { result: [{ ...answer.chart.result[0], meta: long }] } }, "2024-01-01", "t").name).toHaveLength(80);
    expect(parseChart(answer, "2024-01-01", "t").name).toBeUndefined();
  });

  it("turns prices quoted in pence into pounds", () => {
    const meta = { ...answer.chart.result[0].meta, currency: "GBp" };
    const s = parseChart({ chart: { result: [{ ...answer.chart.result[0], meta }] } }, "2024-01-01", "t");
    expect(s.currency).toBe("GBP");
    expect(s.prices[0].close).toBe(1);
    expect(s.dividends[0].amount).toBe(0.015);
  });

  it("reports the source's error text", () => {
    expect(() => parseChart({ chart: { result: null, error: { description: "No data found" } } }, "2024-01-01", "t")).toThrow(
      /No data found/,
    );
  });

  it("rejects an unknown shape", () => {
    expect(() => parseChart("<html>", "2024-01-01", "t")).toThrow(/unknown format/);
    expect(() => parseChart({ chart: { result: [] } }, "2024-01-01", "t")).toThrow(/no result/);
  });
});

describe("chartUrl", () => {
  it("asks the forwarded path for daily closes and dividends", () => {
    const url = chartUrl("ASML.AS", "2023-01-01", "2023-01-02");
    expect(url).toBe("/yahoo/v8/finance/chart/ASML.AS?period1=1672531200&period2=1672617600&interval=1d&events=div");
  });
});

describe("fetchPrices", () => {
  it("parses a good answer", async () => {
    const fake = (async () => new Response(JSON.stringify(answer), { status: 200 })) as typeof fetch;
    const s = await fetchPrices("TEST.AS", "2024-01-01", "2024-01-05", fake);
    expect(s.prices).toHaveLength(2);
  });
  it("throws on an HTTP error", async () => {
    const fake = (async () => new Response("", { status: 502 })) as typeof fetch;
    await expect(fetchPrices("TEST.AS", "2024-01-01", "2024-01-05", fake)).rejects.toThrow(/HTTP 502/);
  });
  it("gives up when the price source does not answer in time", async () => {
    // Answers only when the request is cancelled, as fetch does when its signal fires.
    const silent = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason)))) as typeof fetch;
    await expect(fetchPrices("TEST.AS", "2024-01-01", "2024-01-05", silent, 1000)).rejects.toThrow("The price source did not answer within 1 second.");
    expect(FETCH_TIMEOUT_MS).toBe(15_000);
  });
  it("passes on other network errors as they are", async () => {
    const down = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;
    await expect(fetchPrices("TEST.AS", "2024-01-01", "2024-01-05", down)).rejects.toThrow("Failed to fetch");
  });
});

describe("priceOnOrBefore", () => {
  const prices = [
    { date: "2024-01-02", close: 1 },
    { date: "2024-01-04", close: 2 },
  ];
  it("finds the last close on or before a date", () => {
    expect(priceOnOrBefore(prices, "2024-01-03")?.close).toBe(1);
    expect(priceOnOrBefore(prices, "2024-01-04")?.close).toBe(2);
    expect(priceOnOrBefore(prices, "2024-01-01")).toBeNull();
  });
});
