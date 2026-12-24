/* Topic guides: MPC concepts, DMC maths, LP, system ID, MPC tuning, design, commissioning, platforms, NMPC */
art(
  'mpc',
  'MPC concepts: prediction & receding horizon',
  'mpc',
  `${D.mpc}
<p>An MPC uses a dynamic model to predict each CV over a horizon. It then calculates a sequence of MV moves that keeps the CVs at their targets or within limits, at minimum cost and respecting MV limits. Only the first move is sent. At the next execution it measures, corrects the prediction with the bias, and solves again.</p>
<table><tr><th>Term</th><th>Meaning</th></tr><tr><td>CV</td><td>Controlled variable: quality, constraint (setpoint or range)</td></tr><tr><td>MV</td><td>Manipulated variable: usually a PID setpoint</td></tr><tr><td>DV / FF</td><td>Measured disturbance: feedforward</td></tr><tr><td>P, M</td><td>Prediction and control horizons</td></tr><tr><td>Bias</td><td>Measured − predicted CV; gives offset-free control</td></tr></table>
<p>Commercial MPC splits the problem into a <b>steady-state optimiser</b> (LP/QP, which finds where to go) and a <b>dynamic controller</b> (which decides how to get there).</p>`
);

art(
  'dmc',
  'The DMC dynamic controller (math)',
  'mpc',
  `
<p>Step-response coefficients s₁…s<sub>N</sub> for each CV/MV pair form the dynamic matrix A, of size (ny·P) × (nu·M). The prediction is:</p><div class="eq">ŷ = y<sub>free</sub> + b + A·Δu</div>
<p>Here y<sub>free</sub> is the effect of past moves and b is the bias. The objective is:</p><div class="eq">min ‖Q<sup>½</sup>(r − y<sub>free</sub> − b − AΔu)‖² + ‖R<sup>½</sup>Δu‖²<br>⇒ Δu = (AᵀQA + R)<sup>−1</sup> AᵀQ e</div>
<ul><li><b>Q</b>: CV weights. Equal-concern errors (ECE) scale CVs as 1/ECE².</li><li><b>R</b>: move suppression. Larger values give smoother, more robust moves.</li><li><b>Constraints</b>: real products solve a QP. This app's MPC Studio uses an active-set approach on MV limits and rates. A saturated MV is fixed and the rest re-optimised.</li><li><b>Zone CVs</b>: the error is zero inside the range.</li><li><b>IRV / MV targets</b>: an extra term drives MVs toward economic resting values.</li></ul>
<pre>import numpy as np
du = np.linalg.solve(A.T@Q@A + R, A.T@Q@e)[0::M]  # first move per MV</pre>`
);

art(
  'lp',
  'The steady-state optimiser (LP/QP)',
  'opt',
  `${D.lp}
<p>The steady-state model is ΔCV = G·ΔMV + Gd·ΔDV. The LP minimises Σ c<sub>j</sub>·MV<sub>j</sub> (or CV costs) subject to MV and CV limits. Because the objective is linear, the solution sits at a <b>vertex</b>, and the number of active constraints equals the degrees of freedom.</p>
<ul><li>When costs or gains change slightly, the optimum can jump to a different vertex. That is the LP “flip-flop”. QP (quadratic) costs or cost tolerances smooth it.</li><li><b>Infeasibility</b>: if the CV limits cannot all be met, the controller gives up the lowest-ranked CVs first (rank or priority).</li><li>Ill-conditioned G (collinear) means large MV changes for small CV moves. Check the condition number.</li></ul>
<div class="callout">Lab: the LP Optimizer shows the feasible region for the Wood–Berry column in MV space. Change costs or purity specs and watch the active constraints change.</div>`
);

art(
  'sysid',
  'System identification: test design & model structures',
  'sid',
  `
<h3>Test signals</h3><table><tr><th>Signal</th><th>Pros</th><th>Cons</th></tr><tr><td>Single step</td><td>Simple, intuitive</td><td>Poor signal-to-noise; drift corrupts it</td></tr><tr><td>Doublet / staircase</td><td>Returns to base</td><td>Long</td></tr><tr><td>PRBS</td><td>Rich frequency content, short</td><td>Needs a design: switch time and amplitude</td></tr><tr><td>GBN</td><td>Good low-frequency content for gain</td><td>Random duration</td></tr></table>
<p>Guidelines: amplitude several times larger than the noise but within operating limits, and a duration of 6–10× the settling time of the slowest response. Tell the operators and agree limits beforehand.</p>
<h3>Model structures</h3><ul><li><b>FIR</b>: no structure, many parameters, needs a lot of data. This is the classic DMC model.</li><li><b>ARX</b>: linear least squares and fast, but biased under coloured noise or drift.</li><li><b>Output-error (OE)</b>: nonlinear fit of a simulated response. Robust to drift in the gain estimate.</li><li><b>Box-Jenkins / subspace (N4SID)</b>: full noise models and MIMO.</li></ul>
<p>Model checks: gain signs, gain ratios (unity-gain consistency for related CVs), deadtime plausibility, and validation on unseen data.</p>`
);

