---
title: MPC plants
summary: The Wood–Berry and Shell fractionator models, step-response coefficients, and the simulated plant with optional model mismatch.
---
The two multivariable plants of MPC Studio, the function that turns a transfer function into DMC step-response coefficients, and the plant simulator. [[mpc-studio]] describes the plants; [[mpc-controller]] uses the step coefficients.

@@ ^
Each plant is a matrix of FOPDT elements `K·e^(−θs)/(τs+1)` (`G` for MVs, `Gd` for DVs), plus the CVs, MVs and DVs with their nominal values, limits and default tuning.

**Wood–Berry** (Wood & Berry 1973), a methanol–water column, time in minutes, `dt` = 1 min:

| | Reflux R | Steam S | Feed F (DV) |
|---|---|---|---|
| XD (mol %) | 12.8 e^(−s)/(16.7s+1) | −18.9 e^(−3s)/(21s+1) | 3.8 e^(−8.1s)/(14.9s+1) |
| XB (mol %) | 6.6 e^(−7s)/(10.9s+1) | −19.4 e^(−3s)/(14.4s+1) | 4.9 e^(−3.4s)/(13.2s+1) |

Nominal operation is XD 96.25 %, XB 0.5 %, R 1.95 and S 1.71 lb/min, F 2.45 lb/min. The model is linear, so large moves can push XB below zero, which a real column can't do.

**Shell heavy-oil fractionator** (the Shell Process Control Workshop problem, Prett & Morari 1987), time in minutes, `dt` = 4 min, all variables as scaled deviations:

| | U1 top draw | U2 side draw | U3 bottoms reflux duty |
|---|---|---|---|
| Y1 top end point | 4.05 e^(−27s)/(50s+1) | 1.77 e^(−28s)/(60s+1) | 5.88 e^(−27s)/(50s+1) |
| Y2 side end point | 5.39 e^(−18s)/(50s+1) | 5.72 e^(−14s)/(60s+1) | 6.90 e^(−15s)/(40s+1) |
| Y7 bottoms reflux temperature | 4.38 e^(−20s)/(33s+1) | 4.42 e^(−22s)/(44s+1) | 7.20/(19s+1) |

Two DVs are included: the intermediate reflux duty (treated as **measured**) and the upper reflux duty (**unmeasured**). The benchmark's constraints of ±0.5 on the MVs and Y1/Y2 are used, and Y7 ≥ −0.5. The default tuning makes Y7 a zone CV and gives U3 an ideal resting value at its minimum, −0.5, the benchmark's economic objective of keeping the bottoms reflux duty low. The MV move limit of 0.1 per 4-minute execution is the app's choice (the published problem allows 0.05 per minute).

`N`, `P` and `M` are the model length and the default prediction and control horizons. `pidTc` holds the closed-loop time constants for the decentralised PI comparison ([[0185-pi-benchmark.js]]). The model values were checked against the commonly published forms of both benchmarks.

@@ "SIM.stepCoeffs = function (g, dt, N) {"
**Step-response coefficients** `s1…sN` of one FOPDT element, for the dynamic matrix. They are computed from the same discretisation as the plant ([[0100-utilities.js|Delay and Lag]]), with deadtime rounded to `d = round(θ/dt)` samples: `s(m) = K·(1 − a^(m−d))` for `m > d`, else 0, with `a = e^(−dt/τ)`. Because model and plant are discretised identically, with zero mismatch the MPC's model is *exact*, and any offset in MPC Studio comes from the tuning, limits or a disturbance.

@@ "class Plant {"
**The simulated plant:** every element of `G` and `Gd` is a delay followed by a lag, and each CV is the sum over its row.
- **Mismatch** (applied on Reset): the gains of the diagonal elements are raised and the off-diagonal ones lowered by `gain` %. That deliberately changes the gain *directions* (the worst case for an interacting plant). All deadtimes are stretched by `dead` %.
- `measure()` adds Gaussian noise. `advance(u, d)` moves every element one sample with the current MV and DV deviations. The plant sees all DVs, measured or not; only the controller is told about the measured ones.
- `ud` (always zero) and the `unmeasStep` argument are unused leftovers.

@@ "SIM.Plant = Plant;"
Exported for MPC Studio's run loop ([[mpcNew]]).
