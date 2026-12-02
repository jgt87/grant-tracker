import { describe, expect, it } from "vitest";
import { formatCount, formatDate, formatEur, formatEurSigned, formatPctSigned, formatShares } from "./format";

describe("formatCount", () => {
  it("pluralises", () => {
    expect(formatCount(0, "item")).toBe("0 items");
    expect(formatCount(1, "item")).toBe("1 item");
  });
  it("rejects invalid input", () => {
    expect(() => formatCount(-1, "item")).toThrow(RangeError);
  });
});

describe("money and numbers", () => {
  // Dutch number format (D-013); Intl puts a no-break space after the euro sign.
  const sp = String.fromCharCode(0xa0);
  it("formats euros", () => {
    expect(formatEur(20000, true)).toBe(`€${sp}20.000`);
    expect(formatEur(1210.6)).toBe(`€${sp}1.210,60`);
  });
  it("signs gains and losses with a real minus", () => {
    expect(formatEurSigned(1234.4)).toBe(`+€${sp}1.234`);
    expect(formatEurSigned(-50)).toBe(`−€${sp}50`);
    expect(formatEurSigned(0)).toBe(`€${sp}0`);
    expect(formatPctSigned(0.1234)).toBe("+12,3%");
    expect(formatPctSigned(-0.05)).toBe("−5,0%");
    expect(formatPctSigned(12.345)).toBe("+1.234,5%");
  });
  it("formats shares and dates", () => {
    expect(formatShares(39)).toBe("39");
    expect(formatShares(1234)).toBe("1.234");
    expect(formatShares(39.69829)).toBe("39,6983");
    expect(formatDate("2023-01-02")).toBe("2 Jan 2023");
  });
});
