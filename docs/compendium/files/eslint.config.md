---
title: The linter settings
summary: One rule set per module, each knowing only its own names, so cross-module mistakes are caught.
---
@@ ^
**One configuration per module** from [[tools/modules.json]]. Each module's files see the browser's globals, `root`, `module`, the exported `SIM` and `CH`, and **only the names declared in that module** ([[tools/codemap.mjs]] writes them to `tools/globals.json`). A screen that used `Lag` directly, or a sim file that used `S`, would fail with "not defined", just as it would fail in the browser. The rules are the template's: undefined names, duplicate keys and cases, self-assignment and the like. No style rules, since Prettier handles formatting.
