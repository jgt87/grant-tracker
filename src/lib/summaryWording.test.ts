import { describe, expect, it } from "vitest";
import fixture from "../test-data/asml-chart.json";
import { DEFAULT_CONFIG } from "./config";
import { buildTimeline } from "./grant";
import { parseChart } from "./prices";
import { partialLine, referenceSource } from "./summaryWording";

describe("referenceSource", () => {
  const ref = { price: 600, fromDate: "2022-12-30", toDate: "2022-12-30", estimate: false };
  it("names the close, the average or the fixed price, and marks an estimate", () => {
    expect(referenceSource(ref)).toBe("close of 30 Dec 2022");
    expect(referenceSource({ ...ref, fromDate: "2022-12-01" })).toBe("average 1 Dec 2022 to 30 Dec 2022");
    expect(referenceSource({ ...ref, fromDate: "2022-12-01", fixed: true })).toBe("fixed grant price of 30 Dec 2022");
    expect(referenceSource({ ...ref, estimate: true })).toBe("close of 30 Dec 2022 (estimate)");
  });
});

describe("partialLine", () => {
  it("names the share of the full grant and the factors that are not 1", () => {
    expect(partialLine(null)).toBeNull();
    expect(partialLine({ partTime: 0.8, worked: 0.5, factor: 0.4 })).toBe("40,0% of the full grant: 80,0% part time × 50,0% of the period worked");
    expect(partialLine({ partTime: 0.8, worked: 1, factor: 0.8 })).toBe("80,0% of the full grant: 80,0% part time");
    expect(partialLine({ partTime: 1, worked: 1, factor: 1 })).toBe("100,0% of the full grant");
  });
});
import { summaryWording, trendClass } from "./summaryWording";

const series = parseChart(fixture, "2022-10-01", "2026-12-01T00:00:00Z");
const base = { ...DEFAULT_CONFIG, grantDate: "2023-01-01", vestYears: 3, asOf: "" };

describe("summaryWording", () => {
  it("counts down to a pending grant", () => {
    const w = summaryWording(buildTimeline({ ...base, grantDate: "2027-01-01" }, series, "2026-12-02"));
    expect(w.phaseLabel).toBe("Grant starts");
    expect(w.phaseMeta).toBe("in 30 days; vests 1 Jan 2030");
    expect(w.valueLabel).toMatch(/Estimated/);
  });
  it("shows progress while vesting", () => {
    const w = summaryWording(buildTimeline({ ...base, asOf: "2024-07-01" }, series, "2026-12-02"));
    expect(w.phaseLabel).toBe("Vests");
    expect(w.phaseMeta).toMatch(/^50% of the period passed, 549 days to go$/);
    expect(w.gainWord).toMatch(/gain|loss/);
  });
  it("colours a gain and a loss, never a flat or unknown change", () => {
    expect(trendClass(5)).toBe("kit-trend kit-trend--up kit-trend--good");
    expect(trendClass(-5)).toBe("kit-trend kit-trend--down kit-trend--bad");
    expect(trendClass(0)).toBe("kit-trend kit-trend--flat");
    expect(trendClass(null)).toBe("kit-trend kit-trend--flat");
  });

  it("says vested after the vest date", () => {
    const w = summaryWording(buildTimeline(base, series, "2026-12-02"));
    expect(w.phaseLabel).toBe("Vested");
    expect(w.gainWord).toBe("(gain)");
  });
});
