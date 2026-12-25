---
title: The build and the tools
summary: How index.html is built from src/, how the restructure was proved not to change the app, and the code map, linter, smoke test and CI.
---
## Building

`node tools/build.mjs` ([[tools/build.mjs]]) writes `index.html`:

1. Reads the version from `sw.js` (`VERSION = "apcmastery-vN"`). It is the only place the version is written. The footer and About text get it through `@@VERSION@@`.
2. Joins the CSS files in number order.
3. Builds the script **module by module**: for each module in `tools/modules.json`, its opening wrapper, its files in number order, then its closing wrapper.
4. Minifies with esbuild, whitespace and syntax only. Names are kept, so the browser console can still reach `SIM`, `CH` and the app's functions while debugging. (esbuild renames the sim module's internal `SIM` to `SIM2` to avoid confusion with the global it exports; it's still `window.SIM` outside.)
5. Puts both into the template and writes `index.html`.

`--dev` writes it unminified. `--check` fails if `index.html` is out of date, which is what CI runs.

## Proving the restructure changed nothing

When the five original files were split, two checks were run:
- **Minified equality.** The original scripts, concatenated, and the new build were minified the same way and compared: **identical**, 228,766 characters. The same holds for the stylesheets.
- **Screenshots.** The original and the restructured app were each opened at 390 and 1200 px on 19 screens, with the clock and random numbers frozen. 36 of 38 pairs were pixel-identical; the other two differed by antialiasing on a few dozen pixels.

## The other tools

| Command | What it does |
|---|---|
| `node tools/codemap.mjs` | writes CODEMAP.md (every file, title and name with links) and `tools/globals.json`, the names declared in each module, for the linter |
| `npx eslint src/js` | lint, one rule set per module: undefined names, names used across module boundaries, duplicate keys and the like |
| `node tools/smoke.mjs` | opens the built app in headless Chrome at 344, 390 and 884 px, dark and light, and walks through every tab and simulator: ticks a task, grades a flashcard, runs a tuning rule, all six ARC scenarios, a system ID test, 40 MPC executions on each plant, the LP, every tool, a library search and a skill rating. Then a sample-history run for screenshots. Any script error fails it |
| `node tools/version.mjs` | bumps the version and rebuilds |
| `node tools/compendium.mjs` | builds this book; `--check` fails if any explanation is missing its anchor or is out of date |
| `node tools/try-check.js` | runs every live example in a real browser |

GitHub runs the build check, the compendium check, lint, the smoke test and the live examples on every push to `main`.
