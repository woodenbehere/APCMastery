---
title: Live examples
summary: Finds the app code each live example needs, so it can run on its own.
---
@@ ^
The opening comment describes a ` ```try ` block: an `id`, a `title`, a `kind` (art, rules or logic), `show` (the app's own code to put in the editor), `pull` (more of the app to load), `cut` (names the example sets up itself), `inputs` (buttons) and `ideas` (things to try), then the example's own code.

The app's code is never rewritten for an example. The editor shows the source text as it is, and what runs beside it is the rest of the app's declarations that the example needs, found by following names from one declaration to the next. Declarations that need the real page (like a button's handler) are each loaded inside `try`, so one that can't run is skipped instead of stopping the example.

@@ "function freeNames"
**`freeNames(node)`**: the names a piece of code reads from outside itself. The rest of the file builds the index of every declaration in the app (`indexGame`) and, for each example, collects what it needs (`buildTry`).

**Changed for APC Mastery:** classes (`class Lag`, `class MPC`…) used to be indexed but then emitted as `Lag = null`, because the template only copied *function* declarations whole. The sim module is built from classes, so `emit` now writes classes out as written too (`d.cls`). All five modules are indexed as one pool of names. That is fine for live examples, because the names the examples use don't collide. Two modules each have a `D`, and the first one found (data's) wins.
