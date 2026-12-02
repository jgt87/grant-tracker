import { REAL_GRANT_DATE, type GrantConfig } from "../lib/config";
import { formatDate } from "../lib/format";
import { Icon } from "../styles/kit/react/Icon";
import { ThemeToggle } from "../styles/kit/react/ThemeToggle";

interface Props {
  config: GrantConfig;
  vestDate: string;
  loading: boolean;
  onRefresh: () => void;
}

/** The kit's page header: title, grant dates, test and view-date marks, refresh and theme. */
export function Header({ config, vestDate, loading, onRefresh }: Props) {
  return (
    <header className="kit-header">
      <div className="kit-container">
        <div>
          <h1 className="kit-header__title">Grant tracker</h1>
          <p className="kit-header__subtitle">
            {config.symbol} share grant of {formatDate(config.grantDate)}, vests {formatDate(vestDate)}
          </p>
        </div>
        <div className="kit-row">
          {config.grantDate !== REAL_GRANT_DATE && <span className="kit-badge">Test grant</span>}
          {config.asOf && <span className="kit-badge">Viewed as of {formatDate(config.asOf)}</span>}
          <button
            type="button"
            className="kit-btn"
            aria-disabled={loading || undefined}
            onClick={() => {
              if (!loading) onRefresh();
            }}
          >
            <Icon name="refresh-cw" />
            {loading ? "Loading prices" : "Refresh prices"}
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
