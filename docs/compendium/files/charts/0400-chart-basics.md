---
title: Chart basics
summary: Theme colours from CSS, canvas sizing for sharp lines on any screen, nice axis ticks and compact number formatting.
---
The **charts** module is a small canvas chart library written for this app, so it works offline with no outside library. This file holds the helpers every chart uses. [[charts]] explains how the library fits together.

@@ ^
The module's object of chart functions, exported as `window.CH`.

@@ css
Reads a theme colour (a CSS custom property such as `--muted`) at draw time, with a fallback. Charts then follow the dark or light theme. A chart already on screen keeps its old colours until it is redrawn.

@@ prep
**Sharp canvases.** It sets the canvas's real pixel size to its CSS width × `devicePixelRatio` (3 on many phones), then scales the drawing context back, so all drawing code works in CSS pixels but lines and text are crisp. It also sets the canvas's height and clears it. Every chart starts with this.

@@ nice
**Nice axis ticks.** It picks a step of 1, 2, 2.5, 5 or 10 times a power of ten that gives about `n` ticks over the range, and rounds the ends out to whole steps. This is the classic "nice numbers" approach, so the axes read 0, 25, 50 rather than 0, 23.7, 47.4.

@@ fmt
Formats a tick or value compactly: scientific above 10,000, no decimals from 100, one from 10, up to two below that (dropping trailing zeros), and two significant figures below 1.

@@ "C.fmt = fmt;"
Exported, in case a screen wants the same formatting.
