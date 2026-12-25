---
title: The step-test fitter
summary: Fits an FOPDT model to pasted step-test data by the two-point method and by output-error optimisation.
---
@@ ^
**Example data**, made on the spot: a second-order process (K 1.8, τ 45, θ 12, second lag 8) after a 5 % OP step at t = 10, with a little noise, so the tool shows something before real data is pasted.

@@ tFit / const go = () => {
**Fitting**: it reads "time, PV" rows (commas, semicolons, tabs or spaces), the OP step size and when it happened.
- **Baseline and final value**: the mean before the step, and the mean of the last 8 % of the data.
- **Two-point method (Smith)**: the times to 28.3 % and 63.2 % of the change give `τ = 1.5(t63 − t28)` and `θ = t63 − τ`, and `K = ΔPV/ΔOP`.
- **Output-error**: [[SIM.sysid.fitOE]] refines K, τ and θ from the two-point start, at the data's own sample time.

Both models are drawn over the data, with the OE fit % and θ/τ, and a link to the tuning calculator. Fewer than 10 rows gives a message instead.
