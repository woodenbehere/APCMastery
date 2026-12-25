---
title: Robustness and the Nyquist plot
summary: What Ms, gain margin and phase margin mean, how the app computes them, and a live Nyquist plot.
---
A tuning that looks perfect on today's model must still work when the process gain doubles at low rate or the deadtime grows as an analyser slows. Robustness measures say how much room is left.

## The measures

All come from the open-loop frequency response `L(jω) = C(jω)·G(jω)` ([[SIM.robustness]]):

| Measure | Definition | Target | Meaning |
|---|---|---|---|
| **Ms** | max over ω of \|1/(1 + L)\| | 1.2–1.6 (≈ 2 aggressive) | 1/Ms is the closest the Nyquist curve gets to −1; also the worst amplification of disturbances |
| **Gain margin** | 1/\|L\| where ∠L = −180° | ≥ 2–3 | how many times the loop gain can rise before instability |
| **Phase margin** | 180° + ∠L where \|L\| = 1 | 45–60° | how much extra phase lag (deadtime) can be added |

Ms bounds the other two: `GM ≥ Ms/(Ms − 1)` and `PM ≥ 2·asin(1/(2Ms))`. Ms = 1.6 guarantees GM ≥ 2.7 and PM ≥ 36°.

## Deadtime limits speed

Deadtime adds phase lag `−ωθ` that grows without limit as frequency rises. The loop must have crossed below |L| = 1 before the phase reaches −180°, so the crossover frequency is limited to roughly `ωc ≲ 1/θ`. No tuning gets around it, which is why deadtime compensation and MPC exist.

## A live Nyquist plot

The curve is `L(jω)` for the exchanger-temperature preset with its SIMC settings scaled by the chosen factor. The red dot is −1, and the dashed circle around it has radius 1/Ms: the curve just touches it.

```try
id: nyquist
title: The Nyquist plot and the 1/Ms circle
kind: art
show: SIM.robustness
cut: svg
inputs: SIMC × 0.5 = 0.5 | SIMC = 1 | SIMC × 1.5 = 1.5 | SIMC × 2.2 = 2.2
ideas: At ×2.2 the curve wraps close to −1: Ms explodes as the loop nears instability | Add Td: 20 and see the curve pulled away from −1 at high frequency | Set the PV filter (third argument) to 30 and see the extra lag push the curve towards −1
---
const p = { type: 'self', K: 2, tau1: 90, tau2: 20, theta: 15 };
const pid = { Kc: 1.0 * input, Ti: 100, Td: 0 };
const rb = SIM.robustness(p, pid, 0);
const sc = 70, cx = 260, cy = 160, X = x => cx + x * sc, Y = y => cy - y * sc;
const pts = rb.nyq.filter(q => Math.abs(q[0]) < 3.5 && Math.abs(q[1]) < 2.2);
const path = pts.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' ');
const mirror = pts.map(q => `${X(q[0]).toFixed(1)},${Y(-q[1]).toFixed(1)}`).join(' ');
svg(`<svg viewBox="0 0 440 320" width="440">
  <line x1="0" y1="${cy}" x2="440" y2="${cy}" class="dl"/><line x1="${cx}" y1="0" x2="${cx}" y2="320" class="dl"/>
  <circle cx="${cx}" cy="${cy}" r="${sc}" class="dl dash"/>
  <circle cx="${X(-1)}" cy="${cy}" r="${(sc / rb.Ms).toFixed(1)}" class="msc"/>
  <circle cx="${X(-1)}" cy="${cy}" r="4" class="crit"/>
  <polyline points="${mirror}" class="ny2"/><polyline points="${path}" class="ny"/>
  <text x="${X(-1) - 10}" y="${cy + 18}" class="dt sm">−1</text>
</svg>`, { width: 440, caption: `Kc = ${pid.Kc.toFixed(2)}: Ms ${rb.Ms.toFixed(2)}, GM ${isFinite(rb.GM) ? rb.GM.toFixed(2) : '∞'}, PM ${rb.PM == null ? '—' : rb.PM.toFixed(0) + '°'}` });
```

The sweep treats the loop as continuous-time. The simulator's sampling and whole-sample deadtime are small effects at the sample times used.
