# Changelog

## v2 — version in the footer

- The footer and the About text now show the version, taken from `VERSION` in sw.js.
- The new service-worker cache name makes phones fetch the new single-file page.

## v1 — restructured for VS Code (no change to the app)

- The five script files and the stylesheet became 55 numbered feature files and 8 style files under `src/`. `index.html` is now built from them, with the CSS and script inlined.
- The five modules keep their own scopes, and the build wraps them exactly as before.
- **Proof the app is unchanged:**
  - The minified original script and the minified build match character for character, and so do the stylesheets.
  - 38 screenshots (19 screens at 390 and 1200 px) match the original. 36 are pixel-identical; 2 differ only by antialiasing on a few dozen pixels.
- Added a build, a code map, a per-module linter, a smoke test, VS Code settings and a CI check.
- `sw.js` now has a `VERSION` and caches the single built page.

## v1 — first release (13 Dec 2026)

- 52-week curriculum, study calendar and `.ics` export, 44 topic guides, flashcards, resource library, progress and achievements.
- Loop Tuning Studio, ARC Studio, System ID Workbench, MPC Studio (Wood–Berry, Shell fractionator) and the LP optimizer.
- Tuning calculator, step-test fitter, RGA, benefits estimator and converters.
