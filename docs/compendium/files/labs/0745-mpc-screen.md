---
title: The MPC Studio screen
summary: Mode buttons, Run/Step/Reset and speed, disturbance buttons, a chart per CV and MV, the CV and MV tables, horizons and mismatch, and the model matrix.
shots: 390-dark-9-mpc
---
@@ ^
**Rows of the tables**: for each CV its SP, low, high, zone tick-box and weight; for each MV its low, high, maximum move per execution, move suppression, IRV target and weight, and − / + buttons for manual moves.

@@ labMpc / view.innerHTML =
**The page**: the plant tabs; the mode buttons (MPC, Decentralised PI, Manual), Run/Pause, Step, Reset and speed; a row of buttons for each DV (+step, −step, 0), marked measured or unmeasured; the status line; one chart per CV and per MV; the tables; horizons and mismatch; and the model matrix with exercises.

@@ labMpc / $$('[data-cv]').forEach(
**Editing**: CV and MV fields write straight into the session's plant definition, so a setpoint change takes effect at the next execution (and the chart redraws at once when paused). Manual ± moves two maximum moves at a time and only acts in Manual mode. Switching to PI starts a fresh PI benchmark. DV buttons step the disturbance and show its new value.

@@ labMpc / $('#mP').onchange
Horizons apply at once. Noise applies at once. Speed sets how many executions run per tick.

@@ labMpc / const tick = () => {
**Running**: every 260 ms the timer runs `speed` executions and redraws. Pause stops the timer and saves (MPC executions count towards Predictive Mind).

@@ labMpc / $('#mreset').onclick
**Reset** reads the mismatch and noise, rebuilds the session with the edited tuning kept, restores the horizons and runs three executions so the charts have something to show.

@@ labMpc / cleanup = () => {
**Leaving the screen** stops the timer and saves. Opening it runs three executions if there's no history yet, and resumes if it was running.

@@ labMpc / const mm = $('#mmodel');
**The model matrix**: every CV/MV step response on one chart, labelled with its gain.
