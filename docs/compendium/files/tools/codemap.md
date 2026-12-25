---
title: The code map
summary: Writes CODEMAP.md (every file, its title and every name with links) and the per-module list of names the linter uses.
---
@@ ^
Run after adding, moving or renaming files or functions.

@@ "const title = src =>"
A file's title is the first line of its opening comment. That's why every file starts with a `/* title */` line.

@@ "for (const f of jsFiles()) {"
**Collecting names**: every top-level function, class, `const`/`let` (including destructured names) in every file, recorded with its module. It also records the sim and chart modules' exported functions (`SIM.runLoop`, `SIM.arc.cascade`, `C.line`), so the map shows where each simulator function lives.

@@ "const byFolder = new Map();"
**CODEMAP.md**: how the code is laid out (with the five modules from `modules.json`), a table per folder with each file's lines and title, the style files, and every name A to Z with its kind, module and a link to its line.

@@ "const out = {};"
**tools/globals.json**: the names declared in each module, as `{ sim: [...], data: [...], … }`. [[eslint.config.mjs]] gives each module only its own names, which is how the linter catches a screen using a sim-internal name.
