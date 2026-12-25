---
title: Frequency response and robustness
summary: Sweeps the loop's frequency response to find Ms, the gain and phase margins and the Nyquist curve.
---
Computes the open-loop frequency response `L(jω) = C(jω)·G(jω)` of the Loop Tuning loop analytically, at 1,601 frequencies. From it, it finds the robustness measures shown in the Robustness panel. [[robustness]] explains them, with a live Nyquist example.

@@ ^
**The sweep.** The frequencies are spaced logarithmically from 10⁻³ to 10³ divided by `τ1 + τ2 + θ`, so the interesting range is covered whatever the process's time scale.

@@ "    const cRe = Kc,"
**The controller** `C(jω) = Kc·[1 + 1/(jωTi) + jωTd/(1 + jωαTd)]`, with the same α = 0.1 derivative filter as [[0110-pid-controller.js]]. Splitting it into real and imaginary parts gives a real part of `Kc + Kc·Td·ω·(αTdω)/(1+(αTdω)²)` and an imaginary part of `−Kc/(ωTi) + Kc·Td·ω/(1+(αTdω)²)`. In the simulator the derivative acts on the PV, but it is still in the feedback path, so it belongs in `L`.

**The process** is written as magnitude and phase separately: `|G| = K/√(1+(ωτ1)²)/√(1+(ωτ2)²)` and `∠G = −ωθ − atan(ωτ1) − atan(ωτ2)`. An integrator divides the magnitude by ω and subtracts 90°, and a PV filter adds one more lag. Adding phases analytically, instead of taking the angle of a complex number, means the phase never wraps at ±180°. The deadtime's `−ωθ` can go to −10,000° and the crossing tests below still work.

@@ "    const s = 1 / Math.hypot(1 + re, im);"
**Measures:**
- **Ms**, the peak of the sensitivity `|1/(1+L)|` over all frequencies. 1/Ms is how close the Nyquist curve comes to the critical point −1.
- **Gain margin**, `1/|L|` at the first frequency where the phase crosses −180°. It is Infinity if the phase never gets there.
- **Phase margin**, `180° + ∠L` where `|L|` first drops through 1. That frequency is the crossover ωc, and the panel shows `1/ωc` as a closed-loop time scale.
- Nyquist points are kept while `|L| < 30`, so the plot isn't dominated by the low-frequency tail that a PI's integral action sends to −j∞.

The sweep is continuous-time. It ignores the simulator's sampling and the rounding of deadtime to whole samples, which is a small effect at the sample times chosen.
