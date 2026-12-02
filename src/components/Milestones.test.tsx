import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TIMELINE_CASES } from "../test-data/timelineCases";
import { Milestones } from "./Milestones";

// The rendered table for each state, pinned before the row logic moved to lib/milestoneRows.ts.
describe("Milestones", () => {
  it.each(TIMELINE_CASES)("renders the table: $name", ({ timeline, config }) => {
    expect(renderToStaticMarkup(<Milestones timeline={timeline} config={config} currency="EUR" />)).toMatchSnapshot();
  });
});
