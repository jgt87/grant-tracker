// Downloads the daily closes and dividends that the SharePoint copy carries in its page, trimmed to
// the fields the parser reads. Run: node sharepoint/fetch-prices.mjs [symbol] [from]
// The range runs from `from` (room for the test grant of 1 Jan 2023 and its longest average) to tomorrow.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [symbol = 'ASML.AS', from = '2021-10-01'] = process.argv.slice(2);
const out = fileURLToPath(new URL('prices.json', import.meta.url));
const sec = (d) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 1000);
const to = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?period1=${sec(from)}&period2=${sec(to)}&interval=1d&events=div`;
const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20_000) });
if (!res.ok) throw new Error(`the price source answered with HTTP ${res.status}`);
const r = (await res.json()).chart.result[0];
const m = r.meta;
const snapshot = {
  from,
  fetchedAt: new Date().toISOString(),
  chart: {
    result: [{
      meta: { symbol: m.symbol, currency: m.currency, gmtoffset: m.gmtoffset, longName: m.longName, shortName: m.shortName, fullExchangeName: m.fullExchangeName, exchangeName: m.exchangeName },
      timestamp: r.timestamp,
      events: r.events ? { dividends: r.events.dividends } : undefined,
      indicators: { quote: [{ close: r.indicators.quote[0].close.map((c) => (c === null ? null : Math.round(c * 100) / 100)) }] },
    }],
    error: null,
  },
};
writeFileSync(out, `${JSON.stringify(snapshot)}\n`);
console.log(`prices: ${symbol}, ${r.timestamp.length} days ${from}..${to}, ${Object.keys(r.events?.dividends ?? {}).length} dividends`);
