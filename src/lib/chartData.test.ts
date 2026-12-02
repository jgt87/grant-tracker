import { describe, expect, it } from "vitest";
import fixture from "../test-data/asml-chart.json";
import { quarterCloseIndexes, valueChartData } from "./chartData";
import { DEFAULT_CONFIG } from "./config";
import { buildTimeline } from "./grant";
import { parseChart } from "./prices";

const series = parseChart(fixture, "2022-10-01", "2026-12-01T00:00:00Z");
const base = { ...DEFAULT_CONFIG, grantDate: "2023-01-01", vestYears: 3, asOf: "", includeDividends: false };

describe("valueChartData", () => {
  it("has one value per trading day after vesting", () => {
    const t = buildTimeline(base, series, "2026-12-02");
    const d = valueChartData(t, false);
    expect(d.labels).toHaveLength(t.points.length);
    expect(d.labels[0]).toBe("2 Jan 2023");
    expect(d.values.every((v) => typeof v === "number")).toBe(true);
  });

  it("runs on to the vest date with empty weekdays while vesting", () => {
    const t = buildTimeline({ ...base, asOf: "2025-12-24" }, series, "2026-12-02");
    const d = valueChartData(t, false);
    // 2025-12-25 .. 2025-12-31: Thu, Fri, Mon, Tue, Wed after the last close on Wed 24 Dec.
    expect(d.labels.slice(-5)).toEqual(["25 Dec 2025", "26 Dec 2025", "29 Dec 2025", "30 Dec 2025", "31 Dec 2025"]);
    expect(d.values.slice(-5)).toEqual([null, null, null, null, null]);
  });

  it("adds dividends when asked", () => {
    const t = buildTimeline(base, series, "2026-12-02");
    const last = t.points[t.points.length - 1]!;
    expect(valueChartData(t, true).values.at(-1)).toBeCloseTo(last.value + last.dividends, 6);
  });

  it("is empty for a pending grant", () => {
    const t = buildTimeline({ ...base, grantDate: "2027-01-01" }, series, "2026-12-02");
    expect(valueChartData(t, false)).toEqual({ labels: [], values: [], quarterCloses: [] });
  });

  it("marks the last close of each finished quarter", () => {
    const t = buildTimeline(base, series, "2026-12-02");
    const d = valueChartData(t, false);
    const dates = d.quarterCloses.map((i) => t.points[i]!.date);
    // 2023 Q1 to 2026 Q3: 15 quarters closed before 2 Dec 2026; Q4 2026 is still open.
    expect(dates).toHaveLength(15);
    expect(dates.slice(0, 4)).toEqual(["2023-03-31", "2023-06-30", "2023-09-29", "2023-12-29"]);
    expect(dates.at(-1)).toBe("2026-09-30");
  });
});

describe("quarterCloseIndexes", () => {
  it("finds the last date before a new quarter and skips an open last quarter", () => {
    expect(quarterCloseIndexes(["2024-03-28", "2024-04-02", "2024-06-28", "2024-07-01", "2024-07-02"])).toEqual([0, 2]);
    expect(quarterCloseIndexes(["2024-12-31", "2025-01-02"])).toEqual([0]);
    expect(quarterCloseIndexes(["2024-05-01"])).toEqual([]);
    expect(quarterCloseIndexes([])).toEqual([]);
  });
});
