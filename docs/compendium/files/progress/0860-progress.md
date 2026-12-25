---
title: Progress and mastery
summary: Counters, the competency self-assessment, hours by domain, the journal, achievements and backup.
shots: 390-dark-13-progress
---
@@ ^
**Hours by domain**: each logged day's minutes are credited to that day's week's domain. (The `st` variable holding [[achState]] at the top is unused.)

@@ vProgress / view.innerHTML =
**The page**: program %, streak, hours and an approximate count of lab sessions; the radar beside 1–5 sliders and a target (3, 4 or 5) for each domain; hours by domain; the journal; every achievement (locked ones greyed, earned ones with their date); and backup.

@@ vProgress / $('#ja').onclick
**Journal**: entries are dated today and listed newest first (up to 30 shown), and each can be deleted after a confirmation.

@@ vProgress / $('#bx').onclick
**Backup**: Export writes the whole saved state as a dated JSON file. Import reads one and **replaces** the current progress, filling any missing fields with defaults. It asks no question first, unlike the journal delete (review list).

@@ vProgress / redraw = () => {
The radar and the hours chart.
