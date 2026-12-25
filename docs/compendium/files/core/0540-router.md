---
title: The router
summary: Reads the address's hash (#/plan/2027-01-04, #/lab/mpc/shell…) and draws the matching screen; handles clean-up and redraws on resize.
---
The app is one page. The part of the address after `#` decides which screen is shown, so the phone's back button, bookmarks and links between screens all work. [[screens-and-routes]] lists every route.

@@ ^
`<main id="view">`, the element every screen draws into.

@@ cleanup
Two hooks a screen can set. `cleanup` runs when you leave the screen (MPC Studio stops its timer there). `redraw` is called when the window is resized, because canvas charts are drawn at a fixed pixel width and need redrawing at the new size.

@@ "window.addEventListener('resize', () => {"
Redraws the current screen's charts 150 ms after resizing stops (debounced), for example when a Samsung Fold is opened or a phone is turned.

@@ route
**Draws the screen for the current hash.** It runs the old screen's clean-up, clears `redraw`, splits the hash into parts (`lab/mpc/shell` → `['lab','mpc','shell']`), highlights the matching navigation button, scrolls to the top, and calls the screen function with the remaining parts. An unknown route shows Home.

@@ "window.addEventListener('hashchange', route);"
Any change to the hash (tapping a link, the back button) redraws.
