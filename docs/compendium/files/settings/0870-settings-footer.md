---
title: Settings and the footer
summary: Name, start date, minutes, study time, theme; install help; reset; the About text; and the Parden Web Apps footer.
shots: 390-dark-14-settings
---
@@ ^
**Settings**: the name used in the greeting, the program start date (moving it is how to pause or re-sync the plan), minutes per day, the study time for the .ics export, and the theme: **Follow the phone** (the default, light or dark with the phone's own setting), Control room (dark) or Light. Below are install instructions for iPhone, Android and desktop, a Reset button, and the About text, which names the two benchmark models and carries the version (`@@VERSION@@` becomes the number from sw.js at build time).

@@ vSettings / $('#ssave').onclick
**Save** applies the settings and the theme at once.

@@ vSettings / $('#srst').onclick
**Erase all progress**, after a confirmation, restores the defaults.

@@ footer
The **Parden Web Apps footer** on every screen: the app name and version, the email link and the Venmo donate link (@James-Parden).
