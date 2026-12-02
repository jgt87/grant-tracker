import { useCallback, useEffect, useRef, useState } from "react";
import { safeStorage } from "../lib/config";
import { isFresh, loadCached, saveCached } from "../lib/priceCache";
import { fetchPrices, type PriceSeries } from "../lib/prices";

export interface PriceState {
  series: PriceSeries | null;
  loading: boolean;
  /** The last download error; cached prices stay on screen when there is one. */
  error: string | null;
  refresh: () => void;
}

/**
 * Daily closes for `symbol` from `from` to `to`. Shows cached prices at once and downloads
 * new ones when the cache is old or does not reach back to `from`.
 */
export function usePrices(symbol: string, from: string, to: string): PriceState {
  const [series, setSeries] = useState<PriceSeries | null>(() => loadCached(symbol, safeStorage()));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [force, setForce] = useState(0);
  const lastForce = useRef(0);

  useEffect(() => {
    const storage = safeStorage();
    const cached = loadCached(symbol, storage);
    setSeries(cached);
    const forced = force !== lastForce.current;
    lastForce.current = force;
    if (cached && !forced && isFresh(cached, from)) {
      setError(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchPrices(symbol, from, to)
      .then((fresh) => {
        if (cancelled) return;
        saveCached(fresh, storage);
        setSeries(fresh);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [symbol, from, to, force]);

  const refresh = useCallback(() => setForce((n) => n + 1), []);
  return { series, loading, error, refresh };
}
