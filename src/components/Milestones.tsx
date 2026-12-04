import type { GrantConfig } from "../lib/config";
import type { Timeline } from "../lib/grant";
import { milestoneColWidths } from "../lib/milestoneColumns";
import { MILESTONE_HEADERS as HEADERS, NO_VALUE, milestoneRows, type MilestoneRow } from "../lib/milestoneRows";
import { trendClass, trendColorClass } from "../lib/summaryWording";

interface Props {
  timeline: Timeline;
  config: GrantConfig;
  currency: string;
}

/** The change group's header spans its 3 cells: arrow, amount, percentage (D-021). */
const CHANGE_SPAN = 3;

/**
 * Grant, anniversaries, vest, high, low and latest value: the shared kit's table, and on a phone, where
 * its 7 columns do not fit, a list of 2 lines per milestone (terminal.css, "Phone milestones").
 */
export function Milestones({ timeline: t, config, currency }: Props) {
  const rows = milestoneRows(t, config.includeDividends, currency);
  return (
    <>
      <MilestoneTable rows={rows} />
      <MilestoneList rows={rows} />
    </>
  );
}

function MilestoneTable({ rows }: { rows: MilestoneRow[] }) {
  const widths = milestoneColWidths(HEADERS, rows.map((r) => r.cells));
  return (
    <div className="kit-table-wrap milestones-wrap">
      <table className="kit-table milestones-table">
        <caption className="kit-sr-only">Grant value at each milestone</caption>
        {/* design: equal gaps between the columns, and the change in 3 cells that each line up, D-021 (milestoneColumns.ts) */}
        <colgroup>
          {widths.map((w, i) => (
            <col key={i} style={{ width: w }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {HEADERS.map((h, i) => (
              <th key={h} scope="col" className={i === 0 ? undefined : "kit-num"} colSpan={i === HEADERS.length - 1 ? CHANGE_SPAN : undefined}>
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
              <td className="kit-num milestones-table__arrow">{r.change !== null && <span className={trendClass(r.change)} />}</td>
              <td className="kit-num milestones-table__amount">
                {r.change === null ? r.cells[4] : <span className={trendColorClass(r.change)}>{r.cells[4]}</span>}
              </td>
              <td className="kit-num milestones-table__pct">
                {r.change !== null && <span className={trendColorClass(r.change)}>{r.cells[5]}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One milestone in 2 lines: name and value; date, share price and the change since the grant. */
function MilestoneList({ rows }: { rows: MilestoneRow[] }) {
  return (
    <ul className="milestones-list" aria-label="Grant value at each milestone">
      {rows.map((r) => (
        <li key={r.key} className="milestones-list__item">
          <div className="milestones-list__line">
            <span className="milestones-list__name">{r.cells[0]}</span>
            <span className="milestones-list__value">{r.cells[3]}</span>
          </div>
          <div className="milestones-list__line milestones-list__note">
            <span>
              <time dateTime={r.date}>{r.cells[1]}</time>
              {r.cells[2] !== NO_VALUE && ` at ${r.cells[2]}`}
            </span>
            {r.change === null ? (
              <span>{r.cells[4]}</span>
            ) : (
              <span className={trendColorClass(r.change)}>
                <span className={trendClass(r.change)} /> {r.cells[4]} {r.cells[5]}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
