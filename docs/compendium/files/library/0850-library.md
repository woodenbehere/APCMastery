---
title: The resource library
summary: Search, type and domain filters, bookmarks and read marks for the 91 resources.
shots: 390-dark-12-library
---
@@ ^
The current search text and filters. They are kept while the app is open, so going back to the library keeps the search.

@@ vLibrary
**Filtering**: by type (chips with counts), by domain, "★ Bookmarked" or "Unread", and by search text matched against title, author and note. A progress bar shows how many resources are marked read.

@@ vLibrary / $('#lq').oninput
**Search as you type.** The list is redrawn on every keystroke, then the cursor is put back where it was in the search box, because redrawing replaces the box.

@@ vLibrary / $('#ld').onchange
The domain and bookmark filters, the type chips, and the ★ (bookmark) and ✓ (read) toggles. Both toggles are saved at once, and read marks count towards the Well Read achievement.
