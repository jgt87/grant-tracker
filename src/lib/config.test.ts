import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG,
  REAL_GRANT_DATE,
  REAL_GRANT_PRICE,
  defaultsFor,
  fixedPriceFor,
  isDefaultConfig,
  getStoredTestDate,
  loadConfig,
  moveToRealGrantOnce,
  normalizeConfig,
  persistTestDate,
  realGrantConfig,
  saveConfig,
  testGrantConfig,
} from "./config";

/** An in-memory stand-in for localStorage. */
function memoryStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), map: m };
}

describe("defaults of the grant in use", () => {
  const real = realGrantConfig(DEFAULT_CONFIG);

  it("are the test or the real grant's defaults", () => {
    expect(defaultsFor(DEFAULT_CONFIG)).toEqual(DEFAULT_CONFIG);
    expect(defaultsFor({ grantDate: "2024-07-15" })).toEqual(DEFAULT_CONFIG);
    expect(defaultsFor(real)).toEqual({ ...DEFAULT_CONFIG, grantDate: REAL_GRANT_DATE, asOf: "" });
  });

  it("see any changed setting, for both grants", () => {
    expect(isDefaultConfig(DEFAULT_CONFIG)).toBe(true);
    expect(isDefaultConfig(real)).toBe(true);
    expect(isDefaultConfig({ ...DEFAULT_CONFIG, grantDate: "2024-07-15" })).toBe(false);
    expect(isDefaultConfig({ ...DEFAULT_CONFIG, includeDividends: true })).toBe(false);
    expect(isDefaultConfig({ ...real, amountEur: 25000 })).toBe(false);
    expect(isDefaultConfig({ ...real, asOf: "2026-06-01" })).toBe(false);
  });
});

describe("one-time move to the real grant", () => {
  const savedTest = JSON.stringify({ codec: 2, ...DEFAULT_CONFIG, grantDate: "2024-07-15", amountEur: 25000 });

  it("does nothing before the real grant date", () => {
    const s = memoryStorage();
    s.map.set("grant-tracker:config", savedTest);
    expect(moveToRealGrantOnce("2026-12-31", s)).toBeNull();
    expect(s.map.has("grant-tracker:real-grant-day-done")).toBe(false);
  });

  it("moves saved test settings once, keeping the other settings and the test date", () => {
    const s = memoryStorage();
    s.map.set("grant-tracker:config", savedTest);
    const moved = moveToRealGrantOnce("2027-01-02", s)!;
    expect(moved.grantDate).toBe(REAL_GRANT_DATE);
    expect(moved.amountEur).toBe(25000);
    expect(loadConfig(s, "2027-01-02").grantDate).toBe(REAL_GRANT_DATE);
    expect(getStoredTestDate(s)).toBe("2024-07-15");
    // A later choice of the test grant stays: the move ran once.
    saveConfig(testGrantConfig(moved, getStoredTestDate(s)), s);
    expect(moveToRealGrantOnce("2027-01-03", s)).toBeNull();
    expect(loadConfig(s, "2027-01-03").grantDate).toBe("2024-07-15");
  });

  it("only marks the move when nothing is saved or the real grant is already in use", () => {
    const empty = memoryStorage();
    expect(moveToRealGrantOnce("2027-01-01", empty)).toBeNull();
    expect(empty.map.get("grant-tracker:real-grant-day-done")).toBe("2027-01-01");
    expect(empty.map.has("grant-tracker:config")).toBe(false);

    const real = memoryStorage();
    const savedReal = JSON.stringify({ codec: 2, ...realGrantConfig(DEFAULT_CONFIG), amountEur: 25000 });
    real.map.set("grant-tracker:config", savedReal);
    expect(moveToRealGrantOnce("2027-01-01", real)).toBeNull();
    expect(real.map.get("grant-tracker:real-grant-day-done")).toBe("2027-01-01");
    expect(real.map.get("grant-tracker:config")).toBe(savedReal);
    expect(real.map.has("grant-tracker:test-grant-date")).toBe(false);
  });

  it("does nothing without storage, or when storage fails", () => {
    expect(moveToRealGrantOnce("2027-01-01", null)).toBeNull();
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(moveToRealGrantOnce("2027-01-01", broken)).toBeNull();
  });

  it("leaves saved settings that fail to decode, and tries again next time", () => {
    const s = memoryStorage();
    s.map.set("grant-tracker:config", "{nope");
    expect(moveToRealGrantOnce("2027-01-01", s)).toBeNull();
    expect(s.map.get("grant-tracker:config")).toBe("{nope");
    expect(s.map.has("grant-tracker:real-grant-day-done")).toBe(false);
  });
});

