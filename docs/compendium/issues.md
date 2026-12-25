Found by hand while writing this book. The control theory in the topic guides, flashcards and simulators was checked carefully; most of it holds up, and what doesn't is listed here, along with code problems. Nothing has been fixed yet: each says where to look and what could be done.

## [medium] [Control theory] Honeywell "Equation B" is not proportional-on-PV
The PID topic guide ([[kb/0320-articles-foundations.js]], `'pid'`) says proportional-on-PV with integral-only on the setpoint is "common in Honeywell (Equation B/C)". In Honeywell's algorithms, Equation A acts on error for P, I and D. **B** acts on error for P and I, with derivative on PV. **C** has integral on error, with P and D on PV. Only C is "I-only on SP".

**Fix:** say "Honeywell Equation C" (and optionally describe B as derivative-on-PV).

## [medium] [Control theory] "30 % of loops oscillate" is attributed to the wrong paper
The valves guide ([[kb/0320-articles-foundations.js]], `'valve'`) credits Desborough & Miller with finding that about 30 % of loops oscillate. Their 2002 Honeywell study is about how few loops perform acceptably (roughly a third). The "30 % oscillate, often because of valves" figure is usually credited to Ender (1993) or Bialkowski (1993).

**Fix:** cite Ender/Bialkowski for the oscillation figure, or reword to the Desborough & Miller finding (only about a third of loops perform acceptably).

## [medium] [Simulator] The stiction model is not Choudhury's model
[[SIM.runLoop]] makes the valve jump to within `S − J` of the output and then stick again until the output moves another `J`, so it stick-slips continuously while the output ramps. Choudhury, Thornhill & Shah's data-driven model leaves the valve `(S − J)/2` behind after it slips and then lets it move smoothly while the output keeps moving in the same direction. The resource note in [[data/0220-resource-library.js]] calls it "the two-parameter stiction model used in this app". The signature (triangle OP, square PV, limit cycle) is right, but the amplitudes and the moving phase differ.

**Fix:** implement the published model (stuck/moving states, offset `(S − J)/2`), or describe the app's model as "a simplified stick-slip model in the spirit of Choudhury" in the note.

## [medium] [Simulator] The split-range gap doesn't show the cycling it promises
ARC Studio's split-range text ([[ARCS]]) says a gap at the split "causes cycling". With the scenario's loads (+6, −6, 0) the gap only gives a somewhat larger deviation and slower recovery (about 3.4 against 2.8 %). A sustained limit cycle needs a small persistent load inside the dead zone.

**Fix:** add a small steady load (e.g. +0.5) for the last part of the run so the controller has to hunt across the gap, or reword the text to "slower recovery".

## [medium] [Simulator] The LNG LP preset's note describes the wrong active constraint
[[LPP]]'s LNG note says warming the ambient moves the active constraint "from MR power to C3 power". With its gains the optimum moves from **feed-rate high + rundown temperature** (cool ambients) to **C3 power + rundown temperature** (from somewhere between 0 and +5 °C above design). MR compressor power is never active.

**Fix:** reword the note, or adjust the gains (e.g. a larger MR power sensitivity to feed) so MR power binds at cool ambients as described.

## [medium] [Data safety] Restoring a backup replaces everything without asking
Progress → Import ([[vProgress]]) overwrites all progress as soon as a file is chosen. Deleting a journal entry asks first; importing, which can lose far more, doesn't.

**Fix:** confirm before replacing ("Replace all current progress with this backup from <date>?"), and perhaps export the current state automatically first.

## [medium] [Offline] The app's service worker deletes the compendium's cache
On activation, [[sw.js]] deletes every cache whose name isn't the app's current one, which includes the Code Compendium's cache on the same site. After each app release, the compendium loses its offline copy until it's next opened online.

**Fix:** only delete caches that start with `apcmastery-` (`ks.filter(k => k.startsWith('apcmastery-') && k !== CACHE)`).

## [low] [Look] The app ignores the phone's light/dark setting
[[applyTheme]] only follows the Settings choice (dark by default). A phone in light mode still opens the dark theme.

**Fix:** add a "System" theme choice (and make it the default) using `matchMedia('(prefers-color-scheme: light)')`.

