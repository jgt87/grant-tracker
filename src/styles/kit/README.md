# Shared UI kit (master)

The UI kit that projects share: styles and behaviour for plain pages (no build step, works from
`file://`), React parts, Tailwind presets and themes for PowerShell window apps. This folder is the
master: projects hold copies, and `node sync/sync.mjs push` keeps the copies current
(`sync/kit-copies.mjs`, process in [docs/18 §5](../../docs/18-knowledge-loop.md), "The shared UI
kit"). Change the kit here, never in a copy.

Not the same kit as [`templates/ui-kit`](../ui-kit/README.md): that one is the reference
implementation of the element specs (docs/20 to 22), modular, with its own class names
(`.kit-button`, role tokens). This one is what projects use today (`.kit-btn`, `--kit-*` tokens).

| File | What it is |
|---|---|
| `tokens.css` | Starter tokens: colours, type, sizes, in the neutral palette (the default). The project's own file: restyle there. Never synced |
| `tokens-blue.css` | A blue palette in the same token names: copy it over `tokens.css` to use it. Never synced |
| `kit.css` | Every component, values from the tokens only. Class names start with `kit-` |
| `kit.js` | Behaviour for plain pages; each part starts on its `data-kit-*` attribute |
| `kit-examples.html` | The markup of every part, with its states |
| `kit-charts.js`, `kit-data.js` | Charts, and tables read from data files |
| `kit-icons-runtime.js` | Icons by name (`data-kit-icon`) from the icon set in `icons/` |
| `kit-python.js`, `kit-sql.js` | Python and SQL in the page, on the engines in `vendor/` |
| `icons/`, `vendor/`, `LICENSE-*.txt` | Third-party files: the icon set, the PDF, Python and SQL engines, and the licence texts |
| `react/` | The same parts for React projects |
| `tailwind/` | Presets for Tailwind 3 and 4 |
| `winforms/`, `wpf/` | Themes and helpers for PowerShell window apps |

## Third-party files

The master holds everything the kit needs, its third-party files too (operator, 28 Nov 2026:
CommonShared is the single source of truth): the icon set (`icons/`), the engines under `vendor/`
(pdf.js, Pyodide with Python's standard library, sql.js) and the licence texts (`LICENSE-*.txt`,
and each engine's own beside it). They are the vendors' files as released, never edited here:
update one by replacing it with the vendor's next release. Binary files (`.wasm`, `.zip`) are
compared by their git blob hash and refreshed byte for byte. A project that does not use a part
may leave its engine out of its copy: a file the copy never had is reported, not added.

## Project values

A line that must differ per project goes between a `kit:project-begin <id>` line and a
`kit:project-end` line (as a comment in the file's own syntax). The sync leaves that content out
when it compares and keeps it when it refreshes; a block new in the master arrives with the
default written here. Today: `wpf/KitWpf.ps1` (`gui-test`, `sql-source`, `sql-name`), and a `tool`
block in the header of every file a project's kit tool writes (`tailwind/`, `winforms/`, `wpf/`): the
project's name for that tool ("the kit tools" here), which the tool may look for to tell its own
files from the project's.

## Colours

The neutral palette in `tokens.css` is the default for every project (operator, 29 Nov 2026). A
project that wants the blue palette copies `tokens-blue.css` over its `tokens.css`. The token files
are the project's own: the sync never compares or refreshes `tokens.css` or a `tokens-*.css`
palette, so a project that chose its palette keeps it.

## Starting a project with it

Copy the folder into the project (for example `styles/kit/`), keep `tokens.css` as the project's
own (the engines under `vendor/` can be left out when the project uses no SQL, Python or PDF
part), and commit. From then on the push finds the
copy by the header of its `kit.css` and keeps it current.
