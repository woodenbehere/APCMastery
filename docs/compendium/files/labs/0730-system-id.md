---
title: The System ID Workbench screen
summary: Design and run a plant test on a hidden process, identify ARX and output-error models, then reveal the truth.
shots: 390-dark-8-sysid
---
[[system-id]] explains the theory behind it.

@@ ^
The workbench's state, kept while the app is open: a random seed for the hidden process, the test design (signal, amplitude, switch time, length, noise, drift, upsets), the last test's data, the fitted models and whether the truth is revealed.

@@ labSysid
**The page**: test design inputs; Run plant test, Identify models, Reveal and New hidden process; result tiles; three charts; and test design guidance.

@@ labSysid / $('#srun').onclick
**Run plant test**: builds the signal ([[SIM.sysid.signal]]) and simulates the hidden process ([[SIM.sysid.simulate]]). The noise realisation gets a random seed each run, so repeating a test gives a different noise pattern, as on a plant.

@@ labSysid / $('#sfit').onclick
**Identify**: fits ARX (deadtimes up to 80 samples) and then output-error from the ARX starting point. It simulates both models on the test input, removes their offsets, scores them with [[SIM.fitPct]], and records the best fit for the Identifier achievement.

@@ labSysid / const err = (e, t) =>
**Result tiles**: each model's K, τ, θ and fit %. Once revealed, each estimate also shows its error against the true half-rule FOPDT (green within 10 %, amber within 25 %). When ARX trails OE by more than 15 points, a tile explains the equation-error bias. The truth tile shows the real K, τ1, τ2 and θ and the half-rule equivalent.

@@ labSysid / redraw = () => {
**Charts**: the measured CV with both model simulations (and the noise-free truth once revealed), the MV test signal, and the identified unit-step responses compared, which is what an MPC would actually be given.
