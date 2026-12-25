---
title: Progress and mastery
summary: Counters, the competency self-assessment, hours by domain, the journal, achievements and backup.
shots: 390-dark-13-progress
---
@@ ^
**Hours by domain**: each logged day's minutes are credited to that day's week's domain.

@@ vProgress / view.innerHTML =
**The page**: program %, streak, hours and an approximate count of lab sessions; the radar beside 1–5 sliders and a target (3, 4 or 5) for each domain; hours by domain; the journal; every achievement (locked ones greyed, earned ones with their date); and backup.

@@ vProgress / $('#ja').onclick
**Journal**: entries are dated today and listed newest first (up to 30 shown), and each can be deleted after a confirmation.

@@ vProgress / $('#bx').onclick
**Backup**: Export writes the whole saved state as a dated JSON file. Import reads one, checks it looks like a backup (an object with `settings`), and asks for confirmation, showing how many study days and journal entries the backup holds, before it **replaces** the current progress. Missing fields are filled with defaults, then [[migrate]] upgrades anything from an older version. Cancelling clears the file picker so the same file can be chosen again.

@@ vProgress / redraw = () => {
The radar and the hours chart.
