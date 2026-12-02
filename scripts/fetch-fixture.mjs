// Downloads real daily closes and dividends for the test fixture, trimmed to the fields the
// parser reads. Run: node scripts/fetch-fixture.mjs [symbol] [from] [to] [out]
import { writeFileSync } from 'node:fs';

const [symbol = 'ASML.AS', from = '2022-10-01', to = '2026-12-01', out = 'src/test-data/asml-chart.json'] = process.argv.slice(2);
const sec = (d) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 1000);
const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?period1=${sec(from)}&period2=${sec(to)}&interval=1d&events=div`;
const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const r = (await res.json()).chart.result[0];
const trimmed = {
  chart: {
    result: [{
      meta: { symbol: r.meta.symbol, currency: r.meta.currency, gmtoffset: r.meta.gmtoffset },
      timestamp: r.timestamp,
      events: r.events ? { dividends: r.events.dividends } : undefined,
      indicators: { quote: [{ close: r.indicators.quote[0].close.map((c) => (c === null ? null : Math.round(c * 100) / 100)) }] },
    }],
    error: null,
  },
};
writeFileSync(out, `${JSON.stringify(trimmed)}\n`);
console.log(`${symbol}: ${r.timestamp.length} days ${from}..${to}, ${Object.keys(r.events?.dividends ?? {}).length} dividends -> ${out}`);
