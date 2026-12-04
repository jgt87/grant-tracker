// Stands in for src/hooks/usePrices.ts in the SharePoint build (sharepoint/vite.config.ts): the same
// answer, from the prices saved into the page instead of a download.
import { useMemo } from "react";
import type { PriceState } from "../src/hooks/usePrices";
import raw from "./prices.json";
import { readSnapshot, snapshotState, type Snapshot } from "./snapshot";

const saved = readSnapshot(raw as Snapshot);
const refresh = () => {};

export function usePrices(symbol: string, _from: string, _to: string): PriceState {
  void _from;
  void _to;
  return useMemo(() => ({ ...snapshotState(saved, symbol), loading: false, refresh }), [symbol]);
}
