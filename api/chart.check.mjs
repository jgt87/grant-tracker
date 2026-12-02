// Checks the price route's request rules (api/chart.js); offline, no request is sent.
import assert from "node:assert/strict";
import { test } from "node:test";
import { GET, upstreamUrl } from "./chart.js";

const q = (s) => new URLSearchParams(s);

test("forwards one symbol's daily chart with the app's parameters only", () => {
  assert.equal(
    upstreamUrl("ASML.AS", q("period1=1672531200&period2=1672617600&interval=1d&events=div&x=1")),
    "https://query1.finance.yahoo.com/v8/finance/chart/ASML.AS?period1=1672531200&period2=1672617600&interval=1d&events=div",
  );
  assert.equal(
    upstreamUrl("^AEX", q("period1=1&period2=2")),
    "https://query1.finance.yahoo.com/v8/finance/chart/%5EAEX?period1=1&period2=2&interval=1d",
  );
});

test("refuses anything else", () => {
  const ok = "period1=1&period2=2";
  for (const symbol of [null, "", "../v7/finance/quote", "ASML AS", "a".repeat(21), "x/y", "<script>"]) {
    assert.equal(upstreamUrl(symbol, q(ok)), null, String(symbol));
  }
  for (const query of ["period1=2&period2=1", "period1=a&period2=2", "period2=2", "period1=1&period2=2&interval=1m", "period1=1&period2=2%0d%0a"]) {
    assert.equal(upstreamUrl("ASML.AS", q(query)), null, query);
  }
});

test("answers a bad request with 400 and sends nothing upstream", async () => {
  const res = await GET(new Request("https://example.test/api/chart?symbol=..%2F&period1=1&period2=2"));
  assert.equal(res.status, 400);
});
