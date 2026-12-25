---
title: The PID controller
summary: ISA ideal (standard) form, derivative on PV with a filter, conditional-integration anti-windup, output limits.
---
One class, used by the Loop Tuning Studio and every ARC scenario. It is a **positional** PID in the **ISA ideal** (standard, non-interacting) form:

`OP = bias + Kc·e + I + D`, where `I` accumulates `Kc·dt/Ti·e` and `D` is a filtered derivative of the PV.

[[pid-controller]] explains the choices and has a live example.

@@ ^
**Construction.** `Kc`, `Ti` and `Td` follow the ISA form. `Ti` defaults to 10⁹, which effectively switches integral action off. Output limits default to 0–100 %, and `bias` (50 %) is the output at zero error. `alpha = 0.1` sets the derivative filter time to `α·Td`. `naive` switches anti-windup off, which only the override scenario uses, to show windup.

**step(sp, pv)**, once per sample:
- **Proportional** acts on the error `e = sp − pv`, so a setpoint step gives an immediate proportional kick (there is no setpoint weighting).
- **Derivative** acts on the **PV**, not the error, so setpoint steps cause no derivative kick. It is the backward-difference form of `−Kc·Td·s/(α·Td·s + 1)` applied to the PV: `D(k) = αTd/(αTd+dt)·D(k−1) − Kc·Td/(αTd+dt)·(pv(k) − pv(k−1))`. The filter limits high-frequency gain to `Kc/α` (ten times Kc), which keeps measurement noise from hammering the valve.
- **Integral with anti-windup (conditional integration):** the new integral increment `dI` is kept only if the unclamped output is inside the limits, or if `dI` would move it back inside. While the output is pinned at 0 or 100 %, the integral stops growing in that direction, so it doesn't wind up.
- The output is clamped to the limits and returned (also stored as `out`).

There is no setpoint weighting, no gain scheduling and no bumpless-transfer logic. The simulations start at steady state, so none is needed.

@@ "SIM.PID = PID;"
Exported for completeness. Inside the module the class is used directly.
