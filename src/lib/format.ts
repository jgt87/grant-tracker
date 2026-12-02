/** Pure helpers live in src/lib so they can be unit-tested without a DOM. */
export function formatCount(n: number, noun: string): string {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`invalid count: ${n}`);
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

// English text, Dutch number format: a period between thousands, a comma before decimals (D-013).
const LOCALE = "nl-NL";

/** The currency shown before the share's own currency is known (no prices yet): the default grant's. */
export const DEFAULT_CURRENCY = "EUR";

const moneyFormats = new Map<string, Intl.NumberFormat>();
/** A cached currency format; a code Intl does not know falls back to the number and the code. */
function moneyFormat(currency: string, digits: 0 | 2): Intl.NumberFormat | null {
  const key = `${currency}:${digits}`;
  if (!moneyFormats.has(key)) {
    try {
      moneyFormats.set(key, new Intl.NumberFormat(LOCALE, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }));
    } catch {
      return null;
    }
  }
  return moneyFormats.get(key) ?? null;
}
const plain0 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const plain2 = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct1 = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const shares4 = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
const whole = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });

/**
 * An amount in the share's currency (D-022); whole units when `whole` is set: "€ 20.000",
 * "€ 503,80", "US$ 1.234,50". An unknown code shows as "1.234,50 XYZ".
 */
export function formatMoney(n: number, currency: string, whole = false): string {
  const f = moneyFormat(currency, whole ? 0 : 2);
  if (f) return f.format(n);
  return `${(whole ? plain0 : plain2).format(n)} ${currency}`.trim();
}

/** A signed amount: "+€ 1.234" or "−€ 1.234" (a real minus sign). */
export function formatMoneySigned(n: number, currency: string, whole = true): string {
  const text = formatMoney(Math.abs(n), currency, whole);
  if (n > 0) return `+${text}`;
  if (n < 0) return `−${text}`;
  return text;
}

/** Signed percentage of a fraction: 0.123 → "+12,3%". */
export function formatPctSigned(fraction: number): string {
  const text = `${pct1.format(Math.abs(fraction * 100))}%`;
  if (fraction > 0) return `+${text}`;
  if (fraction < 0) return `−${text}`;
  return text;
}

/** Percentage of a fraction, no sign: 0.4 → "40,0%". */
export function formatPct(fraction: number): string {
  return `${pct1.format(fraction * 100)}%`;
}

/** Shares: whole numbers as they are, fractions with 4 decimals: "39,6983". */
export function formatShares(n: number): string {
  return Number.isInteger(n) ? whole.format(n) : shares4.format(n);
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "2023-01-02" → "2 Jan 2023". */
export function formatDate(iso: string): string {
  return dateFmt.format(new Date(`${iso}T00:00:00Z`));
}
