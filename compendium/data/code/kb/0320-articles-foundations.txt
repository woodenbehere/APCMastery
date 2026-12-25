/* Topic guides: hierarchy, dynamics, modeling, measurements, valves, PID, tuning, robustness, level, CPM */
const A = {};
const art = (id, title, dom, body) => {
  A[id] = { id, title, dom, body };
};

art(
  'hier',
  'The control hierarchy & where APC pays',
  'proj',
  `
<p>Process control is layered. Each layer runs faster than the one above and hands it a well-behaved process. APC lives in the middle layers. It is worth money only if the layers below it work.</p>${D.hier}
<h3>Where the money comes from</h3><p>Better control reduces variance. With less variance you can run the average closer to a limit (a spec, a compressor power limit, a temperature) with the same risk of violating it. That is the <b>same-limit rule</b>: if σ falls from σ₁ to σ₂, the setpoint can move by about k(σ₁−σ₂), with k ≈ 2 for a 2-sigma limit.</p>
<table><tr><th>Benefit type</th><th>Typical</th><th>Mechanism</th></tr><tr><td>Throughput</td><td>2–6 %</td><td>Push against the active capacity constraint</td></tr><tr><td>Yield / recovery</td><td>0.5–3 %</td><td>Hold specs tighter and give away less quality</td></tr><tr><td>Energy</td><td>2–5 %</td><td>Minimise reflux and steam while staying on spec</td></tr><tr><td>Stability</td><td>—</td><td>Fewer upsets, flaring events and trips</td></tr></table>
<div class="callout">Rule #1: a healthy base layer comes before MPC. An MPC that writes to loops in manual, to sticky valves or to badly tuned cascades will not stay on.</div>`
);

art(
  'fopdt',
  'FOPDT models: K, τ, θ',
  'dyn',
  `
<p>Most process responses can be approximated by a <b>first-order plus deadtime</b> model:</p><div class="eq">G(s) = K·e<sup>−θs</sup> / (τs + 1)</div>${D.fopdt}
<ul><li><b>K, process gain</b>: ΔPV/ΔOP at steady state, in engineering units or %/%. Its sign decides controller action.</li><li><b>θ, deadtime</b>: the time before the PV starts to move. Transport delays, analyser cycles and high-order lags all add to it.</li><li><b>τ, time constant</b>: the time from the end of the deadtime to 63.2 % of the final change.</li></ul>
<h3>Fitting from a step test</h3><p><b>Two-point method</b> (Smith): read t₂₈ (28.3 %) and t₆₃ (63.2 %). Then τ = 1.5(t₆₃ − t₂₈) and θ = t₆₃ − τ.</p>
<p><b>Half rule</b> (Skogestad) for reducing a higher-order model: τ = τ₁ + τ₂/2 and θ = θ + τ₂/2. Any smaller lags are added to θ.</p>
<p><b>Controllability</b>: θ/τ tells you how hard a loop is. Below about 0.2 it is easy. Above 1 it is deadtime-dominant and needs care.</p>`
);

art(
  'dyn2',
  'Integrating, inverse-response & higher-order dynamics',
  'dyn',
  `
<h3>Integrating processes</h3><p>Level, and pressure in a closed gas system, integrate any flow imbalance: dPV/dt = K′·ΔOP. They have no natural steady state, and a P-only controller will hold a constant offset under a load. The tuning parameter is the <b>arrest time</b> λ, the time it takes to stop a load-induced ramp.</p><div class="eq">Lambda (integrating): Ti = 2λ + θ ; Kc = Ti / (K′(λ+θ)²)</div>
<h3>Near-integrating</h3><p>When τ ≫ θ (τ/θ &gt; 10), treat the loop as integrating with K′ = K/τ. This gives better load rejection than Ti = τ, which is very slow for lag-dominant loops.</p>
<h3>Inverse response</h3><p>Two parallel effects of opposite sign and different speed give a <b>right-half-plane zero</b>. Drum swell and shrink is the classic case. You cannot tune it away, only accept slower control or use feedforward.</p>
<h3>Higher order</h3><p>Lags in series look like an S-shaped response. Reduce them to FOPDT with the half rule, or keep a SOPDT model if you need derivative action.</p>`
);

art(
  'model',
  'First-principles dynamic modeling',
  'dyn',
  `
<p>Writing balances lets you predict gains and time constants before testing, sanity-check identified models, and build trainers.</p>
<div class="eq">Mass: d(ρV)/dt = ρF<sub>in</sub> − ρF<sub>out</sub><br>Component: d(Vc)/dt = F<sub>in</sub>c<sub>in</sub> − F<sub>out</sub>c<br>Energy: ρVc<sub>p</sub> dT/dt = ρF c<sub>p</sub>(T<sub>in</sub>−T) + Q</div>
<p><b>Heated tank example</b>: τ = V/F and K = 1/(ρFc<sub>p</sub>) for heat input. Doubling the flow halves both, so the dynamics change with rate. That is why gain scheduling matters.</p>
<h3>Workflow</h3><ol><li>Write the balances and state your assumptions (perfect mixing, constant density).</li><li>Find a steady state. Linearise with a Taylor expansion and get the deviation variables.</li><li>Take the Laplace transform to get transfer functions. Check them against plant tests.</li><li>Simulate in Python: <code>scipy.integrate.solve_ivp</code> or GEKKO.</li></ol>
<pre>from scipy.integrate import solve_ivp
def tank(t, T, F=1.0, V=10, Tin=20, Q=50, rcp=4.18):
    return F/V*(Tin-T) + Q/(V*rcp)
sol = solve_ivp(tank, [0, 100], [25], max_step=0.5)</pre>`
);

