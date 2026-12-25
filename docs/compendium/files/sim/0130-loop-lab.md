---
title: The Loop Tuning engine
summary: The five process presets and the closed-loop simulation that produces the trends and performance numbers.
---
The engine behind [[labLoop]]. It holds five realistic loop presets and one function, [[SIM.runLoop]]. That function simulates a setpoint step followed by a load step through a PID, a valve (with optional stiction), a process and a noisy, optionally filtered measurement. It returns the trends and the usual performance numbers. [[loop-tuning]] walks through a run.

@@ ^
Five presets, each a process plus a test. All PV and OP values are in % of span, so `K` is in %/%. Times are in seconds.

| Preset | Type | K | τ1, τ2 | θ | Character |
|---|---|---|---|---|---|
| Flow (FIC) | self-regulating | 1.0 | 2, 0.5 | 0.5 | fast and noisy |
| Gas pressure (PIC) | self-regulating | 1.5 | 12, 2 | 1.5 | lag-dominant |
| Exchanger outlet temperature (TIC) | self-regulating | 2.0 | 90, 20 | 15 | typical thermal loop |
| Drum level (LIC) | **integrating** | K′ = 0.02 %/s per % | 3, 0 | 2 | needs integrating-process rules |
| Tray temperature / composition (AIC) | self-regulating | 1.2 | 600, 150 | 180 | slow and deadtime-heavy |

`T` is the simulated time. `sp` and `load` are the step sizes in %, and `noise` is the measurement noise σ. These are illustrative values, not taken from a particular plant.

@@ StickyValve
**The sticky valve**: the two-parameter data-driven stiction model of Choudhury, Thornhill & Shah (2005). `S` is the deadband plus stickband and `J` the slip jump, both in % of span (`J` is capped at `S`). The valve is in one of two states:
- **Stuck.** It sticks whenever the controller output stops or reverses, remembering the output `us` at that moment and the direction it had been moving. It stays put until the output has moved away from `us` by more than `J` in the same direction (the static friction was already overcome that way) or by more than `S` in the opposite direction.
- **Moving.** When it breaks free it slips to `u − d·(S − J)/2`, then follows the output smoothly, lagging it by `(S − J)/2`, for as long as the output keeps moving the same way.

With `S = 0` the valve follows the output exactly. In a PI loop this gives the textbook signature: a triangular OP ramping between slips, a square-ish PV and a steady limit cycle. `SIM.StickyValve` exposes the class so a live example can drive it.

@@ "SIM.runLoop = function (c) {"
**Time step.** `dt` is a tenth of the smallest lag or deadtime, kept between `T/6000` and `T/600`. That gives at most 6,000 steps, so the run feels instant, and at least 600 points, so the trend is smooth.

**The blocks**, in the order a signal flows: the PID ([[0110-pid-controller.js]]), the valve, the deadtime, two lags, then either a gain (self-regulating) or an integrator (`y += K′·x·dt`). The measurement adds Gaussian noise and can pass through a first-order PV filter.

**Controller action.** The controller gain is multiplied by the sign of `K`. A process with negative gain automatically gets a direct-acting controller, so the user always enters a positive Kc.

@@ "  for (let k = 0; k <= n; k++) {"
**One sample**, in order:
1. The setpoint steps by `sp` at 5 % of the run. A load of `load` % is added **at the process input** from half-way: a disturbance that enters with the same dynamics as the valve.
2. The measured PV is the true PV plus noise, then filtered if a filter is set.
3. The controller computes its output. In **open-loop test** mode the output simply steps by the SP step size instead, for a manual bump test.
4. **The valve**: the output goes through the [[StickyValve]] (`vlv`), which starts stuck at 50 %. With `S = 0` it passes the output straight through.
5. Everything is recorded, and the process is advanced one sample.

@@ "  // metrics"
**Metrics**, computed on the **true** (noise-free) PV, so noise doesn't inflate them:
- **IAE** (integral of absolute error) separately for the setpoint part and the load part.
- **Overshoot**: the largest excursion past the new setpoint, in % of the step, in the step's direction.
- **Settling time**: the last time the PV was outside a **±5 %** band of the step size, measured from the step. `settled` is false if that was still happening just before the load step.
- **Max load deviation** and **OP travel**, the summed absolute OP changes. Travel stands in for valve wear: noise passed through a high gain shows up here.
