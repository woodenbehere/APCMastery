---
title: The service worker
summary: Keeps the app working offline, caches the page and icons, and picks up new versions.
---
@@ ^
**The version.** `VERSION = "apcmastery-vN"` is the only place the app's version is written: the build copies N into the footer and About text, and [[tools/version.mjs]] bumps it. The cache is named after it, so each release gets a fresh cache.

**What it caches at install:** the page, the manifest and the icons. Everything else in the app is inside `index.html`.

@@ "self.addEventListener('install',"
**Install** caches those files and takes over at once (`skipWaiting`).

@@ "self.addEventListener('activate',"
**Activate** deletes every other cache and takes control of open pages. Every other cache includes the Code Compendium's own cache, which shares the site. After each app update the compendium has to re-cache itself the next time it's opened online (see the review list).

@@ "self.addEventListener('fetch',"
**Fetch**: requests to other sites and non-GET requests are left alone, and so is anything under `compendium/`, which has its own service worker. For the app's own files it is **cache first, then refresh**: the cached copy is answered at once and, if online, the fresh copy is fetched and stored for next time. A new release is therefore seen on the *second* opening after it's published. Offline, the cached copy is always there.
