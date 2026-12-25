---
title: The Loop Tuning Studio screen
summary: Process and controller inputs, ten tuning rules with one-tap apply, the PV/OP trends with a ghost of the previous run, metrics, robustness and the Nyquist plot.
shots: 390-dark-6-loop
---
The screen for [[SIM.runLoop]] and [[SIM.robustness]]. [[loop-tuning]] walks through using it.

@@ ^
`loopCfg` holds the current settings, kept while the app is open, so leaving and coming back doesn't lose them. `loopPrev` is the previous run, drawn as the grey "ghost".

@@ labLoop
**Choosing a preset.** Switching to a new preset loads its process and test, and starts the controller at the preset's **SIMC** tuning, so the first run already behaves well.

@@ labLoop / view.innerHTML =
**The page**: a tab per preset; the process inputs (type, K or K′, two lags, deadtime, simulated time, SP and load steps, noise, PV filter, stiction S and J, an open-loop test box); the controller inputs (Kc, Ti, Td, with the time unit shown); the tuning rules with the **λ factor** (× τ, or × 3θ for an integrating process; the tooltip says so); metric tiles; the PV/SP and OP charts; the Nyquist plot; the robustness panel; and "What to try".

@@ labLoop / const rules = () =>
**The rule list** is recomputed whenever the process or λ/τ changes. It shows the FOPDT approximation the rules are working from ([[SIM.approx]]) and every rule's Kc, Ti and Td. It starts on SIMC.

@@ labLoop / $('#apply').onclick
**Apply rule** copies the chosen rule's settings into Kc, Ti and Td and runs. **Clear ghost** forgets the previous run.

@@ labLoop / function run(noShift) {
**Run**: reads every input, keeps the last run as the ghost, simulates, and computes robustness. It counts the run for the Loop Tuner achievement, and sets the Robust by Design flag when a closed-loop run settles with Ms ≤ 1.4 and overshoot ≤ 5 %.

@@ labLoop / function draw() {
**Drawing**: metric tiles coloured green, amber or red (overshoot ≤ 5 % / ≤ 20 %, Ms ≤ 1.6 / ≤ 2), plus the total IAE of the ghost against now; the robustness tiles (Ms, gain margin ≥ 2, phase margin ≥ 45°, 1/ωc); the PV/SP chart with the ghost PV and a marker at the load step; the OP chart (with the valve position when stiction is on, and the ghost OP); and the Nyquist plot.

@@ labLoop / $('#run').onclick
**Run simulation** runs. The first run happens as soon as the screen opens, without a ghost.