art(
  'sysid2',
  'Closed-loop & automated identification',
  'sid',
  `
<p>Open-loop step testing is expensive and needs constant attention. Modern practice uses:</p><ul><li><b>Closed-loop testing</b>: the MPC (or PID) stays on while small test signals are added to MV targets. The input then correlates with the noise, so use methods that handle it (direct prediction error, two-stage, or subspace with care).</li><li><b>Automated stepping</b>: Aspen SmartStep and Honeywell Profit Stepper keep CVs inside limits while testing.</li><li><b>Model maintenance</b>: watch prediction-error statistics and re-identify only the degraded submodels.</li></ul>`
);

art(
  'mpctune',
  'MPC tuning in practice',
  'mpc',
  `
<ol><li><b>Scale</b> CVs by equal-concern errors: a 1 °C error is as bad as a 0.1 % purity error.</li><li><b>Set move suppression</b> by model confidence. Raise it when gain uncertainty is above about 20 %.</li><li><b>Prediction horizon</b> should cover the steady-state time. A control horizon M of 3–8 moves is typical.</li><li><b>Rank</b> CVs for infeasibility: safety, then equipment, then quality, then economics.</li><li><b>Test robustness</b> by simulating gain errors of ±30 % and deadtime errors of +50 %.</li></ol>
<p>Symptoms: MVs ringing or bang-bang means too little move suppression or model mismatch. CVs drifting outside limits for a long time means too much suppression, a bad gain, or competing objectives.</p>`
);

art(
  'design',
  'MPC design & the FDS',
  'mpc',
  `${D.lifecycle}
<h3>Functional design specification contents</h3><ol><li>Objectives and economics, with benefit targets.</li><li>Scope and boundaries. Base-layer prerequisites.</li><li>Variable list: CVs (limits, ECE, rank), MVs (limits, rates, cost) and DVs.</li><li>Sub-controllers and inferentials.</li><li>DCS interface: handshake, watchdog, shedding, initialisation.</li><li>Operator interface and training.</li><li>Testing plan and acceptance criteria.</li><li>Sustainment KPIs and ownership.</li></ol>`
);

art(
  'commission',
  'Commissioning MPC',
  'plat',
  `
<ol><li><b>Prediction mode</b>: the controller runs without writing to the plant. Compare predictions with measurements for days.</li><li><b>Check the interfaces</b>: watchdog, shed to the base layer, MV handshakes, bad-value handling.</li><li><b>Close the loop gradually</b>: one MV at a time, tight limits, high move suppression.</li><li><b>Widen limits</b> and turn on the optimiser once trust is built.</li><li><b>Train operators</b> on every shift. Write a one-page summary for the console.</li><li><b>Post-audit</b> after 30–90 days: service factor and benefit capture.</li></ol>`
);

art(
  'platforms',
  'Commercial APC platforms',
  'plat',
  `
<table><tr><th>Vendor</th><th>Product</th><th>Distinctives</th></tr><tr><td>AspenTech</td><td>DMC3, Aspen IQ, Watch, SmartStep</td><td>DMC heritage, LP/QP, adaptive models, strong refining base</td></tr><tr><td>Honeywell</td><td>Profit Controller (RMPCT), Profit Optimizer, Stepper</td><td>Range control, funnel tuning, dynamic optimisation across units</td></tr><tr><td>Yokogawa</td><td>APC platform (Shell PACE / SMOC heritage)</td><td>State-space MPC, closely linked to the DCS</td></tr><tr><td>Emerson</td><td>DeltaV PredictPro / MPC</td><td>Embedded in the DCS, easy for smaller applications</td></tr><tr><td>AVEVA</td><td>APC (Connoisseur)</td><td>Adaptive modelling</td></tr></table>
<p>Map this app's concepts: <i>move suppression</i> ≈ DMC3 move suppression or Profit “performance ratio”; <i>zone CV</i> ≈ range control; <i>IRV</i> ≈ MV ideal resting value / optimisation targets.</p>`
);

art(
  'nmpc',
  'Nonlinear & adaptive MPC',
  'mpc',
  `<p>Linear MPC is enough for most units around a fixed operating point. Nonlinear MPC (NMPC) solves an NLP over a first-principles or hybrid model each execution. It is common in polymer grade changes and batch processes. Tools: GEKKO, do-mpc, CasADi and acados. Simpler alternatives are gain-scheduled models, transformed CVs (log), and multiple linear models with blending.</p>`
);
