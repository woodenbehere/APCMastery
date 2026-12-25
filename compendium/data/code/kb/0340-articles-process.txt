/* Topic guides: plantwide control, distillation, compressors, inferentials */
art(
  'plantwide',
  'Plantwide control',
  'proc',
  `
<p>Skogestad's procedure: (1) define the economic objective and constraints, (2) find the degrees of freedom, (3) choose primary controlled variables (active constraints plus self-optimising variables), (4) place the <b>throughput manipulator (TPM)</b>, (5) design the regulatory layer, (6) add the supervisory/MPC layer.</p>
<ul><li>Inventory control must be <b>consistent</b> with the TPM: radiating outward from it, levels control flows in the direction of flow downstream and against it upstream.</li><li>Put the TPM at the bottleneck, so that maximum-throughput operation needs no back-off.</li><li>Recycles add slow dynamics and snowballing. Fix one flow in each recycle loop.</li></ul>`
);

art(
  'distill',
  'Distillation control',
  'proc',
  `${D.column}
<table><tr><th>Config</th><th>Composition MVs</th><th>Levels</th><th>Notes</th></tr><tr><td>LV</td><td>L, V</td><td>D→drum, B→sump</td><td>Most common; strong interaction at high purity</td></tr><tr><td>DV</td><td>D, V</td><td>L→drum</td><td>Good at high reflux ratio</td></tr><tr><td>LB</td><td>L, B</td><td>V→sump</td><td>Small bottoms</td></tr><tr><td>(L/D)(V/B)</td><td>Ratios</td><td>—</td><td>Less interaction, more complex</td></tr></table>
<ul><li>Use pressure-compensated tray temperatures as fast inferentials. Pick the tray with the largest temperature sensitivity.</li><li>Dual composition control means interaction, which is why columns are classic MPC applications.</li><li>Economic push: minimise reflux and boilup (energy) subject to purity specs and flooding limits.</li></ul>`
);

art(
  'compressor',
  'Compressors & anti-surge control',
  'proc',
  `${D.compressor}
<ul><li><b>Surge</b>: flow reversal at low flow and high head. It is violent and damages the machine.</li><li><b>Anti-surge controller</b>: keeps the operating point to the right of the surge control line (SCL), usually 8–12 % margin, by opening the recycle valve. It must be fast: about 100 ms scan, fast valves, and open-loop backup responses.</li><li><b>Performance control</b>: speed or guide vanes for suction pressure or flow. It interacts with anti-surge, so it needs decoupling (e.g. CCC's).</li><li><b>LNG</b>: propane and MR refrigerant compressors with gas-turbine drivers. Power limits are hot-day constraints and are often the active constraint in LNG MPC.</li></ul>`
);

art(
  'inferential',
  'Inferentials & soft sensors',
  'inf',
  `${D.inferential}
<ol><li><b>Select inputs</b> from process knowledge: pressure-compensated tray temperatures, reflux ratio, feed composition proxies.</li><li><b>Data</b>: time-align lab samples (sample time ≠ result time), remove outliers, and cover a wide operating range.</li><li><b>Model</b>: MLR, PLS (for collinear inputs), first-principles (PCT, flash calculations), or neural networks only with great care.</li><li><b>Dynamic compensation</b>: apply lags or deadtime to inputs so the prediction is synchronised.</li><li><b>Bias update</b>: filtered, time-aligned, clamped, with a validity check on the lab value.</li><li><b>Validation</b>: R² on unseen data, residual trends, and an analyser fallback strategy.</li></ol>`
);
