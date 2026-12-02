import type { GrantConfig } from "../lib/config";
import { formatDate, formatEur, formatEurSigned, formatPctSigned, formatShares } from "../lib/format";
import type { Reference, Timeline } from "../lib/grant";
import { summaryWording, type SummaryWording } from "../lib/summaryWording";
import { Loading } from "../styles/kit/react/Loading";

interface Props {
  timeline: Timeline;
  config: GrantConfig;
  loading: boolean;
}

/** The key figures, in the shared kit's figure row. */
export function Summary({ timeline: t, config, loading }: Props) {
  const words = summaryWording(t);
  return (
    <section className="kit-panel" aria-label="Summary">
      <div className="kit-figures">
        <ValueFigure t={t} words={words} loading={loading} />
        <ChangeFigure t={t} words={words} amountEur={config.amountEur} />
        <SharesFigure shares={t.shares} reference={t.reference} />
        <PhaseFigure t={t} words={words} />
      </div>
    </section>
  );
}

function ValueFigure({ t, words, loading }: { t: Timeline; words: SummaryWording; loading: boolean }) {
  const fallback = loading ? <Loading text="Loading prices" /> : "No prices";
  return (
    <div>
      <div className="kit-figure__label">{words.valueLabel}</div>
      <div className="kit-figure__value">{t.total === null ? fallback : formatEur(t.total, true)}</div>
      {t.latest && (
        <div className="kit-figure__note">
          {formatShares(t.shares)} × {formatEur(t.latest.close)} on {formatDate(t.latest.date)}
        </div>
      )}
    </div>
  );
}

function ChangeFigure({ t, words, amountEur }: { t: Timeline; words: SummaryWording; amountEur: number }) {
  return (
    <div>
      <div className="kit-figure__label">Change since grant</div>
      <div className="kit-figure__value">{t.gainEur === null ? "—" : formatEurSigned(t.gainEur)}</div>
      {t.gainPct !== null && (
        <span className={`kit-trend kit-trend--${words.trend}`}>
          {formatPctSigned(t.gainPct)} on {formatEur(t.grantedValue, true)} {words.gainWord}
        </span>
      )}
      {t.reference && amountEur - t.grantedValue >= 1 && (
        <div className="kit-figure__note">
          {formatEur(amountEur - t.grantedValue, true)} of the {formatEur(amountEur, true)} buys no whole share
        </div>
      )}
    </div>
  );
}

function SharesFigure({ shares, reference }: { shares: number; reference: Reference | null }) {
  if (!reference) {
    return (
      <div>
        <div className="kit-figure__label">Shares</div>
        <div className="kit-figure__value">—</div>
      </div>
    );
  }
  const source = reference.fixed
    ? `fixed grant price of ${formatDate(reference.toDate)}`
    : reference.fromDate === reference.toDate
      ? `close of ${formatDate(reference.toDate)}`
      : `average ${formatDate(reference.fromDate)} to ${formatDate(reference.toDate)}`;
  return (
    <div>
      <div className="kit-figure__label">Shares</div>
      <div className="kit-figure__value">{formatShares(shares)}</div>
      <div className="kit-figure__note">
        at {formatEur(reference.price)}, {source}
        {reference.estimate ? " (estimate)" : ""}
      </div>
    </div>
  );
}

function PhaseFigure({ t, words }: { t: Timeline; words: SummaryWording }) {
  return (
    <div>
      <div className="kit-figure__label">{words.phaseLabel}</div>
      <div className="kit-figure__value">{words.phaseValue}</div>
      <div className="kit-figure__note">{words.phaseMeta}</div>
      <div
        className="kit-progress kit-figure__bar"
        role="progressbar"
        aria-label="Vesting period passed"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(t.progress * 100)}
      >
        <div className="kit-progress__bar" style={{ width: `${t.progress * 100}%` }} />
      </div>
    </div>
  );
}
