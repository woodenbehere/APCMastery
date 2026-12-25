---
title: Nyquist plot, radar chart and bars
summary: The Nyquist plot for Loop Tuning, the competency radar, and horizontal bars.
---
@@ ^
**The Nyquist plot** of `L(jω)` from [[SIM.robustness]]. The axes are scaled to ±2.6 with equal x and y scale, so circles stay circles, and the origin is shifted right to leave room around −1. It draws:
- the unit circle (dashed). Where the curve crosses it is the gain crossover, and its angle there is the phase margin.
- the critical point **−1** in red, and a red dashed circle of radius **1/Ms** around it. The curve just touches that circle, which is what Ms means geometrically.
- the curve for positive frequencies in the accent colour, and its mirror image for negative frequencies faintly.

@@ "C.radar = function (cv, labels, vals, o = {}) {"
**The competency radar** on Home and Progress. One spoke per domain, five rings for the 1–5 scale. The current self-ratings are filled in cyan, and the targets are drawn as an amber outline. Labels sit just outside the rings in each domain's colour, aligned left, right or centre depending on which side of the chart they fall. Each label is measured, and nudged sideways just enough to stay inside the canvas, so even on a 344 px folded phone none is cut off.

@@ "C.bars = function (cv, labels, vals, colors, o = {}) {"
**Horizontal bars**, used for hours by domain and the flashcard Leitner boxes: a label on the left, a grey track, a coloured bar scaled to the largest value (or `o.max`), and the value at the bar's end.
