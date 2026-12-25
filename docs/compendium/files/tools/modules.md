---
title: The five modules
summary: Which folders belong to each module, and the opening and closing lines the build wraps around them.
---
@@ ^
One entry per module, in run order: sim, data, kb, charts, app. Each gives a **name**, a **description**, the **folders** whose files belong to it, and the exact **head** and **tail**: the original files' `(function (root) { 'use strict';` and `})(typeof window !== 'undefined' ? window : globalThis);` (the chart module's tail is `})(window);`, and the app module's head takes no argument). [[tools/build.mjs]] wraps each module's files in its head and tail, so every module keeps its own private scope. A new folder under `src/js` must be added to one module here, or the build stops.
