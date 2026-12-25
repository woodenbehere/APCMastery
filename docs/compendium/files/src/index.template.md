---
title: The page template
summary: The page every screen is drawn into: head, header, the six-tab navigation and the empty main area.
---
The build ([[tools/build.mjs]]) fills `/*@@CSS@@*/` with the stylesheet and `/*@@JS@@*/` with the script to make `index.html`.

@@ ^
**The head**: the viewport (with `viewport-fit=cover`, so the page can use the iPhone's full screen; the header and bottom bar pad themselves with the safe-area insets), the title, a description, the theme colour, the manifest and icons for installing, and the iOS home-screen settings. The `claude:search` line describes the app for search.

@@ "<style>"
The stylesheet goes here, inlined, so the page is one file and loads in one request.

@@ "<header class="top">"
**The header**: the icon, the app name and "52-week APC program", and the 📊 (Progress) and ⚙️ (Settings) buttons, wired in [[0900-start-up.js]].

@@ "<nav class="bottom">"
**The navigation**: six links to `#/home`, `#/plan`, `#/learn`, `#/lab`, `#/tools` and `#/library`. Each `data-r` lets [[route]] highlight the current tab. It's a bottom bar on phones and a left rail on wide screens.

@@ "<main id="view"></main>"
**The main area**, empty in the template. Every screen is drawn into it.

@@ "<script>"
The script goes here: the five modules in order.
