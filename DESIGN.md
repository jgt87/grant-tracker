---
colors:                 # one dark terminal palette (src/styles/kit/tokens.css), D-011, D-014
  bg: "#000000"
  surface: "#0b0b0b"
  ink: "#ededee"
  muted: "#a8acb2"        # labels and axis text are grey (D-014)
  border: "#2a2a2a"
  border-strong: "#8a8a8a"
  accent: "#0493a4"       # the chart's gain blue (D-020); marks only: progress, focus, primary button, toggle
  on-accent: "#000000"
  ok: "#3fd17a"           # gain, with sign + arrow + word
  danger: "#ff5a52"       # loss, with sign + arrow + word
  chart-line: "#ffffff"
  chart-plot: ["#213139", "#182121", "#081010", "#000000"]   # top to bottom (D-012)
  chart-area: ["#0493a4", "#047f91", "#073f66", "#002454", "#00093a"]   # at 85 %
typography:
  ui: "Arial, 'Helvetica Neue', Helvetica, sans-serif"   # text: titles, labels, buttons, settings (D-024)
  mono: "'Cascadia Mono', Consolas, 'Courier New', monospace"   # figures: key figures, chart, milestones table (D-024)
  scale: [11, 12, 14, 16, 20, 26]
  roles:
    label:   { weight: 550, size: 14, line: 20 }
    meta:    { weight: 400, size: 12, line: 16 }
    body:    { weight: 400, size: 16, line: 24 }
    title:   { weight: 600, size: 16, line: 24 }
    heading: { weight: 650, size: 20, line: 28 }
rounded: { sm: 2, md: 3, lg: 4 }
spacing: [4, 8, 12, 16, 24, 32]
motion: { tempo: 1 }
components:
  button: { height: 32, radius: "{rounded.md}", background: "{colors.accent}" }
  input:  { height: 32, radius: "{rounded.sm}", border: "{colors.border-strong}" }
---

# Design — Grant Tracker

## Overview
Creative North Star: **"Market terminal"**. One dark page, read top to bottom: the figures, the
chart, the milestones, the settings. Black surfaces, grey labels, white figures, blue marks, Arial for text and a monospace
font for the figures (D-024), and almost square corners (D-011, D-014). Numbers in Dutch format: "€ 20.000", "39,6983" (D-013). There is one theme and no theme switch.

The screen is built from the shared UI kit (D-006): `kit-header`, `kit-panel`, `kit-figures`,
`kit-progress`, `kit-table`, `kit-form`, `kit-notice`, `kit-badge`, `kit-trend`, and the React parts
Chart (line), Switch, Loading and Icon. Restyle through `src/styles/kit/tokens.css`; the few rules the
kit has no token for are in `src/styles/terminal.css`, never in `kit.css`.
From 640 px wide the page is the window's height: the header stays at the top and only `main`
scrolls below it (`src/styles/base.css`, "Page frame"). Below 640 px (a phone) the header is compact
(name and switch on one row, the dates below), moves out of view on a scroll down and back on a scroll
up; the milestones are 2 lines each instead of the table, and the key figures stand 2 by 2
(`src/styles/terminal.css`, "Phone header", "Phone milestones", "Phone page").

## Named Rules
- **Blue-Marks Rule** — the chart's blue is for marks only (progress, focus, primary button, toggle); text is grey and white (D-020).
- **Flat-By-Default** — shadows only on floating layers (tooltips, menus).
- **Paired-Signal** — gain is green and loss is red, always with a sign, an arrow and the word "(gain)" or "(loss)"; estimates say "(estimate)".
- **Marked-Mode Rule** — the header toggle shows the grant in use selected as a solid blue mark with black text, and the mark slides on a click (D-016); a view date in the past shows a badge in the header.

## Charts
One series, no legend (the panel title names it). Colours sampled from the operator's reference image (D-012).
The plot background runs from dark slate at the top to black. Fills start at the dashed "Granted" line (D-015): above
it, the band up to the 1 px white line is blue, near black at the granted line and bright teal at the
top of the plot; below it, the band down to the line is red, dark at the granted line and brighter
further down. Both at 85 %; nothing fills below the granted line on a gain day. Dotted vertical lines mark each
quarterly close. Hover read-out from the kit. The
milestones table is the table view. White on the lightest fill is 5.0:1.

## Motion
The kit's draw-in on first render, and the selected mark of the grant toggle sliding over (140 ms); nothing else moves. Reduced motion turns it off.

## Do's / Don'ts
- Do: tabular numbers in figures and tables; dates as "2 Jan 2023".
- Don't: green or red without a sign and a word, a light theme, gradient text, glowing shadows, "connected" status pills.
