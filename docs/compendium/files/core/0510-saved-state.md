---
title: Saved progress
summary: The shape of everything the app saves, how it's loaded safely, saving, and the theme.
---
All progress lives in one object, `S`, saved as JSON in `localStorage` under one key. [[saved-progress]] describes each field and what reads it.

@@ ^
The storage key, `apc-mastery.v1`. The `.v1` leaves room for a future format change with a migration.

@@ defaults
A fresh state. `settings` holds the name (default "JD"), the program start date ([[nextMonday]]), minutes per day, the study time for the .ics export, and the theme. Then come per-day maps keyed by date (`done`, `checks`, `notes`, `mins`), the self-ratings `skills` and `target`, library marks, flashcard boxes, the journal, earned achievements, manually completed weeks, and lab statistics for the achievements.

@@ S
The live state, used by every screen.

@@ "try {"
**Loading.** The saved JSON is laid over the defaults, so a field added in a later version gets its default instead of being missing. `stats` and `settings` are merged one level deeper for the same reason. Unreadable storage (private browsing, corrupt JSON) falls back to a fresh state instead of a blank screen.

@@ save
Writes the state back (ignoring storage errors) and checks for newly earned achievements ([[checkAch]]). Every change in the app calls it.

@@ applyTheme
Adds or removes the `light` class on the page root. The two palettes live in [[src/css/0010-theme-and-colours.css]]. The theme is only ever chosen in Settings; the phone's own light/dark setting isn't consulted (review list).

@@ "applyTheme();"
Applied at once, before the first screen is drawn, so there is no flash of the wrong theme.
