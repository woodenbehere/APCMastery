---
title: Tuning rules
summary: Half-rule model reduction, and the Lambda, SIMC, IMC-PID, AMIGO, Ziegler–Nichols and Cohen–Coon formulas.
---
Ten PID tuning rules in one function, plus the model reduction that feeds them. Every rule takes a first-order-plus-deadtime (FOPDT) model `K·e^(−θs)/(τs+1)`, or an integrating-plus-deadtime model `K′·e^(−θs)/s`, and returns `Kc`, `Ti` and `Td` for the ISA ideal PID in [[0110-pid-controller.js]]. [[tuning-rules]] compares them, with a live table that includes each rule's robustness.

@@ ^
**Skogestad's half rule.** A second-order process `K·e^(−θs)/((τ1·s+1)(τ2·s+1))` is reduced to FOPDT by giving half of the smaller lag to the time constant and half to the deadtime: `τ = τ1 + τ2/2`, `θ = θ + τ2/2`. The rule assumes `τ1 ≥ τ2`; the function doesn't swap them if they are entered the other way round (see the review list).

@@ "SIM.approx = function (p) {"
Turns a Loop Tuning process into the model the rules need:
- **Integrating** processes keep `K′` and add both lags to the deadtime (`θ + τ1 + τ2`). Lags in series with an integrator act much like extra deadtime as far as tuning is concerned.
- **Self-regulating** processes go through the half rule.

@@ "SIM.tuning = function (m, opt = {}) {"
The gain sign is dropped (`K = |K|`): the loop simulator handles controller action separately. `tau` and `theta` are floored at 10⁻⁶ so that no formula divides by zero. `lambdaFactor` (λ/τ) comes from the screen.

@@ "if (m.type === 'int') {"
**Integrating processes** (`K′` in %/s per %):

| Rule | Kc | Ti |
|---|---|---|
| Lambda | (2λ+θ)/(K′(λ+θ)²) | 2λ+θ, with λ = max(3θ × factor, θ) as the arrest time |
| SIMC, τc = θ | 1/(K′(τc+θ)) | 4(τc+θ) |
| SIMC, τc = 3θ (smooth) | 1/(4K′θ) | 16θ |
| Ziegler–Nichols (reaction curve, slope K′) | 0.9/(K′θ) | 3.33θ |

For an integrating process the λ factor multiplies **3θ**, not τ, even though the screen labels it λ/τ (noted in the review list).

@@ "const lam = lf * tau;"
**Self-regulating processes:**

| Rule | Kc | Ti | Td |
|---|---|---|---|
| Lambda / IMC-PI | τ/(K(λ+θ)) | τ | 0 |
| SIMC (τc = θ) | τ/(K(τc+θ)) | min(τ, 4(τc+θ)) | 0 |
| IMC-PID (Rivera) | (τ+θ/2)/(K(λ′+θ/2)) | τ+θ/2 | τθ/(2τ+θ) |
| AMIGO PI | 0.15/K + (0.35 − θτ/(θ+τ)²)·τ/(Kθ) | 0.35θ + 13θτ²/(τ²+12θτ+7θ²) | 0 |
| AMIGO PID | (0.2 + 0.45τ/θ)/K | (0.4θ+0.8τ)θ/(θ+0.1τ) | 0.5θτ/(0.3θ+τ) |
| Ziegler–Nichols PI | 0.9τ/(Kθ) | 3.33θ | 0 |
| Ziegler–Nichols PID | 1.2τ/(Kθ) | 2θ | 0.5θ |
| Cohen–Coon PI | (τ/(Kθ))(0.9 + θ/12τ) | θ(30+3θ/τ)/(9+20θ/τ) | 0 |
| Cohen–Coon PID | (τ/(Kθ))(4/3 + θ/4τ) | θ(32+6θ/τ)/(13+8θ/τ) | 4θ/(11+2θ/τ) |

λ = λ/τ factor × τ. For IMC-PID the filter is `λ′ = max(λ/2, θ/4)`. That is the code's own choice: Rivera's paper recommends a filter of at least about 0.8θ for PID, so `θ/4` can give aggressive settings on deadtime-dominant loops (see the review list). The Ziegler–Nichols and Cohen–Coon rules aim for quarter-amplitude decay and are labelled "aggressive" for good reason: the Robustness panel shows Ms well above 2 for most processes.

The formulas were checked against Skogestad (2003), Åström & Hägglund (*Advanced PID Control*, 2006) and the standard textbook statements of the classic rules.
