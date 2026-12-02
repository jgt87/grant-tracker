import { useState } from "react";
import type { GrantConfig } from "../lib/config";
import { csvExport } from "../lib/csvExport";
import type { Timeline } from "../lib/grant";

/** The two parts of the kit's data module (kit-data.js) this button uses. */
interface KitCsv {
  toCsv: (rows: Record<string, string>[], columns: { key: string; label: string }[], options?: { delimiter?: string }) => string;
  download: (name: string, text: string) => void;
}

/**
 * Saves the value per trading day as a CSV file (D-019), with the kit's toCsv and download. The kit's
 * data module loads on the first click only, so the page does not carry it. Nothing is uploaded.
 * Hidden while the grant has no closes yet.
 */
export function ExportButton({ timeline, config, currency }: { timeline: Timeline; config: GrantConfig; currency: string }) {
  const [busy, setBusy] = useState(false);
  if (!timeline.points.length) return null;
  const save = async () => {
    const data = csvExport(timeline, config, currency);
    if (!data || busy) return;
    setBusy(true);
    try {
      await import("../styles/kit/kit-data.js");
      // The kit's own React hook (useFileData.ts) declares window.KitData with other parts.
      const kit = (window as unknown as { KitData?: KitCsv }).KitData;
      if (kit) kit.download(data.fileName, kit.toCsv(data.rows, data.columns, { delimiter: ";" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" className="kit-btn" aria-disabled={busy || undefined} onClick={() => void save()}>
      Export CSV
    </button>
  );
}
