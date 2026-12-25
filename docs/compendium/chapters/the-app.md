---
title: What the app does
summary: A tour of APC Mastery from the user's side — the calendar, the labs, the tools and the library — and where each lives in the code.
shots: 390-dark-6-loop
---
APC Mastery is a self-study companion for an advanced process control engineer who wants to master every part of the craft. It combines a structured program with simulators where the theory can be tried.

## The six tabs

| Tab | What it does | Code |
|---|---|---|
| 🏠 **Home** | Today's tasks, this week, the streak, progress, the competency radar and the 52-week roadmap | [[home]] |
| 📅 **Plan** | The month calendar coloured by domain and day type, each day's checklist, notes and minutes, the .ics export, the week plan | [[plan]] |
| 📘 **Learn** | The curriculum by phase, 44 topic guides with diagrams, flashcards with spaced repetition | [[learn]], [[kb]] |
| 🧪 **Labs** | Loop Tuning, ARC Studio, System ID, MPC Studio and the LP Optimizer | [[labs]], [[sim]] |
| 🧰 **Tools** | Tuning calculator, step-test fitter, RGA, benefits estimator, converters | [[toolbox]] |
| 📚 **Library** | 91 courses, books, papers, software, vendors, standards and communities | [[library]], [[data]] |

The 📊 and ⚙️ buttons in the header open **Progress** (self-assessment, hours, journal, achievements, backup) and **Settings**.

## The simulators

!shot 390-dark-6-loop | The Loop Tuning Studio: process, controller, tuning rules, trends and robustness

| Lab | What you do | Engine | Chapter |
|---|---|---|---|
| Loop Tuning | Tune five realistic loops with ten rules; see IAE, overshoot, settling, Ms and the Nyquist plot | [[SIM.runLoop]], [[SIM.robustness]] | [[loop-tuning]] |
| ARC Studio | Compare six structures with and without the strategy | [[0150-arc-scenarios.js]] | [[arc-studio]] |
| System ID | Plant-test a hidden process and identify it two ways | [[0160-system-id.js]] | [[system-id]] |
| MPC Studio | Run a DMC-style MPC live on two benchmark plants; compare with decentralised PI | [[MPC]], [[Plant]] | [[mpc-controller]], [[mpc-studio]] |
| LP Optimizer | See the feasible region and the optimal vertex | [[SIM.lp2]] | [[lp-optimizer]] |

All of them run in the browser with no server and work offline.

## What it keeps

Everything is saved on the phone in one entry of `localStorage` ([[saved-progress]]): days done, ticked tasks, notes, minutes, ratings, flashcard boxes, the journal, achievements and lab statistics. Nothing is sent anywhere. Progress → Backup exports it as a file.
