// Stands in for src/components/PriceSource.tsx in the SharePoint build: the notice is the site's, the
// footer says that the prices are saved in the page and that settings are not kept.
import type { PriceSeries } from "../src/lib/prices";

export { PriceNotice } from "../src/components/PriceSource";

export function PriceSource({ series }: { series: PriceSeries | null }) {
  return (
    <footer className="kit-footer">
      <span>
        Daily closing prices from Yahoo Finance
        {series ? `, saved in this page on ${new Date(series.fetchedAt).toLocaleString("en-GB")}` : ""}.
      </span>
      <span>Values before tax. Settings last until the page is opened again.</span>
    </footer>
  );
}
