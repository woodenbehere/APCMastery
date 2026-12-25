---
title: Shared data, helpers and dates
summary: What the app module takes from the other modules, the small DOM and number helpers, and local-date keys.
---
The first file of the **app** module, which holds every screen. It collects what the app needs from the other modules and defines helpers that nearly every screen uses. Dates are handled as **local** calendar days written `YYYY-MM-DD`. See [[curriculum-calendar]].

@@ ^
Unpacks the curriculum data from `window.APCDATA` ([[0240-tips-achievements.js|the data module]]) into local names.

@@ ARTS
The topic guides from the kb module (`window.APCART.A`).

@@ $
`$(selector)` and `$$(selector)`: one element, or all matching elements as a real array.

@@ esc
Escapes `& < > " '` before text is put into HTML. Everything the user types (notes, journal, names, search) goes through it, so typed text can't break the page or inject markup.

@@ dom
Looks up a domain by id, falling back to the first domain so a bad id can't crash a screen.

@@ num
Parses a number from an input, falling back to a default for empty or invalid input. Every numeric field on every screen is read this way.

@@ f2
Formats a number to `n` decimals, or shows "—" for missing or infinite values (a gain margin of Infinity, for example).

@@ pad
Two-digit zero padding for dates.

@@ keyOf
A Date to its **local** `YYYY-MM-DD` key. It deliberately avoids `toISOString()`, which gives the UTC date: in Louisiana after 6 pm (CST) that is already tomorrow.

@@ parseKey
A key back to a Date at **local** midnight. `new Date('2027-01-04')` would mean UTC midnight, which is the previous evening in the Americas, so it is built from its parts instead.

@@ addDays
Adds days through `setDate`, which stays on calendar days across daylight-saving changes.

@@ daysBetween
Whole days between two dates. Both are reduced to local midnight and the difference is *rounded*, so the 23- or 25-hour day at a daylight-saving change still counts as one.

@@ todayKey
Today's key.

@@ nextMonday
The default program start: today if it's a Monday, otherwise the coming Monday.

@@ MONTHS
Month names for the calendar header.

@@ fmtDate
A key as a readable date ("Mon, Jan 4, 2027") in the phone's own language and format.
