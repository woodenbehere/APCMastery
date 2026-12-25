---
title: The LP Optimizer screen
summary: Three LP presets, editable limits and costs, a disturbance slider, the feasible-region chart and the optimal targets.
shots: 390-dark-10-lp
---
[[lp-optimizer]] explains the LP and has a live example.

@@ ^
**Three presets**, each with two MVs (nominal, limits, cost per unit), linear CVs (nominal, limits, steady-state gains to each MV and to one DV) and a DV slider:
- **Column**: Wood–Berry's steady-state gains (12.8, −18.9; 6.6, −19.4; feed 3.8 and 4.9). Reflux costs 1 and steam 2 per lb/min, XD ≥ 96.0 % and XB ≤ 0.8 %. It finds the cheapest reflux and steam that hold both specs.
- **LNG train (illustrative)**: feed-gas rate and MR circulation (% of design) against C3 and MR compressor power and LNG rundown temperature, with ambient temperature as the DV. The gains are made up, but chosen so the active constraints move the way they do on a real propane-precooled train as the day warms: feed rate at its maximum on a cold day (−10 to −5 °C below design), MR compressor power around design ambient (0 to +5 °C), and C3 compressor power on hot days (+10 °C and up), with the rundown temperature active throughout. The C3 power has the strongest ambient gain (1 %/°C) because precooling suffers most in the heat. The note says the same.
- **Boilers**: two boilers with fuel costs 1.0 and 1.15 per t of steam, total steam held at demand (100–100.5 t/h) and a NOx limit on boiler 1. It loads the cheaper boiler until NOx or its maximum binds.

@@ labLP
**The page**: preset tabs, the MV table (limits and cost), the CV table (limits and gains), the DV slider, the chart and the results. Every edit re-solves at once.

@@ labLP / function solve() {
**Building the LP** in absolute MV units. Each MV gives `x ≤ hi` and `−x ≤ −lo`. Each CV is linear, `CV = offset + g1·x1 + g2·x2`, where the offset includes the nominal point and the DV effect, and gives two constraints from its limits. [[SIM.lp2]] solves it.

@@ labLP / function draw() {
**The chart** in MV space: MV limits dashed grey, each CV's two limit lines in its own colour, the feasible region outlined in green, the optimum as a large green dot, the iso-cost line through it (dashed violet) and the current operating point in amber.

**The results**: if infeasible, an explanation that real MPC would give up the lowest-ranked CV limits. Otherwise a table of current against optimal values for the MVs and CVs, the active constraints (as many as there are degrees of freedom) and the objective value. The first feasible solve on each visit counts towards Vertex Hunter and saves (`counted`); slider movements after that re-solve without writing to storage.
