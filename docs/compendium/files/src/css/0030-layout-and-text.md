---
title: Layout and text
summary: Headings, cards, the auto-fit grids, rows, text sizes, pills and dots.
---
@@ ^
Heading sizes: 20, 16 and 14 px.

@@ ".card {"
**Cards**, the panels every screen is built from: panel background, a thin border, rounded corners. `.card.hl` (highlighted, as for today's tasks) has a cyan border and glow.

@@ ".grid {"
**The grids**: `.g2`, `.g3` and `.g4` use `repeat(auto-fit, minmax(280/220/150px, 1fr))`. Columns appear as the screen widens, with no breakpoints: one column folded, more unfolded.

@@ ".row {"
A wrapping row with gaps, for buttons and badges.

@@ ".muted {"
Text helpers: muted colour, small (12.5 px), tiny (11 px), monospace.

@@ ".pill {"
**Pills**, the rounded badges for phase, domain and week, and **dots**, the small coloured circles for domains.
