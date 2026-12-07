import { describe, expect, it } from "vitest";
import fixture from "../test-data/asml-chart.json";
import { DEFAULT_CONFIG, type GrantConfig } from "./config";
import { buildTimeline, lookbackDays, priceWindow, referencePrice, shareCount, vestDate } from "./grant";
import { parseChart, type PriceSeries } from "./prices";

// Real ASML.AS daily closes, 2022-10-03 .. 2026-11-30 (scripts/fetch-fixture.mjs).
const series: PriceSeries = parseChart(fixture, "2022-10-01", "2026-12-01T00:00:00Z");

const config = (over: Partial<GrantConfig> = {}): GrantConfig => ({
  ...DEFAULT_CONFIG,
  symbol: "ASML.AS",
  amountEur: 20000,
  grantDate: "2023-01-01",
  vestYears: 3,
  referencePrice: "close-before",
  averageDays: 20,
  rounding: "floor",
  includeDividends: false,
  asOf: "",
  ...over,
});

describe("shareCount", () => {
  it("rounds down to whole shares", () => {
    expect(shareCount(20000, 503.8, "floor")).toBe(39);
  });
  it("keeps an exact division whole despite floating point", () => {
    expect(shareCount(20000, 500, "floor")).toBe(40);
    expect(shareCount(0.3, 0.1, "floor")).toBe(3);
  });
  it("keeps fractions when asked", () => {
    expect(shareCount(20000, 503.8, "fractional")).toBeCloseTo(39.6983, 4);
  });
  it("gives 0 for a missing price", () => {
    expect(shareCount(20000, 0, "floor")).toBe(0);
  });
});

describe("referencePrice on real 2022/2023 closes", () => {
  it("close-before takes the last close of 2022", () => {
    const r = referencePrice(config(), series.prices, "2026-11-30", series.fetchedAt);
    expect(r).toEqual({ price: 503.8, fromDate: "2022-12-30", toDate: "2022-12-30", estimate: false });
  });
  it("close-on-or-after takes the first close of 2023", () => {
    const r = referencePrice(config({ referencePrice: "close-on-or-after" }), series.prices, "2026-11-30", series.fetchedAt);
    expect(r?.price).toBe(516.9);
    expect(r?.fromDate).toBe("2023-01-02");
  });
  it("average-before averages the last N closes before the grant date", () => {
    const r = referencePrice(config({ referencePrice: "average-before", averageDays: 2 }), series.prices, "2026-11-30", series.fetchedAt);
    expect(r?.price).toBeCloseTo((516.7 + 503.8) / 2, 6);
    expect(r?.fromDate).toBe("2022-12-29");
    expect(r?.toDate).toBe("2022-12-30");
    expect(r?.estimate).toBe(false);
  });
  it("is an estimate when viewed before the grant date", () => {
    const r = referencePrice(config(), series.prices, "2022-12-15", series.fetchedAt);
    expect(r?.estimate).toBe(true);
    expect(r!.toDate <= "2022-12-15").toBe(true);
  });
  it("falls back to the latest close when the rule's close does not exist yet", () => {
    const r = referencePrice(config({ referencePrice: "close-on-or-after" }), series.prices, "2023-01-01", series.fetchedAt);
    expect(r).toEqual({ price: 503.8, fromDate: "2022-12-30", toDate: "2022-12-30", estimate: true });
  });
  it("stays an estimate after the grant date when the prices were downloaded before it", () => {
    // A SharePoint page holds the prices of its build day (4 Dec 2026 for v0.1.10); here 2 Dec 2022.
    const saved = series.prices.filter((p) => p.date <= "2022-12-02");
    const r = referencePrice(config(), saved, "2023-01-01", "2022-12-02T18:00:00.000Z");
    expect(r).toMatchObject({ toDate: "2022-12-02", estimate: true });
    const average = config({ referencePrice: "average-before", averageDays: 2 });
    expect(referencePrice(average, saved, "2023-01-01", "2022-12-02T18:00:00.000Z")?.estimate).toBe(true);
  });
  it("becomes final with prices downloaded on or after the grant date", () => {
    const r = referencePrice(config(), series.prices, "2023-01-01", "2023-01-01T08:00:00.000Z");
    expect(r).toEqual({ price: 503.8, fromDate: "2022-12-30", toDate: "2022-12-30", estimate: false });
  });
  it("needs enough history for the lookback", () => {
    expect(lookbackDays({ averageDays: 20 })).toBeGreaterThanOrEqual(30);
  });
});

