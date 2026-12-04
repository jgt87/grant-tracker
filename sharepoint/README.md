# Grant Tracker for SharePoint

`dist/grant-tracker.html` is the tracker as one HTML file for SharePoint: the same app as the
website, with its script, styles and daily prices inside the file. It works as:

- a SharePoint **HTML page** (Site Pages > New > Upload HTML page), and
- the page of an **SPFx web part that shows a single-file HTML app** stored in a document library,
  such as the PnP sample "Copilot HTML App Integrator" (`react-copilot-html-app-integrator`).

It is not an SPFx package (`.sppkg`): it needs no app catalog and no tenant administrator.

## Build

```
npm run build:sharepoint              # downloads fresh prices, then builds
npm run build:sharepoint -- --offline # builds on the saved sharepoint/prices.json
```

The prices are those of the build day. Build again, and upload the new file, to show newer prices.

## Requirements

What SharePoint requires of an HTML page, and how this file meets it. Sources: Microsoft Support,
"Create, upload, edit, and publish HTML pages in SharePoint", and the SharePoint blog post
"Publish rich and interactive content with HTML pages in SharePoint" (October 2026).

| SharePoint rule | This file |
|---|---|
| JavaScript runs only when it is in the same HTML file | One inline script; no `<script src>` |
| No scripts from other CDNs | None; React is bundled into the script |
| No fetch requests or outbound API calls | No price download; the prices are saved in the file (`prices.json`) |
| No browser `localStorage` | Settings last until the page is opened again; the page says so in its footer |
| No downloads from the page | The CSV export is left out |
| Rendered in a sandboxed iframe | The page keeps its normal flow; the header does not stay fixed (`embed.css`) |
| Images only as base64 or from the same domain | Icons are inline SVG; no images |
| HTML file at most 10 MB | About 0.8 MB, not minified so the code stays readable; the build fails over 10 MB |

The build refuses a page with a script or stylesheet loaded from a file, an iframe, no UTF-8
charset, or the price download still in it (`inline.mjs`, tested in `sharepoint.test.ts`).

What changes against the website:

- Only the share in the file (ASML.AS by default) has prices. Another symbol shows a notice.
- Settings are not kept between visits.
- No CSV export.

## Put it on SharePoint

HTML page:

1. Open the site's Site Pages library.
2. If the upload is refused, ask the site owner to turn on Site Pages > File types > "Allow HTML files".
3. Select New > Upload HTML page, and choose `dist/grant-tracker.html`.
4. Publish the page.

SPFx web part that shows an HTML app:

1. Upload `dist/grant-tracker.html` to a document library of the site.
2. Add the web part to a page, and select the file in its settings.

## Files

- `build.mjs`: runs the steps below and writes `dist/grant-tracker.html`.
- `fetch-prices.mjs`: downloads the prices into `prices.json`.
- `vite.config.ts`: builds the site's app with three parts swapped (`usePrices.ts`, `PriceSource.tsx`, `ExportButton.tsx`).
- `inline.mjs`: puts the script and styles inside the page and checks the rules above.
- `snapshot.ts`: reads `prices.json` for the swapped `usePrices`.
- `main.tsx`, `index.html`, `embed.css`: the page's entry.
