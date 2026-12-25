---
title: Welcome to the compendium
summary: What this book is, how it's organised, how to read a file page and a live example, and how to find things.
shots: 390-dark-15-home-used
---
This compendium is a companion to **APC Mastery**. It holds every line of the app's code and explains what it does and why: from the calendar that turns a date into the day's study tasks, to the PID loop simulator and its Nyquist robustness check, to the DMC-style MPC running live on the Wood–Berry column and the Shell fractionator.

It's built from the app's own source files each time the app is released, so the code you read here is the code that's running. When a file changes, any explanation written for the old version is flagged **needs review** until it has been re-read.

!shot 390-dark-15-home-used | The app five weeks into the program (sample history)

## How the book is organised

The book follows the app, not the folders on disk:

| Part | What's in it |
|---|---|
| 📖 **Start here** | What the app does, the five modules, the build and tools, and a short primer on the JavaScript it uses. |
| 🧱 **Foundations** | Saved progress, dates and the router, and the canvas chart library. |
| 📅 **The curriculum calendar** | The 52-week program, the seven-day rhythm, how a date becomes a day's tasks, streaks and the .ics export. |
| ⚙️ **How the simulators compute** | Discrete lags and deadtimes, and the PID controller every simulator uses. |
| 🎛️ **Loop Tuning (PID)** | The loop simulator, ten tuning rules and the robustness check. |
| 🧩 **Advanced regulatory control** | Cascade, feedforward, the Smith predictor, override, ratio and split range. |
| 🧠 **Identification, MPC and the LP** | System identification, the MPC controller and MPC Studio, and the steady-state LP. |
| 🧰 **Around the app** | Topic guides, flashcards, the engineering tools, library, progress and settings. |
| 🎨 **The look** | The control-room theme and every stylesheet. |

Each part opens with **concept chapters** that explain how an area works overall, followed by its **folders**. Every file has its own page.

## Reading a file

A file's page shows the code beside its explanation (on a phone, the explanation sits above the code). Each explanation block covers the lines from where it starts to where the next one begins; tap a block to jump to its lines. Names in the code are links: tap `dayInfo` anywhere to see where it's defined and who uses it. The ☰ button above the code lists the file's functions.

## Live examples

Several chapters have **live examples**: a piece of the app's real code in an editor, with its result underneath. Change a number and the result updates as you type.

- **The top part** is the app's own code, copied from its file on every release. **Below `Try it`** is a little code that uses it and shows the result: a chart, a table, a drawing or text. You can change either part.
- **Your edits are kept** on this device until you press **Reset**.
- **Mistakes are safe.** Each run happens in a sealed-off worker that can't touch the app or your saved progress, and is stopped after a few seconds.
- **Things to try** under each example suggests edits worth making.

Here is the first one: the first-order lag and the deadtime that every simulator in the app is built from. A unit step goes in at time zero, through a deadtime and a lag.

```try
id: first-lag
title: Your first edit: a step through a deadtime and a lag
kind: logic
show: Lag, Delay
inputs: τ 10 = 10 | τ 30 = 30 | τ 60 = 60
ideas: Make the deadtime 20 instead of 5 and watch the whole curve slide right | Use dt = 5 instead of 1: the curve gets coarser but every point is still exactly on the true curve (that's the exact discretisation) | Put two lags in series and see the S-shape of a second-order process
---
const dt = 1, theta = 5, tau = input;
const lag = new Lag(tau, dt), dead = new Delay(theta, dt);
const y = [], labels = [];
for (let k = 0; k <= 120; k++) { labels.push(k); y.push(+lag.step(dead.step(1)).toFixed(4)); }
chart({ title: `Unit step: deadtime ${theta}, time constant ${tau}`, series: [{ name: 'output', values: y }], labels, x: 'time', y: 'output' });
print(`τ samples after the step reaches the lag: ${y[theta + tau - 1].toFixed(3)}. A first-order response always covers 63.2 % of its change in one time constant.`);
```

## Finding things

- **Search** (⌕ at the top) finds files, functions, chapters and any word in the explanations or code.
- **The index** lists every function and value, A to Z, including the simulators' `SIM.…` functions and the chart functions.
- **What's explained so far** shows how much of each file has an explanation.
- **Optimizations & corrections** lists problems found while writing this book (some in the control theory text, some in the code), each with where to look and a suggested fix.