describe("test grant date", () => {
  it("falls back to the default test date when nothing is stored", () => {
    const s = memoryStorage();
    expect(getStoredTestDate(s)).toBeNull();
    expect(testGrantConfig(realGrantConfig(DEFAULT_CONFIG), getStoredTestDate(s)).grantDate).toBe("2023-01-01");
  });

  it("goes back to the last test date after a switch to the real grant", () => {
    const s = memoryStorage();
    const test = { ...DEFAULT_CONFIG, grantDate: "2024-07-15", amountEur: 25000 };
    persistTestDate(test.grantDate, s);
    const back = testGrantConfig(realGrantConfig(test), getStoredTestDate(s));
    expect(back.grantDate).toBe("2024-07-15");
    expect(back.amountEur).toBe(25000);
    expect(back.asOf).toBe("");
  });

  it("never stores the real date, and reads a bad stored value as none", () => {
    const s = memoryStorage();
    persistTestDate(REAL_GRANT_DATE, s);
    expect(s.map.size).toBe(0);
    s.map.set("grant-tracker:test-grant-date", "not a date");
    expect(getStoredTestDate(s)).toBeNull();
    s.map.set("grant-tracker:test-grant-date", REAL_GRANT_DATE);
    expect(getStoredTestDate(s)).toBeNull();
  });

  it("survives storage that throws", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(getStoredTestDate(broken)).toBeNull();
    expect(() => persistTestDate("2024-07-15", broken)).not.toThrow();
  });
});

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
  it("uses fractional shares by default", () => {
    expect(DEFAULT_CONFIG.rounding).toBe("fractional");
  });

  it("moves settings saved before codec 2 from the old whole-share default to fractional shares", () => {
    const old = JSON.stringify({ ...DEFAULT_CONFIG, rounding: "floor" });
    expect(loadConfig({ getItem: () => old }).rounding).toBe("fractional");
  });

  it("keeps whole shares when chosen in codec 2", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    saveConfig({ ...DEFAULT_CONFIG, rounding: "floor" }, storage);
    expect(loadConfig(storage).rounding).toBe("floor");
  });

  it("applies the real grant's fixed price only on the real grant date", () => {
    expect(fixedPriceFor({ grantDate: REAL_GRANT_DATE }, 1250)).toBe(1250);
    expect(fixedPriceFor({ grantDate: "2023-01-01" }, 1250)).toBeNull();
    expect(REAL_GRANT_PRICE).toBeNull(); // not known until the close of 31 Dec 2026
  });

  it("ignores broken JSON", () => {
    expect(loadConfig({ getItem: () => "{nope" }, "2026-12-02")).toEqual(DEFAULT_CONFIG);
  });

  it("starts on the test grant before the real grant date and on the real grant from that day", () => {
    const none = { getItem: () => null };
    expect(loadConfig(none, "2026-12-31").grantDate).toBe("2023-01-01");
    expect(loadConfig(none, REAL_GRANT_DATE)).toEqual(realGrantConfig(DEFAULT_CONFIG));
    expect(loadConfig(none, "2028-05-01").grantDate).toBe(REAL_GRANT_DATE);
  });

  it("keeps saved settings after the real grant date, so a chosen test grant stays", () => {
    const saved = JSON.stringify({ codec: 2, ...DEFAULT_CONFIG, grantDate: "2024-07-15" });
    expect(loadConfig({ getItem: () => saved }, "2027-03-01").grantDate).toBe("2024-07-15");
  });
});
