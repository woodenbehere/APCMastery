---
title: Flashcards
summary: Spaced repetition with Leitner boxes, a domain filter and a chart of how many cards sit in each box.
shots: 390-dark-5-cards
---
@@ ^
**Spaced repetition (Leitner boxes).** Each card has a box 0–6 and a due time. A card is **due** if it has never been seen or its due time has passed. A random due card is shown; if none is due, a random card from the pool.

@@ vCards / if (card) {
**Grading.** Tap the card to flip it. **Got it** moves the card up one box, **Hard** keeps it where it is (at least box 1), and **Again** sends it back to box 0. The next due time is now plus the box's interval: 0, 1, 3, 7, 14, 30 or 60 days. Each grade counts towards the Card Shark achievement.

@@ vCards / redraw = () => {
**The boxes chart**: how many of the current pool's cards sit in each box, from red (again) to cyan (60 days).
