# Grant Tracker

Tracks the value of a virtual share grant (default €20,000 of ASML shares that vest after 3 years)
that cannot go into a normal portfolio.

## Quick start
```bash
npm install
npm run dev
```
Open http://127.0.0.1:5190. For the built app: `npm run build`, then `npm run preview` (http://127.0.0.1:5191).

## Features
- The grant is a value or a number of shares ("Grant given as"). A value converts to shares at a reference price: last close before the grant date,
  first close on or after it, or the average of N closes before it. Fractional shares by default, or whole shares rounded down. A share count is used as given, and its granted value is the count at the same reference price.
- An optional partial grant: a part-time percentage and a leave date (pro rata by days worked; the shares still vest on the vest date), shown after the "Partial grant" switch.
- Value now, change since the grant, shares, and vesting progress with the days left. The tracker ends at the vest date: once vested, it shows the value at vest, and the chart and the table stop there. Before the grant, a countdown to 00:01 on the grant date (local time), updated each second.
- Daily value chart with the granted value as a reference line; while vesting, the axis runs to
  the vest date.
- Milestones table: grant, each anniversary, vest, highest, lowest and (while vesting) latest value.
- Optional dividends paid during vesting, added to the value.
- "View as of" a past date: the tracker as it looked on that day, with later prices left out.
- "Export CSV" on the chart: the value per trading day as a file for a Dutch spreadsheet (";" between values, decimal comma).
- Any share symbol: the heading, the tab, the field labels, all amounts, the chart and the CSV follow the symbol's name, exchange and currency. The grant value is in the share's own currency; there is no currency conversion.
- "Reset to defaults" in the settings, shown once a setting differs from the defaults of the grant in use.
- Test mode on a past grant (1 Jan 2023, vested 1 Jan 2026) until 1 Jan 2027; from that day the page opens
  on the real grant, once also in a browser with saved test settings. The toggle at the top right switches between the
  test grant and the real grant of 1 Jan 2027; before that date the figures are an estimate at the latest price.
- Prices load on start and again once the 6-hour cache is old; there is no refresh button.
- A copy for SharePoint as one HTML file (`npm run build:sharepoint`, written to `sharepoint/dist/grant-tracker.html`): for a SharePoint HTML page or an SPFx web part that shows an HTML app. It carries the prices of its build day and keeps no settings; see `sharepoint/README.md`.
- One dark terminal-style theme: grey labels, white figures, numbers in Dutch format, and the chart as a white line with blue (gain) and red (loss) fills from the granted value and a dotted line at each quarterly close.

## Configuration
Starting values are in `src/data/default-grant.json` (`realGrantDate`, `realGrantPrice`, `grantDate`, `amountEur`,
`vestYears`, `referencePrice`, `averageDays`, `rounding`, `includeDividends`, `asOf`, `symbol`).
Changes made on the page are saved in the browser and win over the file. Set `realGrantPrice`
to the price per share of the real grant once it is known (after the close of 31 Dec 2026, or from
the grant letter); on the real grant date it replaces the price rule. No `.env` keys are used.

## Privacy
Settings and prices stay in this browser's localStorage. The only request that leaves this
computer is the daily price download for the share symbol, to Yahoo Finance: locally through the
dev or preview server, on Vercel through the function `api/chart.js` (`vercel.json` rewrites
`/yahoo/v8/finance/chart/<symbol>` to it). Another static host needs its own price route.

## Project layout
```
src/components   screen parts, in the shared UI kit's markup
src/lib          grant maths, price parsing, settings + co-located *.test.ts
src/hooks        price download and cache
src/data         default settings
src/styles/kit   the shared UI kit parts the app uses (styles, charts, icons, React parts)
src/test-data    real ASML daily closes for the tests
scripts/         smoke, fixture download, kit icons, tooling
api/chart.js     price route for the Vercel deployment (+ chart.check.mjs)
sharepoint/      the single-file SharePoint build; dist/ holds the built file
```

## Tests
`npm test` runs Vitest over `src/**/*.test.ts` and `sharepoint/*.test.ts`, and the shared rule checks. The grant tests run on
real ASML closes from October 2022 to November 2026 (`src/test-data/asml-chart.json`).

## Release
See `AGENTS.md` → Releasing.
