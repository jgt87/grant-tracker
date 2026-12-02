---
colors:                 # the shared kit's neutral palette (src/styles/kit/tokens.css), D-001
  bg: "#f6f6f7"
  surface: "#ffffff"
  ink: "#1f2328"
  muted: "#5a5f66"
  border: "#dcdde0"
  border-strong: "#6e737a"
  accent: "#1f2328"
  on-accent: "#ffffff"
  danger: "#b42318"
typography:
  ui: "Arial, 'Helvetica Neue', Helvetica, 'Segoe UI', system-ui, sans-serif"
  mono: "'Cascadia Mono', Consolas, 'Courier New', monospace"
  scale: [11, 12, 14, 16, 20, 26]
  roles:
    label:   { weight: 550, size: 14, line: 20 }
    meta:    { weight: 400, size: 12, line: 16 }
    body:    { weight: 400, size: 16, line: 24 }
    title:   { weight: 600, size: 16, line: 24 }
    heading: { weight: 650, size: 20, line: 28 }
rounded: { sm: 4, md: 6, lg: 8 }
spacing: [4, 8, 12, 16, 24, 32]
motion: { tempo: 1 }
components:
  button: { height: 32, radius: "{rounded.md}", background: "{colors.accent}" }
  input:  { height: 32, radius: "{rounded.sm}", border: "{colors.border-strong}" }
---

# Design — Grant Tracker

## Overview
Creative North Star: **"Quiet ledger"**. One page, read top to bottom: the figures, the chart, the
milestones, the settings. Grey and ink only (D-001); the value line is the darkest mark on the page.

The screen is built from the shared UI kit (D-006): `kit-header`, `kit-panel`, `kit-figures`,
`kit-progress`, `kit-table`, `kit-form`, `kit-notice`, `kit-badge`, and the React parts Chart (line),
Switch, Loading, Icon and ThemeToggle. Restyle through `src/styles/kit/tokens.css`, never in `kit.css`.

## Named Rules
- **The Colour Is Content Rule** — accent marks action, focus, selection; never decoration.
- **Flat-By-Default** — shadows only on floating layers (tooltips, menus).
- **Paired-Signal** — gain and loss show a sign, an arrow and a word; estimates say "(estimate)".
- **Marked-Mode Rule** — a test grant and a view date in the past each show a badge in the header.

## Charts
One series, no legend (the panel title names it). Area fill from the kit, the granted value as a
dashed reference line, hover read-out from the kit. The milestones table is the table view.

## Motion
The kit's draw-in on first render; nothing else moves. Reduced motion turns it off.

## Do's / Don'ts
- Do: tabular numbers in figures and tables; dates as "2 Jan 2023".
- Don't: green or red for gain or loss, gradient text, glowing shadows, "connected" status pills.
