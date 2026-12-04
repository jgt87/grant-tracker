import defaults from "../data/default-grant.json";
import { isIsoDate, localToday } from "./dates";

export type ReferencePrice = "close-before" | "close-on-or-after" | "average-before";
export type Rounding = "floor" | "fractional";
/** How the grant is given: as a value (converted to shares) or as a share count (D-023). */
export type GrantBy = "amount" | "shares";

export interface GrantConfig {
  /** Ticker at the price source, e.g. ASML.AS (Euronext Amsterdam, EUR). */
  symbol: string;
  /**
   * Grant value in the share's own currency (D-022), converted to a share count at the reference
   * price. The key keeps its first name, so settings saved in browsers still load.
   */
  amountEur: number;
  /** Whether the grant is the value above or the share count below (D-023). */
  grantBy: GrantBy;
  /** The granted share count, used when `grantBy` is "shares"; its value is set by the reference price. */
  shareCount: number;
  /** A partial grant: the part-time percentage and the leave date below apply (D-025). */
  partial: boolean;
  /** Part-time percentage, above 0 and at most 100; 100 is full time. */
  partTimePct: number;
  /** Leave date (YYYY-MM-DD) for a grant pro rata by days worked; empty means no leave date. */
  leaveDate: string;
  /** Grant date, YYYY-MM-DD. */
  grantDate: string;
  /** Years from grant date to vest date. */
  vestYears: number;
  /** How the share count's price is chosen. */
  referencePrice: ReferencePrice;
  /** Trading days in the average, for "average-before". */
  averageDays: number;
  /** Whole shares (rounded down) or fractional shares. */
  rounding: Rounding;
  /** Add dividends paid per share during vesting to the value. */
  includeDividends: boolean;
  /** View the tracker as on this date (YYYY-MM-DD); empty means today. */
  asOf: string;
}

const REFERENCE_PRICES: readonly ReferencePrice[] = ["close-before", "close-on-or-after", "average-before"];
const ROUNDINGS: readonly Rounding[] = ["floor", "fractional"];
const GRANT_BYS: readonly GrantBy[] = ["amount", "shares"];

const STORAGE_KEY = "grant-tracker:config";

function pick<T>(value: unknown, ok: (v: unknown) => v is T, fallback: T): T {
  return ok(value) ? value : fallback;
}

const isPositive = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;
const isWholeIn = (min: number, max: number) => (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const isSymbol = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9.\-^=]{1,20}$/.test(v);
const isOneOf = <T extends string>(list: readonly T[]) => (v: unknown): v is T =>
  typeof v === "string" && (list as readonly string[]).includes(v);
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isOptionalDate = (v: unknown): v is string => v === "" || isIsoDate(v);
const isPercent = (v: unknown): v is number => isPositive(v) && v <= 100;

/** Fills every missing or invalid field from `base` (or the built-in fallbacks). */
export function normalizeConfig(raw: unknown, base: GrantConfig | null): GrantConfig {
  const r = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const b: GrantConfig = base ?? {
    symbol: "ASML.AS",
    amountEur: 20000,
    grantBy: "amount",
    shareCount: 40,
    partial: false,
    partTimePct: 100,
    leaveDate: "",
    grantDate: "2027-01-01",
    vestYears: 3,
    referencePrice: "close-before",
    averageDays: 20,
    rounding: "fractional",
    includeDividends: false,
    asOf: "",
  };
  return {
    symbol: pick(r.symbol, isSymbol, b.symbol).toUpperCase(),
    amountEur: pick(r.amountEur, isPositive, b.amountEur),
    grantBy: pick(r.grantBy, isOneOf(GRANT_BYS), b.grantBy),
    shareCount: pick(r.shareCount, isPositive, b.shareCount),
    partial: pick(r.partial, isBool, b.partial),
    partTimePct: pick(r.partTimePct, isPercent, b.partTimePct),
    leaveDate: pick(r.leaveDate, isOptionalDate, b.leaveDate),
    grantDate: pick(r.grantDate, isIsoDate, b.grantDate),
    vestYears: pick(r.vestYears, isWholeIn(1, 10), b.vestYears),
    referencePrice: pick(r.referencePrice, isOneOf(REFERENCE_PRICES), b.referencePrice),
    averageDays: pick(r.averageDays, isWholeIn(1, 250), b.averageDays),
    rounding: pick(r.rounding, isOneOf(ROUNDINGS), b.rounding),
    includeDividends: pick(r.includeDividends, isBool, b.includeDividends),
    asOf: pick(r.asOf, isOptionalDate, b.asOf),
  };
}

/** Built-in values from src/data/default-grant.json. */
export const DEFAULT_CONFIG: GrantConfig = normalizeConfig(defaults, null);

/** The date of the real grant; any other grant date is a test on past prices. */
export const REAL_GRANT_DATE: string = isIsoDate(defaults.realGrantDate) ? defaults.realGrantDate : "2027-01-01";

/** The fixed price per share of the real grant, from src/data/default-grant.json; null until it is known. */
export const REAL_GRANT_PRICE: number | null = toPrice((defaults as { realGrantPrice?: unknown }).realGrantPrice);

function toPrice(value: unknown): number | null {
  return isPositive(value) ? value : null;
}

/** The fixed price for these settings: the real grant's price on the real grant date, else none. */
export function fixedPriceFor(config: Pick<GrantConfig, "grantDate">, price: number | null = REAL_GRANT_PRICE): number | null {
  return config.grantDate === REAL_GRANT_DATE ? price : null;
}

