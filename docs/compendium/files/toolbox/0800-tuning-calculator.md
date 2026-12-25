---
title: The Tools tab and the tuning calculator
summary: The Tools tab bar, and a calculator that lists every tuning rule's settings, with unit conversions and a one-tap simulation.
shots: 390-dark-11-tools-units
---
[[engineering-tools]] covers all five tools.

@@ ^
The Tools tab bar (Tuning, Step-test fitter, RGA, Benefits, Converters), with `#/tools/<name>` choosing the tool.

@@ tTune
**The calculator**: process type, K (or K′), τ, θ, the λ factor (× τ; × 3θ for an integrating process) and the time unit.

@@ tTune / const calc = () => {
For every rule from [[SIM.tuning]] it shows Kc, proportional band (100/Kc), Ti, repeats per minute (1/Ti in minutes) and Td, and it classifies θ/τ as lag-dominant, balanced or deadtime-dominant. **Simulate** copies the process and the chosen rule into a "Custom" Loop Tuning preset (sim time about 8τ + 4θ, at least 20θ) and opens it, a quick way to check a rule's settings before using them.
