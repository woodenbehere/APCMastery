---
title: The Loop Tuning Studio
summary: The five loop presets, what one run simulates, how the metrics are measured, and valve stiction as a live example.
shots: 390-dark-6-loop
---
!shot 390-dark-6-loop | Loop Tuning: the exchanger temperature preset with SIMC tuning

## What one run simulates

[[SIM.runLoop]] runs a complete test in one go:

1. Steady state at 50 % PV and 50 % OP.
2. At 5 % of the run, a **setpoint step** (`sp` %).
3. At half-way, a **load step** (`load` %) **at the process input**: the same dynamics as the valve, which is the hardest kind of disturbance for a slow loop.

The signal path is: PID → valve (stiction optional) → deadtime → lag 1 → lag 2 → gain (or integrator) → noise → PV filter → back to the PID. The five presets ([[SIM.loopPresets]]) cover the range of real loops, from a 2-second flow loop to a 10-minute tray-temperature loop and an integrating drum level.

## The metrics

| Metric | How it's measured | What it tells you |
|---|---|---|
| IAE setpoint, IAE load | ∫\|SP − PV\| dt over each half, on the **noise-free** PV | overall speed and accuracy; lower is better |
| Overshoot | largest excursion past the new SP, % of the step | aggressiveness |
| Settling | last time outside ±5 % of the step | how long until done |
| Max load deviation | largest \|SP − PV\| after the load | disturbance rejection |
| OP travel | Σ\|ΔOP\| | valve wear; noise × gain shows up here |
| Ms, GM, PM | from the frequency response ([[robustness]]) | how much the process can change before trouble |

The grey **ghost** is the previous run, so two tunings can be compared on the same axes.

## Tuning

The rule list ([[tuning-rules]]) is computed from the process as entered: second-order presets are first reduced to FOPDT with the half rule ([[SIM.approx]]). **Apply rule** copies a rule's settings and runs. Because the simulated process keeps its second lag, the half-rule model's mismatch with the real process is part of what you see, as on a plant.

## Valve stiction

The valve is Choudhury, Thornhill & Shah's two-parameter model ([[StickyValve]]). `S` is the deadband plus stickband and `J` the slip jump. Once stuck, the valve stays put until the output has moved more than `S` back the other way (or `J` further the same way); then it slips, lands `(S − J)/2` behind the output, and follows it smoothly until the output stops or reverses. In a loop with integral action this gives a **limit cycle**: the integral ramps the output (a triangle wave) until the valve breaks free and the PV jumps (a square wave).

```try
id: stiction
title: Valve stiction makes a limit cycle
kind: logic
pull: SIM.runLoop, Lag, Delay, PID
inputs: No stiction = 0 | S 1 % = 1 | S 3 % = 3
ideas: Change J to 0 in the code (pure deadband, no slip): on this self-regulating loop the cycle dies out, because a deadband alone needs an integrating process to cycle | Halve Kc: the cycle gets slower but doesn't go away (tuning can't fix a sticky valve) | Try the flow preset (SIM.loopPresets.flow), where stiction hurts most
---
const P = SIM.loopPresets.pressure;
const r = SIM.runLoop({ proc: P, pid: { Kc: 1.7, Ti: 13, Td: 0 }, T: 300, sp: 8, load: 0, noise: 0, stiction: { S: input, J: input / 2 } });
const step = Math.ceil(r.t.length / 150), pick = a => a.filter((_, i) => i % step === 0).map(v => +v.toFixed(2));
chart({ title: `Gas pressure loop, stiction S = ${input} %, J = ${input / 2} %`, series: [{ name: 'PV', values: pick(r.pv) }, { name: 'OP', values: pick(r.op) }, { name: 'valve', values: pick(r.valve) }], labels: pick(r.t.map(t => Math.round(t))), x: 'time (s)', y: '%', min: 40, max: 70 });
print(`OP travel ${r.m.travel.toFixed(0)} %, IAE ${r.m.iaeSP.toFixed(0)}`);
```

## Open-loop test

Ticking **Open-loop test** replaces the controller with a manual OP step of the SP size, a bump test. Fit the result with the Tools tab's step-test fitter, then tune from the fitted model, just as you would on a real loop.
