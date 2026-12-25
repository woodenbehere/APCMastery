---
title: The MPC Studio trends
summary: Draws each CV and MV chart with history, limits, the MPC's predicted trajectory and planned moves, and the status line.
---
@@ ^
**The time axis**: the history on the left of a "now" line and the prediction horizon (`P × dt`) on the right, so the future is always in view.

@@ drawMpc / d.cvs.forEach((c, i) => {
**CV charts**: the measured CV, its setpoint history (not for zone CVs) and, in MPC mode, the **predicted trajectory** from now to the end of the horizon (dashed violet), with the low and high limits. A high limit far from the low one doesn't stretch the axis (`noScale`), which keeps the Shell zone CV readable.

@@ drawMpc / d.mvs.forEach((m, j) => {
**MV charts**: the MV history as a staircase, the **planned moves** over the control horizon (dashed amber, holding the last value to the end of the horizon) in MPC mode, the IRV if one is set, and the limits.

@@ drawMpc / const modeTxt = {
**The status line**: time, execution count, mode, the current bias for each CV, any MV at a limit (in amber), and the DV values.
