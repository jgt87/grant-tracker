# Changelog

All notable changes to Grant Tracker. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
versions follow [SemVer](https://semver.org/).

## [Unreleased]

### Changed
- One dark terminal theme: black screen, amber labels, white figures, monospace font; the light/dark switch is gone.
- The value chart is a white line on black, with a blue fill under the line: light blue at the top, dark blue at the baseline.
- Gain and loss show in green and red, next to their sign, arrow and word.
- Fractional shares are the default share count; settings saved with the old whole-share default move to fractional shares.

### Added
- A fixed price for the real grant (`realGrantPrice` in `src/data/default-grant.json`), used instead of the price rule once set.
- Project scaffold (web-react: React 19 + TypeScript + Vite + Tailwind v4 web app) with tests, CI and release script.
- Grant tracker page: value now, change since grant, share count, vesting progress, daily value chart, milestones table and settings.
- Share count from a reference price (last close before, first close on or after, or an average before the grant date), in whole or fractional shares.
- Daily closes and dividends for the share symbol through a local proxy in the dev and preview servers, cached for 6 hours.
- Optional dividends paid during vesting, added to the value.
- "View as of" a past date, and a test grant on past prices (1 Jan 2023) with a button for the real grant (1 Jan 2027).
- Pending-grant view: an estimate at the latest price and a count of days until the grant.
- Screen built from the shared UI kit, with light and dark theme.
- Tests on real ASML closes from October 2022 to November 2026.
