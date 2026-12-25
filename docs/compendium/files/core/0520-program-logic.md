---
title: Program logic
summary: Which week and day type a date falls on, the tasks for a day, links to labs, streaks and overall progress.
---
The rules of the 52-week program, separate from any screen. [[curriculum-calendar]] explains them with a live example, and [[streaks-and-progress]] covers streaks and completion.

@@ ^
**A date to its place in the program.** `idx` is the number of days since the start date. Outside 0–363 the date isn't in the program (null). Otherwise the week is `WEEKS[floor(idx/7)]`, the day type is `DAY_TYPES[idx mod 7]`, and the phase is the one whose week range contains the week. The day type follows the program day, not the weekday, so a program started on a Thursday has its Learn days on Thursdays.

@@ weekStartKey
The date week *n* starts: start + 7(n − 1) days.

@@ curWeek
Today's week number, 0 before the program starts, or 53 after it ends.

@@ weekDaysDone
How many of week *n*'s seven days are marked done.

@@ weekComplete
A week counts as complete when **six of its seven days** are done (the Rest day is optional) or when it was marked complete by hand on the week plan.

@@ labHref
A lab id from the curriculum (`'loop:temp'`, `'arc:cascade'`, `'mpc:shell'`, `'tool:rga'`, `'sysid'`, `'lp'`) to the screen's hash route.

@@ labName
The same id to a screen name for buttons.

@@ resById
Finds a resource by id.

@@ tasks
**The checklist for a day**, built from the week's data according to the day type:

| Day | Tasks |
|---|---|
| Learn | study the topic guide (link), then the three objectives |
| Read & Derive | each of the week's resources (outside links), then derive the key equations |
| Lab | the week's lab exercise (link to the simulator), then record three observations |
| Apply to Plant | the plant task, then pull a historian trend |
| Review | flashcards for the week's domain, a journal prompt, re-rate the domain |
| Build | the deliverable, then save it to the portfolio |
| Rest & Watch | a YouTube search on the topic, then rest |

Ticking every task marks the day done (Home and Calendar both do this).

@@ streak
**The day streak.** It walks back from today, counting done days. It stops at the first missed day, except that today (not finished yet) and undone **Rest** days don't break the streak. Taking the rest day off keeps the streak alive.

@@ totalDone
The number of days marked done.

@@ totalMins
Total minutes logged. A day marked done without minutes gets the default minutes per day.

@@ progressPct
Program progress: completed weeks out of 52, as a percentage.
