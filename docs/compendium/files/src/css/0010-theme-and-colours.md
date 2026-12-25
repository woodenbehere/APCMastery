---
title: Theme and colours
summary: The dark control-room palette, the light palette, and the page basics.
---
@@ ^
**The dark theme** (the default): navy backgrounds `--bg #0b1120`, `--panel #111a2e` and `--panel2 #16213a`, grid and line colours, light slate text `--text` and `--muted`, the cyan accent `--accent` and violet `--accent2`, the states `--good`, `--warn` and `--bad`, and the signal colours `--pv` (cyan), `--sp` (amber) and `--op` (violet). Plus the corner radius and the monospace font stack used for numbers and equations. `color-scheme: dark` makes form controls and scrollbars dark too.

@@ ":root.light {"
**The light theme**, used when [[applyTheme]] adds the `light` class: a grey-blue page, white panels, dark text, and deeper versions of the accent and signal colours so they stay readable on white.

@@ "* {"
Border-box sizing everywhere, so padding never makes a box wider than intended.

@@ "body {"
The page: theme background and text, the system font at 15 px, and no grey flash when tapping on a phone.

@@ "a {"
Links in the accent colour.
