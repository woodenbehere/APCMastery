---
title: The GitHub check
summary: What runs on every push to main.
---
@@ ^
On every push to `main`, in order: `index.html` is built from `src/` (`--check`); the compendium is up to date and no explanation is stale; lint; the smoke test at three widths in dark and light; every live example runs. The smoke screenshots are kept for 14 days as a download on the run's page.
