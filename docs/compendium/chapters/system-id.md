---
title: System identification
summary: Designing a plant test, why ARX and output-error disagree under noise and drift, and a live comparison.
shots: 390-dark-8-sysid
---
Every MPC is only as good as its models, and the models come from plant tests. The System ID Workbench ([[labSysid]], engine [[0160-system-id.js]]) lets you practise on a hidden process that is never quite first-order, as on a real plant.

!shot 390-dark-8-sysid | A PRBS test, the two fitted models over the data, and the revealed truth

## Designing the test

| Signal | How it's made | Strength | Weakness |
|---|---|---|---|
| Step | one step | intuitive, shows the gain directly | one look at the gain; drift corrupts it |
| Doublet | +A, −A, 0, 0 | returns to base | long for slow processes |
| PRBS | ±A, sign chosen at random every `Tsw` samples | rich in frequencies, short | needs a sensible `Tsw` |
| GBN | flips sign with probability 1/`Tsw` each sample | more low-frequency energy, better gains (Zhu) | random length of holds |

The amplitude should be several times the noise, and the test several settling times long. Drift and unmeasured upsets (the workbench's own inputs) are what really make tests hard.

## Two ways to fit

**ARX** fits the difference equation `y(k) = a·y(k−1) + b·u(k−1−d) + c` by least squares for each deadtime `d`, keeping the best ([[SIM.sysid.fitARX]]). It's fast and needs no starting guess. But its regressor `y(k−1)` is the **measured** output: noise and drift in it bias `a` towards zero, which shortens τ and shrinks K. This is the classic equation-error bias.

**Output-error** simulates the model from the input alone and adjusts K, τ and θ to match the measured output ([[SIM.sysid.fitOE]], by [[SIM.nelderMead]]). White noise doesn't bias it, because the model never sees a measured output, and drift only adds scatter. Industrial MPC identification packages favour output-error and FIR-type methods for this reason.

```try
id: arx-vs-oe
title: ARX against output-error as noise grows
kind: rules
show: SIM.sysid.fitARX
pull: SIM.sysid.fitOE, SIM.sysid.simulate, SIM.sysid.signal, Lag, Delay
inputs: Drift off = 0 | With drift = 0.5
ideas: Switch to a step test ('step' instead of 'prbs') and see both methods suffer more from drift | Raise the amplitude to 15: a better signal-to-noise ratio rescues ARX | Make the PRBS switch time 5: too fast for a 60-sample process, so the gain is poorly excited
---
const proc = { K: 1.5, tau: 60, theta: 12, tau2: 0 };
const u = SIM.sysid.signal('prbs', 1500, { amp: 5, Tsw: 30 }, 3);
const rows = [0, 0.1, 0.3, 0.6, 1.0].map(noise => {
  const y = SIM.sysid.simulate(proc, u, 1, { noise, drift: input }, 3).y;
  const a = SIM.sysid.fitARX(u, y, 1, 40), o = SIM.sysid.fitOE(u, y, 1, a);
  return [noise, a.K.toFixed(2), a.tau.toFixed(0), a.theta, o.K.toFixed(2), o.tau.toFixed(0), o.theta.toFixed(0)];
});
table(rows, ['noise σ', 'ARX K', 'ARX τ', 'ARX θ', 'OE K', 'OE τ', 'OE θ']);
print('True process: K = 1.5, τ = 60, θ = 12');
```

## Judging a model

The workbench reports the **fit %**, `100·(1 − ‖y − ŷ‖/‖y − ȳ‖)`, the measure MATLAB's toolbox uses. After **Reveal** it also shows each estimate's error against the true process reduced by the half rule. On a real plant there is no reveal, so the habits are what matter: test long enough, check gain signs and ratios, and validate on data the model wasn't fitted to.
