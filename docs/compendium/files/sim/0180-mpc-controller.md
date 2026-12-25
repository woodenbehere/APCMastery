---
title: The MPC controller
summary: A DMC-style controller: step-response prediction, bias feedback, move suppression, zone CVs, ideal resting values and active-set MV limits.
---
The heart of MPC Studio. Each execution, `step()` updates its prediction with any measured disturbance, corrects it with the bias, builds the dynamic matrix, solves a weighted least-squares problem for a sequence of MV moves, handles MV limits with a small active-set loop, sends the first move, and shifts the prediction one sample. [[mpc-controller]] walks through the maths with a live example.

Everything is in **deviation units** from the nominal operating point. [[mpcCfg]] converts the screen's absolute values.

@@ ^
Stores the plant definition's sizes and horizons (`N` model length, `P` prediction horizon, `M` control horizon), builds the step-response matrices, and starts the **prediction** `Yp[i][m]` at zero. `Yp[i][m]` is CV *i*'s predicted value *m* samples ahead, given every move made so far. `dPrev` remembers the last DV values, so only DV *changes* are fed forward.

@@ "  build() {"
`S[i][j]` holds the step coefficients of CV *i* to MV *j*, and `Sd[i][j]` those of CV *i* to DV *j*, both from [[SIM.stepCoeffs]].

@@ "  setHorizons(P, M) {"
Changes the horizons from the screen, keeping `P ≤ N` and `1 ≤ M ≤ P`.

@@ "    // measured DV feedforward"
**1. Feedforward.** For each *measured* DV that changed since the last execution, its step response times the change is added to the whole prediction. The controller then sees the disturbance's future effect before any CV moves. Unmeasured DVs are left to the bias.

@@ "    const bias = y.map((v, i) => v - this.Yp[i][0]);"
**2. Bias (feedback).** `bias = measured CV − predicted CV now`. DMC assumes this error stays constant over the horizon and adds it to every predicted point. That single assumption gives integral action: any persistent offset (an unmeasured step disturbance, a model gain error) shows up in the bias, and the controller removes it.

**3. The error vector.** For each CV and each of the `P` future samples, the corrected free prediction `Yp + bias` is compared with the target:
- **setpoint CV**: `e = SP − prediction`
- **zone CV**: zero inside [low, high], otherwise the distance to the nearer limit. The controller ignores the CV while it is in range.

@@ "    // fixed MVs (saturated) handled by active set loop"
**4. Solve, with MV limits.** For the MVs not fixed at a limit, it builds the dynamic matrix `A`. Its column for MV *j*, move *l* holds `S[i][j][m−l]` in the rows for CV *i* at future sample *m*. It then forms the normal equations

`(Aᵀ·Q·A + R)·Δu = Aᵀ·Q·e`

with `Q` the CV weights (repeated over the horizon) and `R` the move suppression of each MV on the diagonal. The move-suppression term is what keeps Δu small and smooth; without it, a perfect model would ask for enormous moves.

**Ideal resting value (IRV).** If an MV has an IRV and a weight, a term `irvW·P·(Σ moves − (IRV − current value))²` is added. It pulls the MV's *final* value towards its IRV while spare degrees of freedom exist. This is how the Shell example pushes U3 down while still holding Y1 and Y2.

@@ "      // check first moves"
**Active set.** Only the first move of each MV is ever sent, so only first moves are checked against the move limit and the low/high limits. Any MV that violates one is **fixed** at its clipped value: its effect over the horizon is subtracted from the error, its columns are dropped, and the problem is solved again for the remaining MVs. After at most `nu + 1` passes every first move is feasible, and the free MVs have been re-optimised to make up for the saturated one. This is a heuristic, not a full QP: later moves in the plan aren't checked, and CV limits are soft (zone errors), not hard constraints. Commercial MPC solves a constrained QP, plus a separate steady-state LP or QP for the targets ([[lp-optimizer]]).

@@ "    const du = new Array(nu).fill(0),"
Collects the first move of each MV (clipped once more to be safe) and the whole planned sequence `plan[j][l]` for the display. `clipped` marks MVs that hit a limit, for the status line.

@@ "    // predicted closed-loop trajectory (for display)"
**The predicted trajectory** drawn dashed in MPC Studio: the free prediction plus the effect of the whole planned move sequence. It shows where the controller expects each CV to go if it carries out its plan.

@@ "    // apply first move (or the externally applied move, when MPC is in standby) to the model and shift"
**5. Commit and shift.** The applied first move's step response is added to the prediction, then everything shifts one sample, so `Yp[i][0]` becomes the prediction for the next execution. When MPC Studio is in Decentralised PI or Manual mode, it passes the move that was *actually* applied as `override`. The prediction then keeps tracking the plant, and switching back to MPC is bumpless.

@@ "SIM.MPC = MPC;"
Exported for [[mpcNew]].
