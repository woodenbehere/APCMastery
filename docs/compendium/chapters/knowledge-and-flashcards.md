---
title: Topic guides and flashcards
summary: How the 44 topic guides and their SVG diagrams are written, and the Leitner spaced-repetition rules of the flashcards.
shots: 390-dark-4-topic
---
## Topic guides

The **kb** module ([[kb]]) holds 44 topic guides, one or more per curriculum week. Each is a call `art(id, title, domain, html)`. The HTML is written directly, with equations in monospace blocks, tables, callouts, and diagrams dropped in as `${D.cascade}`.

!shot 390-dark-4-topic | A topic guide with its diagram

The diagrams ([[0310-diagrams.js]]) are SVG built from six helpers ([[0300-diagram-helpers.js]]): boxes, arrows, lines, summing junctions and labels on a fixed `viewBox`. Their colours come from CSS classes, so they follow the theme. A few (the FOPDT response, the stiction signature, the MPC horizon) compute their curves instead of drawing them freehand.

The guides' control theory was checked while writing this book. Two statements were corrected in version 4: what Honeywell's Equation B puts on the PV, and the source of the "30 % of loops oscillate" figure (Ender and Bialkowski's 1993 audits, not Desborough & Miller).

## Flashcards

51 cards ([[CARDS]]) across the domains, reviewed with **Leitner boxes** ([[vCards]]):

| Grade | Box | Next review |
|---|---|---|
| Again | back to 0 | now |
| Hard | stays (at least 1) | after that box's interval |
| Got it | up one (max 6) | 1, 3, 7, 14, 30 or 60 days |

A card is due if it's new or its time has come. The screen shows a random due card, filtered by domain if chosen. The Review day of each week links to that week's domain.
