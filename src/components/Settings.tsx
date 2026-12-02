import { useEffect, useState } from "react";
import { defaultsFor, isDefaultConfig, normalizeConfig, type GrantConfig } from "../lib/config";
import { amountLabel, symbolHelp, type Instrument } from "../lib/instrument";
import { Switch } from "../styles/kit/react/Switch";
import { DateField, SelectField, TextField } from "./fields";

interface Props {
  config: GrantConfig;
  instrument: Instrument;
  onChange: (next: GrantConfig) => void;
  today: string;
}

type Typed = "amountEur" | "shareCount" | "vestYears" | "averageDays" | "symbol";
type Patch = Partial<Record<keyof GrantConfig, unknown>>;

const REFERENCE_OPTIONS = [
  { value: "close-before", label: "Close before grant date" },
  { value: "close-on-or-after", label: "Close on or after grant date" },
  { value: "average-before", label: "Average before grant date" },
];
const GRANT_BY_OPTIONS = [
  { value: "amount", label: "A value" },
  { value: "shares", label: "A number of shares" },
];
const ROUNDING_OPTIONS = [
  { value: "fractional", label: "Fractional shares" },
  { value: "floor", label: "Whole shares, rounded down" },
];

/** The grant's settings, in the shared kit's form parts. */
export function Settings({ config, instrument, onChange, today }: Props) {
  // Typed fields keep their text until they lose focus, so a half-typed value is not reset.
  const [draft, setDraft] = useState<Record<Typed, string>>(() => texts(config));
  useEffect(() => setDraft(texts(config)), [config]);

  const set = (patch: Patch) => onChange(normalizeConfig({ ...config, ...patch }, config));
  // design: a grant in shares hides the rounding choice, which only applies to a value (D-023).
  const byShares = config.grantBy === "shares";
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
        <SelectField
          id="f-grantBy"
          label="Grant given as"
          value={config.grantBy}
          options={GRANT_BY_OPTIONS}
          onChange={(v) => set({ grantBy: v })}
        />
        {byShares ? typed("shareCount", "Granted shares", "The granted value is this count at the price for the granted value.") : typed("amountEur", amountLabel(instrument))}
        {typed("vestYears", "Years to vest")}
        {typed("symbol", "Share symbol", symbolHelp(instrument))}
        <SelectField
          id="f-referencePrice"
          label={byShares ? "Price for the granted value" : "Price for the share count"}
          value={config.referencePrice}
          options={REFERENCE_OPTIONS}
          onChange={(v) => set({ referencePrice: v })}
        />
        {config.referencePrice === "average-before" && typed("averageDays", "Trading days in the average")}
        {!byShares && (
          <SelectField id="f-rounding" label="Share count" value={config.rounding} options={ROUNDING_OPTIONS} onChange={(v) => set({ rounding: v })} />
        )}
        <DateField
          id="f-asOf"
          label="View as of"
          help="Empty shows today: clear the date to go back. A past date shows the tracker as it was then."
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
      {!isDefaultConfig(config) && (
        <div className="kit-form__actions">
          <button type="button" className="kit-btn" onClick={() => onChange(defaultsFor(config))}>
            Reset to defaults
          </button>
        </div>
      )}
    </div>
  );
}

function texts(c: GrantConfig): Record<Typed, string> {
  return { amountEur: String(c.amountEur), shareCount: String(c.shareCount), vestYears: String(c.vestYears), averageDays: String(c.averageDays), symbol: c.symbol };
}
