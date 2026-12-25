---
title: Shared utilities and the three process blocks
summary: Seeded random numbers, clamp, and the Lag, Delay and LeadLag blocks that every simulator is built from.
---
This file opens the **sim** module. Everything the other sim files share is here: a random-number generator that repeats exactly when given the same seed, Gaussian noise, `clamp`, and the three dynamic building blocks. A first-order lag, a pure deadtime and a lead-lag are enough to build every process in the app. They are chained the way a block diagram is drawn: the output of one `step()` is the input of the next. See [[process-blocks]] for the maths and a live example.

@@ ^
The module's one exported object. Every engine adds itself to it (`SIM.runLoop`, `SIM.MPC`, …), and the last file in the module hands it to the page as `window.SIM`.

@@ "SIM.rng = function (seed) {"
A **xorshift32** generator: three shifts and XORs on a 32-bit integer, divided by 2³² to give a number between 0 and 1. It is used instead of `Math.random` because the same seed gives the same sequence. The Loop Tuning noise and the hidden process in System ID can then be reproduced run after run, which matters when you compare two tunings: both see exactly the same noise.

@@ "SIM.gauss = function (r) {"
Turns two uniform numbers into one normally distributed number (mean 0, standard deviation 1) with the **Box–Muller** transform. Measurement noise of standard deviation σ is then `σ * SIM.gauss(r)`. The loop rejects `u = 0` because `log(0)` is infinite.

@@ clamp
Limits a value to the range lo to hi. It is used for controller outputs (0–100 %) and MV limits.

@@ "SIM.clamp = clamp;"
Exported so the app's screens can use the same clamp, for example the manual MV moves in [[mpcStep]].

@@ "class Lag {"
A **first-order lag** `1/(τs+1)`, discretised exactly for a zero-order-hold input: `y(k+1) = a·y(k) + (1−a)·u(k)` with `a = e^(−dt/τ)`. This is not an Euler approximation. The step response is exact at every sample, however large `dt` is compared with `τ`. With `τ` of zero, `a = 0` and the block passes its input straight through, which lets presets switch off a second lag with `tau2: 0`.

@@ "class Delay {"
A **pure deadtime** `e^(−θs)`, kept as a queue of `round(θ/dt)` past inputs. Each step pushes the new input and returns the oldest. The deadtime is rounded to whole samples, so a deadtime of 1.4 samples acts as 1. The simulators pick `dt` small compared with θ, so the rounding hardly matters, but it is why the MPC's step-response coefficients ([[SIM.stepCoeffs]]) use the same rounding, so model and plant agree exactly.

@@ "class LeadLag {"
A **lead-lag** `(T_lead·s + 1)/(T_lag·s + 1)`, built from the identity `(T_lead·s+1)/(T_lag·s+1) = r + (1−r)/(T_lag·s+1)` with `r = T_lead/T_lag`. The output is `r·u` plus `(1−r)` times a lag of `u`. The dynamic feedforward in [[SIM.arc.feedforward]] uses it with `T_lead = τp` and `T_lag = τd`, the textbook `−Gd/Gp` compensator.

@@ "SIM.Lag = Lag;"
The three blocks are exported so code outside the module could build its own processes. The app itself only uses them inside sim.

@@ "SIM.Delay = Delay;"
(See above.)

@@ "SIM.LeadLag = LeadLag;"
(See above.)
