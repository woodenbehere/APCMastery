# APC Mastery — working notes

The app's source is `src/` (see CODEMAP.md). `index.html` is built from it. **Never edit index.html by hand.** The next build overwrites a hand edit, and CI fails while index.html and src/ disagree.

The code is five modules (`tools/modules.json`: sim, data, kb, charts, app), and each has its own scope. A name declared in one module is not visible in another, except through `window.SIM`, `window.APCDATA`, `window.APCART` and `window.CH`. A new folder under `src/js/` must be added to a module in `tools/modules.json`.

## Releasing a change

1. Edit `src/`. New files go in `src/js/<folder>/NNNN-name.js`, numbered to run in the right place inside their module's range (sim 0100–0199, data 0200–0299, kb 0300–0399, charts 0400–0499, app 0500–0999). Start each with a one-line `/* title */` comment.
2. `node tools/version.mjs` bumps `VERSION` in `sw.js` and rebuilds. The footer and the About text follow it automatically.
3. Run `node tools/codemap.mjs`, `npx eslint src/js`, `node tools/build.mjs --check` and `node tools/smoke.mjs`. All must pass. Then look at the screenshots in `smoke-out/`.
4. Add a section to `CHANGELOG.md`.
5. Commit and push to `main`. CI runs the build check, lint and the smoke test.
