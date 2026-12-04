import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePrices } from "../hooks/usePrices";
import { fixedPriceFor, loadConfig, moveToRealGrantOnce, persistTestDate, saveConfig, type GrantConfig } from "../lib/config";
import { localToday } from "../lib/dates";
import { buildTimeline, priceWindow } from "../lib/grant";
import { instrumentOf, tabTitle } from "../lib/instrument";
import { ExportButton } from "./ExportButton";
import { Header } from "./Header";
import { Milestones } from "./Milestones";
import { PriceNotice, PriceSource } from "./PriceSource";
import { Settings } from "./Settings";
import { Summary } from "./Summary";
import { ValueChart } from "./ValueChart";

export function App() {
  // On the first load from the real grant date, saved test settings move to the real grant once (D-018).
  const [config, setConfig] = useState<GrantConfig>(() => moveToRealGrantOnce(localToday()) ?? loadConfig());
  const today = localToday();
  // When the countdown to the grant ends, draw the page again: `today` is then the grant date.
  const [, setRedraw] = useState(0);
  const onGrantStart = useCallback(() => setRedraw((n) => n + 1), []);
  // Saved only after a change: a stored value that failed to decode stays as it is (shared code rules, Persistence).
  const loaded = useRef(config);
  useEffect(() => {
    if (config !== loaded.current) saveConfig(config);
  }, [config]);
  // The last test grant date, for the way back from the real grant (D-016). A separate key, so
  // keeping it on load never writes over the saved settings.
  useEffect(() => persistTestDate(config.grantDate), [config.grantDate]);

  const fixedPrice = fixedPriceFor(config);
  const range = priceWindow(config, today, fixedPrice);
  const { series, loading, error } = usePrices(config.symbol, range.from, range.to);
  const timeline = useMemo(() => buildTimeline(config, series, today, fixedPrice), [config, series, today, fixedPrice]);
  // Name, exchange and currency of the symbol entered: every text and amount follows it (D-022).
  const instrument = useMemo(() => instrumentOf(config.symbol, series), [config.symbol, series]);
  useEffect(() => {
    document.title = tabTitle(instrument);
  }, [instrument]);

  return (
    <>
      <a className="kit-skip" href="#main">
        Skip to content
      </a>
      <Header config={config} instrument={instrument} vestDate={timeline.vestDate} onChange={setConfig} />
      {/* Only main scrolls, below the header (shared app-shell rule): base.css "Page frame". */}
      <main id="main" className="app-main" tabIndex={-1}>
        <div className="kit-container kit-stack">
          <PriceNotice error={error} series={series} />
          <Summary timeline={timeline} config={config} currency={instrument.currency} loading={loading && !series} onGrantStart={onGrantStart} />
          <Panel id="chart" title="Value of the grant" action={<ExportButton timeline={timeline} config={config} currency={instrument.currency} />}>
            <ValueChart timeline={timeline} config={config} currency={instrument.currency} />
          </Panel>
          <Panel id="milestones" title="Milestones">
            <Milestones timeline={timeline} config={config} currency={instrument.currency} />
          </Panel>
          <Panel id="settings" title="Grant settings">
            <Settings config={config} instrument={instrument} onChange={setConfig} today={today} />
          </Panel>
          <PriceSource series={series} />
        </div>
      </main>
    </>
  );
}

function Panel({ id, title, action, children }: { id: string; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="kit-panel" aria-labelledby={`${id}-title`}>
      <div className="kit-panel__head">
        <h2 id={`${id}-title`} className="kit-panel__title">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
