import { describe, expect, it } from "vitest";
import fixture from "../test-data/asml-chart.json";
import { DEFAULT_CONFIG } from "./config";
import { csvExport, csvNumber } from "./csvExport";
import { buildTimeline } from "./grant";
import { parseChart } from "./prices";

const series = parseChart(fixture, "2022-10-01", "2026-12-01T00:00:00Z");
const base = { ...DEFAULT_CONFIG, grantDate: "2023-01-01", vestYears: 3, asOf: "", includeDividends: false };

describe("csvNumber", () => {
  it("writes a decimal comma, no grouping and a hyphen-minus", () => {
    expect(csvNumber(48059.123, 2)).toBe("48059,12");
    expect(csvNumber(-259, 2)).toBe("-259,00");
    expect(csvNumber(39.69829, 4)).toBe("39,6983");
  });
});

describe("csvExport", () => {
  it("has one row per close, the same days as the chart, from the grant date", () => {
    const t = buildTimeline(base, series, "2026-12-02");
    const e = csvExport(t, base, "EUR")!;
    expect(e.rows).toHaveLength(t.points.length);
    expect(e.columns.map((c) => c.key)).toEqual(["date", "close", "shares", "value", "dividends", "total", "change", "changePct"]);
    expect(e.rows[0]).toMatchObject({ date: "2023-01-02", close: "516,90", shares: "39,6983" });
    expect(e.fileName).toBe(`grant-ASML.AS-2023-01-01-to-${t.points.at(-1)!.date}.csv`);
  });

  it("names the share's currency in the amount columns (D-022)", () => {
    const t = buildTimeline(base, series, "2026-12-02");
    expect(csvExport(t, base, "EUR")!.columns[1].label).toBe("Close (EUR)");
    const usd = csvExport(t, base, "USD")!.columns;
    expect(usd.map((c) => c.label).filter((l) => l.includes("USD"))).toHaveLength(5);
  });

  it("measures the change from the granted value, with dividends only when they count", () => {
    const t = buildTimeline({ ...base, includeDividends: true }, series, "2026-12-02");
    const e = csvExport(t, { ...base, includeDividends: true }, "EUR")!;
    const p = t.points.at(-1)!;
    const row = e.rows.at(-1)!;
    expect(row.total).toBe(csvNumber(p.value + p.dividends, 2));
    expect(row.change).toBe(csvNumber(p.value + p.dividends - t.grantedValue, 2));
    const plain = csvExport(buildTimeline(base, series, "2026-12-02"), base, "EUR")!.rows.at(-1)!;
    expect(plain.total).toBe(plain.value);
  });

  it("stops at the view date", () => {
    const cfg = { ...base, asOf: "2024-07-01" };
    const e = csvExport(buildTimeline(cfg, series, "2026-12-02"), cfg, "EUR")!;
    expect(e.rows.at(-1)!.date <= "2024-07-01").toBe(true);
  });

  it("is null before the grant has closes, and keeps the file name safe", () => {
    const pending = { ...base, grantDate: "2027-01-01" };
    expect(csvExport(buildTimeline(pending, series, "2026-12-02"), pending, "EUR")).toBeNull();
    const odd = { ...base, symbol: "=A/B" };
    expect(csvExport(buildTimeline(base, series, "2026-12-02"), odd, "EUR")!.fileName).toMatch(/^grant-_A_B-2023-01-01-to-/);
  });
});