describe("buildTimeline on real history (grant 2023-01-01, vest 2026-01-01)", () => {
  it("is vested after three years, valued at the last close before the vest date", () => {
    const t = buildTimeline(config({ asOf: "2026-01-01" }), series, "2026-12-02");
    expect(t.phase).toBe("vested");
    expect(t.vestDate).toBe("2026-01-01");
    expect(t.shares).toBe(39);
    const vest = t.milestones.find((m) => m.label === "Vest");
    expect(vest?.point?.date).toBe("2025-12-31");
    expect(vest?.point?.value).toBeCloseTo(39 * 921.4, 6);
    expect(t.progress).toBe(1);
    expect(t.daysToVest).toBe(0);
  });

  it("starts on the first trading day on or after the grant date", () => {
    const t = buildTimeline(config(), series, "2026-12-02");
    expect(t.points[0]?.date).toBe("2023-01-02");
    expect(t.points[0]?.value).toBeCloseTo(39 * 516.9, 6);
    // Vested on 2026-01-01: the timeline ends at the last close before the vest date (D-026).
    expect(t.latest?.date).toBe("2025-12-31");
    expect(t.points.at(-1)?.date).toBe("2025-12-31");
    expect(t.total).toBeCloseTo(39 * 921.4, 6);
    expect(t.grantedValue).toBeCloseTo(39 * 503.8, 6);
    expect(t.gainEur).toBeCloseTo(39 * 921.4 - 39 * 503.8, 6);
    expect(t.gainPct).toBeCloseTo(921.4 / 503.8 - 1, 9);
  });

  it("measures gain from the granted shares, not the part of the amount that buys no share", () => {
    const t = buildTimeline(config({ grantDate: "2027-01-01" }), series, "2026-12-02");
    // 20000 / 1222 = 16.37: 16 shares, so 16 × 1222 is granted and the change is 0, not a loss.
    expect(t.grantedValue).toBeCloseTo(16 * 1222, 6);
    expect(t.gainEur).toBeCloseTo(0, 6);
  });

  it("takes a share count as given and values it at the reference price (D-023)", () => {
    const t = buildTimeline(config({ grantBy: "shares", shareCount: 25, amountEur: 999 }), series, "2026-12-02");
    expect(t.shares).toBe(25);
    // The reference price is the 2022 close of 503.80; the amount is not used.
    expect(t.grantedValue).toBeCloseTo(25 * 503.8, 6);
    expect(t.total).toBeCloseTo(25 * t.latest!.close, 6);
    const fractional = buildTimeline(config({ grantBy: "shares", shareCount: 12.5, rounding: "floor" }), series, "2026-12-02");
    expect(fractional.shares).toBe(12.5);
  });

  it("scales a value by the partial grant before it buys shares (D-025)", () => {
    // 80 % part time × 50 % of the period worked (548 of 1096 days) = 40 % of € 20.000 = € 8.000.
    const t = buildTimeline(config({ partial: true, partTimePct: 80, leaveDate: "2024-07-02", rounding: "fractional" }), series, "2026-12-02");
    expect(t.partial!.factor).toBeCloseTo(0.4, 12);
    expect(t.grantedValue).toBeCloseTo(8000, 6);
    expect(t.vestDate).toBe("2026-01-01");
  });

  it("scales a share count by the partial grant, and ignores the fields while it is off", () => {
    const on = buildTimeline(config({ grantBy: "shares", shareCount: 25, partial: true, partTimePct: 50 }), series, "2026-12-02");
    expect(on.shares).toBe(12.5);
    const off = buildTimeline(config({ grantBy: "shares", shareCount: 25, partial: false, partTimePct: 50 }), series, "2026-12-02");
    expect(off.shares).toBe(25);
    expect(off.partial).toBeNull();
  });

  it("keeps the given share count while the reference price is not known", () => {
    const t = buildTimeline(config({ grantBy: "shares", shareCount: 25 }), null, "2026-12-02");
    expect(t.shares).toBe(25);
    expect(t.grantedValue).toBe(0);
  });

  it("shows the vesting phase on a date in the middle", () => {
    const t = buildTimeline(config({ asOf: "2024-07-01" }), series, "2026-12-02");
    expect(t.phase).toBe("vesting");
    expect(t.latest && t.latest.date <= "2024-07-01").toBe(true);
    expect(t.progress).toBeGreaterThan(0.49);
    expect(t.progress).toBeLessThan(0.51);
    expect(t.milestones.map((m) => m.point !== null)).toEqual([true, true, false, false]);
  });

  it("counts dividends paid during vesting only", () => {
    const t = buildTimeline(config({ includeDividends: true }), series, "2026-12-02");
    // 12 ex-dates from 2023-02-06 to 2025-10-28 sum to 18.76 per share.
    expect(t.latest?.dividends).toBeCloseTo(39 * 18.76, 6);
    expect(t.total).toBeCloseTo(39 * 921.4 + 39 * 18.76, 6);
    const without = buildTimeline(config(), series, "2026-12-02");
    expect(without.latest?.dividends).toBeCloseTo(39 * 18.76, 6);
    expect(without.total).toBeCloseTo(39 * 921.4, 6);
  });

  it("ends at the vest date: no values after it, and the vest value is the Vest milestone's", () => {
    const t = buildTimeline(config({ grantDate: "2023-01-01", vestYears: 2 }), series, "2026-12-02");
    expect(t.phase).toBe("vested");
    expect(t.points.every((p) => p.date < "2025-01-01")).toBe(true);
    expect(t.latest).toEqual(t.milestones.at(-1)?.point);
    expect(t.high && t.high.date < "2025-01-01").toBe(true);
    // While vesting the timeline still runs to the view date.
    expect(buildTimeline(config({ asOf: "2024-07-01" }), series, "2026-12-02").latest?.date).toBe("2024-07-01");
  });

  it("finds the high and the low of the period", () => {
    const t = buildTimeline(config({ asOf: "2026-01-01" }), series, "2026-12-02");
    const values = t.points.map((p) => p.value);
    expect(t.high?.value).toBe(Math.max(...values));
    expect(t.low?.value).toBe(Math.min(...values));
  });

  it("shows a pending grant as an estimate at the latest close", () => {
    // The real grant: 2027-01-01, viewed on 2026-12-02 with closes up to 2026-11-30.
    const t = buildTimeline(config({ grantDate: "2027-01-01" }), series, "2026-12-02");
    expect(t.phase).toBe("pending");
    expect(t.vestDate).toBe("2030-01-01");
    expect(t.points).toEqual([]);
    expect(t.reference).toMatchObject({ price: 1222, estimate: true });
    expect(t.shares).toBe(16);
    expect(t.latest?.value).toBeCloseTo(16 * 1222, 6);
    expect(t.progress).toBe(0);
  });

  it("uses a fixed grant price instead of the price rule", () => {
    const t = buildTimeline(config({ asOf: "2026-01-01" }), series, "2026-12-02", 500);
    expect(t.reference).toEqual({ price: 500, fromDate: "2023-01-01", toDate: "2023-01-01", estimate: false, fixed: true });
    expect(t.shares).toBe(40);
    expect(t.grantedValue).toBe(20000);
    expect(t.latest?.value).toBeCloseTo(40 * 921.4, 6);
  });

  it("makes a pending grant with a fixed price final, valued at the latest close", () => {
    const t = buildTimeline(config({ grantDate: "2027-01-01", rounding: "fractional" }), series, "2026-12-02", 1250);
    expect(t.reference?.estimate).toBe(false);
    expect(t.shares).toBeCloseTo(16, 9);
    expect(t.latest?.value).toBeCloseTo(16 * 1222, 6);
  });

  it("needs no history before the grant date with a fixed price", () => {
    expect(priceWindow(config({ grantDate: "2027-01-01" }), "2030-02-01", 1250).from).toBe("2027-01-01");
    expect(priceWindow(config({ grantDate: "2027-01-01" }), "2030-02-01").from < "2026-12-01").toBe(true);
  });

  it("handles no price data", () => {
    const t = buildTimeline(config(), null, "2026-12-02");
    expect(t.reference).toBeNull();
    expect(t.shares).toBe(0);
    expect(t.latest).toBeNull();
    expect(t.total).toBeNull();
  });
});

describe("vestDate", () => {
  it("adds the vesting years", () => {
    expect(vestDate({ grantDate: "2027-01-01", vestYears: 3 })).toBe("2030-01-01");
    expect(vestDate({ grantDate: "2024-02-29", vestYears: 1 })).toBe("2025-02-28");
  });
});
