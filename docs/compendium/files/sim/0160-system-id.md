---
title: The System ID engine
summary: A hidden random process, four test signals, a simulated plant test with noise, drift and upsets, and two ways to fit an FOPDT model.
---
Everything behind the System ID Workbench ([[labSysid]]): making a hidden process, designing a test signal, "running" the plant test, and fitting a model two ways. It also holds two general tools other parts use: [[SIM.solve]] (linear equations) and [[SIM.nelderMead]] (a derivative-free optimiser). [[system-id]] has the theory and a live example comparing the two fits.

@@ ^
The namespace.

@@ "SIM.sysid.hidden = function (seed) {"
**The hidden process** is drawn from the seed: a gain between 0.5 and 3 (negative a quarter of the time), a time constant of 20–120 samples, a deadtime of 2–40, and a second lag of up to 30 % of the first. The second lag means an FOPDT model is never quite the right structure, as on a real plant. The workbench compares estimates with the **half-rule** FOPDT equivalent (τ1 + τ2/2, θ + τ2/2).

@@ "SIM.sysid.signal = function (kind, n, o, seed) {"
**Test signals** of `n` samples, all starting at 5 % of the test:
- **step**: one step of the amplitude.
- **doublet**: +A, −A, 0, 0, repeating with period `Tsw`.
- **PRBS**: holds ±A for exactly `Tsw` samples, choosing the sign at random each time. This is a random binary signal with a fixed switch time, not a true maximum-length shift-register sequence.
- **GBN** (generalised binary noise, Tulleken/Zhu): flips sign with probability `1/Tsw` each sample, so the *average* switch time is `Tsw`. The long holds put more energy at low frequency, which helps the gain estimate.

@@ "SIM.sysid.simulate = function (proc, u, dt, o, seed) {"
**The plant test.** The input goes through the deadtime and both lags. The measured output adds:
- white measurement noise of σ `noise`
- a **random-walk drift** (each step adds `0.05·drift·N(0,1)`), the slow wander every real CV has
- **unmeasured upsets**: about once in 400 samples the upset jumps to a new random level within ±`dist`, seen through a 40-sample lag

It also returns the noise-free response `yt`, for the Reveal button.

@@ "SIM.solve = function (A, b) {"
Solves `A·x = b` by Gaussian elimination with partial pivoting (the largest pivot in each column is swapped up). A zero pivot is nudged to 10⁻¹⁴ rather than failing. That keeps the app running on singular input but gives meaningless numbers, which is acceptable for the small, well-posed systems used here (3×3 least squares, MPC Hessians of up to about 30×30). The input matrix is copied, not overwritten.

@@ "SIM.sysid.fitARX = function (u, y, dt, dmax) {"
**ARX(1,1,d) by least squares.** For every candidate deadtime `d` from 0 to `dmax`, it fits `y(k) = a·y(k−1) + b·u(k−1−d) + c` by the normal equations (3×3) and keeps the `d` with the smallest residual. The discrete model converts to FOPDT as `K = b/(1−a)`, `τ = −dt/ln a`, `θ = d·dt`.

ARX is fast and needs no starting guess, but its regressor `y(k−1)` is the *measured*, noisy output. Noise and drift in the regressor bias `a` towards zero, which shrinks τ and K. This is the classic equation-error bias, and the workbench explains it beside the results when ARX falls far behind.

@@ "SIM.fopdtSim = function (m, u, dt) {"
Simulates an FOPDT model (with an optional second lag) on an input sequence, relative to the input's first value. It is used by the output-error fit, the fit percentages, the step-response comparison and the Step-Test Fitter tool.

@@ "SIM.nelderMead = function (f, x0, steps, iters = 300) {"
The **Nelder–Mead simplex** method: minimises `f` without derivatives by reflecting, expanding, contracting and shrinking a simplex of n+1 points, using the standard coefficients 1, 2 and ½. It is a fixed number of iterations with no convergence test, and it returns the best point found.

@@ "SIM.sysid.fitOE = function (u, y, dt, init) {"
**Output-error FOPDT fit.** It searches K, τ and θ with Nelder–Mead (260 iterations), starting from the ARX estimate, to minimise the squared difference between the measured output and the *simulated* model output. A constant offset is removed analytically. The model is simulated from the input alone, never from measured outputs, so white noise doesn't bias it, and drift only adds scatter. The cost is piecewise constant in θ, because the deadtime is rounded to whole samples, which Nelder–Mead tolerates but doesn't love.

@@ "SIM.fitPct = function (y, yhat) {"
The **fit percentage** used by MATLAB's System Identification Toolbox: `100·(1 − ‖y − ŷ‖/‖y − mean(y)‖)`. 100 % is perfect, 0 % is no better than a flat line at the mean, and it can go negative.
