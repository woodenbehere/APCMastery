---
title: The MPC Studio run loop
summary: The live session — plant, MPC, PI benchmark and history — and one execution step in MPC, PI or Manual mode.
---
MPC Studio runs live: a timer calls [[mpcStep]] a few times every quarter second. This file holds the session and the step. [[mpc-studio]] describes using it.

@@ ^
The live session: the plant definition (whose CV and MV settings the tables edit directly), mismatch, mode, running flag, speed, execution count, current MV and DV deviations, history (up to 400 executions), the last result and pending manual moves.

@@ mpcNew
**A fresh session** for a plant: a deep copy of the plant definition, so edits don't change the original (on Reset the edited one is kept with `keepCfg`). Mismatch, mode and speed carry over when the plant is the same. It creates the plant (with mismatch), the MPC with its horizons, and the PI benchmark.

@@ mpcCfg
Turns the tables' **absolute** values into the **deviation** values the MPC works in: SP, low and high minus the CV's nominal value, and MV limits and IRV minus the MV's nominal value. Weights and move suppression are kept positive, and an empty IRV box means none.

@@ mpcStep
**One execution:**
1. Measure the CVs (with noise).
2. **MPC mode**: the MPC computes and returns the move. **PI mode**: [[MultiPI]] computes the move. **Manual mode**: the pending manual moves are used (clipped to the MV limits). In PI and Manual the MPC still runs, given the applied move, so its prediction keeps tracking (see [[0180-mpc-controller.js]]).
3. Apply the move to the MVs and advance the plant one sample.
4. Record the time, CVs, MVs, setpoints (none for zone CVs), limits and DVs in absolute units, keeping the last 400.
