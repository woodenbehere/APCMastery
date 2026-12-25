---
title: Topic guides: foundations
summary: Hierarchy and value, dynamics, modelling, measurements, valves, the PID algorithm, tuning, robustness, level control and CPM.
---
Each `art(id, title, domain, html)` call adds one topic guide. The HTML is written directly in a template string, with diagrams from [[0310-diagrams.js]] inserted by `${D.…}`. [[vTopic]] shows a guide, and every curriculum week points at one through its `a` field. The control theory in every guide was checked while writing this book; problems found are on the review list.

@@ ^
The store of guides by id, exported as `window.APCART.A`.

@@ art
Adds a guide: `A[id] = { id, title, dom, body }`.

@@ "  'hier',"
**The control hierarchy & where APC pays.** The layers, the same-limit rule (move the average by about k·Δσ, with k ≈ 2 for a 2-sigma limit), a table of typical benefits (throughput 2–6 %, yield 0.5–3 %, energy 2–5 %) and the rule that a healthy base layer comes first.

@@ "  'fopdt',"
**FOPDT models.** The model, the meaning of K, θ and τ, the two-point (Smith 28.3 %/63.2 %) fit, the half rule and θ/τ as a measure of difficulty.

@@ "  'dyn2',"
**Integrating, inverse-response and higher-order dynamics.** Integrating processes and arrest-time Lambda tuning, treating τ ≫ θ as near-integrating with K′ = K/τ, inverse response from a right-half-plane zero, and higher-order reduction.

@@ "  'model',"
**First-principles modelling.** Mass, component and energy balances, the heated tank (τ = V/F, K = 1/(ρFcp) for heat input), the linearisation workflow and a short SciPy example.

@@ "  'meas',"
**Measurements, noise and filtering.** A table of measurement types and their dynamics, and why a PV filter acts like extra deadtime.

@@ "  'valve',"
**Valves and stiction.** Deadband, stiction (S and J), resolution, installed characteristics, and a diagnosis procedure. It opens with the audit figures: about 30 % of loops oscillating (Ender 1993, Bialkowski 1993), with valves a leading cause, and Desborough & Miller's 2002 survey of 26,000 controllers, which found only about a third performing acceptably. The stiction section describes the same two-parameter model the Loop Tuning simulator uses.

@@ "  'pid',"
**The PID algorithm.** Ideal, series and parallel forms, a conversion table (PB, repeats/min, series → ideal, parallel → ideal), and practical features. It names the vendor forms correctly: Honeywell Equation C (Yokogawa I-PD) puts P and D on the PV, Equation B puts only D on the PV, and Equation A puts all three on the error.

@@ "  'tune',"
**Lambda, IMC and SIMC tuning.** A rule table matching [[0120-tuning-rules.js]], and how to choose λ or τc, including the cascade speed ratio.

@@ "  'robust',"
**Robustness and the classic rules.** Ms, gain margin and phase margin targets, deadtime's phase lag limiting bandwidth (ωc ≲ 1/θ), Ziegler–Nichols and Cohen–Coon compared with AMIGO, and ultimate gain from a relay test (Ku ≈ 4d/(πa)).

@@ "  'level',"
**Tight versus averaging level control**, with a sizing rule for the arrest time.

@@ "  'cpm',"
**Control performance monitoring.** A KPI table (time in mode, oscillation, saturation, Harris index, valve travel, service factor) and an audit workflow.
