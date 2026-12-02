import { describe, expect, it } from "vitest";
import { ARROW_GAP, columnWidths, longestPerColumn, milestoneColWidths, TREND_MARK } from "./milestoneColumns";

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

describe("milestoneColWidths", () => {
  const headers = ["Milestone", "Date", "Close", "Value", "Change vs granted value"];
  const amountCol = (n: number) => `calc(${n + ARROW_GAP}ch + var(--kit-space-3))`;

  it("shares the free width over the arrow with the amount, and over the percentage, as over the other columns", () => {
    const cells = [["Latest", "1 Dec 2026", "€ 1.000,00", "€ 60.000", "+€ 1.234.567.890", "+12.345,6%"]];
    const w = milestoneColWidths(headers, cells);
    const even = columnWidths([9, 10, 10, 8, TREND_MARK + 16, 10]);
    expect(w).toEqual([...even.slice(0, 4), `calc(${even[4]} - ${amountCol(16)})`, amountCol(16), even[5]]);
  });

  it("does not count the header that spans the change, so it never makes the gaps uneven", () => {
    const cells = [["Grant", "2 Jan 2023", "€ 516,90", "€ 20.000", "€ 0", "0,0%"]];
    const even = columnWidths([9, 10, 8, 8, TREND_MARK + 3, 4]);
    expect(milestoneColWidths(headers, cells)).toEqual([...even.slice(0, 4), `calc(${even[4]} - ${amountCol(3)})`, amountCol(3), even[5]]);
  });
});
