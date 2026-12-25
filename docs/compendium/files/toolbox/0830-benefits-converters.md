---
title: The benefits estimator and the converters
summary: Annual benefit and payback from variance reduction by the same-limit rule; gain, integral, PID-form and engineering-unit conversions.
---
@@ ^
**The benefits estimator.** Inputs: a CV and its limit (high or low), its current mean and σ, the expected σ reduction, k (σ to the limit), the value of moving one unit towards the limit ($/h), on-stream hours, the APC service factor and the project cost.

@@ tBen / const calc = () => {
**The same-limit rule**: the new σ is `σ(1 − reduction)` and the new target mean sits `k·σnew` inside the limit. The shift is how far that is from today's mean, towards the limit. Annual benefit = max(0, shift) × value × hours × service factor, and simple payback is in months. The chart draws the before and after normal distributions against the limit, which shows why less spread lets the average move closer. If today's mean is already further from the limit than k·σ, part of the "benefit" is just operating closer, which the note under the tool points out.

@@ tUnits
**Converters**:
- gain ↔ proportional band (`PB = 100/Kc`)
- integral time in min/repeat ↔ repeats/min ↔ seconds
- series (interacting) PID → ideal: `Kc = Kc′(1 + Td′/Ti′)`, `Ti = Ti′ + Td′`, `Td = Ti′Td′/(Ti′ + Td′)`
- engineering units → %/% gain: (ΔPV/span × 100)/ΔOP

All of them update as you type.
