---
title: The decentralised PI benchmark
summary: One PI per CV–MV pair (the diagonal), tuned by SIMC on its own element and run in velocity form, for comparison with MPC.
---
What a good regulatory engineer would do without MPC: pair CV *i* with MV *i* and tune each loop on its own diagonal model. MPC Studio's **Decentralised PI** button switches to it.

@@ ^
**Tuning.** Each loop uses SIMC on its diagonal element: `Kc = τ/(K(τc+θ))` and `Ti = min(τ, 4(τc+θ))`, with `τc` from the plant's `pidTc` (8 and 10 min for Wood–Berry; 60, 40 and 30 min for Shell). The sign of `K` stays in Kc, so a negative gain (XB to steam) gets a direct-acting loop automatically.

**Velocity form.** Each execution computes a move, not a position: `Δu = Kc·[(e − e_prev) + dt/Ti·e]`. Clipping the move at a limit doesn't wind anything up, because there is no integral state to grow.

**Limits.** Moves are clipped to the MV limits and to **three times** the MPC's maximum move. That is a deliberate head start that makes the comparison a little kinder to PI than strictly fair (noted in the review list).

Each loop ignores the others. On Wood–Berry (RGA λ11 ≈ 2) a step in one setpoint upsets the other CV, and the two loops fight. That interaction is exactly what MPC handles through its full model matrix.

@@ "SIM.MultiPI = MultiPI;"
Exported for [[mpcNew]].
