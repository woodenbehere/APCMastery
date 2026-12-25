---
title: Saved progress
summary: Everything the app saves, under one localStorage key, which screen writes each part and what reads it.
shots: 390-dark-16-progress-used
---
All progress is one JavaScript object, `S` ([[0510-saved-state.js]]), saved as JSON under the key `apc-mastery.v1`. It never leaves the phone.

| Field | Shape | Written by | Read by |
|---|---|---|---|
| `settings` | name, start, minutes, time, theme | [[vSettings]] | everything; the start date drives the whole program |
| `done` | `{ 'YYYY-MM-DD': true }` | Home, Calendar | streak, totals, week completion, calendar ticks |
| `checks` | `{ date: { taskIndex: true } }` | Home, Calendar | the checklists (all ticked = done) |
| `notes`, `mins` | `{ date: text }`, `{ date: minutes }` | Calendar | Calendar, hours by domain |
| `weekDone` | `{ weekNumber: true }` | Week plan | [[weekComplete]] |
| `skills`, `target` | `{ domainId: 1–5 }` | Progress | the radar |
| `bookmarks`, `read` | `{ resourceId: true }` | Library | Library, Well Read |
| `cards`, `cardReviews` | `{ cardId: { box, due } }`, count | Flashcards | Flashcards, Card Shark |
| `journal` | `[{ d, t }]` | Progress | Progress, Reflective Engineer |
| `ach` | `{ achievementId: date earned }` | [[checkAch]] | Progress, Home |
| `stats` | lab counters | the labs | [[achState]] |

!shot 390-dark-16-progress-used | Progress with sample history: ratings and targets, hours by domain

**Loading** lays the saved JSON over [[defaults]], one level deep for `settings` and `stats`. A field added in a future version then gets its default instead of being missing, and a corrupt entry falls back to a fresh start.

**Saving** writes the whole object after every change ([[save]]) and checks achievements at the same time.

**Backup**: Progress → Export writes `S` as a file. Import asks first (showing what the backup holds), then replaces `S` with the file's contents, with defaults filled in and [[migrate]] run for backups from older versions.

**Things to know:**
- Flashcard progress is keyed by the card's position in the deck (`c0`, `c1`…), so cards must only ever be added at the end of [[CARDS]].
- Moving the start date in Settings re-maps the whole program onto new dates, but completed days stay on their calendar dates. Move it forward to pause.
