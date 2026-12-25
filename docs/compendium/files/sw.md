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
**Activate** deletes the app's own older caches (names starting `apcmastery-`) and takes control of open pages. Other caches on the same site, such as the Code Compendium's, are left alone, so the compendium still works offline after an app update.

@@ "self.addEventListener('fetch',"
**Fetch**: requests to other sites and non-GET requests are left alone, and so is anything under `compendium/`, which has its own service worker. For the app's own files it is **cache first, then refresh**: the cached copy is answered at once and, if online, the fresh copy is fetched and stored for next time. A new release is therefore seen on the *second* opening after it's published. Offline, the cached copy is always there.
