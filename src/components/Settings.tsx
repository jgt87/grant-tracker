import { useEffect, useState } from "react";
import { DEFAULT_CONFIG, REAL_GRANT_DATE, normalizeConfig, realGrantConfig, type GrantConfig } from "../lib/config";
import { formatDate } from "../lib/format";
import { Switch } from "../styles/kit/react/Switch";
import { DateField, SelectField, TextField } from "./fields";

interface Props {
  config: GrantConfig;
  onChange: (next: GrantConfig) => void;
  today: string;
}

type Typed = "amountEur" | "vestYears" | "averageDays" | "symbol";
type Patch = Partial<Record<keyof GrantConfig, unknown>>;

const REFERENCE_OPTIONS = [
  { value: "close-before", label: "Last close before the grant date" },
  { value: "close-on-or-after", label: "First close on or after the grant date" },
  { value: "average-before", label: "Average of closes before the grant date" },
];
const ROUNDING_OPTIONS = [
  { value: "floor", label: "Whole shares, rounded down" },
  { value: "fractional", label: "Fractional shares" },
];

/** The grant's settings, in the shared kit's form parts. */
export function Settings({ config, onChange, today }: Props) {
  // Typed fields keep their text until they lose focus, so a half-typed value is not reset.
  const [draft, setDraft] = useState<Record<Typed, string>>(() => texts(config));
  useEffect(() => setDraft(texts(config)), [config]);

  const set = (patch: Patch) => onChange(normalizeConfig({ ...config, ...patch }, config));
  const typed = (field: Typed, label: string, help?: string) => (
    <TextField
      id={`f-${field}`}
      label={label}
      help={help}
      value={draft[field]}
      numeric={field !== "symbol"}
      onType={(value) => setDraft({ ...draft, [field]: value })}
      onCommit={() => set({ [field]: field === "symbol" ? draft.symbol.trim() : Number(draft[field].replace(",", ".")) })}
    />
  );

  return (
    <div className="kit-stack">
      <div className="kit-form">
        <DateField id="f-grantDate" label="Grant date" value={config.grantDate} onChange={(v) => set({ grantDate: v })} />
        {typed("amountEur", "Grant value in euros")}
        {typed("vestYears", "Years to vest")}
        {typed("symbol", "Share symbol", "ASML.AS is ASML on Euronext Amsterdam, in euros.")}
        <SelectField
          id="f-referencePrice"
          label="Price for the share count"
          value={config.referencePrice}
          options={REFERENCE_OPTIONS}
          onChange={(v) => set({ referencePrice: v })}
        />
        {config.referencePrice === "average-before" && typed("averageDays", "Trading days in the average")}
        <SelectField id="f-rounding" label="Share count" value={config.rounding} options={ROUNDING_OPTIONS} onChange={(v) => set({ rounding: v })} />
        <DateField
          id="f-asOf"
          label="View as of"
          help="Empty shows today. A past date shows the tracker as it was then."
          value={config.asOf}
          max={today}
          onChange={(v) => set({ asOf: v })}
        />
      </div>
      <Switch
        checked={config.includeDividends}
        onChange={(checked) => set({ includeDividends: checked })}
        label="Add dividends paid during vesting to the value"
      />
      <SettingsActions config={config} onChange={onChange} onViewToday={() => set({ asOf: "" })} />
    </div>
  );
}

function SettingsActions({ config, onChange, onViewToday }: { config: GrantConfig; onChange: (c: GrantConfig) => void; onViewToday: () => void }) {
  const isReal = config.grantDate === REAL_GRANT_DATE;
  const isToday = config.asOf === "";
  return (
    <div className="kit-form__actions">
      <button
        type="button"
        className="kit-btn kit-btn--primary"
        aria-disabled={isReal || undefined}
        onClick={() => {
          if (!isReal) onChange(realGrantConfig(config));
        }}
      >
        Use the real grant ({formatDate(REAL_GRANT_DATE)})
      </button>
      <button type="button" className="kit-btn" onClick={() => onChange(DEFAULT_CONFIG)}>
        Use the test grant ({formatDate(DEFAULT_CONFIG.grantDate)})
      </button>
      <button
        type="button"
        className="kit-btn"
        aria-disabled={isToday || undefined}
        onClick={() => {
          if (!isToday) onViewToday();
        }}
      >
        View today
      </button>
    </div>
  );
}

function texts(c: GrantConfig): Record<Typed, string> {
  return { amountEur: String(c.amountEur), vestYears: String(c.vestYears), averageDays: String(c.averageDays), symbol: c.symbol };
}
