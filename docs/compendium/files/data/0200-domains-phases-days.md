---
title: Domains, phases and the weekly rhythm
summary: Link helpers, the 12 competency domains, the four phases and the seven day types.
---
The **data** module holds the curriculum and library as plain JavaScript data. This first file has the three link helpers and the three small tables everything else refers to. [[curriculum-calendar]] shows how they fit together.

@@ ^
Builds a Google search link. Books and vendor pages are linked as searches rather than direct URLs, so the links keep working when a publisher moves a page.

@@ yt
A YouTube search link, used for the video resources and the Rest & Watch day ([[tasks]]).

@@ sch
A Google Scholar search link for papers. It finds the paper and its free copies without depending on a publisher's URL.

@@ DOMAINS
The **12 competency domains** of an APC engineer, each with an id, a full name, a short name for charts, and a colour. The id is what weeks, resources and flashcards refer to. The colour appears in the calendar bars, the roadmap chart, the radar and the hours-by-domain chart.

@@ PHASES
The **four phases** of the program, with their week ranges (1–12, 13–24, 25–40, 41–52), colours and one-line goals. The phase badge on each day and the bands of the roadmap chart ([[C.gantt]]) come from here.

@@ DAY_TYPES
The **seven-day rhythm**: Learn, Read & Derive, Lab, Apply to Plant, Review, Build, Rest & Watch, each with an icon and a description. Day *n* of the program has type `n mod 7` ([[dayInfo]]), so the rhythm follows the program start date, not the weekday.
