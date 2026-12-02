import { describe, expect, it } from "vitest";
import { grantFactor, partialGrant, workedShare } from "./partialGrant";

const base = { partial: true, partTimePct: 100, leaveDate: "", grantDate: "2023-01-01" };
const vest = "2026-01-01"; // 1096 days

describe("partialGrant", () => {
  it("is the full grant while the switch is off, whatever the fields hold", () => {
    expect(partialGrant({ ...base, partial: false, partTimePct: 50, leaveDate: "2024-01-01" }, vest)).toBeNull();
    expect(grantFactor(null)).toBe(1);
  });

  it("takes the part-time percentage", () => {
    expect(partialGrant({ ...base, partTimePct: 80 }, vest)).toEqual({ partTime: 0.8, worked: 1, factor: 0.8 });
  });

  it("counts a leave date pro rata by days, from the grant date", () => {
    const p = partialGrant({ ...base, leaveDate: "2024-07-02" }, vest)!;
    expect(p.worked).toBeCloseTo(548 / 1096, 12);
    expect(p.factor).toBeCloseTo(0.5, 12);
  });

  it("multiplies part time and time worked", () => {
    const p = partialGrant({ ...base, partTimePct: 80, leaveDate: "2024-07-02" }, vest)!;
    expect(p.factor).toBeCloseTo(0.4, 12);
  });

  it("keeps the worked share between 0 and 1", () => {
    expect(workedShare("2023-01-01", "2022-06-01", vest)).toBe(0);
    expect(workedShare("2023-01-01", "2027-06-01", vest)).toBe(1);
    expect(workedShare("2023-01-01", "2023-01-01", vest)).toBe(0);
  });
});
