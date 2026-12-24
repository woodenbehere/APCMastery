/* Flashcards: question and answer for each domain */
const CARDS = [
  [
    'dyn',
    'What fraction of the final change does a first-order process reach after one time constant τ (after deadtime)?',
    '63.2 % (and 86.5 % at 2τ, 95 % at 3τ, 98.2 % at 4τ).',
  ],
  [
    'dyn',
    'Skogestad half rule — how do you reduce K e^{-θs}/((τ1s+1)(τ2s+1)) with τ1>τ2 to FOPDT?',
    'τ = τ1 + τ2/2, θ = θ + τ2/2.',
  ],
  [
    'dyn',
    'What does the ratio θ/τ tell you?',
    'Controllability: θ/τ < 0.2 lag-dominant (easy, high gain possible); > 1 deadtime-dominant (hard, consider deadtime compensation / MPC).',
  ],
  [
    'dyn',
    'What causes inverse response?',
    'A right-half-plane zero — two parallel paths with opposite sign and different speeds (e.g. drum swell/shrink, reboiler duty on bottoms level).',
  ],
  [
    'dyn',
    'Two-point (Smith) FOPDT fit from step data?',
    't28 and t63 are times to 28.3 % and 63.2 %: τ = 1.5(t63 − t28), θ = t63 − τ. K = ΔPV/ΔOP.',
  ],
  [
    'inst',
    'What are the two parameters of the Choudhury stiction model?',
    'S = deadband + stickband, J = slip-jump. Signature: square-ish PV and triangular OP in a limit cycle.',
  ],
  [
    'inst',
    'Installed vs inherent valve characteristic?',
    'Inherent: flow vs travel at constant ΔP. Installed: actual curve with system ΔP changing — equal-% inherent often becomes near-linear installed.',
  ],
  [
    'inst',
    'Rule of thumb for PV filter time constant?',
    "Keep τf well below the loop's dominant time constant (often < 10 % of τ or < θ/2); it adds effective deadtime.",
  ],
  ['pid', 'Convert proportional band to gain.', 'Kc = 100 / PB(%).'],
  ['pid', 'Convert repeats/min to Ti.', 'Ti (min/repeat) = 1 / (repeats/min).'],
  [
    'pid',
    'Series → ideal PID conversion?',
    'Kc_ideal = Kc_s(1 + Td_s/Ti_s); Ti_ideal = Ti_s + Td_s; Td_ideal = Ti_s·Td_s/(Ti_s+Td_s).',
  ],
  [
    'pid',
    'Lambda tuning for a self-regulating FOPDT process?',
    'Ti = τ; Kc = τ / (K(λ + θ)). λ sets closed-loop time constant (typically 1–3τ).',
  ],
  ['pid', 'SIMC PI rule?', 'Kc = τ/(K(τc+θ)), Ti = min(τ, 4(τc+θ)), with τc = θ for tight/robust tuning.'],
  [
    'pid',
    'Lambda tuning for an integrating process?',
    'Ti = 2λ + θ; Kc = Ti / (K′(λ+θ)²), K′ = integrating rate gain, λ = arrest time.',
  ],
  ['pid', 'Why put derivative on PV, not error?', 'Avoids derivative kick on setpoint changes.'],
  [
    'pid',
    'What is a good target for maximum sensitivity Ms?',
    '1.2–1.6 robust; ≈2 aggressive limit. Ms = max |1/(1+L(jω))|.',
  ],
  [
    'pid',
    'Averaging level control objective?',
    'Use the vessel as surge capacity: let level swing within limits to minimise outlet flow changes to downstream units.',
  ],
  [
    'arc',
    'Two conditions for cascade to be worthwhile?',
    'A disturbance enters the inner loop, and the inner loop is substantially faster (≥ 3–5×) than the outer.',
  ],
  [
    'arc',
    'Ideal dynamic feedforward compensator?',
    'Gff = −Gd/Gp = −(Kd/Kp)·(τp s+1)/(τd s+1)·e^{−(θd−θp)s} (realisable if θd ≥ θp).',
  ],
  [
    'arc',
    'Why does an unselected override controller wind up?',
    'Its output is not driving the process, so its integral keeps integrating error. Fix with external reset feedback (use the selected output as reset).',
  ],
  [
    'arc',
    'What does a Smith predictor remove from the characteristic equation?',
    'The deadtime (with a perfect model). Very sensitive to deadtime model error.',
  ],
  [
    'arc',
    'Typical split-range problem?',
    'Mismatched valve gains and a deadband/overlap at the split point causing limit cycling or gain jumps.',
  ],
  [
    'arc',
    'RGA element λ11 for a 2×2?',
    'λ11 = 1 / (1 − g12g21/(g11g22)). Pair on elements close to 1; avoid negative RGA pairings.',
  ],
  ['arc', 'Niederlinski index < 0 means?', 'The pairing is structurally unstable under integral control — reject it.'],
  [
    'arc',
    'Valve-position (mid-ranging) control?',
    "A slow controller moves a second MV to keep a fast MV's valve near an ideal position (e.g. 70–80 % open) to save energy/raise capacity.",
  ],
  [
    'cpm',
    'APC service factor?',
    '% of time the controller is ON and effectively controlling (often also weighted by % of MVs/CVs active).',
  ],
  [
    'cpm',
    'Harris index?',
    'Ratio of minimum-variance (deadtime-limited) variance to actual variance; near 1 = loop close to theoretical best.',
  ],
  [
    'cpm',
    'Desborough & Miller headline finding?',
    'Only about a third of industrial loops performed acceptably; many were in manual or oscillating.',
  ],
  [
    'sid',
    'Test duration rule of thumb for MPC step testing?',
    'Roughly 6–10× the longest time to steady state per MV for single-variable tests, with many moves; PRBS/GBN can test simultaneously.',
  ],
  [
    'sid',
    'PRBS switching time guideline?',
    'Minimum switch time ≈ 1/3 to 1/2 of the shortest dominant time constant of interest.',
  ],
  [
    'sid',
    'Why is ARX biased with coloured noise/drift?',
    'The equation-error structure assumes white noise through 1/A; drift correlates with regressors. OE/BJ or differencing helps.',
  ],
  [
    'sid',
    'What is collinearity in MPC models?',
    'Nearly parallel gain vectors (ill-conditioned gain matrix) → large, opposing MV moves for small CV changes. Check condition number / SVD.',
  ],
  [
    'mpc',
    'What does DMC stand for and who invented it?',
    'Dynamic Matrix Control — Cutler & Ramaker, Shell Oil, late 1970s.',
  ],
  [
    'mpc',
    'Receding horizon principle?',
    'Optimise a sequence of moves over the horizon, implement only the first, measure, then re-optimise next execution.',
  ],
  [
    'mpc',
    'Role of the bias (feedback) term in DMC?',
    'Prediction error at current time is assumed constant over the horizon — gives offset-free control (integral action).',
  ],
  [
    'mpc',
    'Effect of increasing move suppression?',
    'Smaller, smoother MV moves; slower CV response; better robustness to model error.',
  ],
  [
    'mpc',
    'Prediction horizon P guideline?',
    'Cover at least the settling time of the slowest response (≈ steady-state time) to see final effects of moves.',
  ],
  [
    'mpc',
    'What does the steady-state LP/QP layer do?',
    'Finds optimal, feasible steady-state targets for CVs and MVs given limits and costs; dynamic controller drives toward them.',
  ],
  [
    'mpc',
    'Zone (range) control?',
    'CV is only penalised outside its high/low limits — frees degrees of freedom for optimisation.',
  ],
  [
    'mpc',
    'What is an MV ideal resting value (IRV)?',
    'A target the MV drifts toward when spare degrees of freedom exist — used to push economics (e.g. minimise reboiler duty).',
  ],
  [
    'inf',
    'Purpose of lab bias update in an inferential?',
    'Correct slow model drift by comparing the time-aligned prediction to lab results and filtering the difference into a bias.',
  ],
  [
    'inf',
    'PLS advantage over MLR for inferentials?',
    'Handles collinear inputs by projecting onto latent variables that maximise covariance with the output.',
  ],
  [
    'opt',
    'Why do LP solutions sit at vertices?',
    'A linear objective over a convex polytope reaches its optimum at a vertex — so MPC LPs jump between active constraint sets.',
  ],
  [
    'opt',
    'Main RTO steps?',
    'Steady-state detection → data reconciliation → parameter estimation → optimisation → target validation → pass to MPC.',
  ],
  [
    'proc',
    'LV vs DV distillation configuration?',
    'LV: reflux (L) and boilup (V) control compositions, D/B control levels. DV: distillate and boilup for compositions; reflux on drum level.',
  ],
  [
    'proc',
    'What is a surge control line?',
    'A line offset from the surge limit (by a margin, e.g. 10 %) at which the anti-surge controller opens the recycle valve.',
  ],
  [
    'proc',
    'Common LNG train MPC objective?',
    'Maximise LNG production subject to refrigerant compressor power/speed, driver limits, cold-box approach temperatures and product specs.',
  ],
  [
    'proj',
    'Same-limit rule for benefits?',
    'If variance reduces, the average can move toward the limit by the reduction in (k·σ) while keeping the same violation probability.',
  ],
  [
    'proj',
    'Typical APC benefit range?',
    'Often 2–6 % throughput or 1–4 % energy improvement on the targeted unit, frequently paying back in months.',
  ],
  [
    'proj',
    'Main reasons APC gets switched off?',
    'Poor models, operator distrust, bad tuning, unmaintained inferentials/analysers, changed constraints, no ownership.',
  ],
  [
    'inst',
    'Where must APC sit relative to the SIS?',
    'Entirely outside it — the SIS is independent; APC only writes to BPCS setpoints/outputs within operator-approved limits.',
  ],
].map((c, i) => ({ id: 'c' + i, d: c[0], q: c[1], a: c[2] }));
