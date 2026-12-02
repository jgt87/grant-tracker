import type { GrantConfig } from "../lib/config";
import { formatDate, formatMoney, formatMoneySigned, formatPctSigned } from "../lib/format";
import { pointTotal, type Timeline } from "../lib/grant";
import { columnWidths, longestPerColumn } from "../lib/milestoneColumns";
import { trendClass } from "../lib/summaryWording";

interface Props {
  timeline: Timeline;
  config: GrantConfig;
  currency: string;
}

const HEADERS = ["Milestone", "Date", "Close", "Value", "Change vs granted value"];
/** The trend arrow and its space, drawn by the kit's CSS before the change text. */
const TREND_MARK = 2;

/** Grant, anniversaries, vest, high, low and latest value, in the shared kit's table. */
export function Milestones({ timeline: t, config, currency }: Props) {
  const rows = [
    ...t.milestones.map((m) => ({ key: m.label, label: m.label, date: m.date, point: m.point })),
    ...(t.high ? [{ key: "high", label: "Highest", date: t.high.date, point: t.high }] : []),
    ...(t.low ? [{ key: "low", label: "Lowest", date: t.low.date, point: t.low }] : []),
    ...(t.latest && t.phase !== "pending" ? [{ key: "now", label: "Latest", date: t.latest.date, point: t.latest }] : []),
  ].map((r) => {
    const total = r.point ? pointTotal(r.point, config.includeDividends) : null;
    const base = t.grantedValue;
    const change = total === null || base <= 0 ? null : total - base;
    const date = r.point?.date ?? r.date;
    return {
      key: r.key,
      date,
      change,
      cells: [
        r.label,
        formatDate(date),
        r.point ? formatMoney(r.point.close, currency) : "—",
        total === null ? "Not yet" : formatMoney(total, currency, true),
        change === null ? "—" : `${formatMoneySigned(change, currency)} (${formatPctSigned(change / base)})`,
      ],
    };
  });
  const widths = columnWidths(longestPerColumn([HEADERS, ...rows.map((r) => r.cells)], [0, 0, 0, 0, TREND_MARK]));

  return (
    <div className="kit-table-wrap milestones-wrap">
      <table className="kit-table milestones-table">
        <caption className="kit-sr-only">Grant value at each milestone</caption>
        {/* design: equal gaps between the columns, D-021 (milestoneColumns.ts) */}
        <colgroup>
          {widths.map((w, i) => (
            <col key={HEADERS[i]} style={{ width: w }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {HEADERS.map((h, i) => (
              <th key={h} scope="col" className={i === 0 ? undefined : "kit-num"}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td>{r.cells[0]}</td>
              <td className="kit-num">
                <time dateTime={r.date}>{r.cells[1]}</time>
              </td>
              <td className="kit-num">{r.cells[2]}</td>
              <td className="kit-num">{r.cells[3]}</td>
              <td className="kit-num">{r.change === null ? r.cells[4] : <span className={trendClass(r.change)}>{r.cells[4]}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
