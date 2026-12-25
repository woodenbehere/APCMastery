---
title: Building this compendium
summary: Reads the code and the explanations and writes everything this book shows.
---
The tool that builds this book. Its opening comment explains its inputs, outputs and the explanation format in full.

@@ ^
**What it reads and writes, and how explanations work.** Each file's explanation is a Markdown file in `docs/compendium/files/`, split into blocks by `@@` anchors: `^` for the top, a name for where that function or value is defined, or text in quotes for the first line containing it. Each block explains the lines from its anchor to the next.

Every block remembers a **fingerprint** of its lines (in `review.json`), with the version number blanked out so a release alone doesn't make an explanation need review. When the code changes, the fingerprint no longer matches, and the block shows **needs review** until someone re-reads it and accepts it with `--accept`. That's how the book stays true to the code.

@@ "/* ---------- 1."
**1. The files.** What's particular to this app is in `docs/compendium/compendium.json`: its name, the pattern that finds its version in `sw.js`, the credits, and the project files to show beside the code (`src/css/*.css` lists every numbered stylesheet). Then the list of files: every script file, and each project file that exists, with its language and title.

@@ "/* ---------- 2."
**2. What each file defines and uses**: functions, values, and every name it uses that another file defines. That's how each file's page can say "uses …" and "used by …", and how names in the code become links.

@@ "/* ---------- 3."
**3. The explanations**: each anchor is found in its file, its block's fingerprint is checked, and the Markdown is turned into HTML. A name in double square brackets links to a function, file, chapter or folder. Live examples (` ```try ` blocks) are prepared by [[tools/tries.mjs]].

@@ "/* ---------- 4."
**4. Chapters, folders and screenshots**, and the **automatic findings**: very long functions, timers that run all the time, and functions nothing calls. They're listed in the appendix beside the ones found by hand (`issues.md`).

@@ "const parts = book.parts"
**The book**: the parts from `book.json`, each with its chapters and folders, and how much of each is explained; a page of data for every file; the search index; and the screenshots. Everything is written without timestamps, so the output only changes when the sources do, and `--check` can tell whether it's up to date. Last, the compendium's own page title, credits and manifest are written from `compendium.json`, and its service worker's `BUILD` is set from the version and the data, so readers get the new book.

**Changed for APC Mastery:** the sim and chart modules export their functions as members (`SIM.runLoop = function …`, `SIM.arc.cascade = …`, `C.line = …`). The build indexes these under their dotted names (`dotted()`), so the index, search and `[[SIM.runLoop]]` links reach them. The "functions nothing calls" finding counts a dotted export as used if its last part appears anywhere else in the app, because the screens call them as `SIM.runLoop(…)`, `CH.line(…)` or `SIM.arc[name]`.
