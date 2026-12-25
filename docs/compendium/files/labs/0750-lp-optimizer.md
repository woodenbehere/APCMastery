---
title: The LP Optimizer screen
summary: Three LP presets, editable limits and costs, a disturbance slider, the feasible-region chart and the optimal targets.
shots: 390-dark-10-lp
---
[[lp-optimizer]] explains the LP and has a live example.

@@ ^
**Three presets**, each with two MVs (nominal, limits, cost per unit), linear CVs (nominal, limits, steady-state gains to each MV and to one DV) and a DV slider:
- **Column**: Wood–Berry's steady-state gains (12.8, −18.9; 6.6, −19.4; feed 3.8 and 4.9). Reflux costs 1 and steam 2 per lb/min, XD ≥ 96.0 % and XB ≤ 0.8 %. It finds the cheapest reflux and steam that hold both specs.
- **LNG train (illustrative)**: feed-gas rate and MR circulation (% of design) against C3 and MR compressor power and LNG rundown temperature, with ambient temperature as the DV. The gains are made up. The note promises that warming the ambient moves the active constraint "from MR power to C3 power". With these gains, MR power is never active: the optimum moves from feed-rate-high plus rundown-temperature to C3 power plus rundown-temperature (review list).
- **Boilers**: two boilers with fuel costs 1.0 and 1.15 per t of steam, total steam held at demand (100–100.5 t/h) and a NOx limit on boiler 1. It loads the cheaper boiler until NOx or its maximum binds.

@@ labLP
**The page**: preset tabs, the MV table (limits and cost), the CV table (limits and gains), the DV slider, the chart and the results. Every edit re-solves at once.

@@ labLP / function solve() {
**Building the LP** in absolute MV units. Each MV gives `x ≤ hi` and `−x ≤ −lo`. Each CV is linear, `CV = offset + g1·x1 + g2·x2`, where the offset includes the nominal point and the DV effect, and gives two constraints from its limits. [[SIM.lp2]] solves it.

@@ labLP / function draw() {
**The chart** in MV space: MV limits dashed grey, each CV's two limit lines in its own colour, the feasible region outlined in green, the optimum as a large green dot, the iso-cost line through it (dashed violet) and the current operating point in amber.

**The results**: if infeasible, an explanation that real MPC would give up the lowest-ranked CV limits. Otherwise a table of current against optimal values for the MVs and CVs, the active constraints (as many as there are degrees of freedom) and the objective value. Every solve counts towards Vertex Hunter. It also saves to storage on every slider movement, which is harmless but unnecessary (review list).
