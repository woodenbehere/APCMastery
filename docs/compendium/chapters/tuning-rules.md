---
title: The tuning rules
summary: Ten rules side by side, what each aims for, and a live table of their settings and robustness for any θ/τ.
---
All rules are in [[SIM.tuning]], working from an FOPDT model `K·e^(−θs)/(τs + 1)` or an integrating model `K′·e^(−θs)/s`.

## Two families

**Model-based (direct synthesis):** you choose the closed-loop speed.
- **Lambda / IMC-PI**: `Ti = τ` cancels the process lag, and `Kc = τ/(K(λ + θ))` sets a closed-loop time constant λ. Robust, no overshoot for setpoint changes, but slow load rejection on lag-dominant loops (Ti = τ is long).
- **SIMC** (Skogestad 2003): like Lambda with `τc = θ`, but `Ti = min(τ, 4(τc + θ))`. The cap on Ti speeds up load rejection when τ ≫ θ. It typically gives Ms ≈ 1.6–1.7 and GM ≈ 3.
- **IMC-PID** (Rivera, Morari & Skogestad 1986), from a first-order Padé approximation of the deadtime.
- **AMIGO** (Åström & Hägglund): fitted to a large test batch for Ms ≈ 1.4. Robust and fairly fast.

**Classic quarter-decay rules:** Ziegler–Nichols (reaction curve) and Cohen–Coon. Fast, but they were designed for quarter-amplitude decay, which means Ms well above 2 and big overshoot. They are worth knowing, not using.

**Integrating processes** get Lambda by arrest time, SIMC, a smoother SIMC (τc = 3θ) and Ziegler–Nichols for integrators.

## Settings and robustness for any process

The table runs every rule for a process with a given θ/τ and computes each one's maximum sensitivity, gain margin and phase margin with [[SIM.robustness]].

```try
id: rules-table
title: Every rule's settings and robustness
kind: rules
show: SIM.tuning
pull: SIM.robustness
inputs: Lag-dominant θ/τ 0.1 = 0.1 | Balanced θ/τ 0.5 = 0.5 | Deadtime-dominant θ/τ 2 = 2
ideas: Watch Ms for Ziegler–Nichols and Cohen–Coon climb past 2 on the lag-dominant process | Pass { lambdaFactor: 3 } as the second argument of SIM.tuning: Lambda gets slower and more robust | Change K to 4: every Kc halves and Ms doesn't change (robustness depends on the loop gain K·Kc)
---
const proc = { type: 'self', K: 2, tau: 100, theta: 100 * input };
const fopdt = { type: 'self', K: proc.K, tau1: proc.tau, tau2: 0, theta: proc.theta };
table(SIM.tuning(proc).map(r => {
  const rb = SIM.robustness(fopdt, r, 0);
  return [r.name, r.Kc.toFixed(3), r.Ti.toFixed(1), r.Td ? r.Td.toFixed(1) : '—', rb.Ms.toFixed(2), isFinite(rb.GM) ? rb.GM.toFixed(2) : '∞', rb.PM == null ? '—' : rb.PM.toFixed(0) + '°'];
}), ['Rule', 'Kc', 'Ti', 'Td', 'Ms', 'GM', 'PM']);
print('Ms ≤ 1.6 is robust; around 2 is the aggressive limit.');
```

## Choosing

| Situation | Good choice |
|---|---|
| Most loops, robustness first | Lambda with λ = 1–3τ, or AMIGO |
| Tight but safe | SIMC (τc = θ) |
| Lag-dominant loop with load disturbances | SIMC (its Ti cap), or treat it as near-integrating |
| Level, averaging | Lambda for integrating processes, with the arrest time from the allowed level swing |
| Cascade outer loop | 3–5× slower than the inner loop |

The formulas were checked against Skogestad (2003), Rivera et al. (1986) and Åström & Hägglund (2006). Two code points are on the review list: the IMC-PID filter can be as small as θ/4 (Rivera advises at least about 0.8θ), and the half rule assumes τ1 ≥ τ2 without checking.
