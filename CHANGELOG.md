# Changelog

All notable changes to Grant Tracker. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
versions follow [SemVer](https://semver.org/).

## [Unreleased]

## [0.1.11] - 2026-12-07

### Fixed
- The reference price stays an estimate until the prices are downloaded on or after the grant date. Before, the SharePoint file, with the prices of its build day, showed an old close (such as the one of 4 December) as the final reference price from the grant date on. Build the SharePoint file again after the grant date to get the final price.

## [0.1.10] - 2026-12-07

### Removed
- The 37 files of the shared UI kit the app never loaded (29 React parts, the plain-page behaviour script, the examples page, the SQL and Python helpers, the blue palette and the Tailwind, WPF and WinForms folders). The page does not change.

### Added
- A copy of the tracker for SharePoint as one HTML file, `sharepoint/dist/grant-tracker.html`, built with `npm run build:sharepoint`. It works as a SharePoint HTML page or in an SPFx web part that shows an HTML app. It shows the prices of its build day, keeps no settings between visits and has no CSV export, because SharePoint allows no network calls, browser storage or downloads there.

### Changed
- The white dot that marks the hovered day on the value chart is now drawn above the blue and red bands, so it shows in full.
- On a phone the header is compact: the share's name and the grant switch on one row, the grant dates below in small text. It moves out of view when you scroll down and comes back when you scroll up.
- On a phone each milestone is 2 lines (name and value; date, share price and change) instead of a table row that did not fit, the 4 key figures stand 2 by 2, and the page edges are narrower.
- The header stays at the top while the page scrolls below it, in windows 640 px wide and wider. In a narrower window, such as a phone, the header is taller and scrolls away with the page as before.

## [0.1.9] - 2026-12-02

### Changed
- The tracker ends at the vest date: once vested, the chart, the CSV and the highest and lowest values stop at the last close before the vest date, the milestones table ends with the Vest row (no "Latest" row), and the key figures show "Value at vest". Before, they ran on to today, so a grant moved to an earlier date still showed values up to today.
- Value chart: the value axis fits the values and the granted value instead of running from € 0, so a grant that never fell far shows no empty band at the bottom. On the side where the line goes farthest from the granted value (the top for a gain, the bottom for a loss), 23,8 % of the chart height stays free, so the line no longer touches the edge.
- Value chart: the gain and loss fills are 70 % opaque (was 85 %), and the grid lines and the dotted quarter lines lie behind them.

## [0.1.8] - 2026-12-02

### Added
- Before the grant, the "Grant starts" figure counts down to 00:01 on the grant date (local time), each second: "in 29 days 00:48:30". At 00:01 the page moves to the vesting phase. A past "View as of" date keeps the day count.

### Changed
- Value chart: the horizontal grid lines, the zero line included, are dotted and have the colour of the dotted vertical lines.

## [0.1.7] - 2026-12-02

### Changed
- Milestones table: the change vs the granted value is in 3 cells under one header (arrow, amount, percentage), so each lines up in its own column; the percentage has no brackets.
- Milestones table: the "Close" column is now "Share price", as the Grant row shows the grant's reference price.
- Milestones table: the anniversary rows read "1 year since grant" and "2 years since grant" instead of "Year 1" and "Year 2", as their change counts from the grant (not year to date or year on year).
- Milestones table: the Grant row is the baseline: the grant's reference price, the granted value and a change of 0 %, not the first trading day's close.

### Fixed
- When the price source does not answer within 15 seconds, the download stops and the "Prices not updated" notice shows, with the saved prices kept; before, "Loading prices" could stay for minutes.

## [0.1.6] - 2026-12-02

### Fixed
- The change column of the milestones table has the same text size as the rest of the table.

## [0.1.5] - 2026-12-02

### Changed
- The partial-grant fields and the "Reset to defaults" button open and close smoothly, so the page grows without a jump.

### Fixed
- The dividends switch no longer scrolls the page to the top: the chart keeps its height while it redraws.

## [0.1.4] - 2026-12-02

### Added
- A "Partial grant" switch in the settings. While it is on, a part-time percentage and a leave date give part of the full grant: the part-time share × the share of the vesting period worked, counted by days. The shares still vest on the vest date.

### Changed
- The chart is higher: its plot is as high as the milestones table.
- Titles, labels, buttons and the grant settings use Arial; the key figures, the chart and the milestones table keep the monospace font.
- The up and down arrows next to a gain or loss are larger.

## [0.1.3] - 2026-12-02

### Added
- "Grant given as" in the settings: a value (the default) or a number of shares. For a number of shares, the granted value is the share count at the price on the grant date, and gain and loss are measured from it.

## [0.1.2] - 2026-12-02

### Changed
- The dotted quarterly-close lines on the chart are white.
- The page follows the share symbol in the settings: the heading and the browser tab name the share, the help under the symbol says what it is, and every amount, the chart and the CSV use the share's currency. The grant value is in that currency; there is no currency conversion.
- Prices quoted in pence or cents (such as London shares) show in pounds or the main unit.

## [0.1.1] - 2026-12-02

### Changed
- One dark terminal theme: black screen, grey labels, white figures, blue marks in the chart's blue, monospace font; the light/dark switch is gone.
- The value chart follows a market terminal's line chart: a 1 px white line, a dark slate to black plot background, and a dotted line at each quarterly close.
- The chart fills from the granted value: blue upward to the line for a gain, red downward to the line for a loss. The dashed granted-value line has no text label on the chart.
- One toggle at the top right of the page switches between the test grant and the real grant; its selected mark, solid blue with black text, slides to the grant in use. Back to the test grant returns to the last test date used (kept in the browser), or 1 Jan 2023. It replaces the two grant buttons and the "Test grant" badge.
- The "Refresh prices" and "View today" buttons are gone: prices load on start and again after 6 hours, and clearing "View as of" shows today.
- Numbers use the Dutch format: "€ 20.000", "€ 1.210,60", "+12,3%", "39,6983".
- Gain and loss show in green and red, next to their sign, arrow and word.
- The milestones table has equal gaps between its columns on a wide screen; the dates are right-aligned like the figures.
- Fractional shares are the default share count; settings saved with the old whole-share default move to fractional shares.

### Fixed
- The site deployed on Vercel shows prices: a Vercel function now forwards the daily price download.

### Added
- An "Export CSV" button on the chart saves the value per trading day as a CSV file for a Dutch spreadsheet.
- From 1 Jan 2027 the page opens on the real grant. A browser with saved test settings moves to the real grant once, on its first visit from that day; a test grant picked after that stays.
- A "Reset to defaults" button in the grant settings; it shows once a setting differs from the defaults of the test or the real grant.
- A browser tab icon: the chart in small, a white line from a red loss band to a blue gain band.
- A fixed price for the real grant (`realGrantPrice` in `src/data/default-grant.json`), used instead of the price rule once set.
- Project scaffold (web-react: React 19 + TypeScript + Vite + Tailwind v4 web app) with tests, CI and release script.
- Grant tracker page: value now, change since grant, share count, vesting progress, daily value chart, milestones table and settings.
- Share count from a reference price (last close before, first close on or after, or an average before the grant date), in whole or fractional shares.
- Daily closes and dividends for the share symbol through a local proxy in the dev and preview servers, cached for 6 hours.
- Optional dividends paid during vesting, added to the value.
- "View as of" a past date, and a test grant on past prices (1 Jan 2023) with a button for the real grant (1 Jan 2027).
- Pending-grant view: an estimate at the latest price and a count of days until the grant.
- Screen built from the shared UI kit.
- Tests on real ASML closes from October 2022 to November 2026.

