# Status — Grant Tracker

Updated: 2026-12-02. Status values: `todo` / `done (code)` / `verified` / `unverified live`.

| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Scaffold builds and tests pass | verified | `npm test`, `npm run lint`, `npm run build`, `npm run smoke` on 2026-12-02 |
| 2 | Grant maths on real ASML history (test grant 1 Jan 2023) | verified | `src/lib/grant.test.ts`: 39 shares at €503.80, vest value €35,935 |
| 3 | Live prices through the dev proxy | verified | page on :5190 showed closes to 2 Dec 2026 |
| 4 | Vesting view (as of 1 Jul 2024) and pending view (real grant 1 Jan 2027) | verified | browser check on :5190, 2026-12-02 |
| 5 | Switch to the real grant | todo | operator's choice: "Real grant" in the header toggle or `grantDate` in `src/data/default-grant.json` |
| 6 | Reference-price rule of the real grant | todo | grant letter (D-004) |
| 7 | Fractional shares by default, old saved settings moved | verified | `config.test.ts`; browser on :5190 showed 39.6983 shares |
| 8 | Fixed real-grant price (`realGrantPrice`) | done (code) | `grant.test.ts`; set the value after 31 Dec 2026 (D-009) |

Current blocker: none.
