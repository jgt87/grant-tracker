import { useRef } from "react";
import { useHideOnScroll } from "../hooks/useHideOnScroll";
import type { GrantConfig } from "../lib/config";
import { formatDate } from "../lib/format";
import { TITLE_SUFFIX, type Instrument } from "../lib/instrument";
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
 * On a phone it is compact, and it moves out of view on a scroll down and back on a scroll up
 * (useHideOnScroll; terminal.css, "Phone header").
 */
export function Header({ config, instrument, vestDate, onChange }: Props) {
  const ref = useRef<HTMLElement>(null);
  const hidden = useHideOnScroll(ref);
  return (
    <header ref={ref} className="kit-header app-header" data-hidden={hidden || undefined}>
      <div className="kit-container">
        <div className="app-header__text">
          <h1 className="kit-header__title">
            {instrument.name}
            <span className="app-header__suffix">{TITLE_SUFFIX}</span>
          </h1>
          <p className="kit-header__subtitle">
            {config.symbol} share grant of {formatDate(config.grantDate)}, vests {formatDate(vestDate)}
          </p>
        </div>
        <div className="kit-row app-header__controls">
          {config.asOf && <span className="kit-badge">Viewed as of {formatDate(config.asOf)}</span>}
          <GrantSwitch config={config} onChange={onChange} />
        </div>
      </div>
    </header>
  );
}