art(
  'meas',
  'Measurements, noise & filtering',
  'inst',
  `
<table><tr><th>Measurement</th><th>Typical dynamics</th><th>Watch for</th></tr><tr><td>Flow (DP, Coriolis)</td><td>Fast, noisy</td><td>Square-root extraction, low-flow cutoff</td></tr><tr><td>Level (DP, radar, GWR)</td><td>Fast</td><td>Density changes, foam, swell</td></tr><tr><td>Pressure</td><td>Fast</td><td>Impulse-line plugging, pulsation</td></tr><tr><td>Temperature (TC/RTD in thermowell)</td><td>Lag of 10–60 s</td><td>Thermowell lag, poor location</td></tr><tr><td>Analysers (GC, NIR)</td><td>Sample time plus transport delay</td><td>Deadtime of about 1.5× the cycle, invalid samples</td></tr></table>
<h3>Filtering</h3><p>A first-order PV filter τf removes noise but adds lag, which acts roughly like extra deadtime. Keep τf small compared with the loop's θ and τ. Filter derivative action more than the PV.</p>
<div class="callout">Try it: in Loop Tuning, raise the noise and then the PV filter. Watch the Ms robustness number get worse as τf grows.</div>`
);

art(
  'valve',
  'Control valves, stiction & characterisation',
  'inst',
  `
<p>The valve is the most common reason a loop performs badly. Plant audits in the 1990s (Ender 1993, Bialkowski 1993) found that about 30 % of loops oscillate, with valve problems a leading cause. Desborough &amp; Miller's 2002 study of 26,000 controllers found only about a third performing acceptably.</p>${D.stiction}
<ul><li><b>Deadband/backlash</b>: the output must reverse by some amount before the valve moves.</li><li><b>Stiction</b>: static friction makes the valve stick, then slip-jump. In the Choudhury model, S is the deadband plus stickband and J is the slip jump.</li><li><b>Resolution</b>: the smallest move the positioner can make.</li><li><b>Installed characteristic</b>: equal-percentage trim plus falling ΔP often gives a nearly linear installed curve. Check the slope across the operating range.</li></ul>
<h3>Diagnosis</h3><p>Put the loop in manual. If the oscillation stops, the cause is in the loop: tuning, stiction or interaction. If it continues, it is an external disturbance. Then do small bump tests (0.5 %, 1 %, 2 %) in both directions and look for the minimum move that changes the PV.</p>`
);

art(
  'pid',
  'The PID algorithm in depth',
  'pid',
  `${D.loop}
<div class="eq">Ideal (ISA): OP = Kc [ e + (1/Ti)∫e dt + Td·de/dt ]<br>Series (interacting): Kc′(1 + 1/(Ti′s))(1 + Td′s)<br>Parallel: Kp·e + Ki∫e + Kd·de/dt</div>
<table><tr><th>Convert</th><th>Formula</th></tr><tr><td>PB → gain</td><td>Kc = 100/PB</td></tr><tr><td>repeats/min → Ti</td><td>Ti = 1/(rpm) min</td></tr><tr><td>Series → ideal</td><td>Kc = Kc′(1+Td′/Ti′), Ti = Ti′+Td′, Td = Ti′Td′/(Ti′+Td′)</td></tr><tr><td>Parallel → ideal</td><td>Kc = Kp, Ti = Kp/Ki, Td = Kd/Kp</td></tr></table>
<h3>Practical features</h3><ul><li><b>Derivative on PV</b>: avoids a kick on setpoint changes. Always filter it (α ≈ 0.1).</li><li><b>Proportional on PV (I-only on SP)</b>: gives smooth setpoint response. Honeywell calls this Equation C and Yokogawa calls it I-PD. Honeywell Equation B keeps P and I on error and puts only D on the PV; Equation A puts all three on error.</li><li><b>Anti-windup</b>: conditional integration, back-calculation or external reset.</li><li><b>Bumpless transfer</b>: PV tracking in manual and SP tracking on mode change.</li><li><b>Action</b>: reverse-acting if the process gain is positive. Getting this wrong makes the loop run away.</li></ul>`
);

