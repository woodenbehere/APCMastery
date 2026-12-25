---
title: Bumping the version
summary: Raises VERSION in sw.js by one (or to a given number) and rebuilds.
---
@@ ^
`node tools/version.mjs` (next version) or `node tools/version.mjs 7` (a given one, which must be higher). It rewrites `apcmastery-vN` in sw.js and runs the build, so the footer and the service-worker cache change together and can never disagree.
