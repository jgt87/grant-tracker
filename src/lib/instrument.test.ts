import { describe, expect, it } from "vitest";
import { amountLabel, instrumentOf, pageTitle, symbolHelp, tabTitle } from "./instrument";
import type { PriceSeries } from "./prices";

const series = (over: Partial<PriceSeries> = {}): PriceSeries => ({
  symbol: "TEST.AS",
  currency: "EUR",
  name: "Test Holding N.V.",
  exchange: "Amsterdam",
  prices: [],
  dividends: [],
  from: "2024-01-01",
  fetchedAt: "t",
  ...over,
});

describe("instrumentOf", () => {
  it("takes the name, exchange and currency from the series of the same symbol", () => {
    const i = instrumentOf("test.as", series());
    expect(i).toMatchObject({ name: "Test Holding N.V.", exchange: "Amsterdam", currency: "EUR", known: true });
    expect(pageTitle(i)).toBe("Test Holding N.V. grant tracker");
    expect(tabTitle(i)).toBe("test.as grant tracker");
    expect(amountLabel(i)).toBe("Grant value in EUR");
    expect(symbolHelp(i)).toBe("test.as is Test Holding N.V. on Amsterdam, in EUR. The grant value is in the same currency.");
  });

  it("follows another currency", () => {
    const i = instrumentOf("AAPL", series({ symbol: "AAPL", currency: "USD", name: "Apple Inc.", exchange: "NasdaqGS" }));
    expect(amountLabel(i)).toBe("Grant value in USD");
    expect(pageTitle(i)).toBe("Apple Inc. grant tracker");
  });

  it("uses the symbol and the default currency until the symbol's prices load", () => {
    const i = instrumentOf("AAPL", series());
    expect(i).toMatchObject({ name: "AAPL", exchange: null, currency: "EUR", known: false });
    expect(pageTitle(i)).toBe("AAPL grant tracker");
    expect(symbolHelp(i)).toMatch(/^A ticker as Yahoo Finance writes it/);
    expect(instrumentOf("AAPL", null).known).toBe(false);
  });

  it("falls back to the symbol for a series cached before names were kept", () => {
    const i = instrumentOf("TEST.AS", series({ name: undefined, exchange: undefined }));
    expect(pageTitle(i)).toBe("TEST.AS grant tracker");
    expect(symbolHelp(i)).toBe("TEST.AS, in EUR. The grant value is in the same currency.");
  });

  it("names the tab plainly when the symbol is empty", () => {
    expect(tabTitle(instrumentOf("", null))).toBe("Grant tracker");
  });
});
