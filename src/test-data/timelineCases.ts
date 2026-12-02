// Timelines from the real-price fixture, one per state the summary and the milestones table show.
// Shared by the component tests, so both render the same cases.
import { DEFAULT_CONFIG, type GrantConfig } from "../lib/config";
import { buildTimeline, type Timeline } from "../lib/grant";
import { parseChart } from "../lib/prices";
import fixture from "./asml-chart.json";

const series = parseChart(fixture, "2022-10-01", "2026-12-01T00:00:00Z");
const TODAY = "2026-12-02";
const base: GrantConfig = { ...DEFAULT_CONFIG, grantDate: "2023-01-01", vestYears: 3, asOf: "" };

export interface TimelineCase {
  name: string;
  config: GrantConfig;
  timeline: Timeline;
}

const make = (name: string, patch: Partial<GrantConfig>, opts: { noPrices?: boolean; fixedPrice?: number } = {}): TimelineCase => {
  const config = { ...base, ...patch };
  return { name, config, timeline: buildTimeline(config, opts.noPrices ? null : series, TODAY, opts.fixedPrice ?? null) };
};

export const TIMELINE_CASES: TimelineCase[] = [
  make("vesting", { asOf: "2024-07-01" }),
  make("vested, with dividends", { includeDividends: true }),
  make("pending, estimated price", { grantDate: "2027-01-01" }),
  make("pending, fixed price", { grantDate: "2027-01-01" }, { fixedPrice: 700 }),
  make("average price", { referencePrice: "average-before", averageDays: 20 }),
  make("close on the grant day", { referencePrice: "close-on-or-after" }),
  make("given as shares", { grantBy: "shares", shareCount: 30 }),
  make("partial grant", { partial: true, partTimePct: 80, leaveDate: "2024-07-01" }),
  make("no prices, given as shares", { grantBy: "shares", shareCount: 30 }, { noPrices: true }),
  make("no prices, given as a value", {}, { noPrices: true }),
];
