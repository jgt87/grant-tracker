import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TIMELINE_CASES } from "../test-data/timelineCases";
import { Summary } from "./Summary";

// The rendered key figures for each state, pinned before the price-source wording moved to
// lib/summaryWording.ts.
describe("Summary", () => {
  it.each(TIMELINE_CASES)("renders the figures: $name", ({ timeline, config }) => {
    expect(renderToStaticMarkup(<Summary timeline={timeline} config={config} currency="EUR" loading={false} />)).toMatchSnapshot();
  });
  it("shows the loading text while prices load", () => {
    const { timeline, config } = TIMELINE_CASES[TIMELINE_CASES.length - 1];
    expect(renderToStaticMarkup(<Summary timeline={timeline} config={config} currency="EUR" loading />)).toContain("Loading prices");
  });
});
