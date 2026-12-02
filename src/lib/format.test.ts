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
  it("formats euros", () => {
    expect(formatEur(20000, true)).toBe("€20,000");
    expect(formatEur(503.8)).toBe("€503.80");
  });
  it("signs gains and losses with a real minus", () => {
    expect(formatEurSigned(1234.4)).toBe("+€1,234");
    expect(formatEurSigned(-50)).toBe("−€50");
    expect(formatEurSigned(0)).toBe("€0");
    expect(formatPctSigned(0.1234)).toBe("+12.3%");
    expect(formatPctSigned(-0.05)).toBe("−5.0%");
  });
  it("formats shares and dates", () => {
    expect(formatShares(39)).toBe("39");
    expect(formatShares(39.69829)).toBe("39.6983");
    expect(formatDate("2023-01-02")).toBe("2 Jan 2023");
  });
});
