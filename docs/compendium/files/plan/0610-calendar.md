---
title: The study calendar
summary: A month grid coloured by domain and day type, the selected day's checklist, minutes and notes, and the weekly rhythm table.
shots: 390-dark-2-calendar
---
The Plan tab. [[curriculum-calendar]] explains the program behind it.

@@ ^
The month on display. It is kept between redraws so that ticking a box doesn't jump back to today's month.

@@ vPlan
**Which day and month.** The selected day comes from the route (`#/plan/2027-01-04`) or is today. The month follows the selected day unless the caller asks to keep the month being browsed (`keepMonth`).

@@ vPlan / const first = new Date(calMonth),
**The grid** is always six weeks of seven days (42 cells), starting on the Monday on or before the 1st, so the layout never jumps between months. Each cell shows the date, and for program days the day type's icon, "W*n* type" and a bar in the week's domain colour. Cells outside the month are faded, today is outlined, the selected day is highlighted and done days get a ✓.

@@ vPlan / const inf = dayInfo(sel);
**The selected day's card**: phase and domain, a link to the week plan, the checklist ([[tasks]]), minutes studied, Mark complete, and a notes box.

@@ vPlan / view.innerHTML =
**The page**: title with **Export .ics** ([[exportICS]]) and Week view, the month card with ‹ › Today and the legends for day types and domains, the selected day, and a table of the weekly rhythm.

@@ vPlan / $('#pm').onclick
**Month navigation** keeps the selected day. Today jumps back to the current month.

@@ vPlan / if (inf) {
**Saving**: ticking a task (all ticked = done), Mark complete, minutes (on change) and notes (saved as you type).

@@ vPlanKeep
Redraws the calendar keeping the browsed month, and quietly corrects the address (`history.replaceState`) without triggering a full route change.
