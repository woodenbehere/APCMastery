---
title: Styles and the control-room theme
summary: The dark control-room palette and the light theme, the signal colours, the layout from a folded phone to a desktop, and the stylesheet parts.
shots: 390-light-15-home-used
---
The stylesheet is plain CSS in eight parts ([[css]]), joined in number order by the build.

## Two themes

The **dark control-room** theme: deep navy backgrounds (`--bg #0b1120`, panels `#111a2e`), light slate text and a cyan accent. **Light** is a soft grey-blue page with white panels. Both are sets of CSS custom properties: `:root` for dark and `:root.light` for light ([[src/css/0010-theme-and-colours.css]]). [[applyTheme]] adds the `light` class. A third choice, **Follow the phone** (the default for new users), takes light or dark from the phone's own setting, and follows it when it changes.

!shot 390-light-15-home-used | The light theme (Home with sample history)

## Signal colours

The same colours mean the same thing everywhere, as on a DCS trend:

| Signal | Colour |
|---|---|
| PV, measured CV | cyan `--pv` |
| SP | amber `--sp` |
| OP, MV | violet `--op` |
| Good, warning, bad | green, amber, red |
| Compared cases in ARC Studio | red (without), cyan or green (with) |

Each domain also has its own colour ([[DOMAINS]]), used in the calendar bars, roadmap, radar and hours chart.

## Layout

The layout uses auto-fit grids (`repeat(auto-fit, minmax(280px, 1fr))`), so cards fall into one column on a folded Samsung (344 px), one or two on an iPhone, and two to four when unfolded or on a desktop. Wide tables sit in horizontally scrolling wrappers. The six tabs form a **bottom bar** on phones and move to a **left rail** from 900 px ([[src/css/0020-header-and-navigation.css]]). The header and bottom bar respect the iPhone's safe areas.

The canvas charts aren't CSS-sized in height: each chart sets its own height and is redrawn on resize ([[charts]]).
