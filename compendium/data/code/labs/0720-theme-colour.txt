/* getVar: reads a theme colour (CSS custom property) for the charts */
const getVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ----- ARC lab ----- */
