# APC Mastery

A study app for advanced process control (APC) engineers. It has:

- a 52-week curriculum with a study calendar and `.ics` export
- 44 topic guides with diagrams
- live simulators: Loop Tuning, ARC Studio, System ID, MPC Studio (Wood–Berry and the Shell fractionator) and an LP optimizer
- engineering tools, a library of 91 resources, flashcards, a skills radar and achievements

It is a PWA, served by GitHub Pages at **https://woodenbehere.github.io/APCMastery/**, and it works offline.

The **Code Compendium**, which explains every line of the code with live examples of the control maths, is at **https://woodenbehere.github.io/APCMastery/compendium/** and installs as its own app.

Parden Web Apps · jdparden@gmail.com · Venmo @James-Parden

## How the code is laid out

`index.html` is **built** from `src/`. Never edit it by hand. [CODEMAP.md](CODEMAP.md) lists every file and every function, with links.

| Path | What it holds |
|---|---|
| `src/index.template.html` | the page: head, header, bottom navigation, `<main id="view">` |
| `src/css/NNNN-name.css` | the stylesheet, one file per part of the page, joined in number order |
| `src/js/sim/` | **sim** module: PID, tuning rules, ARC scenarios, system ID, MPC, LP (`window.SIM`) |
| `src/js/data/` | **data** module: curriculum weeks, resources, flashcards, tips, achievements (`window.APCDATA`) |
| `src/js/kb/` | **kb** module: topic guides and their SVG diagrams (`window.APCART`) |
| `src/js/charts/` | **charts** module: the canvas chart library (`window.CH`) |
| `src/js/core/`, `home/`, `plan/`, `learn/`, `labs/`, `toolbox/`, `library/`, `progress/`, `settings/`, `start/` | **app** module: the screens |
| `tools/modules.json` | the five modules: which folders each owns, and its opening and closing lines |
| `sw.js` | the offline service worker; `VERSION` is the app's version |

Files run in order of their four-digit number. The five modules each keep a **private scope**. The build wraps each module's files in `(function (root) { 'use strict'; … })(…)`, exactly as the original five script files were written. A file can use any name declared in its own module. Other modules are reached only through `window.SIM`, `window.APCDATA`, `window.APCART` and `window.CH`, and the linter enforces this.

## Commands

| Command | What it does |
|---|---|
| `node tools/build.mjs` | build `index.html` (Ctrl+Shift+B in VS Code) |
| `node tools/build.mjs --dev` | build unminified, for debugging |
| `node tools/build.mjs --check` | fail if `index.html` is out of date (CI runs it) |
| `node tools/codemap.mjs` | rewrite CODEMAP.md and the linter's list of names |
| `npx eslint src/js` | lint: undefined names, names used across module boundaries |
| `node tools/smoke.mjs` | headless Chrome at 344/390/884 px, light and dark; walks every tab and simulator; screenshots in `smoke-out/` |
| `node tools/version.mjs` | bump `VERSION` in sw.js and rebuild |
| `node tools/compendium.mjs` | rebuild the Code Compendium (`--status`, `--accept=…`, `--check`) |
| `node tools/try-check.js` | run every live example in the compendium |

You need Node 18+ and `npm i --no-save esbuild eslint prettier acorn playwright-core`, plus Chrome for the smoke test.

## Where to change common things

- **Curriculum weeks, resources, flashcards, tips:** `src/js/data/`
- **Topic guide text and diagrams:** `src/js/kb/`
- **Simulator maths** (PID, tuning rules, MPC, LP): `src/js/sim/`
- **MPC plant models** (gains, time constants, deadtimes, limits): `src/js/sim/0170-mpc-plants.js`
- **Screens:** `src/js/<screen folder>/`
- **Colours:** `src/css/0010-theme-and-colours.css`
- **Footer:** `src/js/settings/0870-settings-footer.js`

## Releasing

See [CLAUDE.md](CLAUDE.md).
