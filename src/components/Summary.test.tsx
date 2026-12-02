import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { TIMELINE_CASES } from "../test-data/timelineCases";
import { Summary } from "./Summary";

// The rendered key figures for each state, pinned before the price-source wording moved to
// lib/summaryWording.ts.
describe("Summary", () => {
  // A fixed clock for the live countdown before the grant: noon local time, 2 Dec 2026.
  beforeAll(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 2, 12, 0, 0) });
  });
  afterAll(() => {
    vi.useRealTimers();
  });

  it("counts down to 00:01 on the grant date before the grant, and keeps the day count for a past view date", () => {
    const { timeline, config } = TIMELINE_CASES.find((c) => c.name === "pending, estimated price")!;
    const live = renderToStaticMarkup(<Summary timeline={timeline} config={config} currency="EUR" loading={false} />);
    expect(live).toContain('<time dateTime="P29DT12H1M0S">in 29 days 12:01:00</time>');
    expect(live).toContain("vests 1 Jan 2030");
    const past = renderToStaticMarkup(<Summary timeline={timeline} config={{ ...config, asOf: "2026-11-01" }} currency="EUR" loading={false} />);
    expect(past).not.toContain("<time");
  });

  it.each(TIMELINE_CASES)("renders the figures: $name", ({ timeline, config }) => {
    expect(renderToStaticMarkup(<Summary timeline={timeline} config={config} currency="EUR" loading={false} />)).toMatchSnapshot();
  });
  it("shows the loading text while prices load", () => {
    const { timeline, config } = TIMELINE_CASES[TIMELINE_CASES.length - 1];
    expect(renderToStaticMarkup(<Summary timeline={timeline} config={config} currency="EUR" loading />)).toContain("Loading prices");
  });
});
