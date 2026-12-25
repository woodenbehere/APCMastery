---
title: The steady-state LP
summary: How MPC's steady-state optimiser picks targets, why the answer sits at a vertex, the three presets, and a live LP.
shots: 390-dark-10-lp
---
Commercial MPC splits each execution in two. A **steady-state optimiser** finds where the plant should go (CV and MV targets inside every limit, at the best economics), and the dynamic controller decides how to get there. The LP Optimizer ([[labLP]]) shows the first layer on its own for two MVs, where it can be drawn.

!shot 390-dark-10-lp | The illustrative LNG preset: constraint lines, feasible region, optimum and iso-cost line

## The problem

With steady-state gains, every CV is linear in the MVs: `CV = CV₀ + g₁·ΔMV₁ + g₂·ΔMV₂ + g_d·ΔDV`. Each CV limit becomes a straight line in the MV plane, and the MV limits are straight lines too. The cost `c₁·MV₁ + c₂·MV₂` is minimised over the polygon they enclose.

## Why vertices

A linear cost over a convex polygon is always lowest at a corner, where two constraints are active (two MVs, two degrees of freedom). [[SIM.lp2]] simply intersects every pair of constraint lines, keeps the intersections that satisfy all constraints, and picks the cheapest. When a cost or gain changes a little, the optimum can **jump** to another corner. That is the LP "flip-flop" MPC engineers see, and why commercial products add quadratic terms or cost tolerances.

```try
id: lp-vertices
title: The column LP: feasible corners and the optimum
kind: rules
show: SIM.lp2
inputs: Steam costs 2 = 2 | Steam costs 0.5 = 0.5 | Steam costs 4 = 4
ideas: Tighten the XD spec to 96.5 (change 96.0) and see which constraints become active | Give reflux a negative cost (selling more distillate) and the optimum moves to another corner | Set XB high to 0.55: the problem may become infeasible
---
const G = [[12.8, -18.9], [6.6, -19.4]], R0 = 1.95, S0 = 1.71;
const cons = [
  { a: [1, 0], b: 2.4, label: 'R high' }, { a: [-1, 0], b: -1.5, label: 'R low' },
  { a: [0, 1], b: 2.1, label: 'S high' }, { a: [0, -1], b: -1.3, label: 'S low' },
];
const lim = (name, row, nom, lo, hi) => { const off = nom - row[0] * R0 - row[1] * S0; cons.push({ a: row, b: hi - off, label: name + ' high' }, { a: [-row[0], -row[1]], b: -(lo - off), label: name + ' low' }); };
lim('XD', G[0], 96.25, 96.0, 99); lim('XB', G[1], 0.5, -5, 0.8);
const r = SIM.lp2(cons, [1, input]);
if (!r.feasible) print('Infeasible: no reflux and steam meet both specs');
else {
  table(r.poly.map(p => [p.x.toFixed(3), p.y.toFixed(3), (p.x + input * p.y).toFixed(3), p.act.map(i => cons[i].label).join(' + '), p === r.opt ? '◀ optimum' : '']), ['Reflux', 'Steam', 'Cost', 'Active constraints', '']);
  print(`Cheapest: reflux ${r.opt.x.toFixed(3)}, steam ${r.opt.y.toFixed(3)} lb/min`);
}
```

## The presets

| Preset | MVs | Constraints | What it shows |
|---|---|---|---|
| Column | reflux, steam | XD ≥ 96 %, XB ≤ 0.8 % (Wood–Berry gains) | energy minimisation against two purity specs |
| LNG (illustrative, made-up gains) | feed rate, MR circulation | C3 and MR compressor power, LNG rundown temperature | maximising production; ambient temperature moves the active constraint |
| Boilers | two boilers' steam | total = demand, a NOx limit | load the cheaper boiler until something binds |

Slide the LNG preset's ambient temperature from −10 to +15 °C and the active set moves the way it does on a real propane-precooled train: the feed-rate maximum on a cold day, MR compressor power around design ambient, and C3 compressor power on hot days, with the rundown temperature active throughout. The gains are made up, but chosen to show exactly that.

## Infeasibility

If the limits can't all be met, the app says so. A real controller would instead give up its lowest-priority CV limits in a set order (ranking), so it always has targets to work with.
