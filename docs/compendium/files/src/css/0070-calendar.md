---
title: The calendar
summary: The seven-column month grid and its day cells.
---
@@ ^
**The month grid**: seven equal columns with small gaps, and weekday headings.

@@ ".cal .d {"
**A day cell**: at least 66 px tall, rounded, positioned so the icon, bar and tick can be placed inside it. Faded outside the month (`.out`), outlined for today, cyan-tinted when selected.

@@ ".cal .d .ic {"
The day type's icon at the top right, and the domain bar along the bottom edge.

@@ ".cal .d.done::after {"
**Done days** get a green ✓ drawn by CSS (`::after`), so no extra markup is needed.

@@ ".cal .d .wk {"
The "W*n* type" text, cut to two lines.

@@ "@media (max-width: 520px) {"
**On phones** the cells shrink to 52 px and the week text is hidden: icon, bar and tick are enough at that size.
