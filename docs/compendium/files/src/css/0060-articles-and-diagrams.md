---
title: Articles and diagrams
summary: Equations, code, callouts, and the classes that colour the SVG diagrams.
---
@@ ^
**Equations**: monospace on a panel with a cyan left border, scrolling sideways if long.

@@ "pre {"
**Code blocks**: near-black in both themes.

@@ ".callout {"
**Callouts**, the amber-bordered tips in topic guides.

@@ ".diag {"
**Diagrams** scale to the card's width, up to 360 px tall.

@@ ".diag .db {"
**Diagram classes**, used by the helpers in [[0300-diagram-helpers.js]]: `.db` boxes (`.c1` cyan controller, `.c2` violet valve, `.c3` green process, `.c4` amber special), `.dt` text, `.dl` lines in the same four colours, `.thick`, `.dash` and `.dash2`, the arrowhead `.dah`, `.dot` markers (amber; green for an optimum) and `.feas` for a feasible region. Because they use theme variables, diagrams switch with the theme.
