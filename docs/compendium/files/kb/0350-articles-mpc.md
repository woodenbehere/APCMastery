---
title: Topic guides: MPC
summary: MPC concepts, the DMC maths, the LP, system ID, MPC tuning, design and the FDS, commissioning, commercial platforms and NMPC.
---
The theory behind MPC Studio and the LP Optimizer. [[mpc-controller]] goes further, with live examples.

@@ ^
**MPC concepts.** Prediction, the receding horizon, CV/MV/DV, horizons and bias, and the split between the steady-state optimiser and the dynamic controller.

@@ "  'dmc',"
**The DMC maths.** The prediction `ŷ = y_free + b + A·Δu`, the objective and its solution `Δu = (AᵀQA + R)⁻¹AᵀQe`, how the app handles constraints, zone CVs and IRVs, and a NumPy one-liner.

@@ "  'lp',"
**The steady-state optimiser.** Why LP solutions sit at vertices, LP "flip-flop", infeasibility ranking and collinearity.

@@ "  'sysid',"
**System identification.** A table of test signals, design guidelines, and the main model structures (FIR, ARX, OE, Box–Jenkins, subspace).

@@ "  'sysid2',"
**Closed-loop and automated identification.**

@@ "  'mpctune',"
**MPC tuning in practice.** Scaling by equal-concern errors, move suppression against model confidence, horizons, ranking and robustness tests, with common symptoms.

@@ "  'design',"
**MPC design and the FDS**, with the lifecycle diagram and the contents of a functional design specification.

@@ "  'commission',"
**Commissioning MPC**, step by step from prediction mode to post-audit.

@@ "  'platforms',"
**Commercial platforms.** AspenTech, Honeywell, Yokogawa, Emerson and AVEVA, and how this app's terms map onto theirs.

@@ "  'nmpc',"
**Nonlinear and adaptive MPC.**
