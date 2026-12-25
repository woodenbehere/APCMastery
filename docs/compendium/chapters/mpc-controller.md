---
title: The MPC controller
summary: Step-response models, the dynamic matrix, bias feedback, move suppression, zone CVs, ideal resting values and MV limits, in the order the controller uses them.
---
[[MPC]] is a **DMC-style** controller (Dynamic Matrix Control, Cutler & Ramaker at Shell, around 1980), the family most refinery and LNG MPC descends from. Each execution goes through five steps.

## 1. The model: step-response coefficients

Each CV/MV pair is described by its response to a unit step in the MV: `s₁, s₂, …, s_N` ([[SIM.stepCoeffs]]). For an FOPDT element with `d = round(θ/dt)` samples of deadtime and `a = e^(−dt/τ)`, `s_m = K·(1 − a^(m−d))` for `m > d`, and 0 before. These are exactly the plant's own discrete responses, so with no mismatch the model is perfect.

## 2. The prediction and the bias

The controller keeps `Yp[i][m]`: CV *i*'s predicted value *m* samples ahead, given every move made so far. A **measured disturbance** that changes adds its step response to the prediction at once (feedforward).

Then the **bias** = measured CV − predicted CV now. DMC assumes this error will stay constant and adds it to every predicted point. That one assumption gives the controller integral action: a persistent offset from an unmeasured disturbance or a model error appears in the bias, and the controller removes it.

## 3. The error over the horizon

For each CV and each of the next `P` samples: `e = target − (prediction + bias)`. A **zone CV** has error zero while the prediction is inside its limits, and the distance to the nearer limit when it is outside.

## 4. The moves

The future moves `Δu` (M per MV) change the prediction through the **dynamic matrix** `A`, whose entries are step coefficients shifted by the move's timing: a move at time *l* affects sample *m* by `s_(m−l)`. The controller minimises

`‖e − A·Δu‖²_Q + ‖Δu‖²_R  ⇒  (AᵀQA + R)·Δu = AᵀQ·e`

where Q holds the CV weights and R the **move suppression**. R is what stops a perfect model from asking for enormous, violent moves, and it is the main robustness knob. An **ideal resting value** adds a term pulling an MV's final value towards a target when there are spare degrees of freedom.

```try
id: dynamic-matrix
title: Step coefficients and the dynamic matrix
kind: rules
show: SIM.stepCoeffs
pull: SIM.plants
inputs: XD to reflux = [0,0] | XD to steam = [0,1] | XB to reflux = [1,0]
ideas: Change M from 3 to 1: one column, the controller can only plan one move | Look at XB to reflux: 7 minutes of deadtime means the first 7 rows of every column are zero | Double dt to 2: the same process in half the coefficients
---
const W = SIM.plants.woodberry, [i, j] = input, g = W.G[i][j];
const s = SIM.stepCoeffs(g, W.dt, 40);
chart({ title: `Step response ${W.cvs[i].tag}/${W.mvs[j].tag}: K ${g.K}, τ ${g.tau}, θ ${g.th} min`, series: [{ name: 'step coefficient', values: s }], x: 'minutes after a unit step' });
const P = 10, M = 3;
table(Array.from({ length: P }, (_, r) => {
  const m = r + 1;
  return ['k+' + m, ...Array.from({ length: M }, (_, l) => (m - l >= 1 ? s[m - l] : 0).toFixed(2))];
}), ['Sample', 'move now', 'move at k+1', 'move at k+2']);
```

## 5. Limits, then commit

Only the first move is ever sent, so the controller checks the **first** moves against the MV's maximum move and its low and high limits. An MV that would break one is fixed at its limit, and the others are re-optimised without it (a small **active-set** loop). Then the applied move is added to the prediction, which shifts one sample: the **receding horizon**.

This is simpler than a commercial controller: later planned moves aren't checked, and CV limits are soft (zone errors), not hard QP constraints. There's also no separate steady-state LP feeding targets ([[lp-optimizer]] shows that layer on its own).

## The whole loop, live

Wood–Berry with the XD setpoint raised by 1 mol % at minute 10 and a feed disturbance at minute 80. The buttons change the move suppression on both MVs.

```try
id: dmc-wood-berry
title: MPC on Wood–Berry: move suppression against speed
kind: logic
pull: MPC, Plant, SIM.plants
inputs: Move suppression 2 = 2 | 20 (default) = 20 | 200 = 200
ideas: Set the plant's gain mismatch: new Plant(def, { gain: 40 }) and see which suppression copes | Make XB a zone CV (zone: true, lo -0.3, hi 0.5): MPC stops holding XB exactly and uses the freedom | Remove the feed step's feedforward by setting measured: false on the DV: the bias catches it later
---
const def = JSON.parse(JSON.stringify(SIM.plants.woodberry));
const plant = new Plant(def, {}), mpc = new MPC(def);
const cfg = { cvs: def.cvs.map(c => ({ sp: 0, lo: c.lo - c.nom, hi: c.hi - c.nom, w: 1, zone: false })), mvs: def.mvs.map(m => ({ lo: m.lo - m.nom, hi: m.hi - m.nom, rate: m.rate, sup: input, irv: null, irvW: 0 })), dvs: def.dvs };
let u = [0, 0], d = [0]; const xd = [], xb = [], r = [], st = [];
for (let k = 0; k < 160; k++) {
  if (k === 10) cfg.cvs[0].sp = 1; if (k === 80) d[0] = 0.25;
  const y = plant.measure(), res = mpc.step(y, u, d, cfg);
  u = u.map((v, j) => v + res.du[j]); plant.advance(u, d);
  xd.push(+(96.25 + y[0]).toFixed(3)); xb.push(+(0.5 + y[1]).toFixed(3)); r.push(+(1.95 + u[0]).toFixed(3)); st.push(+(1.71 + u[1]).toFixed(3));
}
chart({ title: `CVs (mol %), move suppression ${input}`, series: [{ name: 'XD − 96', values: xd.map(v => +(v - 96).toFixed(3)) }, { name: 'XB', values: xb }], x: 'minutes', min: 0, max: 1.6 });
chart({ title: 'MVs (lb/min)', series: [{ name: 'reflux R', values: r }, { name: 'steam S', values: st }], x: 'minutes', min: 1.4, max: 2.5 });
```

At suppression 2 the MVs slam to their maximum move every minute. At 200 the response is gentle and slow. 20 is the compromise. Both CVs are held at once, including XB while XD moves, which two separate PI loops can't do on this strongly interacting column (RGA λ₁₁ ≈ 2).
