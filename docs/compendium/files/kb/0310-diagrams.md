---
title: The topic-guide diagrams
summary: Sixteen SVG diagrams, from the feedback loop and the control hierarchy to the MPC horizon and the compressor map.
---
Each diagram is built once, when the module loads, and stored in `D` by name. Topic guides insert them with `${D.cascade}` and so on, and ARC Studio reuses several above its controls ([[labArc]]). The coordinates were laid out by hand on a fixed `viewBox`, so the diagrams scale with the screen.

@@ ^
The diagram store. It is exported with the articles as `window.APCART.D`.

@@ "D.loop = svg("
**The feedback loop:** SP into a summing junction, controller, valve, process, a disturbance added at the output, and the transmitter feeding back with a minus sign.

@@ "D.hier = svg("
**The control hierarchy** as stacked trapezoids, each with its typical execution period: field (ms), regulatory PID (0.1–1 s), ARC (seconds), MPC (1 s – 1 min), RTO (hours), planning (days–weeks). A separate box shows the SIS standing apart from the stack.

@@ "D.fopdt = (function () {"
**An FOPDT step response**, computed rather than drawn: `1 − e^(−(t−80)/90)` after an 80-unit deadtime. It marks K·Δu (the final value), θ, τ, the 63.2 % point at t = θ + τ, and the dashed tangent from the start of the response, which reaches the final value exactly one τ later (a property of every first-order response).

@@ "D.cascade = svg("
**Cascade:** a primary TIC setting the SP of a secondary FIC, with the disturbance d₂ (fuel pressure) entering the inner process, a fast flow feedback and a slow temperature feedback.

@@ "D.ff = svg("
**Feedforward:** the measured disturbance goes both through the process path `Gd` and through the compensator `−Gd/Gp` (lead-lag plus deadtime), whose output is added to the PID output.

@@ "D.override = svg("
**Override:** a normal FIC and a constraint PIC into a low selector, then the valve. The dashed line is the external reset feedback taken from the selected output.

@@ "D.split = (function () {"
**Split range:** valve A (vent) closing from 100 % to 0 as the controller output goes from 0 to 50 %, then valve B (inert gas) opening from 50 to 100 %. This matches the ARC split-range scenario.

@@ "D.smith = svg("
**The Smith predictor:** the plant, a model without deadtime and a model with deadtime, whose difference is added to the PV fed back to the PI.

@@ "D.mpc = (function () {"
**The receding horizon:** a "now" line, past measured CV and MV on the left, the setpoint, the predicted CV (dashed) and the planned staircase of moves on the right. Only the first move is sent.

@@ "D.lifecycle = svg("
**The APC project lifecycle** as eight boxes in a loop: benefits study, FDS, pre-test and base-layer fixes, plant step testing, model identification, build and offline simulation, commissioning and training, post-audit and sustainment, with a dashed "continuous improvement" arrow back.

@@ "D.lp = svg("
**An LP in MV space:** a feasible polygon bounded by MV and CV limits, a cost-gradient arrow and the optimum at a vertex. It is illustrative; the live version is the [[lp-optimizer|LP Optimizer]].

@@ "D.inferential = svg("
**An inferential:** process inputs into a model, whose estimate is corrected by a time-aligned, filtered lab or analyser bias.

@@ "D.compressor = (function () {"
**A compressor map:** head against flow, the surge line, the surge control line to its right, three speed curves, an operating point, and where the recycle valve opens. The curves are drawn to look right, not from a real machine.

@@ "D.stiction = (function () {"
**The stiction signature:** a triangular OP (the integral ramping while the valve is stuck) above a square PV (the valve jumping), computed from simple periodic functions.

@@ "D.rto = svg("
**The RTO cycle:** steady-state detection, data reconciliation, parameter estimation, optimisation, targets to MPC, repeating every 1–4 hours.

@@ "D.column = svg("
**A distillation column** with condenser, reflux drum, reboiler, the L, V, D and B streams, and level, composition and tray-temperature controllers.
