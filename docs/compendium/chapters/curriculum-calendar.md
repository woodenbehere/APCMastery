---
title: The curriculum calendar
summary: Twelve domains, four phases, 52 weeks and a seven-day rhythm, and how any calendar date turns into that day's tasks.
shots: 390-dark-17-calendar-used
---
The program is data ([[data]]) plus a few rules ([[0520-program-logic.js]]). Everything the Home screen, the calendar, the week plan and the .ics export show comes from them.

## The pieces

| Piece | Count | Where |
|---|---|---|
| **Domains**: the competencies of an APC engineer, each with a colour | 12 | [[DOMAINS]] |
| **Phases**: Foundations (weeks 1–12), Regulatory & ARC (13–24), Multivariable & MPC (25–40), Optimisation & Mastery (41–52) | 4 | [[PHASES]] |
| **Weeks**: a title, a domain, a topic guide, three objectives, resources, a lab, a plant task, a deliverable | 52 | [[WEEKS]] |
| **Day types**: Learn, Read & Derive, Lab, Apply to Plant, Review, Build, Rest & Watch | 7 | [[DAY_TYPES]] |

## From a date to a day

[[dayInfo]] does it in three lines:

1. `idx` = days from the program start date to this date ([[daysBetween]], on **local** calendar days, safe across daylight-saving changes).
2. If `idx` is outside 0–363, the date isn't in the program.
3. Week = `WEEKS[⌊idx/7⌋]`; day type = `DAY_TYPES[idx mod 7]`; phase = the phase whose week range contains the week.

So the rhythm follows the **program day**, not the weekday. With a Monday start (the default, [[nextMonday]]), Monday is always Learn and Sunday Rest.

Then [[tasks]] turns the week and day type into a checklist: the topic guide on Learn day, each resource on Read & Derive day, the simulator exercise on Lab day, and so on. Ticking them all marks the day done.

```try
id: program-days
title: Which week and day type a date falls on
kind: rules
show: dayInfo
cut: S
inputs: Start Mon 4 Jan 2027 = '2027-01-04' | Start Thu 7 Jan 2027 = '2027-01-07'
ideas: Look at 2027-03-14 with both starts: the same date is a different day of the rhythm | Try a date before the start or 364 days after it: dayInfo returns null | Change `idx % 7` to `(idx + 3) % 7` and every day type shifts three places
---
S = { settings: { start: input } };
const dates = ['2027-01-04', '2027-01-07', '2027-01-10', '2027-02-01', '2027-03-14', '2027-03-15', '2027-06-30', '2027-12-31', '2028-01-02'];
table(dates.map(k => {
  const i = dayInfo(k);
  return i ? [k, i.idx, 'W' + i.week.n, i.type.icon + ' ' + i.type.name, i.phase.name, i.week.t] : [k, '—', '—', 'not in the program', '', ''];
}), ['Date', 'Day #', 'Week', 'Day type', 'Phase', 'Week title']);
```

## The calendar

!shot 390-dark-17-calendar-used | The month view with sample history: icons for day types, a bar in each week's domain colour, ✓ for done days

The month grid ([[vPlan]]) shows each program day's icon, a bar in its week's domain colour and a ✓ when done. Tapping a day shows its checklist, minutes and notes.

## Pausing and re-syncing

There is no pause button. Moving the start date in Settings re-maps the program onto new dates (a week of holiday: move it a week later). Days already marked done keep their calendar dates.

## Exporting

**Export .ics** ([[exportICS]]) writes all 364 sessions as calendar events at the chosen study time, with each day's checklist in the event's description.