art(
  'tune',
  'Tuning: Lambda, IMC and SIMC',
  'pid',
  `
<p>Model-based tuning lets you choose the closed-loop speed directly. It is the industry standard for coordinated, robust tuning.</p>
<table><tr><th>Rule</th><th>Kc</th><th>Ti</th><th>Td</th></tr><tr><td>Lambda/IMC PI</td><td>τ / K(λ+θ)</td><td>τ</td><td>0</td></tr><tr><td>SIMC PI</td><td>τ / K(τc+θ)</td><td>min(τ, 4(τc+θ))</td><td>0</td></tr><tr><td>IMC PID</td><td>(τ+θ/2)/K(λ+θ/2)</td><td>τ+θ/2</td><td>τθ/(2τ+θ)</td></tr><tr><td>Lambda integrating</td><td>(2λ+θ)/K′(λ+θ)²</td><td>2λ+θ</td><td>0</td></tr><tr><td>SIMC integrating</td><td>1/K′(τc+θ)</td><td>4(τc+θ)</td><td>0</td></tr></table>
<h3>Choosing λ or τc</h3><ul><li>τc = θ: tight but robust (Ms ≈ 1.6–1.7, GM ≈ 3).</li><li>λ = τ to 3τ: a common industrial default for self-regulating loops.</li><li><b>Cascades</b>: make the outer loop's λ at least 3–5× the inner loop's.</li><li><b>Loops that interact</b>: give the less important loop a slower λ.</li></ul>
<div class="callout">Lab: use the Tuning Calculator, then press “Apply” in Loop Tuning and compare against Ziegler–Nichols.</div>`
);

art(
  'robust',
  'Robustness, frequency response & classic rules',
  'pid',
  `
<p>Robustness is how much the process can change before the loop goes unstable. Process gains drift with rate, fouling and valve position, so plan for it.</p>
<ul><li><b>Maximum sensitivity</b> Ms = max|1/(1+L(jω))|. 1/Ms is the closest distance from the Nyquist curve to the −1 point. Target 1.2–1.6.</li><li><b>Gain margin (GM)</b>: how many times the gain can rise before instability. Target ≥ 2–3.</li><li><b>Phase margin (PM)</b>: target 45–60°.</li></ul>
<p>Deadtime adds phase lag of −ωθ that grows without limit. That is why deadtime limits achievable bandwidth: ω<sub>c</sub> ≲ 1/θ.</p>
<h3>Classic rules</h3><p><b>Ziegler–Nichols</b> aims for quarter-amplitude decay. It is fast, but Ms is often above 2 and it overshoots. <b>Cohen–Coon</b> is similarly aggressive. <b>AMIGO</b> (Åström–Hägglund) was designed for Ms ≈ 1.4. Use the classic rules to learn, and Lambda/SIMC/AMIGO in the plant.</p>
<p><b>Ultimate gain</b>: raise Kc in P-only until the loop oscillates steadily. That gives Ku and Pu. A relay autotune finds them safely, with Ku ≈ 4d/(πa).</p>`
);

art(
  'level',
  'Level control: tight vs averaging',
  'pid',
  `
<p>Decide the purpose of each level loop:</p><table><tr><th></th><th>Tight</th><th>Averaging</th></tr><tr><td>Goal</td><td>Hold level near SP</td><td>Absorb flow swings and protect downstream units</td></tr><tr><td>Examples</td><td>Reactor, boiler drum, column sump feeding a pump at NPSH limit</td><td>Surge drums, column feed from an upstream drum</td></tr><tr><td>Tuning</td><td>Short arrest time</td><td>Arrest time ≈ (allowed level swing × vessel volume) / (expected flow change)</td></tr></table>
<p>Averaging level control is the cheapest disturbance filter in the plant. Using a level loop to filter flow is a key plantwide control idea.</p>
<div class="callout">Lab: on the drum level, compare the SIMC τc=θ and smooth rules. Look at OP travel, not only level IAE.</div>`
);

art(
  'cpm',
  'Control performance monitoring (CPM)',
  'cpm',
  `
<p>CPM turns loop health into a routine work process instead of a one-off audit.</p>
<table><tr><th>KPI</th><th>Meaning</th><th>Typical target</th></tr><tr><td>% time in normal mode</td><td>AUTO/CAS as designed</td><td>&gt; 95 %</td></tr><tr><td>Oscillation index</td><td>Regular cycles detected (ACF, zero crossings)</td><td>None</td></tr><tr><td>Saturation</td><td>% time OP at 0/100</td><td>&lt; 5 %</td></tr><tr><td>Harris index</td><td>Minimum-variance / actual variance</td><td>Near 1</td></tr><tr><td>Valve travel/reversals</td><td>Wear, stiction risk</td><td>Trending</td></tr><tr><td>APC service factor</td><td>Controller ON and effective</td><td>&gt; 90–95 %</td></tr></table>
<h3>Audit workflow</h3><ol><li>Extract 1–4 weeks of historian data (PV, SP, OP, mode) at 1–5 s.</li><li>Compute KPIs and rank loops by economic importance × badness.</li><li>Diagnose each loop: instrument, valve, tuning, interaction or design.</li><li>Fix it, document it, and re-measure.</li></ol>`
);
