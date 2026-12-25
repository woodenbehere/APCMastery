---
title: The engineering tools
summary: The tuning calculator, step-test fitter, RGA analysis, benefits estimator and converters, with a live RGA.
shots: 390-dark-11-tools-units
---
The Tools tab ([[toolbox]]) has five everyday calculations.

| Tool | Does | Built on |
|---|---|---|
| Tuning calculator | every rule's Kc, PB, Ti, repeats/min and Td for a model, plus a one-tap simulation | [[SIM.tuning]] |
| Step-test fitter | FOPDT from pasted bump-test data, by the two-point method and by output-error | [[SIM.sysid.fitOE]] |
| RGA | relative gains, Niederlinski index, condition number, the recommended pairing | [[SIM.rga]] |
| Benefits | annual value and payback from variance reduction (same-limit rule) | — |
| Converters | gain ↔ PB, integral units, series → ideal PID, engineering units → %/% | — |

## Interaction and pairing

The **relative gain** λᵢⱼ is the ratio of a loop's gain with the other loops open to its gain with them closed: `Λ = G ∘ (G⁻¹)ᵀ`. Each row and column sums to 1.
- λ ≈ 1: the other loops don't change this loop's gain. Pair here.
- λ > 1 (say 2–10): closing the other loops *reduces* this loop's effective gain, and the loops fight.
- λ < 0: closing the other loops reverses the gain's sign. Never pair here.

The **Niederlinski index** `det G / ∏ gᵢᵢ` < 0 means the diagonal pairing is unstable with integral action in all loops. The **condition number** σmax/σmin measures how close the gain matrix is to singular: the "collinearity" that makes MPC models sensitive to gain errors.

```try
id: rga
title: RGA, Niederlinski index and condition number
kind: rules
show: SIM.rga
pull: SIM.niederlinski, SIM.condNumber2
inputs: Wood–Berry = 'wb' | Shell fractionator = 'shell' | Nearly collinear = 'col'
ideas: Make Wood–Berry's −18.9 into −30: λ11 changes sign, and the off-diagonal pairing becomes the right one | In the collinear matrix change 0.9 to 0.95 and watch the condition number explode | Swap the two rows of Wood–Berry: NI becomes negative for the (now wrong) diagonal pairing
---
const M = { wb: [[12.8, -18.9], [6.6, -19.4]], shell: [[4.05, 1.77, 5.88], [5.39, 5.72, 6.90], [4.38, 4.42, 7.20]], col: [[1, 0.9], [0.9, 0.85]] }[input];
const L = SIM.rga(M);
table(L.map((r, i) => ['CV' + (i + 1), ...r.map(v => v.toFixed(3))]), ['', ...M[0].map((_, j) => 'MV' + (j + 1))]);
print(`Niederlinski index (diagonal): ${SIM.niederlinski(M).toFixed(3)}   condition number: ${SIM.condNumber2(M).toFixed(1)}`);
```

## Benefits by the same-limit rule

If a CV runs against a limit with standard deviation σ and keeps k·σ away from it (k ≈ 2 for about 2 % violations), cutting σ lets the average move closer by `k·(σ_before − σ_after)` at the same risk. The tool values that shift in $/h, annualises it with on-stream hours and the APC service factor, gives payback against the project cost, and draws the before and after distributions against the limit.
