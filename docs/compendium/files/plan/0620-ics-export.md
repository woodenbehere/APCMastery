---
title: Export to a calendar file
summary: Writes all 364 study sessions as an .ics file that any calendar app can import.
---
@@ ^
Builds an iCalendar file (RFC 5545) with one event per program day:
- **When**: the study time from Settings (default 06:00) for the minutes per day. Times are written as *floating* local times (no time zone), so they stay at 6 am wherever the phone is.
- **What**: "APC W*n* icon type: week title" as the summary, and the day's checklist as the description. Commas, semicolons, backslashes and newlines are escaped as the format requires.
- Each event has a stable `UID` (`apcm-<date>@pardenwebapps`), so importing again updates events rather than duplicating them in calendars that honour UIDs.

- **Folding**: RFC 5545 asks for lines longer than 75 bytes to be folded, by breaking them with CRLF and a space. `fold` walks each line a character at a time, counting UTF-8 bytes (`TextEncoder`), so a λ or a dash is never split in half. Continuation lines hold 74 bytes plus their leading space.

The file is offered as a download through a temporary link.
