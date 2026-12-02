/**
 * The CSV export of the value per trading day (D-019): one row per close, the same days as the chart.
 * Written for a Dutch spreadsheet (D-013): ";" between values, a decimal comma, no thousands
 * separator, ISO dates. Pure; ExportButton.tsx writes the file with the kit's toCsv and download.
 * design: no leading-quote guard against formula cells: every cell is a date or a number this
 * module writes, no typed text reaches the file, and a "'" would turn a loss ("-259,00") into text.
 */
import type { GrantConfig } from "./config";
import { pointTotal, type Timeline } from "./grant";

export interface CsvExport {
  fileName: string;
  columns: { key: string; label: string }[];
  rows: Record<string, string>[];
}

/** The columns; amounts carry the share's currency code in their label (D-022). */
function columns(currency: string) {
  return [
    { key: "date", label: "Date" },
    { key: "close", label: `Close (${currency})` },
    { key: "shares", label: "Shares" },
    { key: "value", label: `Value (${currency})` },
    { key: "dividends", label: `Dividends since grant (${currency})` },
    { key: "total", label: `Total (${currency})` },
    { key: "change", label: `Change vs granted value (${currency})` },
    { key: "changePct", label: "Change vs granted value (%)" },
  ];
}

const formats = new Map<number, Intl.NumberFormat>();
/** A number with a decimal comma and `digits` decimals, no grouping: "48059,12", "-259,00". */
export function csvNumber(n: number, digits: number): string {
  let f = formats.get(digits);
  if (!f) {
    f = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false });
    formats.set(digits, f);
  }
  // Intl may write a real minus sign; spreadsheets read only the hyphen-minus as a negative number.
  return f.format(n).replace(String.fromCharCode(0x2212), "-");
}

/** A file name from the symbol and the dates, with only letters, digits, dot and dash. */
function fileName(config: GrantConfig, last: string): string {
  const symbol = config.symbol.replace(/[^A-Za-z0-9.-]/g, "_");
  return `grant-${symbol}-${config.grantDate}-to-${last}.csv`;
}

/** The export of a timeline, or null when it has no closes yet (a grant still ahead). */
export function csvExport(t: Timeline, config: GrantConfig, currency: string): CsvExport | null {
  const last = t.points[t.points.length - 1];
  if (!last) return null;
  const base = t.grantedValue;
  const rows = t.points.map((p) => {
    const total = pointTotal(p, config.includeDividends);
    return {
      date: p.date,
      close: csvNumber(p.close, 2),
      shares: csvNumber(t.shares, 4),
      value: csvNumber(p.value, 2),
      dividends: csvNumber(p.dividends, 2),
      total: csvNumber(total, 2),
      change: csvNumber(total - base, 2),
      changePct: base > 0 ? csvNumber(((total - base) / base) * 100, 2) : "",
    };
  });
  return { fileName: fileName(config, last.date), columns: columns(currency), rows };
}
