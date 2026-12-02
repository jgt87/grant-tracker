import { describe, expect, it } from "vitest";
import { addDays, addYears, daysBetween, isIsoDate, localToday, toUnixSeconds } from "./dates";

describe("dates", () => {
  it("validates calendar dates", () => {
    expect(isIsoDate("2024-02-29")).toBe(true);
    expect(isIsoDate("2023-02-29")).toBe(false);
    expect(isIsoDate("2023-1-1")).toBe(false);
    expect(isIsoDate(20230101)).toBe(false);
  });
  it("adds years and days and counts days", () => {
    expect(addYears("2027-01-01", 3)).toBe("2030-01-01");
    expect(addYears("2024-02-29", 1)).toBe("2025-02-28");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(daysBetween("2027-01-01", "2030-01-01")).toBe(1096);
    expect(daysBetween("2030-01-01", "2027-01-01")).toBe(-1096);
  });
  it("rejects an invalid date", () => {
    expect(() => addDays("2027-13-01", 1)).toThrow(RangeError);
  });
  it("gives the local date and Unix seconds", () => {
    expect(localToday(new Date(2026, 11, 2, 23, 30))).toBe("2026-12-02");
    expect(toUnixSeconds("2023-01-01")).toBe(1672531200);
  });
});
