import { describe, expect, it } from "vitest";
import { countdownIso, countdownText, countdownTo, grantStartMs, msToNextSecond } from "./countdown";

describe("grantStartMs", () => {
  it("is 00:01 local time on the grant date", () => {
    const d = new Date(grantStartMs("2027-01-01"));
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()]).toEqual([2027, 0, 1, 0, 1, 0]);
  });
});

describe("countdownTo", () => {
  const start = grantStartMs("2027-01-01");
  it("splits the time left into days, hours, minutes and seconds", () => {
    const now = start - (29 * 86400 + 23 * 3600 + 59 * 60 + 12) * 1000;
    expect(countdownTo(start, now)).toEqual({ days: 29, hours: 23, minutes: 59, seconds: 12 });
  });
  it("rounds a part second up, so it shows 00:00:01 until the start", () => {
    expect(countdownTo(start, start - 300)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 });
  });
  it("is null from the start on", () => {
    expect(countdownTo(start, start)).toBeNull();
    expect(countdownTo(start, start + 1000)).toBeNull();
  });
});

describe("countdownIso and msToNextSecond", () => {
  it("writes an ISO duration and waits for the next change of the shown second", () => {
    expect(countdownIso({ days: 29, hours: 23, minutes: 59, seconds: 12 })).toBe("P29DT23H59M12S");
    expect(msToNextSecond(10_000, 1_250)).toBe(750);
    expect(msToNextSecond(10_000, 1_000)).toBe(1000);
  });
});

describe("countdownText", () => {
  it("shows the days and a clock, and only the clock on the last day", () => {
    expect(countdownText({ days: 29, hours: 23, minutes: 59, seconds: 12 })).toBe("in 29 days 23:59:12");
    expect(countdownText({ days: 1, hours: 0, minutes: 0, seconds: 5 })).toBe("in 1 day 00:00:05");
    expect(countdownText({ days: 0, hours: 3, minutes: 4, seconds: 5 })).toBe("in 03:04:05");
  });
});
