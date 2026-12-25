---
title: A JavaScript primer, from this app
summary: The handful of JavaScript patterns the app uses, each shown with a line from its own code.
---
The app is plain JavaScript in the browser, with no framework. These patterns cover almost everything in it.

**Arrow functions and defaults.** `const num = (v, d = 0) => { … }` ([[num]]) is a function with a default argument. A one-line arrow returns its expression: `const pad = n => String(n).padStart(2, '0')`.

**Template strings build the screens.** Every screen is written as HTML in back-quotes with `${…}` holes, then put on the page in one go:

```js
view.innerHTML = `<h2>Week ${n}: ${esc(w.t)}</h2>`;
```

Anything the user typed goes through [[esc]] first, so it can't turn into markup. After `innerHTML`, the screen finds its buttons and attaches handlers: `$('#run').onclick = () => run();`.

**`map`, `filter`, `join`.** Lists are turned into HTML with `map(…).join('')`: `DOMAINS.map(d => \`<option>${d.name}</option>\`).join('')`. `filter` picks items: `RES.filter(r => r.doms.includes(a.dom))`.

**Classes for the process blocks.** `class Lag { constructor(tau, dt) {…} step(u) {…} }` ([[Lag]]) keeps a block's state (its last output) with the code that advances it. `new Lag(60, 0.5)` makes one, and `lag.step(u)` moves it one sample.

**Closures keep screen state.** Inside [[labLoop]], `let last = null; function run() { … last = …; }` means `run` and `draw` share `last` without it being global.

**`??` and `?.`.** `c.spT ?? c.T * 0.05` uses the right side only if the left is `null` or `undefined`. A `0` setting is kept, which `||` would replace.

**Objects as maps.** `S.done['2027-01-04'] = true` stores by date. `Object.assign(defaults(), saved)` lays saved data over defaults ([[0510-saved-state.js]]).

**The module wrapper.** `(function (root) { 'use strict'; … })(window)` runs a block of code once with its own private names. Only what it assigns to `root` (that is, `window`) is visible outside. See [[code-layout]].
