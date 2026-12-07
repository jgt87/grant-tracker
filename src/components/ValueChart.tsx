import { useMemo, useRef, type CSSProperties } from "react";
import { axisRoom, valueChartData } from "../lib/chartData";
import type { GrantConfig } from "../lib/config";
import { formatDate, formatMoney } from "../lib/format";
import type { Timeline } from "../lib/grant";
import { Chart } from "../styles/kit/react/Chart";
import { GrantBands } from "./GrantBands";
import { HoverDot } from "./HoverDot";

interface Props {
  timeline: Timeline;
  config: GrantConfig;
  currency: string;
}

/** The grant's value per trading day, on the shared kit's line chart, with the grant value as a reference line. */
export function ValueChart({ timeline: t, config, currency }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const { data, quarters } = useMemo(() => {
    const { labels, values, quarterCloses } = valueChartData(t, config.includeDividends);
    const span = Math.max(1, labels.length - 1);
    const chart = {
      labels,
      series: [{ name: "", values }],
      // No kit fill: the gain and loss bands start at the granted value (GrantBands, D-015).
      area: false,
      // The value axis fits the values and the granted value, with room above and below, instead of
      // starting at 0, so the line fills the plot (D-027).
      zero: false,
      room: axisRoom(values, t.grantedValue),
      // The line only: its label is hidden (terminal.css, D-015); GrantBands reads the line's y.
      targets: t.grantedValue > 0 ? [{ value: t.grantedValue, label: "Granted" }] : [],
      format: (v: number | null) => (v === null ? "Not yet" : formatMoney(v, currency, true)),
      empty: "No prices for this period yet.",
    };
    // The kit spaces the days evenly over the plot width, so a day's x is its share of the span.
    return { data: chart, quarters: quarterCloses.map((i) => (i / span) * 100) };
  }, [t, config.includeDividends, currency]);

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
    <div className="grant-chart" ref={host} style={{ "--grant-plot-height": `${PLOT_HEIGHT}px`, "--grant-chart-height": `${CHART_HEIGHT}px` } as CSSProperties}>
      {/* Before the chart: it shares z 2 with the kit's tooltip, which must paint above it (terminal.css). */}
      <HoverDot host={host} />
      <Chart kind="line" data={data} label={label} height={CHART_HEIGHT} />
      <GrantBands host={host} values={data.series[0]!.values} granted={t.grantedValue} plotHeight={PLOT_HEIGHT} />
      <QuarterLines xs={quarters} />
    </div>
  );
}

/** A dotted vertical line at each quarterly close, laid over the kit's plot box (terminal.css). The
    x values are percentages of the plot width; the strokes keep their pixel width (non-scaling). */
function QuarterLines({ xs }: { xs: number[] }) {
  if (!xs.length) return null;
  return (
    <svg className="grant-chart__quarters" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {xs.map((x) => (
        <line key={x} x1={x} x2={x} y1={0} y2={1} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

/**
 * design: the plot is as high as the milestones table below it with its seven rows (306 px at the
 * kit's row height), as the operator asked; the chart adds the kit's fixed padding (12 px top, 28 px
 * bottom).
 */
const PLOT_HEIGHT = 306;
const CHART_HEIGHT = PLOT_HEIGHT + 40;
