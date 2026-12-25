# Changelog

## v4 — the review list, fixed

All 20 items the compendium's review found:
- **Control theory**: Honeywell Equation B/C and the loop-audit figures (Ender, Bialkowski; Desborough & Miller) corrected in the guides.
- **Stiction** is now Choudhury, Thornhill & Shah's two-parameter model (stuck and moving states, `(S − J)/2` offset). Loop Tuning still shows the limit cycle.
- **Split range**: the texts now describe what a gap does (slower recovery; hunting only with stiction or backlash).
- **LNG LP preset**: new illustrative gains, so the active constraint moves feed rate → MR power → C3 power as the ambient warms, as the note says.
- **Restoring a backup asks first**, and older backups are migrated.
- **Follow the phone**: a new theme (default for new users) that takes light or dark from the phone and follows it.
- The service worker no longer deletes the compendium's cache; chart legends use the panel colour; radar labels stay on screen at 344 px.
- Tuning: IMC-PID filter floored at 0.8θ; the half rule orders the lags; the λ factor's label says it multiplies 3θ for integrating processes.
- Ratio error is now truly % of target; the PI benchmark has the MPC's move limit.
- The .ics export folds long lines; flashcards have fixed ids; the LP saves once per visit; dead code removed; Identifier's id is `sysid90` (migrated).
- Compendium tool fixes carried back to Rose Garden of Mary.

## v3 — the Code Compendium

- **The Code Compendium** at `compendium/`, with the CC seal on its icon:
  - 21 chapters, including the curriculum calendar and each simulator (Loop Tuning, ARC, System ID, MPC, the LP)
  - an explanation of every file (100 % of lines)
  - 16 live examples of the control maths: lags, a PID loop, stiction, the tuning rules with robustness, Nyquist, cascade, feedforward, override windup, ARX against output-error, the dynamic matrix, DMC on Wood–Berry, the LP and the RGA
  - screenshots, and a review list of 20 problems found (not yet fixed)
- `sw.js` leaves `compendium/` to the compendium's own service worker.
- The smoke test runs the light theme in its light runs and adds a sample-history run for screenshots.
- Compendium tools adapted: classes load in live examples, and `SIM.…` and chart functions are indexed by their dotted names.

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
