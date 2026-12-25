---
title: Tips, achievements and the export
summary: The tips of the day, the 18 achievements, and the line that hands the data module to the page.
---
@@ ^
Eighteen short practitioner tips. The Home screen picks one by `(day of month + month) mod 18`, so it changes daily and is the same all day.

@@ ACH
The **18 achievements**: an id, an icon, a name and what earns it. What earns each one is worked out from saved data in [[achState]]; this list only describes them.

| Group | Achievements |
|---|---|
| Study days | First Step, On a Roll (7-day streak), Unstoppable (30), Fifty Days, Long Haul (150) |
| Phases | Foundations, ARC Craftsman, MPC Practitioner, APC Master |
| Labs | Loop Tuner (10 runs), Robust by Design (Ms ≤ 1.4, overshoot ≤ 5 %), ARC Collector, Identifier (> 90 % fit), Predictive Mind (200 MPC executions), Vertex Hunter |
| Habits | Card Shark (50 reviews), Reflective Engineer (10 journal entries), Well Read (10 resources) |

The data list describes Identifier as "> 90 % fit", but its id is `sysid80`, a leftover from an earlier 80 % target. Harmless, but confusing when reading the code.

@@ D
The module's export object: everything the app needs, under one name.

@@ "if (typeof module !== 'undefined' && module.exports) module."
Sets `window.APCDATA` in the browser (or `module.exports` under Node). The app reads it in [[0500-helpers-and-dates.js]].
