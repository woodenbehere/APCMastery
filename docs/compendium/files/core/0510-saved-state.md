---
title: Saved progress
summary: The shape of everything the app saves, how it's loaded safely, saving, and the theme.
---
All progress lives in one object, `S`, saved as JSON in `localStorage` under one key. [[saved-progress]] describes each field and what reads it.

@@ ^
The storage key, `apc-mastery.v1`. The `.v1` leaves room for a future format change with a migration.

@@ defaults
A fresh state. `settings` holds the name (default "JD"), the program start date ([[nextMonday]]), minutes per day, the study time for the .ics export, and the theme (`'system'` for new users, or `'dark'`/`'light'`). Then come per-day maps keyed by date (`done`, `checks`, `notes`, `mins`), the self-ratings `skills` and `target`, library marks, flashcard boxes, the journal, earned achievements, manually completed weeks, and lab statistics for the achievements.

@@ S
The live state, used by every screen.

@@ "try {"
**Loading.** The saved JSON is laid over the defaults, so a field added in a later version gets its default instead of being missing. `stats` and `settings` are merged one level deeper for the same reason. Loaded data then goes through [[migrate]]. Unreadable storage (private browsing, corrupt JSON) falls back to a fresh state instead of a blank screen.

@@ migrate
Upgrades older saved data in place. So far there is one change: the Identifier achievement was stored as `sysid80` before version 4, and is moved to `sysid90` (keeping its date). Restoring a backup ([[vProgress]]) runs it too, since a backup may come from an older version.

@@ save
Writes the state back (ignoring storage errors) and checks for newly earned achievements ([[checkAch]]). Every change in the app calls it.

@@ sysLight
The phone's own light/dark setting, as a media query (`prefers-color-scheme: light`). `null` in the rare browser without `matchMedia`, which then gets dark.

@@ applyTheme
Adds or removes the `light` class on the page root. The two palettes live in [[src/css/0010-theme-and-colours.css]]. The page is light when the theme is `'light'`, or when it is `'system'` and the phone is set to light.

@@ "applyTheme();"
Applied at once, before the first screen is drawn, so there is no flash of the wrong theme. Then a listener follows the phone: when it switches between light and dark (many phones do at sunset), the theme is applied again and the current screen's charts are redrawn, because canvas charts read the theme's colours only when they draw.
