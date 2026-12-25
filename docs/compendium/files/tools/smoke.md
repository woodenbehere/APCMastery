---
title: The smoke test
summary: Opens the built app in headless Chrome at three widths in dark and light, walks through every tab and simulator, takes screenshots, and fails on any script error.
---
@@ ^
**Widths**: 344 px (Samsung folded), 390 px (iPhone) and 884 px (Samsung unfolded), each in dark and light: six runs. Screenshots go to `smoke-out/` (or `--out=`), and the compendium uses them.

@@ "const TYPES ="
**A tiny web server** for the repository, so the page, manifest and service worker load as they do on GitHub Pages.

@@ "const want = 'v' + version();"
The footer must show the version from sw.js. Each run's browser is given a light or dark colour scheme; new users get the app's **Follow the phone** theme, so that alone chooses the app's light or dark look, and the light runs test the System theme as well.

@@ "const step = async (what, fn) => {"
Helpers: `step` records a failure without stopping the run, `shot` takes a screenshot and `tap` clicks through the app's own code.

@@ "const hasPin ="
The PIN steps come from the shared template. This app has no PIN, so they are skipped. Then the footer check and the Home screenshot.

@@ "/* ---- the app's own walk-through"
**The walk-through**, checking something real at each step:
- **Calendar**: sets today as the start, ticks a task, marks the day done, and checks it was saved.
- **Week 13** is titled Cascade; a **topic guide** has its diagram; a **flashcard** flips and its review is counted.
- **Loop Tuning**: applies a rule and checks metrics and robustness appear.
- **All six ARC scenarios** draw charts.
- **System ID**: test, identify, reveal, and the results appear.
- **MPC**: on each plant, raises the first setpoint and runs 40 executions, checking the execution count.
- **LP**: the illustrative LNG preset reports active constraints. Every tool opens. A library search finds results. A skill rating is saved.

@@ "/* a well-used app"
**Sample history** for the compendium's screenshots: made-up, generic data five weeks into the program (days done, minutes, a note, two journal entries, ratings and lab statistics). It reloads, waits for the achievement toast to fade, and shoots Home, Progress and the calendar.

@@ "await browser.close();"
Any problem fails the test with a list. Otherwise it reports success.
