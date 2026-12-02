// Price route for the deployed site (Vercel function). The browser cannot read the price source
// directly (no CORS headers); locally the Vite dev and preview servers forward /yahoo/* (vite.config.ts),
// and on Vercel vercel.json rewrites /yahoo/v8/finance/chart/<symbol> here. Only a GET for one symbol's
// daily chart passes: the symbol is checked and only the parameters the app sends are forwarded, so the
// route is no open proxy. Read-only: it never writes anywhere.

const UPSTREAM = "https://query1.finance.yahoo.com/v8/finance/chart/";
// Same rule as the settings' symbol check (src/lib/config.ts isSymbol).
const SYMBOL = /^[A-Za-z0-9.\-^=]{1,20}$/;
const SECONDS = /^\d{1,11}$/;

/**
 * The upstream chart URL for a request's symbol and query, or null when anything is off.
 * @param {string | null} symbol
 * @param {URLSearchParams} query
 * @returns {string | null}
 */
export function upstreamUrl(symbol, query) {
  if (!symbol || !SYMBOL.test(symbol)) return null;
  const period1 = query.get("period1") ?? "";
  const period2 = query.get("period2") ?? "";
  if (!SECONDS.test(period1) || !SECONDS.test(period2) || Number(period1) >= Number(period2)) return null;
  if ((query.get("interval") ?? "1d") !== "1d") return null;
  const out = new URLSearchParams({ period1, period2, interval: "1d" });
  if (query.get("events") === "div") out.set("events", "div");
  return `${UPSTREAM}${encodeURIComponent(symbol)}?${out}`;
}

/**
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function GET(request) {
  const url = new URL(request.url);
  const target = upstreamUrl(url.searchParams.get("symbol"), url.searchParams);
  if (!target) return new Response("Bad chart request", { status: 400 });
  try {
    const res = await fetch(target, { headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" } });
    return new Response(await res.text(), {
      status: res.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        // Daily closes: one hour at the edge keeps the price source from being asked on every visit.
        "Cache-Control": res.ok ? "public, s-maxage=3600, stale-while-revalidate=600" : "no-store",
      },
    });
  } catch {
    return new Response("Price source not reachable", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
