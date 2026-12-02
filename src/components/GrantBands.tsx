import { useEffect, useState, type RefObject } from "react";
import { axisThrough, bandPath, farthestPoint, type AxisPoint } from "../lib/grantBands";

/** The kit's line chart pads its plot 12 px at the top (kit-charts.js line()); the overlay box starts there. */
const PLOT_TOP = 12;
/** Gain gradient stops, sampled from the reference image (D-012): bright at the top of the plot. */
const GAIN_STOPS = [0, 19, 56, 80, 100];

/**
 * The value-to-y map of the plot box and the y of the granted value, read from the kit's own grid
 * lines (each carries its value) and target line after it drew them, so the overlay uses the kit's
 * scale and never a copy of it. The axis need not include 0 (D-027). Null until drawn.
 */
function useAxis(host: RefObject<HTMLDivElement | null>, granted: number, redrawKey: unknown) {
  const [axis, setAxis] = useState<{ toY: (v: number) => number; grantedY: number } | null>(null);
  useEffect(() => {
    const svg = host.current?.querySelector(".kit-chart__svg");
    const grantedY = Number(svg?.querySelector(".kit-chart__target")?.getAttribute("y1")) - PLOT_TOP;
    const grid: AxisPoint[] = [...(svg?.querySelectorAll(".kit-chart__grid line[data-value]") ?? [])].map((l) => ({
      value: Number(l.getAttribute("data-value")),
      y: Number(l.getAttribute("y1")) - PLOT_TOP,
    }));
    const other = farthestPoint(grid, granted);
    const toY = other ? axisThrough(other, { value: granted, y: grantedY }) : null;
    setAxis(toY ? { toY, grantedY } : null);
  }, [host, granted, redrawKey]);
  return axis;
}

interface Props {
  host: RefObject<HTMLDivElement | null>;
  values: (number | null)[];
  granted: number;
  /** The plot's height in px: the overlay's coordinate space matches it (ValueChart.tsx). */
  plotHeight: number;
}

/**
 * The bands between the granted value and the value line (D-015): blue above it for a gain, from dark
 * at the granted line to bright teal at the top of the plot; red below it for a loss, from dark at the
 * granted line to bright red at the bottom of the plot. Laid over the kit's plot box (terminal.css).
 */
export function GrantBands({ host, values, granted, plotHeight }: Props) {
  const axis = useAxis(host, granted, values);
  if (!axis || !(granted > 0)) return null;
  const { toY } = axis;
  const gain = bandPath(values, granted, toY, "gain");
  const loss = bandPath(values, granted, toY, "loss");
  return (
    <svg className="grant-chart__bands" viewBox={`0 0 100 ${plotHeight}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="grant-gain-fill" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={axis.grantedY}>
          {GAIN_STOPS.map((stop) => (
            <stop key={stop} offset={`${stop}%`} style={{ stopColor: `var(--chart-area-${stop})` }} />
          ))}
        </linearGradient>
        <linearGradient id="grant-loss-fill" gradientUnits="userSpaceOnUse" x1="0" y1={axis.grantedY} x2="0" y2={plotHeight}>
          <stop offset="0%" style={{ stopColor: "var(--chart-loss-top)" }} />
          <stop offset="100%" style={{ stopColor: "var(--chart-loss-bottom)" }} />
        </linearGradient>
      </defs>
      {gain && <path d={gain} fill="url(#grant-gain-fill)" />}
      {loss && <path d={loss} fill="url(#grant-loss-fill)" />}
    </svg>
  );
}
