/**
 * The gain and loss bands of the value chart (D-015): the area between the granted value and the
 * value line, above it for a gain and below it for a loss. Pure geometry; GrantBands.tsx draws it.
 */

/** Maps a value to a y in the plot box, in pixels from its top. */
export type ToY = (value: number) => number;

export type Side = "gain" | "loss";

/** A number with at most 3 decimals, so the path stays short. */
const n = (v: number) => String(Math.round(v * 1000) / 1000);

/**
 * An SVG path in plot coordinates (x as a percentage of the plot width, y in pixels). It runs along
 * the value for every day, held at the granted value on the other side, and back along the granted
 * value: days on the other side give it no height. Empty when no day is on this side. Null values
 * (days still ahead) end the path; x keeps the scale of all days.
 */
export function bandPath(values: (number | null)[], granted: number, toY: ToY, side: Side): string {
  const ahead = values.findIndex((v) => v === null);
  const days = (ahead === -1 ? values : values.slice(0, ahead)) as number[];
  const onSide = side === "gain" ? (v: number) => v > granted : (v: number) => v < granted;
  if (!days.some(onSide)) return "";
  const hold = side === "gain" ? Math.max : Math.min;
  const span = Math.max(1, values.length - 1);
  const x = (i: number) => n((i / span) * 100);
  const yGranted = n(toY(granted));
  const along = days.map((v, i) => `L${x(i)},${n(toY(hold(v, granted)))}`).join("");
  return `M${x(0)},${yGranted}${along}L${x(days.length - 1)},${yGranted}Z`;
}

/** A value on the kit's axis and its y in the plot box. */
export interface AxisPoint {
  value: number;
  y: number;
}

/**
 * The linear value-to-y map through two known points of the kit's axis, such as a grid line and the
 * granted value. The axis need not include 0 (a fitted axis, D-027). Null when the points do not fix
 * a line.
 */
export function axisThrough(a: AxisPoint, b: AxisPoint): ToY | null {
  const finite = [a.value, a.y, b.value, b.y].every(Number.isFinite);
  if (!finite || a.value === b.value || a.y === b.y) return null;
  const perUnit = (b.y - a.y) / (b.value - a.value);
  return (value: number) => a.y + (value - a.value) * perUnit;
}

/** Of the grid lines, the one farthest in value from `value`, for the most exact scale. */
export function farthestPoint(points: readonly AxisPoint[], value: number): AxisPoint | null {
  let best: AxisPoint | null = null;
  for (const p of points) if (!best || Math.abs(p.value - value) > Math.abs(best.value - value)) best = p;
  return best;
}
