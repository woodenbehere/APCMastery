# APC Mastery — working notes

The app's source is `src/` (see CODEMAP.md). `index.html` is built from it. **Never edit index.html by hand.** The next build overwrites a hand edit, and CI fails while index.html and src/ disagree.

The code is five modules (`tools/modules.json`: sim, data, kb, charts, app), and each has its own scope. A name declared in one module is not visible in another, except through `window.SIM`, `window.APCDATA`, `window.APCART` and `window.CH`. A new folder under `src/js/` must be added to a module in `tools/modules.json`.

## Releasing a change

1. Edit `src/`. New files go in `src/js/<folder>/NNNN-name.js`, numbered to run in the right place inside their module's range (sim 0100–0199, data 0200–0299, kb 0300–0399, charts 0400–0499, app 0500–0999). Start each with a one-line `/* title */` comment.
2. `node tools/version.mjs` bumps `VERSION` in `sw.js` and rebuilds. The footer and the About text follow it automatically.
3. Run `node tools/codemap.mjs`, `npx eslint src/js`, `node tools/build.mjs --check` and `node tools/smoke.mjs`. All must pass. Then look at the screenshots in `smoke-out/`.
4. **Update the Code Compendium** (`compendium/`, explanations in `docs/compendium/`). It must match every change:
   - `node tools/compendium.mjs --status` lists files with no explanation and explanations whose code changed.
   - Re-read each stale block's code, rewrite the explanation where it's no longer true, then `node tools/compendium.mjs --accept=<path>`. Never accept without re-reading.
   - New files need an explanation file (and a folder in `docs/compendium/book.json` if the folder is new). Fixed problems come off `docs/compendium/issues.md`; new findings go on.
   - Live examples (```try blocks in chapters) take their code from src/js on every build. If a shown function changed, re-read the example's text and "Things to try". `node tools/try-check.js` runs them all. An example that uses the name `svg` must `cut: svg` (the kb module has its own `svg`).
   - Screenshots: `node tools/smoke.mjs --out=/tmp/smk`, then `python3 tools/compendium-shots.py /tmp/smk`.
   - `node tools/compendium.mjs` rebuilds the book. `--check` must pass (CI runs it).
5. Add a section to `CHANGELOG.md`.
6. Commit and push to `main`. CI runs the build check, the compendium check, lint, the smoke test and the live examples.
