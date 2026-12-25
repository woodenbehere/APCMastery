---
title: The line chart
summary: The chart behind every trend in the app — axes, grid, limit lines, the "now" line, series with gaps, steps and transparency, and a legend.
---
`CH.line(canvas, options)` draws every trend: Loop Tuning, the ARC comparisons, System ID, MPC Studio, the LP feasible region, the benefits curves.

| Option | Meaning |
|---|---|
| `series` | `[{ x, y, color, width, dash, label, step, alpha }]`. A `null` y leaves a gap |
| `title`, `xLabel`, `yLabel` | text |
| `xMin`/`xMax`/`yMin`/`yMax` | fixed axis ends (otherwise from the data) |
| `hlines`, `vlines` | `[{ y or x, color, dash, label, noScale }]` |
| `bands` | shaded x-ranges |
| `height`, `legend` | size, and `false` hides the legend |

@@ ^
**Layout.** It sets up the canvas with [[prep]] and reads the theme colours, including `panel` for the legend box. The margins leave room for tick labels (48 px on the left) and the optional title and x label.

@@ "  let xmin = o.xMin ?? Infinity,"
**Axis ranges.** The x and y ranges come from every finite data point. Horizontal lines count towards the y range unless they are marked `noScale`: MPC Studio sets that for a high limit far above the data, so one distant line doesn't squash the trend. Fixed ends override, a flat range is widened by ±1, and the y range gets 8 % padding before being rounded to nice ticks ([[nice]]).

@@ "  const X = x => L + ((x - xmin) / (xmax - xmin)) * (w - L - R),"
`X` and `Y` map data to pixels. These two little functions are the whole coordinate system. `CH.line` returns them so a caller could draw extra marks.

@@ "  ny.t.forEach(v => {"
**Grid and labels**: horizontal grid lines with y tick labels, vertical grid lines with x tick labels (about one per 80 px), then the axis labels and the title.

@@ "  ctx.save();"
**Clipped plot area.** Everything inside the plot is clipped to it, so lines going off-scale, such as a fixed `yMin`, don't spill over the labels. Horizontal and vertical reference lines are drawn first, under the data, with their labels.

@@ "  o.series.forEach(s => {"
**Series.** If a series has more than about two points per pixel it is thinned by striding (Loop Tuning runs can have 6,000 points). A `null` lifts the pen, leaving a gap. `step: true` draws a staircase, as for MV moves and setpoint changes. `alpha` fades a series, used for the grey "previous run" trace.

@@ "  if (o.legend !== false) {"
**The legend**, at the top left of the plot: a short line sample in each series' colour and dash, on a box in the theme's panel colour, so it reads in light and dark. It wraps onto more rows on narrow screens.
