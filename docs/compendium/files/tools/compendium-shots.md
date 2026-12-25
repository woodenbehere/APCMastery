---
title: Screenshots into the compendium
summary: Copies the smoke test's screenshots into the book as small WebP images.
---
@@ ^
Takes the smoke test's screenshots (only the iPhone-width ones in light and dark, and the unfolded light ones), shrinks any wider than 960 pixels, and saves them as WebP, a fraction of the size of PNG. New screenshots get a caption made from their name; captions already written in `shots.json`, and which files each screenshot belongs beside, are kept.
