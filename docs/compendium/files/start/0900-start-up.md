---
title: Start-up
summary: Wires the header buttons, draws the first screen, checks achievements and registers the service worker.
---
The last file of the app module. It runs once everything above it has been defined.

@@ ^
The ⚙️ button opens Settings.

@@ "$('#prog').onclick = () => (location.hash = '#/progress');"
The 📊 button opens Progress.

@@ "route();"
Draws the screen for the current address ([[route]]).

@@ "checkAch();"
Catches achievements earned in a way that didn't go through [[save]], for example by restoring an old backup.

@@ "if ('serviceWorker' in navigator && location.protocol.starts"
Registers [[sw.js]] for offline use, but only over http(s). A file opened directly from the phone has no service worker. Failures are ignored, so the app still runs where service workers aren't allowed.
