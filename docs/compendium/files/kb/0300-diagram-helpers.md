---
title: Diagram helpers
summary: Six tiny functions that write SVG for block diagrams: the frame, boxes, arrows, lines, summing junctions and labels.
---
The **kb** module (the knowledge base) draws its diagrams as SVG strings. These helpers keep each diagram to a few lines. Colours come from CSS classes (`db`, `dt`, `dl`, `c1`…`c4`) styled in [[src/css/0060-articles-and-diagrams.css]], so every diagram follows the theme.

@@ ^
The frame: an `<svg>` with a `viewBox` (so it scales to any width), the `diag` class, and one arrowhead `<marker>` that every arrow refers to. All diagrams share the marker id `ah`. That works because the first definition in the page wins and they are all identical.

@@ box
A rounded rectangle with centred text. A `|` in the text starts a new line, and the lines are spaced 14 px apart around the centre. The optional class (`c1`…`c4`) colours it: cyan for controllers, violet for valves, green for processes, amber for special blocks.

@@ ar
A polyline with an arrowhead at its end, from a point list like `'20,80 57,80'`.

@@ ln
The same line without an arrowhead.

@@ sum
A summing junction: a circle with Σ.

@@ tx
A small muted label. The anchor defaults to centred.
