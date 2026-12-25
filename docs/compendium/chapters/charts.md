---
title: The chart library
summary: Why the app draws its own charts on canvas, how they stay sharp and themed, and the six kinds of chart.
---
Every chart in the app is drawn by a small library in the **charts** module ([[charts]]), about 450 lines with no outside dependency. It works offline, adds nothing to download and matches the theme.

| Function | Draws | Used by |
|---|---|---|
| [[C.line]] | trends: series, limits, markers, steps, gaps | every simulator, benefits, step fitter |
| [[C.nyquist]] | the Nyquist curve, −1, the 1/Ms circle | Loop Tuning |
| [[C.radar]] | the 12-domain competency radar | Home, Progress |
| [[C.bars]] | horizontal bars | hours by domain, flashcard boxes |
| [[C.gantt]] | the 52-week roadmap | Home, Learn |
| [[C.ring]] | the progress ring (SVG) | Home |

**Sharp on every screen.** A canvas has its own pixel grid. [[prep]] makes the grid `devicePixelRatio` times the canvas's CSS size and scales the drawing back, so the code draws in CSS pixels and the lines are crisp on a 3× phone screen.

**Themed.** Colours are read from the CSS custom properties at draw time ([[css]]), so the charts follow the dark or light theme. The signal colours are consistent across the app: PV cyan (`--pv`), SP amber (`--sp`), OP violet (`--op`), with green, red and amber for the compared cases in ARC Studio.

**Redrawn on resize.** A canvas doesn't reflow like text, so each screen keeps its drawing code in `redraw` and the router calls it after a resize ([[0540-router.js]]).

**Nice axes.** [[nice]] chooses ticks on 1, 2, 2.5 or 5 × 10ⁿ, and [[fmt]] keeps labels short.

The line chart's legend sits on a dark translucent box. In the light theme that box makes the dark legend text hard to read (see the review list).
