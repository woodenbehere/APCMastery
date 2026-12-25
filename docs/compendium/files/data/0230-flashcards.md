---
title: Flashcards
summary: Question-and-answer cards across the domains, for the Review day.
---
The flashcard deck used by [[vCards]].

@@ ^
Each card is written as `[id, domain, question, answer]` and turned into `{ id, d, q, a }`. The spaced-repetition progress in saved data is keyed by the id, so each card carries its own fixed id (`c0` to `c50`, the positions they had when ids were first saved). A new card goes at the end with the next unused id; reordering cards or editing a question never moves anyone's progress onto the wrong card. The split-range card now says a gap makes recovery sluggish, and that it hunts around the split only with stiction or backlash.

The answers were checked while writing this book. Examples: the 63.2 % / 86.5 % / 95 % / 98.2 % first-order milestones, the half rule, Lambda and SIMC formulas, PB = 100/Kc, the series-to-ideal conversion, the 2×2 RGA formula, the Niederlinski test, DMC's origin with Cutler & Ramaker at Shell, and the bias term's role. The test-duration and PRBS switch-time cards give common rules of thumb rather than exact laws.
