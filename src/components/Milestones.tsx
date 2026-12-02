import type { GrantConfig } from "../lib/config";
import { formatDate, formatEur, formatEurSigned, formatPctSigned } from "../lib/format";
import { pointTotal, type Timeline } from "../lib/grant";
import { trendClass } from "../lib/summaryWording";

interface Props {
  timeline: Timeline;
  config: GrantConfig;
}

/** Grant, anniversaries, vest, high, low and latest value, in the shared kit's table. */
export function Milestones({ timeline: t, config }: Props) {
  const rows = [
    ...t.milestones.map((m) => ({ key: m.label, label: m.label, date: m.date, point: m.point })),
    ...(t.high ? [{ key: "high", label: "Highest", date: t.high.date, point: t.high }] : []),
    ...(t.low ? [{ key: "low", label: "Lowest", date: t.low.date, point: t.low }] : []),
    ...(t.latest && t.phase !== "pending" ? [{ key: "now", label: "Latest", date: t.latest.date, point: t.latest }] : []),
  ];
  return (
    <div className="kit-table-wrap">
      <table className="kit-table milestones-table">
        <caption className="kit-sr-only">Grant value at each milestone</caption>
        {/* design: fixed column shares, so the figures spread evenly instead of the last column taking the rest */}
        <colgroup>
          <col style={{ width: "16%" }} />
          <col style={{ width: "18%" }} />
          <col style={{ width: "18%" }} />
          <col style={{ width: "18%" }} />
          <col style={{ width: "30%" }} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Milestone</th>
            <th scope="col">Date</th>
            <th scope="col" className="kit-num">
              Close
            </th>
            <th scope="col" className="kit-num">
              Value
            </th>
            <th scope="col" className="kit-num">
              Change vs granted value
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const total = r.point ? pointTotal(r.point, config.includeDividends) : null;
            const base = t.grantedValue;
            const change = total === null || base <= 0 ? null : total - base;
            const date = r.point?.date ?? r.date;
            return (
              <tr key={r.key}>
                <td>{r.label}</td>
                <td>
                  <time dateTime={date}>{formatDate(date)}</time>
                </td>
                <td className="kit-num">{r.point ? formatEur(r.point.close) : "—"}</td>
                <td className="kit-num">{total === null ? "Not yet" : formatEur(total, true)}</td>
                <td className="kit-num">
                  {change === null ? (
                    "—"
                  ) : (
                    <span className={trendClass(change)}>
                      {formatEurSigned(change)} ({formatPctSigned(change / base)})
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
