import { describe, expect, it } from "vitest";
import { axisFromTwoPoints, bandPath } from "./grantBands";

// A plot 260 px high: 0 at y 260, 100 at y 0.
const toY = (v: number) => 260 - v * 2.6;

describe("bandPath", () => {
  it("is empty when no day is on its side", () => {
    expect(bandPath([60, 50, 70], 50, toY, "loss")).toBe("");
    expect(bandPath([40, 50, 30], 50, toY, "gain")).toBe("");
    expect(bandPath([], 50, toY, "gain")).toBe("");
  });

  it("runs a loss along the lower of value and granted value, and back along the granted value", () => {
    expect(bandPath([60, 40, 50], 50, toY, "loss")).toBe("M0,130L0,130L50,156L100,130L100,130Z");
  });

  it("runs a gain along the higher of value and granted value", () => {
    expect(bandPath([60, 40, 50], 50, toY, "gain")).toBe("M0,130L0,104L50,130L100,130L100,130Z");
  });

  it("stops at the first day still ahead, but keeps the x scale of all days", () => {
    expect(bandPath([40, 40, null, null, null], 50, toY, "loss")).toBe("M0,130L0,156L25,156L25,130Z");
  });
});

describe("axisFromTwoPoints", () => {
  it("maps through 0 and the granted value", () => {
    const y = axisFromTwoPoints(260, 50, 130)!;
    expect(y(0)).toBe(260);
    expect(y(50)).toBe(130);
    expect(y(100)).toBe(0);
  });

  it("refuses points that give no scale", () => {
    expect(axisFromTwoPoints(260, 0, 130)).toBeNull();
    expect(axisFromTwoPoints(130, 50, 130)).toBeNull();
    expect(axisFromTwoPoints(Number.NaN, 50, 130)).toBeNull();
  });
});
