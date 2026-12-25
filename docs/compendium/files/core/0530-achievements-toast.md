---
title: Achievements and the toast
summary: Works out which achievements are earned, announces new ones, and shows short messages.
---
@@ ^
**Which achievements are earned**, all worked out from saved data on demand, so nothing can get out of step: totals and streaks from [[totalDone]] and [[streak]]; phases from [[weekComplete]] for every week in the phase's range; the lab achievements from `S.stats` (loop runs, the robust-tuning flag, the six ARC scenarios seen, the best System ID fit, MPC executions, LP solves, counted once per visit to the optimizer); and the habits from flashcard reviews, journal entries and resources marked read.

@@ achBusy
A guard so that saving during an achievement check can't start another check.

@@ checkAch
Finds achievements that are earned but not yet recorded, records them with today's date, saves directly (not via [[save]], which would call this again), and announces them in one toast. [[save]] runs it after every change, so achievements unlock the moment they are earned.

@@ toast
A small message at the bottom of the screen for 3.2 seconds ("✓ Day complete", "🏆 Achievement: …").
