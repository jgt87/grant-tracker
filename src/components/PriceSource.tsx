import { formatDate } from "../lib/format";
import type { PriceSeries } from "../lib/prices";
import { Icon } from "../styles/kit/react/Icon";

/** The kit's notice when a download failed; saved prices stay on screen. */
export function PriceNotice({ error, series }: { error: string | null; series: PriceSeries | null }) {
  if (!error) return null;
  return (
    <div className="kit-notice" role="alert">
      <Icon name="info" />
      <div>
        <p className="kit-notice__title">Prices not updated</p>
        {error}
        {series ? ` The page shows the saved prices of ${formatDate(series.fetchedAt.slice(0, 10))}.` : ""}
      </div>
    </div>
  );
}

/** The kit's page footer: where the prices come from and what stays local. */
export function PriceSource({ series }: { series: PriceSeries | null }) {
  return (
    <footer className="kit-footer">
      <span>
        Daily closing prices from Yahoo Finance
        {series ? `, downloaded ${new Date(series.fetchedAt).toLocaleString("en-GB")}` : ""}.
      </span>
      <span>Values before tax. Settings and prices stay in this browser.</span>
    </footer>
  );
}
