---
title: ARC Studio
summary: Six advanced regulatory control structures, each simulated with and without the strategy, with the reasoning and live examples.
shots: 390-dark-7-arc-override
---
Each scenario in [[0150-arc-scenarios.js]] runs the same disturbances through two or three structures, so only the structure differs. [[labArc]] shows them side by side with a score for each.

!shot 390-dark-7-arc-override | The override scenario: pressure, flow and the windup of the unselected controller

## Cascade

**Fired heater**: outlet temperature (slow: 15 s deadtime, 60 s and 20 s lags) controlled through fuel-gas flow (fast: a 3 s lag). At t = 450 s the fuel-gas header pressure drops, so the same valve opening passes less fuel.

- **Single loop**: the TIC moves the valve. It sees the pressure drop only when the temperature starts to fall, more than 15 s later, and then corrects slowly.
- **Cascade**: the TIC sets the FIC's setpoint. The FIC sees the flow drop at once and restores it within seconds. The temperature barely moves.

The feed-temperature upset at t = 1,000 s enters the outer loop only, so cascade can't help with it, and the two runs look alike there. Cascade helps exactly when the disturbance enters the inner loop and the inner loop is much faster.

```try
id: cascade
title: Cascade against single loop on a fuel-pressure drop
kind: logic
show: SIM.arc.cascade
pull: Lag, Delay, PID
inputs: 10 % drop = 0.1 | 20 % drop = 0.2 | 35 % drop = 0.35
ideas: Change the inner loop to Ti: 30 (ten times slower): cascade loses most of its advantage | Set feedDist to 0 to see only the pressure upset | Read the max deviations: the single loop's grows in proportion to the drop
---
const r = SIM.arc.cascade({ pDrop: input });
const pick = a => a.filter((_, i) => i % 16 === 0).map(v => +v.toFixed(2));
chart({ title: `Outlet temperature, ${input * 100} % fuel-pressure drop at 450 s`, series: [{ name: 'SP', values: pick(r.single.SP) }, { name: 'single loop', values: pick(r.single.T) }, { name: 'cascade', values: pick(r.cascade.T) }], labels: pick(r.single.t), x: 'time (s)', y: '°C', min: 395, max: 414 });
const dev = R => Math.max(...R.T.slice(900, 2000).map(v => Math.abs(v - 410)));
print(`Largest deviation from the pressure drop: single ${dev(r.single).toFixed(2)} °C, cascade ${dev(r.cascade).toFixed(2)} °C`);
```

## Feedforward and ratio

**Exchanger outlet temperature**, with an inlet-temperature disturbance that goes through `Gd = 0.8·e^(−20s)/(60s + 1)` while steam acts through `Gp = 1.2·e^(−10s)/(40s + 1)`. The ideal feedforward makes the steam path cancel the disturbance path:

`Gff = −Gd/Gp = −(0.8/1.2)·(40s + 1)/(60s + 1)·e^(−10s)`

a gain, a lead-lag and a deadtime. It is realisable because the disturbance path is slower (θd > θp). Static feedforward uses only the gain: it is right at steady state but acts too early, because steam works faster than the disturbance arrives.

