---
title: The ARC Studio engines
summary: Six advanced-regulatory-control scenarios, each simulated with and without the strategy so the difference is visible.
---
Each scenario function runs the same disturbances through two or three control structures and returns all the trends. [[labArc]] draws them side by side, and [[arc-studio]] explains each one with its maths and a live example. All of them use the blocks from [[0100-utilities.js]] and the [[0110-pid-controller.js|PID]], and all values are deviation-style percentages around 50 % unless stated.

@@ ^
The namespace for the six scenarios.

@@ "SIM.arc.cascade = function (o = {}) {"
**Cascade: fired-heater outlet temperature → fuel-gas flow.** `dt` is 0.5 s and the run lasts 1,600 s.
- **Fuel flow** is a 3 s lag of `valve × pressure factor`. The header pressure factor drops by `pDrop` (default 20 %) at t = 450 s. This disturbance enters the **inner** loop.
- **Outlet temperature** is 400 °C plus `1.5 × (fuel flow − 50)` through a 15 s deadtime and lags of 60 s and 20 s, plus a feed-temperature upset (`feedDist`, default −8 °C, through a 40 s lag) at t = 1,000 s. This disturbance enters the **outer** loop only.
- **Single loop:** the TIC (Kc 0.8, Ti 70 s) drives the valve directly.
- **Cascade:** the same TIC sets the FIC setpoint, and a tight FIC (Kc 1.0, Ti 3 s) drives the valve.
- The SP steps from 400 to 410 °C at t = 60 s.

The fast FIC sees the pressure drop as a flow error within seconds and corrects it before the temperature notices. Only the feed upset, which the inner loop can't see, gets through. The TIC (one `PID`, built the same way for both runs) has the same tuning in both cases, so only the structure differs.

@@ "SIM.arc.feedforward = function (o = {}) {"
**Feedforward: exchanger outlet temperature with an inlet-temperature disturbance.**
- Process `Gp = 1.2·e^(−10s)/(40s+1)` (°C per % steam), disturbance path `Gd = 0.8·e^(−20s)/(60s+1)` (°C per °C of inlet temperature).
- The disturbance steps by `dist` (default −10 °C) at t = 100 s and recovers to 40 % of that at t = 700 s.
- The feedback PI (Kc 1.6, Ti 40 s) is identical in all three runs.
- **Static FF:** `−(Kd/Kp)·d`, the steady-state gain only.
- **Dynamic FF:** `−(Kd/Kp)·(τp·s+1)/(τd·s+1)·e^(−(θd−θp)s)·d`, the ideal compensator `−Gd/Gp`. It is realisable because θd > θp.
- `ffGainErr` scales both FF signals, to show how feedback trims a wrong FF gain.

With a perfect model the dynamic FF cancels the disturbance almost exactly (feedback has nothing to do). Static FF corrects the steady state but acts too early, because the steam path is faster than the disturbance path.

@@ "SIM.arc.smith = function (o = {}) {"
**Smith predictor on a deadtime-dominant loop:** `G = e^(−120s)/(30s+1)`, deadtime four times the lag.
- **PI** tuned with SIMC (τc = θ): Kc = 30/240 = 0.125, Ti = 30 s.
- **Smith**: a much faster PI (Kc 1.5, Ti 30 s), roughly a 20 s closed-loop time constant for the deadtime-free model. Its feedback is `PV + (model without deadtime − model with deadtime)`.
- **Smith, model error**: the model's deadtime is wrong by `mismatch` % (default +25 %).
- The SP steps by 10 at t = 20 s, and a load of 5 enters at the process input at t = 800 s.

With a perfect model, the deadtime-free model's response is what the controller sees, so it can be tuned aggressively. The load response is still delayed by the full θ, which no predictor can avoid. With deadtime error the prediction no longer cancels the real response, and the aggressive PI rings.

@@ "SIM.arc.override = function (o = {}) {"
**Override with a low selector, and three anti-windup methods.** `dt` is 0.25 s.
- Flow `F` is a 2 s lag of the valve. Downstream pressure is `P = 50 + lag8s(0.5·(F−50) + restriction)`, and a downstream restriction adds 25 between t = 250 s and 600 s.
- The FIC (Kc 0.6, Ti 2 s) wants 60 % flow from t = 30 s. The PIC (Kc 2, Ti 10 s) holds P at or below `pLim` (default 70).
- The valve gets `min(FIC output, PIC output)`.

The three runs differ only in anti-windup:
- **None (`naive`)**: integrals are never limited. While the PIC isn't selected it integrates its large positive error (P well below the limit) far above 100 %. When the restriction arrives it must integrate all the way back before its output falls below the FIC's, so pressure overshoots badly.
- **Clamp**: conditional integration on each controller's own output stops the PIC at 100 %. That is better, but it still has to come down from 100 % to the FIC's ~60 %.
- **External reset feedback (`ext`)**: each controller's integral is a first-order lag (time constant Ti) of the **selected** output, `out = Kc·e + f` with `f ← f + dt/Ti·(valve − f)`. When a controller is in charge this is exactly PI. When it isn't, its output sits just `Kc·e` above the valve, ready to take over the moment its error turns. This is the classic Foxboro-style external reset.

@@ "SIM.arc.ratio = function (o = {}) {"
**Ratio control.** A "wild" flow W (4 s lag) steps from 60 to 80 at t = 100 s, then oscillates as `60 + 15·sin(...)` after t = 300 s. The controlled flow C (3 s lag, FIC Kc 0.8, Ti 3 s) either holds a fixed SP of 30 or follows `ratio × W`. `Q` is a 25 s lag of the ratio error as a fraction of the target, `(C/W − ratio)/ratio`, times 100: the percentage of target the chart title promises. (It is 0 while W is zero, to avoid dividing by it.)

@@ "SIM.arc.splitRange = function (o = {}) {"
**Split-range pressure control.** One PIC output drives two valves. Below 50 % OP the **vent** (A) opens as the output falls. Above 50 % the **inert-gas** valve (B) opens as it rises. With a gap `g`, neither valve moves inside 50 ± g/2.
- Pressure **integrates** the net flow: `P += dt·0.01·lag4s(0.2·(B − A) + load)`, a closed vessel.
- The load steps +6 (t = 100 s), then −6 (t = 500 s), then 0 (t = 900 s), forcing the output through the split point.
- The PIC is Kc 8, Ti 100 s.

The run compares no gap with a gap of `gap` % (default 10). Inside the gap the controller has no effect, so the pressure drifts until the integral has crossed the dead zone. The KPI shows a somewhat larger deviation with the gap. That matches what the scenario text says: a gap makes recovery slower, rather than causing a sustained limit cycle. A pure dead zone in a PI loop on an integrating process doesn't cycle on its own; it takes stiction or backlash in the valves as well.
