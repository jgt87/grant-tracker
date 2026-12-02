import { useEffect, useState, type RefObject } from "react";
import { axisFromTwoPoints, bandPath } from "../lib/grantBands";

/** The kit's line chart pads its plot 12 px at the top (kit-charts.js line()); the overlay box starts there. */
const PLOT_TOP = 12;
/** Gain gradient stops, sampled from the reference image (D-012): bright at the top of the plot. */
const GAIN_STOPS = [0, 19, 56, 80, 100];

/**
 * The y of 0 and of the granted value in the plot box, read from the kit's own base and target lines
 * after it drew them, so the overlay uses the kit's scale and never a copy of it. Null until drawn.
 */
function useAxis(host: RefObject<HTMLDivElement | null>, redrawKey: unknown) {
  const [axis, setAxis] = useState<{ zeroY: number; grantedY: number } | null>(null);
  useEffect(() => {
    const svg = host.current?.querySelector(".kit-chart__svg");
    const zero = Number(svg?.querySelector(".kit-chart__base")?.getAttribute("y1"));
    const granted = Number(svg?.querySelector(".kit-chart__target")?.getAttribute("y1"));
    setAxis(Number.isFinite(zero) && Number.isFinite(granted) ? { zeroY: zero - PLOT_TOP, grantedY: granted - PLOT_TOP } : null);
  }, [host, redrawKey]);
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
 * granted line to bright red at zero. Laid over the kit's plot box (terminal.css).
 */
export function GrantBands({ host, values, granted, plotHeight }: Props) {
  const axis = useAxis(host, values);
  const toY = axis ? axisFromTwoPoints(axis.zeroY, granted, axis.grantedY) : null;
  if (!axis || !toY) return null;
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
        <linearGradient id="grant-loss-fill" gradientUnits="userSpaceOnUse" x1="0" y1={axis.grantedY} x2="0" y2={axis.zeroY}>
          <stop offset="0%" style={{ stopColor: "var(--chart-loss-top)" }} />
          <stop offset="100%" style={{ stopColor: "var(--chart-loss-bottom)" }} />
        </linearGradient>
      </defs>
      {gain && <path d={gain} fill="url(#grant-gain-fill)" />}
      {loss && <path d={loss} fill="url(#grant-loss-fill)" />}
    </svg>
  );
}
