import type { GrantConfig } from "../lib/config";
import { formatDate } from "../lib/format";
import { pageTitle, type Instrument } from "../lib/instrument";
import { GrantSwitch } from "./GrantSwitch";

interface Props {
  config: GrantConfig;
  instrument: Instrument;
  vestDate: string;
  onChange: (next: GrantConfig) => void;
}

/**
 * The kit's page header: title, grant dates, the view-date mark, and the switch between the test
 * grant and the real grant (D-016), which also marks the test grant. One theme, no switch (D-011).
 * No refresh button: prices load on start and again once the 6-hour cache is old (usePrices).
 */
export function Header({ config, instrument, vestDate, onChange }: Props) {
  return (
    <header className="kit-header">
      <div className="kit-container">
        <div>
          <h1 className="kit-header__title">{pageTitle(instrument)}</h1>
          <p className="kit-header__subtitle">
            {config.symbol} share grant of {formatDate(config.grantDate)}, vests {formatDate(vestDate)}
          </p>
        </div>
        <div className="kit-row">
          {config.asOf && <span className="kit-badge">Viewed as of {formatDate(config.asOf)}</span>}
          <GrantSwitch config={config} onChange={onChange} />
        </div>
      </div>
    </header>
  );
}
