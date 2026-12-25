---
title: The 52-week curriculum
summary: Every week's title, domain, topic guide, objectives, resources, lab exercise, plant task and deliverable.
---
The program itself: 52 entries, one per week, in the order they are studied. [[curriculum-calendar]] explains how a calendar date turns into a week and a day's tasks.

@@ ^
A tiny constructor, so each week is written as one compact call instead of a long object. Its fields:

| Field | Meaning | Used by |
|---|---|---|
| `n` | week number 1–52 | everything |
| `t` | title | calendar, week plan, roadmap |
| `d` | domain id ([[DOMAINS]]) | colours, hours by domain, flashcard link |
| `a` | topic guide id ([[A]] in the kb module) | the Learn day |
| `o` | three objectives | Learn day, week plan |
| `r` | resource ids ([[RES]]) | Read & Derive day |
| `lab` | `{ id, task }`: which simulator, what to do | Lab day ([[labHref]]) |
| `apply` | a task on the user's own plant | Apply to Plant day |
| `build` | the week's deliverable | Build day |
| `kw` | YouTube search words | Rest & Watch day |

@@ WEEKS
The 52 weeks, written for an experienced APC lead at an LNG operator: refining, ethylene and LNG deep dives, commercial platforms, benefits, sustainment and leadership sit alongside the theory.

| Weeks | Phase | Arc |
|---|---|---|
| 1–12 | Foundations | hierarchy and value, FOPDT and higher-order dynamics, modelling, measurements, valves, the PID algorithm, tuning, robustness, level control, a base-layer audit |
| 13–24 | Regulatory & ARC | cascade, feedforward and ratio, override, split range, deadtime compensation, nonlinearity, RGA, CPM, plantwide control, distillation, compressors, a fired-heater capstone |
| 25–40 | Multivariable & MPC | inferentials, MPC concepts and maths, the LP, three weeks of system ID, MPC tuning, design, commissioning, platforms, NMPC, refining units, a Shell-fractionator capstone |
| 41–52 | Optimisation & mastery | LNG, ethylene, utilities, RTO, benefits, sustainment, data and Python, safety and alarms, operators, leading a program, review, teaching |

Each week's lab points at a real screen of the app (`'loop:temp'`, `'arc:cascade'`, `'mpc:shell'`, `'tool:rga'`…), and every resource id must exist in [[RES]]. The links were checked when the curriculum was written.
