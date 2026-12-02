/**
 * Column widths of the milestones table with equal gaps between the columns (D-021).
 *
 * The first column is left-aligned and the others right-aligned. Fixed shares left a wide gap where
 * the alignment changes, so instead the first column is as wide as its longest text and every other
 * column is its longest text plus an equal share of the free width. The font is monospace, so a
 * text's width is its length in `ch`. `100cqw` is the width of the table's box (a size container);
 * a percentage inside calc() is not honoured for table columns.
 */

/** The cell padding on each side, as the kit's table has it. */
const PAD = "var(--kit-space-3)";

/** Longest text per column, over the header and every row; `extra` adds marks that CSS draws (the trend arrow). */
export function longestPerColumn(rows: string[][], extra: number[] = []): number[] {
  const count = Math.max(0, ...rows.map((r) => r.length));
  return Array.from({ length: count }, (_, i) => Math.max(0, ...rows.map((r) => [...(r[i] ?? "")].length)) + (extra[i] ?? 0));
}

/** The trend arrow and its space, drawn by the kit's CSS in the cell before the amount. */
export const TREND_MARK = 2;
/** The space between the arrow and the amount, in `ch`: the amount cell's start padding (terminal.css). */
export const ARROW_GAP = 1;

/**
 * Widths for the milestones table's 7 <col> elements (D-021): Milestone, Date, Share price, Value, then
 * the change as the trend arrow, the amount and the percentage under one header. For the equal gaps
 * the arrow and the amount count as one column and the percentage as another, so the gap before the
 * amount and the gap before the percentage equal the other gaps. The arrow cell takes that column's
 * free share and puts the arrow at its end, ARROW_GAP before the widest amount (the amount cell's
 * start padding, terminal.css). `cells` hold 6 texts per row: the 4 columns, the amount and the
 * percentage. The header spans the 3 cells and is not counted: on a table with little free width it
 * wraps to 2 lines rather than make the gaps uneven.
 */
export function milestoneColWidths(headers: string[], cells: string[][]): string[] {
  const [amount = 0, pct = 0] = longestPerColumn(cells.map((c) => c.slice(4, 6)));
  const logical = longestPerColumn([headers.slice(0, 4), ...cells.map((c) => c.slice(0, 4))]);
  logical.push(TREND_MARK + amount, pct);
  const widths = columnWidths(logical);
  // The amount cell: its text, 1 ch before it (part of TREND_MARK) and the table's end padding.
  const amountCol = `calc(${amount + ARROW_GAP}ch + ${PAD})`;
  return [...widths.slice(0, 4), `calc(${widths[4]} - ${amountCol})`, amountCol, widths[5]];
}

/** CSS widths for the table's <col> elements: the first column fits its text, the rest share the free width equally. */
export function columnWidths(longest: number[]): string[] {
  if (longest.length === 0) return [];
  const total = longest.reduce((a, b) => a + b, 0);
  const shared = longest.length - 1;
  const free = `max(0px, 100cqw - 2px - ${total}ch - ${2 * longest.length} * ${PAD})`;
  return longest.map((n, i) =>
    i === 0 || shared === 0 ? `calc(${n}ch + 2 * ${PAD})` : `calc(${n}ch + 2 * ${PAD} + ${free} / ${shared})`,
  );
}
