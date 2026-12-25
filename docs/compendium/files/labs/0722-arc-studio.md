---
title: The ARC Studio screen
summary: Six scenarios with their diagrams, inputs, scores and comparison charts.
shots: 390-dark-7-arc-override
---
The screen for [[0150-arc-scenarios.js]]. [[arc-studio]] explains each scenario in depth.

@@ ^
**The six scenarios**: name, icon, title, description, the inputs (name, label, default) and which topic guide (and diagram) goes with it. The split-range description says what the simulation shows: a gap at the split is a dead zone the output must cross, so recovery is slower and the deviation larger.

@@ arcParams
Each scenario's last inputs, kept while the app is open.

@@ labArc
**The page**: a tab per scenario, the scenario card with its description, its diagram (the ratio scenario reuses the feedforward diagram), its inputs and Run, a link to the topic guide, score tiles and the charts.

@@ labArc / const run = () => {
**Run**: reads the inputs, calls the scenario (the screen's name `ff` maps to `feedforward` and `split` to `splitRange`), and marks the scenario as seen for the ARC Collector achievement.

@@ labArc / const iae = (y, sp, dt = 1) => {
**Scoring**: IAE against a constant or a varying setpoint, with the sample time `dt` (0.5 s for the cascade), plus small helpers to lay out the charts and score tiles.

@@ labArc / if (sc === 'cascade') {
**Cascade**: IAE for single loop and cascade, and the largest deviation from 410 °C between the pressure drop and the feed upset (t = 450–1,000 s, samples 900–2,000 at 0.5 s). Charts: outlet temperature, fuel flow (with the FIC setpoint in the cascade case) and valve position.

@@ labArc / if (sc === 'ff') {
**Feedforward**: IAE for each of the three structures. Charts: outlet temperature, steam valve output and the disturbance.

@@ labArc / if (sc === 'smith') {
**Smith predictor**: IAE for PI, perfect Smith and Smith with model error. Charts: PV with a marker at the load, and OP.

@@ labArc / if (sc === 'override') {
**Override**: peak pressure for each anti-windup method. Charts: pressure against its limit, flow against its setpoint, and the PIC's output, where the windup can be seen directly, with the valve in the external-reset case.

@@ labArc / if (sc === 'ratio') {
**Ratio**: the largest ratio error for each case (in % of the target ratio, from [[SIM.arc.ratio]]). Charts: the flows and the ratio error.

@@ labArc / if (sc === 'split') {
**Split range**: the largest pressure deviation after 150 s with and without the gap. Charts: pressure, controller output with the split point marked, and the two valve openings in the gap case.

@@ labArc / $('#arun').onclick
Runs when the screen opens and whenever Run is pressed.
