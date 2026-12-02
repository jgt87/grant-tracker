import { describe, expect, it } from "vitest";
import { TIMELINE_CASES } from "../test-data/timelineCases";
import { formatMoney } from "./format";
import { MILESTONE_HEADERS, milestoneRows } from "./milestoneRows";

const named = (name: string) => {
  const c = TIMELINE_CASES.find((x) => x.name === name);
  if (!c) throw new Error(`no case ${name}`);
  return c;
};

describe("milestoneRows", () => {
  it("lists the milestones, then the highest, the lowest and the latest value", () => {
    const { timeline: t, config } = named("vesting");
    const rows = milestoneRows(t, config.includeDividends, "EUR");
    expect(rows.slice(-3).map((r) => r.key)).toEqual(["high", "low", "now"]);
    expect(rows.slice(0, t.milestones.length).map((r) => r.cells[0])).toEqual(t.milestones.map((m) => m.label));
    // The anniversaries say that their change counts from the grant.
    expect(rows.slice(0, 4).map((r) => r.cells[0])).toEqual(["Grant", "1 year since grant", "2 years since grant", "Vest"]);
    // The last header spans the change in money and in percent.
    for (const r of rows) expect(r.cells).toHaveLength(MILESTONE_HEADERS.length + 1);
  });

  it("starts with the grant as the baseline: the reference price, the granted value and no change", () => {
    for (const name of ["vesting", "vested, with dividends", "pending, fixed price", "partial grant"]) {
      const { timeline: t, config } = named(name);
      const [grant] = milestoneRows(t, config.includeDividends, "EUR");
      expect(grant.key).toBe("Grant");
      expect(grant.date).toBe(t.grantDate);
      expect(grant.change).toBe(0);
      expect(grant.cells.slice(3)).toEqual([formatMoney(t.grantedValue, "EUR", true), formatMoney(0, "EUR", true), "0,0%"]);
      expect(grant.cells[2]).toBe(formatMoney(t.reference?.price ?? NaN, "EUR"));
    }
  });

  it("puts the change in money and in percent in 2 cells", () => {
    const { timeline: t, config } = named("vesting");
    const now = milestoneRows(t, config.includeDividends, "EUR").find((r) => r.key === "now");
    expect(now?.cells[4]).toMatch(/^[+−]€/);
    expect(now?.cells[5]).toMatch(/^[+−][\d.,]+%$/);
  });

  it("measures the change from the granted value, with dividends when they count", () => {
    const { timeline: t } = named("vested, with dividends");
    const vest = (dividends: boolean) => milestoneRows(t, dividends, "EUR").find((r) => r.key === "Vest");
    const last = t.latest;
    if (!last) throw new Error("no last close");
    expect(vest(false)?.change).toBeCloseTo(last.value - t.grantedValue, 6);
    expect(vest(true)?.change).toBeCloseTo(last.value + last.dividends - t.grantedValue, 6);
  });

  it("ends with the Vest row's value once vested: no Latest row, and nothing after the vest date", () => {
    const { timeline: t, config } = named("vested, with dividends");
    const rows = milestoneRows(t, config.includeDividends, "EUR");
    expect(rows.map((r) => r.key)).toEqual(["Grant", "1 year since grant", "2 years since grant", "Vest", "high", "low"]);
    expect(rows.every((r) => r.date < t.vestDate)).toBe(true);
  });

  it("shows no latest row before the grant, and 'Not yet' for a milestone with no close", () => {
    const { timeline: t, config } = named("pending, estimated price");
    const rows = milestoneRows(t, config.includeDividends, "EUR");
    expect(rows.some((r) => r.key === "now")).toBe(false);
    const future = rows.find((r) => r.cells[3] === "Not yet");
    expect(future?.change).toBeNull();
    expect(future?.cells[2]).toBe("—");
    expect(future?.cells.slice(4)).toEqual(["—", ""]);
  });

  it("gives no change when there is no granted value", () => {
    const { timeline: t, config } = named("no prices, given as a value");
    for (const r of milestoneRows(t, config.includeDividends, "EUR")) expect(r.change).toBeNull();
  });
});
