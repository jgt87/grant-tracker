import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, loadConfig, normalizeConfig, saveConfig } from "./config";

describe("normalizeConfig", () => {
  it("keeps valid fields and replaces invalid ones", () => {
    const c = normalizeConfig(
      { symbol: "asml", amountEur: -5, grantDate: "2027-02-30", vestYears: 4, rounding: "up", asOf: "2024-06-01" },
      DEFAULT_CONFIG,
    );
    expect(c.symbol).toBe("ASML");
    expect(c.amountEur).toBe(DEFAULT_CONFIG.amountEur);
    expect(c.grantDate).toBe(DEFAULT_CONFIG.grantDate);
    expect(c.vestYears).toBe(4);
    expect(c.rounding).toBe(DEFAULT_CONFIG.rounding);
    expect(c.asOf).toBe("2024-06-01");
  });

  it("starts in test mode on a past grant date", () => {
    expect(DEFAULT_CONFIG.grantDate < "2026-12-01").toBe(true);
    expect(DEFAULT_CONFIG.amountEur).toBe(20000);
    expect(DEFAULT_CONFIG.vestYears).toBe(3);
  });
});

describe("loadConfig / saveConfig", () => {
  it("round-trips through storage", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    saveConfig({ ...DEFAULT_CONFIG, grantDate: "2027-01-01" }, storage);
    expect(loadConfig(storage).grantDate).toBe("2027-01-01");
  });
  it("ignores broken JSON", () => {
    expect(loadConfig({ getItem: () => "{nope" })).toEqual(DEFAULT_CONFIG);
  });
});
