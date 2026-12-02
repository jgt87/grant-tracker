/** Labelled form fields in the shared kit's markup (kit-field, kit-label, kit-input, kit-select). */

function Help({ text }: { text?: string }) {
  return text ? <p className="kit-help">{text}</p> : null;
}

export function TextField(props: {
  id: string;
  label: string;
  help?: string;
  value: string;
  numeric?: boolean;
  onType: (value: string) => void;
  onCommit: () => void;
}) {
  return (
    <div className="kit-field">
      <label className="kit-label" htmlFor={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        type="text"
        className="kit-input"
        inputMode={props.numeric ? "decimal" : undefined}
        spellCheck={false}
        value={props.value}
        onChange={(e) => props.onType(e.target.value)}
        onBlur={props.onCommit}
        onKeyDown={(e) => {
          if (e.key === "Enter") props.onCommit();
        }}
      />
      <Help text={props.help} />
    </div>
  );
}

export function DateField(props: { id: string; label: string; help?: string; value: string; max?: string; onChange: (value: string) => void }) {
  return (
    <div className="kit-field">
      <label className="kit-label" htmlFor={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        type="date"
        className="kit-input"
        value={props.value}
        max={props.max}
        onChange={(e) => props.onChange(e.target.value)}
      />
      <Help text={props.help} />
    </div>
  );
}

export function SelectField(props: {
  id: string;
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="kit-field">
      <label className="kit-label" htmlFor={props.id}>
        {props.label}
      </label>
      <select id={props.id} className="kit-select" value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
