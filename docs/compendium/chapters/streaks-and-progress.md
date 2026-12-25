---
title: Streaks, completion and achievements
summary: How the streak forgives rest days, when a week counts as complete, and how achievements are worked out from saved data.
shots: 390-dark-15-home-used
---
## The streak

[[streak]] walks back from today, counting days marked done. It stops at the first missed day, with two exceptions:
- **today**, which isn't over yet, and
- **Rest & Watch** days that weren't done: resting doesn't break a streak.

```try
id: streak-rule
title: The day streak, with rest days forgiven
kind: rules
show: streak
cut: S
inputs: Program started 20 days ago = 20 | Started 9 days ago = 9
ideas: Mark yesterday done in `missed` (remove -1) and see the streak jump | Make rest days count: delete the rest-day test in streak and see the streak stop at the first rest day | Add -3 to `missed` to see a miss cut the streak short
---
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return keyOf(d); };
S = { settings: { start: day(-input) }, done: {} };
const missed = [-1, -8];                       // days not done (today is 0)
for (let n = -input; n < 0; n++) {
  const info = dayInfo(day(n));
  if (!missed.includes(n) && info && info.type.id !== 'rest') S.done[day(n)] = true;
}
table(Array.from({ length: input + 1 }, (_, i) => -input + i).map(n => {
  const info = dayInfo(day(n));
  return [day(n), n === 0 ? 'today' : n, info ? info.type.name : '', S.done[day(n)] ? '✓' : ''];
}), ['Date', 'Day', 'Type', 'Done']);
print('Streak: ' + streak() + ' days');
```

## Completing weeks and phases

A week is **complete** when six of its seven days are done (so the Rest day is optional), or when it was marked complete on the week plan ([[weekComplete]]). Program progress, the ring on Home, is complete weeks out of 52 ([[progressPct]]). A phase is complete when all its weeks are.

## Achievements

The 18 achievements ([[ACH]]) aren't stored as counters. [[achState]] works each one out from saved data every time anything is saved, and [[checkAch]] records new ones with the date and shows a toast. Because they are derived, they can't drift: restoring a backup gives exactly the achievements its data earns.

| Kind | Worked out from |
|---|---|
| Study days and streaks | `done`, [[streak]] |
| Phases | [[weekComplete]] for every week in the phase |
| Labs | `stats`: loop runs, a robust tuning (Ms ≤ 1.4, overshoot ≤ 5 %, settled), ARC scenarios seen, the best System ID fit, MPC executions, LP solves |
| Habits | flashcard reviews, journal entries, resources marked read |
