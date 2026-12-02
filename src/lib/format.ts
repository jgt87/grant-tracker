/** Pure helpers live in src/lib so they can be unit-tested without a DOM. */
export function formatCount(n: number, noun: string): string {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`invalid count: ${n}`);
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

// English text with euro amounts (design: D-002).
const LOCALE = "en-IE";

const eur0 = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const eur2 = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Euros; whole euros when `whole` is set. */
export function formatEur(n: number, whole = false): string {
  return (whole ? eur0 : eur2).format(n);
}

/** Signed euros: "+€1,234" or "−€1,234" (a real minus sign). */
export function formatEurSigned(n: number, whole = true): string {
  const text = formatEur(Math.abs(n), whole);
  if (n > 0) return `+${text}`;
  if (n < 0) return `−${text}`;
  return text;
}

/** Signed percentage of a fraction: 0.123 → "+12.3%". */
export function formatPctSigned(fraction: number): string {
  const text = `${Math.abs(fraction * 100).toFixed(1)}%`;
  if (fraction > 0) return `+${text}`;
  if (fraction < 0) return `−${text}`;
  return text;
}

/** Shares: whole numbers as they are, fractions with 4 decimals. */
export function formatShares(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(4);
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "2023-01-02" → "2 Jan 2023". */
export function formatDate(iso: string): string {
  return dateFmt.format(new Date(`${iso}T00:00:00Z`));
}