/** The settings for the real grant: the test settings with the real grant date and no view date. */
export function realGrantConfig(config: GrantConfig): GrantConfig {
  return { ...config, grantDate: REAL_GRANT_DATE, asOf: "" };
}

/**
 * The shape of saved settings. 1 (or no marker): whole shares were the default, so a saved
 * "floor" was not a choice. 2: fractional shares are the default (D-008).
 */
const CODEC = 2;

/** Brings saved settings of an older codec up to the current one. */
export function upgradeConfig(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) return raw;
  const r = { ...(raw as Record<string, unknown>) };
  if (r.codec !== CODEC) {
    if (r.rounding === "floor") r.rounding = "fractional";
    r.codec = CODEC;
  }
  return r;
}

/**
 * The settings a browser with none saved starts on (D-018): the test grant until the real grant
 * date, the real grant from that day on. Saved settings always win, so a choice made stays.
 */
export function startConfig(today: string): GrantConfig {
  return today >= REAL_GRANT_DATE ? realGrantConfig(DEFAULT_CONFIG) : DEFAULT_CONFIG;
}

export function loadConfig(storage: Pick<Storage, "getItem"> | null = safeStorage(), today: string = localToday()): GrantConfig {
  const text = storage?.getItem(STORAGE_KEY);
  if (!text) return startConfig(today);
  try {
    return decodeSaved(text);
  } catch {
    return startConfig(today);
  }
}

/** Saved settings text as settings; throws when the text is not JSON. */
function decodeSaved(text: string): GrantConfig {
  return normalizeConfig(upgradeConfig(JSON.parse(text)), DEFAULT_CONFIG);
}

export function saveConfig(config: GrantConfig, storage: Pick<Storage, "setItem"> | null = safeStorage()): void {
  storage?.setItem(STORAGE_KEY, JSON.stringify({ codec: CODEC, ...config }));
}

/** The default settings of the grant in use: the real grant's when its date is set, else the test grant's. */
export function defaultsFor(config: Pick<GrantConfig, "grantDate">): GrantConfig {
  return config.grantDate === REAL_GRANT_DATE ? realGrantConfig(DEFAULT_CONFIG) : DEFAULT_CONFIG;
}

/** True when every setting equals the default of the grant in use (D-017: then no reset button shows). */
export function isDefaultConfig(config: GrantConfig): boolean {
  const d = defaultsFor(config);
  return (Object.keys(d) as (keyof GrantConfig)[]).every((k) => config[k] === d[k]);
}

/**
 * The last test grant date, kept apart from the settings (D-016): the settings hold the real date
 * while the real grant is in use, so the way back to the test grant reads it from here. One key, a
 * plain ISO date; anything else (or the real date) reads as none, and the default test date is used.
 */
const TEST_DATE_KEY = "grant-tracker:test-grant-date";

export function getStoredTestDate(storage: Pick<Storage, "getItem"> | null = safeStorage()): string | null {
  try {
    const v = storage?.getItem(TEST_DATE_KEY) ?? null;
    return isIsoDate(v) && v !== REAL_GRANT_DATE ? v : null;
  } catch {
    return null;
  }
}

/** Keeps a test grant's date; the real grant date is never stored as a test date. */
export function persistTestDate(date: string, storage: Pick<Storage, "setItem"> | null = safeStorage()): void {
  if (!isIsoDate(date) || date === REAL_GRANT_DATE) return;
  try {
    storage?.setItem(TEST_DATE_KEY, date);
  } catch {
    // Storage full or blocked: the way back then uses the default test date.
  }
}

/** The settings for the test grant: the current settings with the stored test date, else the default one. */
export function testGrantConfig(config: GrantConfig, storedDate: string | null): GrantConfig {
  return { ...config, grantDate: storedDate ?? DEFAULT_CONFIG.grantDate, asOf: "" };
}

/** Set once the one-time move to the real grant ran in this browser (D-018); holds the day it ran. */
const REAL_DAY_KEY = "grant-tracker:real-grant-day-done";

/**
 * The one-time move to the real grant (D-018): on the first load on or after the real grant date,
 * saved test settings become the real grant's, with the other settings and the test date kept (so
 * the toggle goes back to it). Runs once per browser. Saved settings that fail to decode are left
 * as they are and the move is tried again on the next load. Returns the moved settings, else null.
 */
export function moveToRealGrantOnce(today: string, storage: Pick<Storage, "getItem" | "setItem"> | null = safeStorage()): GrantConfig | null {
  if (!storage || today < REAL_GRANT_DATE) return null;
  try {
    return storage.getItem(REAL_DAY_KEY) ? null : runRealGrantMove(today, storage);
  } catch {
    return null;
  }
}

/**
 * One run of the move. Throws before the run is marked when saved settings fail to decode, so the
 * caller leaves them as they are and the next load tries again.
 */
function runRealGrantMove(today: string, storage: Pick<Storage, "getItem" | "setItem">): GrantConfig | null {
  const text = storage.getItem(STORAGE_KEY);
  const saved = text ? decodeSaved(text) : null;
  storage.setItem(REAL_DAY_KEY, today);
  if (!saved || saved.grantDate === REAL_GRANT_DATE) return null;
  persistTestDate(saved.grantDate, storage);
  const moved = realGrantConfig(saved);
  saveConfig(moved, storage);
  return moved;
}

export function safeStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}
