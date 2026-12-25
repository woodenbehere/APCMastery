---
title: Screens and routes
summary: How the part of the address after # picks a screen, every route in the app, and how screens clean up and redraw.
---
The app is a single page. The **hash** (the part after `#`) says which screen to draw, so links, the back button and bookmarks all work without a server. [[route]] reads it, splits it on `/` and calls the screen function with the remaining parts.

| Route | Screen |
|---|---|
| `#/home` | [[vHome]] |
| `#/plan`, `#/plan/2027-01-04` | [[vPlan]], with that day selected |
| `#/week/13` | [[vWeek]] |
| `#/learn`, `#/learn/topics`, `#/learn/topic/cascade`, `#/learn/cards/mpc` | [[vLearn]] → roadmap, [[vTopics]], [[vTopic]], [[vCards]] |
| `#/lab` | [[vLab]], the hub |
| `#/lab/loop/temp` | [[labLoop]] with a preset |
| `#/lab/arc/override` | [[labArc]] with a scenario |
| `#/lab/sysid` | [[labSysid]] |
| `#/lab/mpc/shell` | [[labMpc]] with a plant |
| `#/lab/lp/boilers` | [[labLP]] with a preset |
| `#/tools/rga` | [[vTools]] → one of five tools |
| `#/library`, `#/progress`, `#/settings` | [[vLibrary]], [[vProgress]], [[vSettings]] |

## Drawing a screen

Every screen follows the same pattern:

1. Work out what to show from `S` and the data.
2. Write the whole screen as one HTML string into `<main id="view">`.
3. Attach handlers to its buttons and inputs.
4. Draw its charts, and put that drawing code in `redraw` so a resize can repeat it.

Screens redraw themselves completely after most changes (ticking a task, grading a card). That is simple and fast enough here: the biggest screen is a few hundred elements.

## Clean-up

A screen that starts something running sets `cleanup`. MPC Studio's timer is the only one: leaving MPC Studio by any route stops it, and coming back resumes it if it was running.
