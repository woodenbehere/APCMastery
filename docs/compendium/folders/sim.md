---
title: sim: the simulation engines
summary: PID, tuning rules, the loop simulator, robustness, the ARC scenarios, system ID, the MPC plants and controller, the PI benchmark, the LP and matrix tools.
---
The **sim** module: every calculation behind the labs, with nothing that touches the page. It is exported as `window.SIM`.

| File | Holds |
|---|---|
| [[sim/0100-utilities.js]] | random numbers, the Lag, Delay and LeadLag blocks |
| [[sim/0110-pid-controller.js]] | the PID |
| [[sim/0120-tuning-rules.js]] | ten tuning rules and the half rule |
| [[sim/0130-loop-lab.js]] | the Loop Tuning presets and simulation |
| [[sim/0140-robustness.js]] | Ms, gain and phase margins, Nyquist |
| [[sim/0150-arc-scenarios.js]] | the six ARC scenarios |
| [[sim/0160-system-id.js]] | test signals, ARX and output-error fits |
| [[sim/0170-mpc-plants.js]] | Wood–Berry, the Shell fractionator, the plant simulator |
| [[sim/0180-mpc-controller.js]] | the MPC |
| [[sim/0185-pi-benchmark.js]] | decentralised PI for comparison |
| [[sim/0190-lp-and-matrix-tools.js]] | the LP, inverse, determinant, RGA, condition number |

The chapters [[process-blocks]] and [[pid-controller]] explain the building blocks.
