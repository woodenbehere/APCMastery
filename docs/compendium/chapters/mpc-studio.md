---
title: MPC Studio
summary: The two benchmark plants, running the controller live, the three modes, disturbances, mismatch, and what the predicted trajectory shows.
shots: 390-dark-9-mpc
---
!shot 390-dark-9-mpc | MPC Studio on the Shell fractionator: CVs with the predicted trajectory, MVs with the planned moves

## The plants

| | Wood–Berry | Shell heavy-oil fractionator |
|---|---|---|
| Source | Wood & Berry 1973 | Prett & Morari 1987 (Shell Process Control Workshop) |
| Size | 2 CVs × 2 MVs, 1 DV | 3 CVs × 3 MVs, 2 DVs |
| CVs | distillate XD, bottoms XB (mol % methanol) | top end point, side end point, bottoms reflux temperature |
| MVs | reflux, steam (lb/min) | top draw, side draw, bottoms reflux duty |
| DVs | feed flow (measured) | intermediate reflux duty (measured), upper reflux duty (unmeasured) |
| Execution | 1 min | 4 min |
| What it teaches | strong interaction (λ₁₁ ≈ 2) | long deadtimes, a zone CV, an economic MV target, measured and unmeasured disturbances |

The models are in [[SIM.plants]]; [[0170-mpc-plants.js]] gives every transfer function.

## Running it

[[mpcStep]] runs one execution: measure, compute a move (in the chosen mode), apply it, advance the plant. A timer runs 1–20 executions every quarter second. Edits to the CV and MV tables take effect at the next execution.

| Mode | Who moves the MVs | The MPC meanwhile |
|---|---|---|
| 🧠 MPC | the MPC | — |
| 🎛️ Decentralised PI | one SIMC-tuned PI per diagonal pair ([[MultiPI]]) | tracks the applied moves, so switching back is bumpless |
| ✋ Manual | the − / + buttons | predicts only: "prediction mode", as when commissioning |

## Reading the charts

Each CV chart shows the measured history, the setpoint (not for a zone CV), the low and high limits, and in MPC mode the **predicted trajectory** (dashed) from now to the end of the prediction horizon: where the controller expects the CV to go if it carries out its plan. Each MV chart shows the **planned moves** over the control horizon (dashed). Only the first one will be sent, and the plan is recomputed next minute.

The status line shows each CV's **bias** (measured minus predicted). With no mismatch and no unmeasured disturbance it stays at zero. Fire the Shell's unmeasured upper-reflux DV and the bias jumps, and the controller removes the offset over the next executions.

## Mismatch

Gain mismatch raises the diagonal gains and lowers the off-diagonal ones by the same percentage. That changes the gain *directions*, the worst kind of error for an interacting plant. Deadtime mismatch stretches every deadtime. Both apply on Reset. Raise the gain mismatch to 40 % on Wood–Berry and the default tuning starts to ring; more move suppression calms it.

## The Shell economic push

By default the Shell's bottoms reflux temperature (Y7) is a **zone** CV (above −0.5), and the bottoms reflux duty (U3) has an **ideal resting value** at its minimum, −0.5, the benchmark's economic objective. While Y1 and Y2 are held, the controller uses its spare degree of freedom to walk U3 down until Y7 reaches its limit. That is the same idea as the LP layer, done inside the dynamic controller.
