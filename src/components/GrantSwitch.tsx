import { REAL_GRANT_DATE, getStoredTestDate, realGrantConfig, testGrantConfig, type GrantConfig } from "../lib/config";

interface Props {
  config: GrantConfig;
  onChange: (next: GrantConfig) => void;
}

/**
 * One toggle button between the test grant (left) and the real grant (right), D-016: it looks like the
 * kit's segmented control, and a click anywhere on it moves the selected mark to the other side
 * (terminal.css). A switch to assistive tech: on is the real grant. Back to the test grant uses the
 * last test date kept in browser storage, else the default test date (1 Jan 2023).
 */
export function GrantSwitch({ config, onChange }: Props) {
  const isReal = config.grantDate === REAL_GRANT_DATE;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isReal}
      // The name is the right half's visible text (label in name): on means the real grant.
      aria-label="Real grant"
      className="grant-switch"
      onClick={() => onChange(isReal ? testGrantConfig(config, getStoredTestDate()) : realGrantConfig(config))}
    >
      <span className={isReal ? undefined : "is-on"}>Test grant</span>
      <span className={isReal ? "is-on" : undefined}>Real grant</span>
    </button>
  );
}
