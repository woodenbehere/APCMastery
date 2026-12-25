/* Topic guides: cascade, feedforward, override, split range, Smith predictor, nonlinearity, RGA */
art(
  'cascade',
  'Cascade control',
  'arc',
  `${D.cascade}
<p><b>Use cascade when</b> a disturbance enters through the secondary variable (fuel pressure, steam header pressure, cooling water temperature) and the secondary loop is at least 3–5× faster.</p>
<h3>Commissioning sequence</h3><ol><li>Tune the inner loop first, in AUTO with local SP. It should be tight with little overshoot.</li><li>Find the outer process from the inner SP to the outer PV. This includes the closed inner loop.</li><li>Tune the outer loop more slowly (λ<sub>outer</sub> ≥ 3–5 λ<sub>inner</sub>).</li><li>Set up initialisation and windup protection: the outer loop tracks the inner PV when not in CAS, and holds when the inner loop is clamped.</li></ol>
<div class="callout">Lab: fired heater. The fuel-gas header pressure drop is almost invisible with cascade but costs several degrees with a single loop.</div>`
);

art(
  'ff',
  'Feedforward & ratio control',
  'arc',
  `${D.ff}
<p>Feedback has to wait for an error. Feedforward acts on a <b>measured disturbance</b> before the error shows up.</p><div class="eq">Gff(s) = −Gd(s)/Gp(s) = −(Kd/Kp)·(τp s+1)/(τd s+1)·e<sup>−(θd−θp)s</sup></div>
<ul><li><b>Static FF</b>: the gain term only. It fixes the steady state, but with a dynamic mismatch the error can show up early or late.</li><li><b>Dynamic FF</b>: a lead-lag plus deadtime. It is realisable only if θd ≥ θp.</li><li>Always combine it with feedback trim. A FF gain error of 20 % leaves 20 % of the disturbance for feedback to remove.</li></ul>
<h3>Ratio control</h3><p>A special case of feedforward where the controlled flow SP = R × the wild flow. It is used for blending, air/fuel, and reflux/feed. Feedback often trims R (ratio-bias).</p>`
);

art(
  'override',
  'Override & selector control',
  'arc',
  `${D.override}
<p>A low or high selector lets the most limiting controller take over the valve. Examples: compressor flow vs discharge pressure, furnace firing vs tube-metal temperature, pump flow vs suction pressure.</p>
<h3>The windup problem</h3><p>The controller that is not selected keeps integrating its error and winds up. When it is needed, it has to unwind first, and the constraint is violated during that delay.</p>
<h3>Fixes</h3><ul><li><b>External reset feedback</b>: the integral acts on the selected output (the classic Foxboro/Emerson/Yokogawa approach). Unselected controllers sit at selected OP + Kc·e, ready to take over.</li><li><b>Output tracking</b> to the selected value.</li><li>Use the same anti-windup approach in every controller feeding a selector.</li></ul><p>Show the active controller clearly on the HMI. Operators must know which constraint is in charge.</p>`
);

art(
  'split',
  'Split-range & valve-position control',
  'arc',
  `${D.split}
<p>One controller output drives two or more valves in sequence. Examples are vent and inert gas for pressure, or cooling and heating.</p>
<ul><li><b>Gain matching</b>: process gain per % OP should be similar on each side, or characterise each range.</li><li><b>Deadband or gap at the split</b>: OP changes do nothing there, so recovery is sluggish whenever the output has to cross the split. Combined with valve stiction or backlash, the loop can hunt around the split point. Avoid it, or deliberately use a small overlap.</li><li>Alternative: two separate controllers with slightly offset setpoints. This is often cleaner and easier to tune.</li></ul>
<h3>Valve-position control (mid-ranging)</h3><p>A slow VPC moves an economic MV (for example compressor speed or a column pressure setpoint) so that a fast control valve stays at an ideal opening (70–85 %). This saves energy while keeping control authority.</p>`
);

art(
  'smith',
  'Deadtime compensation: the Smith predictor',
  'arc',
  `${D.smith}
<p>The Smith predictor feeds back a prediction of the PV <i>without</i> the deadtime. The controller can then be tuned as if θ were zero. With a perfect model the closed-loop characteristic equation has no deadtime in it.</p>
<ul><li>Gains for setpoint changes and well-modelled loops can be large.</li><li>It is very sensitive to deadtime error. Errors of 20–30 % can cause oscillation.</li><li>Load disturbances at the process input are still delayed by θ.</li><li>In practice, MPC handles deadtime implicitly through its step-response model, which is one reason it is used on analyser loops.</li></ul>`
);

art(
  'nonlin',
  'Nonlinearity: characterisation & gain scheduling',
  'arc',
  `
<p>Process gain often changes with throughput (gain ∝ 1/F), valve position, or composition (high-purity columns are strongly nonlinear).</p>
<ul><li><b>Log transform</b>: control ln(impurity) instead of impurity. This makes high-purity column gains much more nearly linear.</li><li><b>Ratio-to-feed</b>: manipulate L/F or V/F instead of L or V. Gains then become nearly independent of rate.</li><li><b>Gain scheduling</b>: Kc = f(scheduling variable) from a table of models identified at several operating points.</li><li><b>Characterisation</b>: invert a known valve or process nonlinearity with a lookup curve.</li></ul>`
);

art(
  'rga',
  'Interaction, RGA & decoupling',
  'arc',
  `
<p>The Relative Gain Array compares the open-loop gain of each pairing with its gain when all the other loops are closed:</p><div class="eq">Λ = G ∘ (G<sup>−1</sup>)<sup>T</sup> ; 2×2: λ₁₁ = 1/(1 − g₁₂g₂₁/(g₁₁g₂₂))</div>
<ul><li>Pair on elements near 1. Avoid negative values (sign reversal) and very large values (ill-conditioning).</li><li><b>Niederlinski index</b> NI = det(G)/Πg<sub>ii</sub>. NI &lt; 0 means unstable with integral action, so reject the pairing.</li><li><b>Condition number</b> γ(G) = σ<sub>max</sub>/σ<sub>min</sub>. A large γ (above about 10) means directions with little gain, where models must be very accurate. This is the collinearity problem in MPC.</li></ul>
<p>Wood–Berry: λ₁₁ ≈ 2.0, so decentralised PI will struggle and interact. MPC handles this naturally.</p>`
);
