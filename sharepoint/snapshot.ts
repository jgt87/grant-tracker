// The prices of the SharePoint copy: a chart answer saved into the page when it was built
// (sharepoint/fetch-prices.mjs). A SharePoint HTML page may not call other sites, so it cannot load them.
import { parseChart, type PriceSeries } from "../src/lib/prices";

/** sharepoint/prices.json: the chart answer, with the first date asked for and the download time. */
export interface Snapshot {
  from: string;
  fetchedAt: string;
  chart: unknown;
}

export function readSnapshot(raw: Snapshot): PriceSeries {
  return parseChart(raw, raw.from, raw.fetchedAt);
}

/** The saved prices for `symbol`; another symbol gets no prices and a notice that says why. */
export function snapshotState(series: PriceSeries, symbol: string): { series: PriceSeries | null; error: string | null } {
  if (symbol.trim().toUpperCase() === series.symbol.toUpperCase()) return { series, error: null };
  return {
    series: null,
    error: `This SharePoint copy holds the prices of ${series.symbol} only, saved on ${series.fetchedAt.slice(0, 10)}. Use the website for another share.`,
  };
}
