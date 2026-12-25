---
title: Process blocks: lags, deadtimes and lead-lags
summary: How continuous transfer functions become a few lines of discrete arithmetic, why the discretisation is exact, and how blocks chain into processes.
---
Every simulated process in the app (the five Loop Tuning presets, the ARC scenarios, the hidden System ID process and every element of the MPC plants) is built from three blocks in [[0100-utilities.js]].

| Block | Transfer function | One sample |
|---|---|---|
| [[Lag]] | `1/(τs + 1)` | `y ← a·y + (1 − a)·u`, with `a = e^(−dt/τ)` |
| [[Delay]] | `e^(−θs)` | push `u` onto a queue of `round(θ/dt)` values, return the oldest |
| [[LeadLag]] | `(T₁s + 1)/(T₂s + 1)` | `r·u + (1 − r)·lag(u)`, with `r = T₁/T₂` |

A process is a chain: `K × lag₂(lag₁(delay(u)))` is a second-order-plus-deadtime process, read right to left as a signal flows. An integrating process replaces the gain with `y ← y + K′·x·dt`.

## Why `a = e^(−dt/τ)`

The first-order ODE `τ·dy/dt = u − y` with the input held constant over a sample (a zero-order hold, as a DCS output is) has the exact solution

`y(t + dt) = e^(−dt/τ)·y(t) + (1 − e^(−dt/τ))·u`.

So the lag is not an approximation: at the sample times it matches the continuous response exactly, whatever the step size. The simpler Euler step `y ← y + dt/τ·(u − y)` is only accurate for `dt ≪ τ`, and goes unstable when `dt > 2τ`.

```try
id: discrete-lag
title: Exact discretisation against Euler
kind: logic
show: Lag
inputs: dt τ/10 = 0.1 | dt τ/2 = 0.5 | dt 1.5τ = 1.5 | dt 2.5τ = 2.5
ideas: At dt = 2.5τ Euler overshoots and oscillates while the exact form stays on the true curve: that's why every block uses e^(−dt/τ) | Change the lag's step to Euler (`this.y += (dt / tau) * (u - this.y)`) and compare | Set τ to 0: `a` becomes 0 and the block passes its input straight through
---
const tau = 1, dt = input * tau, T = 8;
const exact = new Lag(tau, dt); let euler = 0;
const ex = [0], eu = [0], truth = [0], labels = [0];
for (let t = dt; t <= T + 1e-9; t += dt) {
  ex.push(+exact.step(1).toFixed(4));
  euler = euler + (dt / tau) * (1 - euler); eu.push(+euler.toFixed(4));
  truth.push(+(1 - Math.exp(-t / tau)).toFixed(4)); labels.push(+t.toFixed(2));
}
chart({ title: `Unit step into 1/(s+1), sampled every ${dt}`, series: [{ name: 'true continuous', values: truth }, { name: 'Lag (exact)', values: ex }, { name: 'Euler', values: eu }], labels, x: 'time / τ' });
```

The exact lag responds in the same sample it receives its input. With a Delay of `n` samples in front, the first non-zero output appears `n` samples after the step. The MPC's step-response coefficients ([[SIM.stepCoeffs]]) follow exactly the same convention, so with no mismatch, model and plant agree to the last digit.

## Deadtime in whole samples

[[Delay]] rounds θ to whole samples. Each simulator chooses `dt` small compared with the deadtime (Loop Tuning uses a tenth of the smallest lag or deadtime), so the rounding is small. It does make the output-error fit in System ID piecewise constant in θ.

## Lead-lag

The identity `(T₁s + 1)/(T₂s + 1) = T₁/T₂ + (1 − T₁/T₂)/(T₂s + 1)` builds a lead-lag from one lag. With `T₁ > T₂` the output jumps by `T₁/T₂` at a step and settles to 1. That lead lets the dynamic feedforward act early ([[arc-studio]]).
