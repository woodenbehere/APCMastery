---
title: The roadmap chart and the progress ring
summary: The 52-week roadmap (weeks placed in domain rows over phase bands) and the SVG progress ring.
---
@@ ^
**The 52-week roadmap** on Home and Learn: one column per week and one row per domain. Each week is a block in its domain's row, solid when the week is complete and faded when not. The four phases are tinted bands with their names along the top, and a dashed line marks the current week. Seeing the domain rows shows at a glance how the curriculum moves from dynamics and PID, through ARC, to MPC and leadership. The "you" label's y position is computed by a needlessly roundabout expression that always gives `T − 1` (review list).

@@ "C.ring = function (pct, size = 92, col) {"
**The progress ring** on Home: SVG markup, not canvas. A circle's `stroke-dasharray` is set to `circumference × pct` of dash followed by a full circumference of gap, and the circle is rotated −90° so it starts at the top. The percentage sits in the middle.

@@ "root.CH = C;"
Exports the chart library as `window.CH`. The app module calls `CH.line(…)` and so on.
