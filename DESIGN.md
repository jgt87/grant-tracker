---
colors:                 # one dark terminal palette (src/styles/kit/tokens.css), D-011
  bg: "#000000"
  surface: "#0b0b0b"
  ink: "#f2f2f2"
  muted: "#ffa028"        # labels and titles are amber
  border: "#2a2a2a"
  border-strong: "#8a8a8a"
  accent: "#ffa028"
  on-accent: "#000000"
  ok: "#3fd17a"           # gain, with sign + arrow + word
  danger: "#ff5a52"       # loss, with sign + arrow + word
  chart-line: "#ffffff"
  chart-area-top: "#2f6fd0"
  chart-area-bottom: "#0a1a6b"
typography:
  ui: "'Cascadia Mono', Consolas, 'Courier New', monospace"
  mono: "'Cascadia Mono', Consolas, 'Courier New', monospace"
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
chart, the milestones, the settings. Black surfaces, amber labels, white figures, a monospace font
and almost square corners (D-011). There is one theme and no theme switch.

The screen is built from the shared UI kit (D-006): `kit-header`, `kit-panel`, `kit-figures`,
`kit-progress`, `kit-table`, `kit-form`, `kit-notice`, `kit-badge`, `kit-trend`, and the React parts
Chart (line), Switch, Loading and Icon. Restyle through `src/styles/kit/tokens.css`; the few rules the
kit has no token for are in `src/styles/terminal.css`, never in `kit.css`.

## Named Rules
- **Amber-Labels Rule** — labels, titles, axis text and actions are amber; figures are white.
- **Flat-By-Default** — shadows only on floating layers (tooltips, menus).
- **Paired-Signal** — gain is green and loss is red, always with a sign, an arrow and the word "(gain)" or "(loss)"; estimates say "(estimate)".
- **Marked-Mode Rule** — a test grant and a view date in the past each show a badge in the header.

## Charts
One series, no legend (the panel title names it). The plot is black with dark dotted grid lines.
The area under the 2px white line is a blue gradient, light blue at the top of the fill and dark blue
at the baseline, at 80 % so the dashed "Granted" reference line shows through (D-011). Hover read-out
from the kit. The milestones table is the table view. White on the lightest blue is 4.9:1.

## Motion
The kit's draw-in on first render; nothing else moves. Reduced motion turns it off.

## Do's / Don'ts
- Do: tabular numbers in figures and tables; dates as "2 Jan 2023".
- Don't: green or red without a sign and a word, a light theme, gradient text, glowing shadows, "connected" status pills.
