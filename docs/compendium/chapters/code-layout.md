---
title: How the code is laid out
summary: Five modules with their own scopes, numbered feature files, and how the build turns them back into one page.
---
The app was first written as five script files and a stylesheet. For reading in VS Code it was restructured into **63 small files** under `src/`, without changing what the browser runs. The minified build is identical, character for character, to the minified original (see [[build-and-tools]]).

## Five modules

| Module | Folders | Files | Exports |
|---|---|---|---|
| **sim**: simulation engines | [[sim]] | 0100–0190 | `window.SIM` |
| **data**: curriculum and library | [[data]] | 0200–0240 | `window.APCDATA` |
| **kb**: topic guides and diagrams | [[kb]] | 0300–0360 | `window.APCART` |
| **charts**: canvas charts | [[charts]] | 0400–0430 | `window.CH` |
| **app**: everything on screen | [[core]], [[home]], [[plan]], [[learn]], [[labs]], [[toolbox]], [[library]], [[progress]], [[settings]], [[start]] | 0500–0900 | — |

Each module keeps its own **private scope**. The build wraps each module's files in

```js
(function (root) {
  'use strict';
  // …every file of the module, in number order…
})(typeof window !== 'undefined' ? window : globalThis);
```

which is exactly how the original files were written (the wrappers are kept in `tools/modules.json`). Inside a module, a name declared at the top of any file is visible in every other file of that module. **Between modules nothing is shared except what is put on `window`.** The app module reaches the simulators as `SIM.runLoop(…)` and the charts as `CH.line(…)`. The linter enforces this: using an app name inside sim is an error.

Why keep five scopes instead of one? Because the modules really are separate. Both the data module and the kb module have a value called `D`, and the sim module's names (`Lag`, `PID`, `MPC`…) have no business being visible to the screens. Keeping the original wrappers also made the restructure provably safe.

## Numbered files

Files are named `NNNN-what-it-does.js` and run in number order. Numbers go up in tens with gaps, so a new file can slot in. Each module owns a range (sim 0100–0199, data 0200–0299, kb 0300–0399, charts 0400–0499, app 0500–0999), and a module's files must form one unbroken run.

Order matters only for code that **runs at once**: a function can call a function from a later file, but a value used during start-up must be defined earlier. That's why [[0900-start-up.js]] is last.

## The rest of the project

| Path | What it is |
|---|---|
| `src/index.template.html` | the page: header, navigation, `<main id="view">` |
| `src/css/NNNN-*.css` | the stylesheet in eight parts ([[css]]) |
| `index.html` | **built**, never edited by hand |
| `sw.js` | the service worker; `VERSION` is the app's version |
| `tools/` | build, version, code map, smoke test, this compendium's tools |
| `CODEMAP.md` | every file and name with links, generated |
| `compendium/`, `docs/compendium/` | this book: the viewer, and the explanations it's built from |
