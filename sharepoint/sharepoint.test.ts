import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "../src/lib/config";
import { buildTimeline } from "../src/lib/grant";
import fixture from "../src/test-data/asml-chart.json";
// @ts-expect-error: a plain .mjs build helper without type declarations
import { inlineAssets, MAX_BYTES, pageProblems } from "./inline.mjs";
import { readSnapshot, snapshotState } from "./snapshot";

const page = (body: string) => `<!doctype html><html><head><meta charset="UTF-8" />${body}</head><body></body></html>`;

describe("inlineAssets", () => {
  const files: Record<string, string> = {
    "../assets/app.js": 'console.log("</script>")',
    "../assets/app.css": "a{content:'</style>'}",
  };
  const read = (p: string) => {
    const text = files[p];
    if (text === undefined) throw new Error(`missing ${p}`);
    return text;
  };

  it("puts the script and the stylesheet inside the page", () => {
    const html = inlineAssets(
      page('<script type="module" crossorigin src="../assets/app.js"></script><link rel="stylesheet" crossorigin href="../assets/app.css">'),
      read,
    );
    expect(html).toContain('<script type="module">\nconsole.log("<\\/script>")\n</script>');
    expect(html).toContain("<style>\na{content:'<\\/style>'}\n</style>");
    expect(pageProblems(html)).toEqual([]);
  });

  it("refuses a script from another site", () => {
    expect(() => inlineAssets(page('<script src="https://cdn.example/x.js"></script>'), read)).toThrow("not a local file");
  });
});

describe("pageProblems", () => {
  it("names each thing a SharePoint HTML page does not allow", () => {
    const html = `<html><head><link rel="modulepreload" href="x.js"><script src="x.js"></script></head><iframe></iframe>/yahoo/</html>`;
    expect(pageProblems(html)).toEqual([
      "a script loaded from a file",
      "a stylesheet or preload loaded from a file",
      "an iframe",
      'no <meta charset="UTF-8">',
      "the price download is still in the page",
    ]);
  });

  it("refuses a page over 10 MB", () => {
    expect(pageProblems(page("x".repeat(MAX_BYTES)))[0]).toMatch(/over the 10485760 limit$/);
  });
});

describe("snapshot", () => {
  const series = readSnapshot({ from: "2022-10-01", fetchedAt: "2026-12-04T10:00:00.000Z", chart: (fixture as { chart: unknown }).chart });

  it("reads the saved chart answer like a download", () => {
    expect(series.symbol).toBe("ASML.AS");
    expect(series.from).toBe("2022-10-01");
    expect(series.fetchedAt).toBe("2026-12-04T10:00:00.000Z");
    expect(series.prices.length).toBeGreaterThan(0);
  });

  it("keeps the reference price an estimate after a grant date later than the save day", () => {
    // Saved 4 Dec 2026, opened on the real grant date: the closes of late December are missing.
    const t = buildTimeline({ ...DEFAULT_CONFIG, symbol: "ASML.AS", grantDate: "2027-01-01" }, series, "2027-01-01");
    expect(t.phase).toBe("vesting");
    expect(t.reference?.estimate).toBe(true);
  });

  it("gives the saved prices for their own symbol, in any case", () => {
    expect(snapshotState(series, " asml.as ")).toEqual({ series, error: null });
  });

  it("gives no prices and says why for another symbol", () => {
    const state = snapshotState(series, "AAPL");
    expect(state.series).toBeNull();
    expect(state.error).toBe(
      "This SharePoint copy holds the prices of ASML.AS only, saved on 2026-12-04. Use the website for another share.",
    );
  });
});
