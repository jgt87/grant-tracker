import { describe, expect, it } from "vitest";
import { columnWidths, longestPerColumn } from "./milestoneColumns";

describe("longestPerColumn", () => {
  it("takes the longest text per column over all rows, plus the extra marks", () => {
    const rows = [
      ["Milestone", "Date", "Close"],
      ["Grant", "2 Jan 2023", "€ 516,90"],
      ["Highest", "30 Jun 2026", "€ 1.721,40"],
    ];
    expect(longestPerColumn(rows)).toEqual([9, 11, 10]);
    expect(longestPerColumn(rows, [0, 0, 2])).toEqual([9, 11, 12]);
  });

  it("counts a short row's missing cells as empty", () => {
    expect(longestPerColumn([["ab", "abc"], ["a"]])).toEqual([2, 3]);
  });
});

describe("columnWidths", () => {
  it("fits the first column to its text and shares the free width equally over the rest", () => {
    const w = columnWidths([9, 11, 10]);
    expect(w[0]).toBe("calc(9ch + 2 * var(--kit-space-3))");
    const free = "max(0px, 100cqw - 2px - 30ch - 6 * var(--kit-space-3))";
    expect(w[1]).toBe(`calc(11ch + 2 * var(--kit-space-3) + ${free} / 2)`);
    expect(w[2]).toBe(`calc(10ch + 2 * var(--kit-space-3) + ${free} / 2)`);
  });

  it("handles no columns and one column", () => {
    expect(columnWidths([])).toEqual([]);
    expect(columnWidths([5])).toEqual(["calc(5ch + 2 * var(--kit-space-3))"]);
  });
});
