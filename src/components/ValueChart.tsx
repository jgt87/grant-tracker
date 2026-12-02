import { useMemo } from "react";
import { valueChartData } from "../lib/chartData";
import type { GrantConfig } from "../lib/config";
import { formatDate, formatEur } from "../lib/format";
import type { Timeline } from "../lib/grant";
import { Chart } from "../styles/kit/react/Chart";

interface Props {
  timeline: Timeline;
  config: GrantConfig;
}

/** The grant's value per trading day, on the shared kit's line chart, with the grant value as a reference line. */
export function ValueChart({ timeline: t, config }: Props) {
  const data = useMemo(() => {
    const { labels, values } = valueChartData(t, config.includeDividends);
    return {
      labels,
      series: [{ name: "", values }],
      // No fill under the line: the plot area has its own blue gradient (terminal.css, D-010).
      area: false,
      targets: t.grantedValue > 0 ? [{ value: t.grantedValue, label: "Granted" }] : [],
      format: (v: number | null) => (v === null ? "Not yet" : formatEur(v, true)),
      empty: "No prices for this period yet.",
    };
  }, [t, config.includeDividends]);

  if (t.phase === "pending") {
    return (
      <div className="kit-empty">
        <p className="kit-empty__title">The chart starts on {formatDate(t.grantDate)}</p>
        <p className="kit-muted">Until then the figures above are an estimate at the latest price.</p>
      </div>
    );
  }
  const first = t.points[0];
  const last = t.points[t.points.length - 1];
  const label =
    first && last
      ? `Grant value per trading day from ${formatDate(first.date)} to ${formatDate(last.date)}; the milestones table lists the key values.`
      : "Grant value per trading day";
  return <Chart kind="line" data={data} label={label} height={300} />;
}
