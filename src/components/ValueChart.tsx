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
      // The fill under the line takes the blue gradient below (terminal.css, D-011).
      area: true,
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
  return (
    <div className="grant-chart">
      <AreaFill />
      <Chart kind="line" data={data} label={label} height={300} />
    </div>
  );
}

/** The gradient under the value line: light blue at the top of the fill, dark blue at the baseline. */
function AreaFill() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="grant-area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--chart-area-top)" }} />
          <stop offset="100%" style={{ stopColor: "var(--chart-area-bottom)" }} />
        </linearGradient>
      </defs>
    </svg>
  );
}
