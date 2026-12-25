---
title: Header and navigation
summary: The sticky blurred header, the main area's width, and the six-tab bar that becomes a left rail on wide screens.
---
@@ ^
**The header** stays at the top (`sticky`), with a translucent navy background blurred behind it, and top padding for the iPhone's notch (`env(safe-area-inset-top)`). The light theme gives it a white background.

@@ ".logo {"
The icon, the title, the subtitle, and the ⚙️/📊 buttons (`.iconbtn`).

@@ "main {"
**The main area**: at most 1,100 px wide and centred. The large bottom padding keeps the last card clear of the bottom bar.

@@ "nav.bottom {"
**The bottom bar** on phones: fixed, six equal links with an emoji over a label, padded for the iPhone's home indicator. The current tab is cyan on a faint cyan background.

@@ "@media (min-width: 900px) {"
**From 900 px wide** (an unfolded Fold in landscape, a tablet, a desktop) the bar becomes an 84 px **left rail** under the header, and the main area moves right to make room.
