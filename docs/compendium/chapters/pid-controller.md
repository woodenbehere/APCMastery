---
title: The PID controller
summary: The ISA ideal form the app uses, derivative on PV with a filter, anti-windup by conditional integration, and a live loop.
---
One class, [[PID]], is used by Loop Tuning and every ARC scenario.

## The algorithm

Each sample:

| Term | Formula | Notes |
|---|---|---|
| P | `Kc·e`, with `e = SP − PV` | acts on error: a setpoint step gives a proportional kick |
| I | `I ← I + Kc·dt/Ti·e` | rectangular integration, with anti-windup (below) |
| D | `D ← αTd/(αTd + dt)·D − Kc·Td/(αTd + dt)·ΔPV` | **on PV** (no derivative kick), filtered with time constant αTd, α = 0.1 |
| OP | `clamp(bias + P + I + D, 0, 100)` | positional form, bias 50 % |

This is the **ISA ideal** (standard) form, `Kc·[1 + 1/(Ti·s) + Td·s/(αTd·s + 1)]`, the form most tuning rules assume, including the ones in the app ([[tuning-rules]]). DCS blocks vary: many use the series (interacting) form, and the Tools tab converts between them.

**Derivative filter.** Without it, derivative gain rises without limit with frequency and amplifies noise. With α = 0.1 the derivative's high-frequency gain is capped at `Kc/α`, ten times Kc.

**Anti-windup by conditional integration.** When the output is clamped, the integral only keeps the part of its new increment that would move the output back inside the limits. Simple and effective; the override scenario in ARC Studio compares it with external reset feedback.

**Controller action.** The class always computes `e = SP − PV`. A negative process gain is handled by the caller giving it a negative Kc ([[SIM.runLoop]] multiplies by the sign of K), so the user enters a positive Kc.

## A loop to play with

The controller below drives a first-order-plus-deadtime process `2·e^(−15s)/(100s + 1)`. Its SIMC tuning is Kc = 100/(2·30) ≈ 1.67, Ti = 100. The buttons scale Kc.

```try
id: pid-loop
title: A PID on an FOPDT process
kind: logic
show: PID
pull: Lag, Delay
inputs: SIMC Kc = 1.67 | Kc × 0.5 = 0.83 | Kc × 2 = 3.33 | Kc × 3 = 5
ideas: At Kc = 5 the loop is close to instability; add Td: 7 and watch the derivative calm it | Set Ti to 1e9 (no integral): the PV settles short of the setpoint (offset), as P-only control always does on a self-regulating process | Change `if (t >= 300)` so the load is 20: the output hits 100 % and anti-windup matters
---
const dt = 1, K = 2, tau = 100, theta = 15;
const pid = new PID({ Kc: input, Ti: 100, Td: 0, dt, bias: 50 });
const dead = new Delay(theta, dt), lag = new Lag(tau, dt);
let y = 0; const pv = [], sp = [], op = [], labels = [];
for (let t = 0; t <= 600; t += dt) {
  const s = 50 + (t >= 20 ? 10 : 0), load = t >= 300 ? 5 : 0;
  const u = pid.step(s, 50 + y);
  if (t % 4 === 0) { pv.push(+(50 + y).toFixed(2)); sp.push(s); op.push(+u.toFixed(2)); labels.push(t); }
  y = K * lag.step(dead.step(u - 50 + load));
}
chart({ title: `SP step at 20 s, load step at 300 s, Kc = ${input}`, series: [{ name: 'SP', values: sp }, { name: 'PV', values: pv }, { name: 'OP', values: op }], labels, x: 'time (s)', y: '%', min: 40, max: 80 });
```
