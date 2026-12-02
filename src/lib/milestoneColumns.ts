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