## [low] [Look] Chart legends are hard to read in the light theme
[[C.line]] draws each legend entry on a fixed dark translucent box (`rgba(15,23,42,.55)`) with the theme's text colour, which is dark in the light theme: dark on dark.

**Fix:** use the panel colour (read with [[css]]) for the legend box.

## [low] [Look] Radar labels are cut off on a folded phone
At 344 px, [[C.radar]]'s longest domain labels (Platforms, Process, Optimization) run off the canvas edge.

**Fix:** shrink the radius or the font when the canvas is narrow, or use the short names only below 360 px.

## [low] [Simulator] IMC-PID's filter can be very small
[[SIM.tuning]] uses `λ′ = max(λ/2, θ/4)` for the IMC-PID rule. Rivera, Morari & Skogestad recommend `λ > 0.8θ` (or more) for the PID form; θ/4 can give aggressive settings on deadtime-dominant processes.

**Fix:** use `max(λ/2, 0.8θ)`, or label the rule as aggressive.

## [low] [Simulator] The half rule doesn't check which lag is larger
[[SIM.halfRule]] assumes τ1 ≥ τ2. If a user enters the lags the other way round in Loop Tuning, the FOPDT approximation (and every rule) is worse than it should be.

**Fix:** swap so τ1 is the larger before applying the rule.

## [low] [Labels] Ratio error is labelled as a percentage of target
In [[SIM.arc.ratio]] and its chart, the "ratio error (% of target)" is `(C/W − R) × 100`, in ratio units × 100. With R = 0.5 that is twice the percentage of target.

**Fix:** compute `(C/W − R)/R × 100`, or relabel the axis.

## [low] [Labels] The λ factor means different things for integrating processes
In Loop Tuning and the tuning calculator the λ factor is labelled λ/τ, but for integrating processes [[SIM.tuning]] multiplies **3θ** by it (the arrest time).

**Fix:** label it "λ factor (× τ, or × 3θ for integrating)" or show the resulting λ.

## [low] [Simulator] The PI benchmark may move three times faster than the MPC
[[MultiPI]] clips its moves at three times the MV's maximum move, while the MPC is held to one. It is a small head start that makes MPC look slightly less dominant than a like-for-like comparison would.

**Fix:** use the same limit for both, or say so in MPC Studio.

## [low] [Calendar] The .ics export doesn't fold long lines
RFC 5545 asks for lines longer than 75 bytes to be folded. [[exportICS]] writes long SUMMARY and DESCRIPTION lines unfolded. Google, Apple and Outlook accept them; strict importers might not.

**Fix:** fold at 75 bytes with CRLF followed by a space.

## [low] [Data] Flashcard progress is tied to card position
[[CARDS]] ids are `c` + position, and saved progress is keyed by id. Inserting or removing a card shifts every later card's progress onto a different question.

**Fix:** give each card a stable id in the data, or add new cards only at the end (and note this in the file).

## [low] [Dead code] Leftovers
- [[Plant]]'s `ud` array (always zero) and `advance`'s unused `unmeasStep` argument.
- The cascade scenario builds its TIC with two identical branches of a `? :` ([[SIM.arc.cascade]]).
- `vProgress` computes `st = achState()` and never uses it ([[vProgress]]).
- labArc's `iae` takes a `t0` argument it ignores ([[labArc]]).
- [[C.gantt]] places the "you" label with a roundabout expression that always gives `T − 1`.
- The achievement id `sysid80` describes a 90 % target ([[ACH]]).

**Fix:** remove them, or use them as intended.

## [low] [Storage] The LP saves on every slider movement
[[labLP]] increments a counter and saves the whole state on every redraw, which means on every slider step.

**Fix:** count a solve once per preset visit, or save on a debounce.

## [low] [Tooling] Notes on the shared compendium tools
Two things in the template tools needed changing for this app, and are worth carrying back to the template: [[tools/tries.mjs]] emitted classes as `Name = null`, so no live example could use a class; and [[tools/compendium.mjs]] didn't index member exports (`SIM.runLoop = function`). Also, the vscode-structure skill's build minifies by wrapping the whole script in one more function, which let esbuild fold this app's last module into it and break the build. [[tools/build.mjs]] here minifies the module row as it stands.

**Fix:** port these changes to RoseGardenOfMary's tools and the skill.
