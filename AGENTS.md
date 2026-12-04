# AGENTS.md — Grant Tracker

Agent notes for this repo. Only what can't be read from the code: commands, misleading places,
and anything that had to be corrected twice; settled decisions live in `DECISIONS.md` and are
cited here by id. Keep it under 200 lines; move long
procedures into a skill and area-only rules into `.claude/rules/<area>.md`.

## What this is
Grant Tracker: a local web page that tracks the value of one virtual share grant (default: €20,000
of ASML.AS shares, vests 3 years after the grant date) that cannot go into a normal portfolio. It
runs on this computer only (`npm run dev` / `npm run preview`), reads daily closes and dividends
from the Yahoo chart API through the Vite proxy, and keeps settings and prices in localStorage.
It starts in test mode on a past grant (1 Jan 2023) until 1 Jan 2027, and on the real grant from then (D-018); the real grant is 1 Jan 2027 (the toggle at the top
right, or `grantDate` in `src/data/default-grant.json`).

## Commands
- Install: `npm install`
- Dev: `npm run dev` (port 5190, set in `vite.config.ts`; never 3000/3100)
- Test all: `npm test` · one file: `npx vitest run src/lib/grant.test.ts` · one test: `npx vitest run -t "pending grant"`
- Refresh the real-price fixture: `node scripts/fetch-fixture.mjs` (then fix the expected values in `grant.test.ts`)
- Icons: add the name to `scripts/build-kit-icons.mjs`, then `node scripts/build-kit-icons.mjs`
- Typecheck: `npm run typecheck`
- SharePoint single file: `npm run build:sharepoint` (`-- --offline` keeps `sharepoint/prices.json`) → `sharepoint/dist/grant-tracker.html`, tracked; rules in `sharepoint/README.md`
- Build: `npm run build` · preview the build: `npm run preview -- --port <port>`
- Smoke (built app): `npm run smoke`
- Design checks (built app, headless Edge or Chrome): `npm run check:design`; views, elements, drag, zoom and context menus in `design-check.json`

"Done" means the check commands above pass. Report the command and its output, not just "tests pass".

## Architecture
- `src/lib/grant.ts` — all grant maths: reference price, share count, phase (pending / vesting / vested), daily values, dividends, milestones. Pure; `buildTimeline` is the one entry.
- `api/chart.js` + `vercel.json` — the price route on Vercel: forwards only one symbol's daily chart (checked symbol, whitelisted parameters), cached 1 hour at the edge. Locally `vite.config.ts` does the same.
- `src/lib/prices.ts` — reads the chart API answer into `PriceSeries`; `priceCache.ts` keeps it in localStorage; `src/hooks/usePrices.ts` joins both.
- `src/lib/config.ts` + `src/data/default-grant.json` — settings, their validation and defaults; `REAL_GRANT_DATE` decides which half of the header toggle is selected.
- `src/components/` — screen parts in shared-kit markup; no logic beyond layout.
- `src/styles/kit/` — copy of the CommonShared UI kit parts the app uses (D-006); a new part comes in with CommonShared's `sync/kit.mjs add`, never by hand. `src/test-data/asml-chart.json` — real ASML closes 2022-10 to 2026-11 for tests.

## Invariants (do not relax)
- Dates are ISO strings ("YYYY-MM-DD"), never `Date` objects in the model — a time zone would move a trading day by one.
- A view date (`asOf`) only sees closes on or before it — else the past-date view leaks later prices.
- Gain and loss are measured from the granted value (shares × reference price), D-003.
- Dividends count only from the grant date to the vest date — after it the shares are real shares.
- No change to `src/styles/kit/` except `tokens.css` and `kit-icons.js` — CommonShared owns the rest; change the master and sync.

