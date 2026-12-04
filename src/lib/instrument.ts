/**
 * What the page says about the share in the settings (D-022): its name, exchange and currency come
 * from the price source for the symbol entered, so every text and amount follows that symbol. Until
 * prices for the symbol have loaded, the symbol itself stands in for the name and the default
 * currency is used.
 */
import { DEFAULT_CURRENCY } from "./format";
import type { PriceSeries } from "./prices";

export interface Instrument {
  symbol: string;
  /** The source's name, or the symbol when none is known yet. */
  name: string;
  exchange: string | null;
  currency: string;
  /** True when the source's data for this symbol has loaded. */
  known: boolean;
}

const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

/** The share of `symbol`, from a price series only when that series is for the same symbol. */
export function instrumentOf(symbol: string, series: PriceSeries | null): Instrument {
  const match = series !== null && text(series.symbol).toUpperCase() === symbol.trim().toUpperCase();
  const name = match ? text(series.name) : "";
  const exchange = match ? text(series.exchange) : "";
  const currency = match ? text(series.currency) : "";
  return {
    symbol,
    name: name || symbol,
    exchange: exchange || null,
    currency: currency || DEFAULT_CURRENCY,
    known: match,
  };
}

/**
 * The words after the share's name in the page heading, "ASML Holding N.V. grant tracker"; a phone
 * shows them to screen readers only (Header.tsx).
 */
export const TITLE_SUFFIX = " grant tracker";

/** The browser tab: "ASML.AS grant tracker"; the symbol is short enough for a tab. */
export function tabTitle(i: Instrument): string {
  return i.symbol ? `${i.symbol} grant tracker` : "Grant tracker";
}

/** The label of the grant amount field: "Grant value in EUR". */
export function amountLabel(i: Instrument): string {
  return `Grant value in ${i.currency}`;
}

/** The help under the symbol field: what the symbol stands for, or how to write one. */
export function symbolHelp(i: Instrument): string {
  if (!i.known) return "A ticker as Yahoo Finance writes it, such as ASML.AS or AAPL.";
  const where = i.exchange ? ` on ${i.exchange}` : "";
  const name = i.name === i.symbol ? "" : ` is ${i.name}`;
  return `${i.symbol}${name}${where}, in ${i.currency}. The grant value is in the same currency.`;
}
