# Status — Grant Tracker

Updated: 2026-12-07. Status values: `todo` / `done (code)` / `verified` / `unverified live`.

| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Scaffold builds and tests pass | verified | `npm test`, `npm run lint`, `npm run build`, `npm run smoke` on 2026-12-02 |
| 2 | Grant maths on real ASML history (test grant 1 Jan 2023) | verified | `src/lib/grant.test.ts`: 39 shares at €503.80, vest value €35,935 |
| 3 | Live prices through the dev proxy | verified | page on :5190 showed closes to 2 Dec 2026 |
| 4 | Vesting view (as of 1 Jul 2024) and pending view (real grant 1 Jan 2027) | verified | browser check on :5190, 2026-12-02 |
| 5 | Switch to the real grant | done (code) | automatic from 1 Jan 2027, once per browser (D-018); `config.test.ts`; unverified live until that date |
| 6 | Reference-price rule of the real grant | todo | grant letter (D-004) |
| 7 | Fractional shares by default, old saved settings moved | verified | `config.test.ts`; browser on :5190 showed 39.6983 shares |
| 8 | Fixed real-grant price (`realGrantPrice`) | done (code) | `grant.test.ts`; set the value after 31 Dec 2026 (D-009) |
| 9 | Deployed site on Vercel with its own price route | verified | live page showed prices; `/yahoo/...` answered 200 on 2026-12-02 |
| 10 | CSV export, reset to defaults, blue accent, even milestone columns | verified | unit tests and browser check on :5190, 2026-12-02 |
| 11 | Release v0.1.1 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit, 2026-12-02 |
| 12 | Texts and amounts follow the share symbol (D-022) | verified | unit tests; browser check with ASML.AS and AAPL on :5190, 2026-12-02 |
| 13 | Release v0.1.2 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit, 2026-12-02 |
| 14 | Grant given as a value or a share count (D-023) | verified | `grant.test.ts`; browser check with 25 shares on :5190, 2026-12-02 |
| 15 | Release v0.1.3 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit; live site has the setting, 2026-12-02 |
| 16 | Partial grant: part time and leave date (D-025) | done (code) | `partialGrant.test.ts`, `grant.test.ts`; browser check on :5190, 2026-12-02; formula not checked against the grant plan's rules |
| 17 | Higher chart, Arial text, larger trend arrows (D-024) | verified | browser check and design checks, 2026-12-02 |
| 18 | Release v0.1.4 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit; live site has the partial grant, 2026-12-02 |
| 19 | Scroll kept on chart redraw; settings parts open smoothly | verified | scrollY and height steps measured in the browser on :5190, 2026-12-02 |
| 20 | Release v0.1.5 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit; live site has the smooth opening, 2026-12-02 |
| 21 | Milestones change column at the table text size | verified | font sizes measured in the browser on :5190 (all 14 px, no overflow), 2026-12-02 |
| 22 | Release v0.1.6 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit; live site has the fix, 2026-12-02 |
| 23 | Table text size fix moved into the shared kit; [table-text] design check | verified | all checks pass, design checks 20 of 20; trend 14 px in the table, 12 px in the figures, 2026-12-02 |
| 24 | Milestones row logic and the price-source wording in tested pure modules; component tests | verified | rendered HTML equal to snapshots of the code before the move; all checks pass, 2026-12-02 |
| 25 | Milestones change in 3 aligned cells; Grant row as the 0 % baseline; anniversary rows "N years since grant" | verified | gaps between texts measured in the browser on :5190 (1440 px: 125–127 px; 864 px: 55–58 px), all checks pass, 2026-12-02 |
| 26 | 15-second limit on the price download | verified | unit test with a source that never answers; all checks pass, 2026-12-02 |
| 27 | Release v0.1.7 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit; live bundle has the new table and the download limit, 2026-12-02 |
| 28 | Chart: horizontal grid lines and the zero line dotted, in the colour of the vertical dotted lines | verified | computed stroke, opacity and dashes equal in the browser on :5190, 2026-12-02 |
| 29 | Countdown to the grant start (00:01 local time) on the real grant page | verified | real grant page on :5190 ticked 00:48:30 → 00:48:28 in 2 s; settings restored after the check; all checks pass, 2026-12-02 |
| 30 | Release v0.1.8 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit; live bundle has the countdown and the dotted grid, 2026-12-02 |
| 31 | The tracker ends at the vest date (D-026) | verified | grant 1 Sep 2020 on :5190: chart to Aug 2023, Vest row 31 Aug 2023, "Value at vest" € 38.683, no Latest row; settings restored; all checks pass, 2026-12-02 |
| 32 | Value axis fitted to the values, 23,8 % free on the deeper side (D-027); fills at 70 % over the grid and quarter lines | verified | on :5190 test grant 2023: 23,8 % free at the top; grant 15 Jul 2024 viewed on 1 Jun 2025 (a loss): the deeper side's room at the bottom (measured at the earlier 21,4 %), bands drawn; settings restored; all checks pass, 2026-12-02 |
| 33 | Release v0.1.9 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit and tag; live bundle has "Value at vest", the fitted axis and the 70 % fills, 2026-12-02 |
| 34 | Header stays at the top, only the page below it scrolls (from 640 px wide) | verified | built app on :5191 measured at 1440, 1024, 720 and 640 px: header at 0 after a 400 px scroll, window does not scroll, header and page edges equal; 600 and 390 px scroll as before; design checks none broken; all checks pass, 2026-12-04 |
| 36 | Phone layout: compact header that hides on a scroll down and returns on a scroll up; milestones as 2-line rows; figures 2 by 2 | verified | built app on :5191 with touch emulation: header 74 px at 390 (was 182), 81 at 360 (was 233), 99 at 320 (was 284); after a scroll down at -74, after 60 px up at 0; nothing wider than the window at 390, 360 and 320; real-grant view checked; design checks none broken, 2026-12-04 |
| 37 | Kit copy holds only the parts the app uses (15 of 52 files, D-006) | verified | built JS unchanged, CSS lost only classes of the deleted files; all checks pass; CI green, 2026-12-04. Note: commit `a52345a` ("SharePoint file: readable code…") holds the 37 deletions, and `02250b4` ("Keep only the shared UI kit parts…") holds their docs; the messages are swapped, history not rewritten |
| 38 | Chart hover dot drawn above the gain and loss bands | verified | built app on :5191: the copy within 0.02 px of the kit's dot, white, 10 px, fully visible on the band; tooltip above it; all checks pass, 2026-12-07 |
| 39 | Release v0.1.10 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit; live JS and CSS have the hover dot, 2026-12-07 |
| 35 | SharePoint copy as one HTML file (`sharepoint/dist/grant-tracker.html`) | done (code) | `sharepoint.test.ts`; Edge in an iframe with `sandbox="allow-scripts"` and a CSP that blocks all network: storage blocked, no request, no error, same figures as the site (39,6983 shares at € 503,80), 2026-12-04; unverified on a SharePoint site |
| 40 | Reference price stays an estimate while the prices were downloaded before the grant date (SharePoint file opened after the grant date) | done (code) | `grant.test.ts`, `sharepoint.test.ts`, 2026-12-07; the SharePoint file must be built again after 31 Dec 2026 for the final price |
| 41 | Release v0.1.11 | verified | GitHub release with zip and SHA256SUMS; CI green on the release commit and tag; the tagged SharePoint file has the fix, 2026-12-07 |

Current blocker: none.