## Conventions & gotchas
Each line: rule — reason (incident, YYYY-MM-DD). Append, don't rewrite.
- Preview runs on 5191, not 4190 — browsers block 4190 (bad-ports check, 2026-12-02).
- The kit's `.kit-form` is itself a column grid; put fields straight in it — a `kit-grid` inside it stays one narrow column (2026-12-02).
- The Yahoo answer can repeat the running day; `parseChart` keeps the last close per date — else the latest day counts twice (2026-12-02).
- `amountEur` holds the grant value in the share's own currency, not always euros; the key name stays for saved settings — D-022 (2026-12-02).
- Tailwind finds class names in every file of the repo; built output that holds code as text (`sharepoint/dist/`) is excluded with `@source not` in `src/styles/index.css` — else its words became site classes (2026-12-04).
- A deployed build needs a price route of its own; the Vite proxy exists only in dev and preview — the Vercel site showed "No prices for this period yet" (2026-12-02).

## House rules
- Every user-relevant change gets a line in `CHANGELOG.md` under `Unreleased`, in the same change.
- Never edit or delete user-provided source data; write derived files next to it.
- No assistant or AI-vendor names in code, UI, docs, metadata or commits; no AI attribution trailers.
- Local servers: pass the port explicitly; never use 3000 or 3100 (reserved on this machine).
- Keep `docs/STATUS.md` current in the same turn the state changes.
- Before a public push: repo-local noreply git email, grep for `C:\Users\` paths and logs.

## Releasing
1. Push, and let CI finish green for HEAD.
2. `npm run release -- patch` (or `minor`, `major`, `X.Y.Z`): a dry run that shows the CHANGELOG section and what is not ready.
3. `npm run release -- patch --apply`: moves `Unreleased` under the version (an empty one is refused) and the README's release links to it, bumps it, runs typecheck, lint, test, build and smoke, commits, tags, zips the package with `SHA256SUMS`, writes the notes, pushes and publishes the GitHub release, then checks the published package. The package is the built `dist/`; a site deployed by its host (Vercel builds `dist/`) still gets the tag and the release. Add `--not-verified "..."` for what was not checked live.

## Keeping docs in step
- README lists features and commands that exist in code; update both together.
- Version lives in: `package.json`. Bump all of them together.

<!-- commonshared:begin (managed by __CommonShared/sync; edit it there, not here) -->
## Shared practices
This project follows the generic best practices in `C:/Files/Apps/__CommonShared`. This file
and the project's own DESIGN.md / PRODUCT.md win where they are more specific.
- Conventions: its `docs/` (visual design 01, interaction 02, testing 04, structure and
  release 05, code organisation 08, change management 09, gitignore 11, line endings 12,
  agent workflow 14, lessons learned 15, UI fixes 17).
- Rules: `.claude/rules/commonshared-*.md` are managed copies of its `rules/` (loaded by
  file type; refreshed at session start and by its sync). Do not edit them: put this
  project's own rules in `.claude/rules/project-<area>.md`, which win on conflict.
- Starters: its `templates/` (tokens, gitignore, gitattributes, editorconfig, check scripts,
  design-rule tests). Copy in; do not link.
- UI kit: take only the parts of its shared kit (`templates/shared-kit`) this project uses:
  `node C:/Files/Apps/__CommonShared/sync/kit.mjs list`, then `add <kit folder> <part>... --apply`.
  `unused .` lists kit files nothing here loads; delete them only on the operator's word.
  Kit files are changed there, not here, and reach this project by its sync. Values only this
  project needs go between the `kit:project` markers.
- Decisions: the operator's settled decisions and every deviation from a shared rule are
  entries in `DECISIONS.md` (its docs/09 §8); elsewhere cite the id (`D-001`), never restate it.
- Audit: `python -I C:/Files/Apps/__CommonShared/.claude/skills/new-project/scripts/check_project.py .`
- A lesson learned here that would hold in any project goes in `tasks/lessons.md` (rule,
  Why with date, check). It is pulled upstream into the shared lessons, which load at every
  session start through the shared-lessons hook.
<!-- commonshared:end -->
