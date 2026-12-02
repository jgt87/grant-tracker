import type { GrantConfig } from "../lib/config";
import { formatDate, formatMoney, formatMoneySigned, formatPctSigned, formatShares } from "../lib/format";
import type { Reference, Timeline } from "../lib/grant";
import { grantFactor } from "../lib/partialGrant";
import { partialLine } from "../lib/summaryWording";
import { summaryWording, type SummaryWording } from "../lib/summaryWording";
import { Loading } from "../styles/kit/react/Loading";

interface Props {
  timeline: Timeline;
  config: GrantConfig;
  /** The share's currency; the grant amount is in the same currency (D-022). */
  currency: string;
  loading: boolean;
}

/** The key figures, in the shared kit's figure row. */
export function Summary({ timeline: t, config, currency, loading }: Props) {
  const words = summaryWording(t);
  return (
    <section className="kit-panel" aria-label="Summary">
      <div className="kit-figures">
        <ValueFigure t={t} words={words} currency={currency} loading={loading} />
        <ChangeFigure t={t} words={words} currency={currency} amount={config.grantBy === "amount" ? config.amountEur * grantFactor(t.partial) : null} />
        <SharesFigure shares={t.shares} reference={t.reference} currency={currency} partial={partialLine(t.partial)} />
        <PhaseFigure t={t} words={words} />
      </div>
    </section>
  );
}

function ValueFigure({ t, words, currency, loading }: { t: Timeline; words: SummaryWording; currency: string; loading: boolean }) {
  const fallback = loading ? <Loading text="Loading prices" /> : "No prices";
  return (
    <div>
      <div className="kit-figure__label">{words.valueLabel}</div>
      <div className="kit-figure__value">{t.total === null ? fallback : formatMoney(t.total, currency, true)}</div>
      {t.latest && (
        <div className="kit-figure__note">
          {formatShares(t.shares)} × {formatMoney(t.latest.close, currency)} on {formatDate(t.latest.date)}
        </div>
      )}
    </div>
  );
}

/** `amount` is the granted value for a grant given as a value, else null (no "buys no whole share" note). */
function ChangeFigure({ t, words, currency, amount }: { t: Timeline; words: SummaryWording; currency: string; amount: number | null }) {
  return (
    <div>
      <div className="kit-figure__label">Change since grant</div>
      <div className="kit-figure__value">{t.gainEur === null ? "—" : formatMoneySigned(t.gainEur, currency)}</div>
      {t.gainPct !== null && (
        <span className={words.trendClass}>
          {formatPctSigned(t.gainPct)} on {formatMoney(t.grantedValue, currency, true)} {words.gainWord}
        </span>
      )}
      {t.reference && amount !== null && amount - t.grantedValue >= 1 && (
        <div className="kit-figure__note">
          {formatMoney(amount - t.grantedValue, currency, true)} of the {formatMoney(amount, currency, true)} buys no whole share
        </div>
      )}
    </div>
  );
}

/** `partial` is the partial-grant line ("40 % of the full grant: …"), or null for the full grant. */
function SharesFigure({ shares, reference, currency, partial }: { shares: number; reference: Reference | null; currency: string; partial: string | null }) {
  if (!reference) {
    return (
      <div>
        <div className="kit-figure__label">Shares</div>
        <div className="kit-figure__value">{shares > 0 ? formatShares(shares) : "—"}</div>
        {shares > 0 && <div className="kit-figure__note">no price for the grant date yet</div>}
        {partial && <div className="kit-figure__note">{partial}</div>}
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
        at {formatMoney(reference.price, currency)}, {source}
        {reference.estimate ? " (estimate)" : ""}
      </div>
      {partial && <div className="kit-figure__note">{partial}</div>}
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