```try
id: feedforward
title: Feedback only, static FF and dynamic FF, with a gain error
kind: logic
show: SIM.arc.feedforward
pull: Lag, Delay, LeadLag, PID
inputs: Perfect model = 0 | FF gain 30 % high = 30 | FF gain 30 % low = -30
ideas: With a gain error the dynamic FF leaves 30 % of the disturbance for feedback: feedforward needs feedback trim | Make the disturbance faster than steam (`thd = 5` above): the deadtime θd − θp goes negative, so the ideal FF would need a prediction it can't have | Compare the IAEs: with a perfect model, dynamic FF leaves almost nothing for feedback to do
---
const r = SIM.arc.feedforward({ dist: -10, ffGainErr: input });
const pick = a => a.filter((_, i) => i % 10 === 0).map(v => +(v - 150).toFixed(3));
chart({ title: `Outlet temperature − setpoint (°C), FF gain error ${input} %`, series: [{ name: 'feedback only', values: pick(r.fb.T) }, { name: '+ static FF', values: pick(r.static.T) }, { name: '+ dynamic FF', values: pick(r.dynamic.T) }], labels: r.fb.t.filter((_, i) => i % 10 === 0), x: 'time (s)', min: -2.5, max: 1.5 });
const iae = R => R.T.reduce((s, v) => s + Math.abs(v - 150), 0);
table([['feedback only', iae(r.fb).toFixed(0)], ['+ static FF', iae(r.static).toFixed(0)], ['+ dynamic FF', iae(r.dynamic).toFixed(1)]], ['Structure', 'IAE']);
```

**Ratio control** is feedforward in its simplest form: the controlled flow's setpoint is `R × wild flow`, so the blend ratio holds while the wild flow moves. The ratio-error chart is in % of the target ratio, `(C/W − R)/R`.

## Smith predictor

On `e^(−120s)/(30s + 1)` (deadtime four times the lag) a PI must be slow: SIMC gives Kc = 0.125. A **Smith predictor** feeds back `PV + (model without deadtime − model with deadtime)`. With a perfect model the controller effectively sees the deadtime-free process and can be tuned twelve times more aggressively (Kc 1.5). The setpoint response becomes a fast response delayed by θ. Two limits remain, and ARC Studio shows both:
- A **load** at the process input still has to travel through the full deadtime before anything can respond.
- With **deadtime error** (25 % by default) the prediction no longer cancels, and the aggressive controller rings.

## Override and anti-windup

A flow controller and a high-pressure override share one valve through a **low selector**. While the flow controller is in charge, the pressure controller has a large positive error (pressure is far below its limit) and nothing to show for it, so its integral grows: **windup**. When pressure finally rises, it must first integrate all the way back down before its output falls below the flow controller's, and pressure overshoots the limit.

```try
id: override
title: Peak pressure with three anti-windup methods
kind: logic
show: SIM.arc.override
inputs: Limit 70 = 70 | Limit 65 = 65
ideas: In the naive case, look at how far the PIC output would go: add a series with `r.naive.OPp` | Shorten the restriction (change `t < 600` to `t < 400`) and windup costs less | Make the PIC slower (Ti 30): external reset still takes over cleanly
---
const r = SIM.arc.override({ pLim: input });
const pick = a => a.filter((_, i) => i % 12 === 0).map(v => +v.toFixed(2));
chart({ title: `Downstream pressure, limit ${input}`, series: [{ name: 'limit', values: pick(r.naive.Plim) }, { name: 'no anti-windup', values: pick(r.naive.P) }, { name: 'output clamp', values: pick(r.clamp.P) }, { name: 'external reset', values: pick(r.ext.P) }], labels: pick(r.naive.t.map(Math.round)), x: 'time (s)', min: 45, max: 85 });
table(['naive', 'clamp', 'ext'].map(k => [k, Math.max(...r[k].P).toFixed(1)]), ['Anti-windup', 'Peak pressure']);
```

**External reset feedback** makes each controller's integral a lag of the **selected** output: `out = Kc·e + f`, `f ← f + dt/Ti·(valve − f)`. In charge, this is exactly PI. Not in charge, its output sits just `Kc·e` above the valve, ready to take over the moment its error turns.

## Split range

One pressure controller drives a vent valve (output below 50 %) and an inert-gas valve (above 50 %). A **gap** at the split is a dead zone where the output moves and nothing happens, so the pressure drifts until the integral has crossed it. In this scenario the gap gives a somewhat larger deviation and slower recovery, which is what the scenario's text says. On its own a dead zone doesn't make a PI loop on an integrating process cycle; add valve stiction or backlash and it hunts around the split.
