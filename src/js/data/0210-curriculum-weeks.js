/* The 52-week curriculum: title, domain, topic, objectives, resources, lab, plant task and deliverable for each week */
// 52-week curriculum
const W = (n, t, d, a, o, r, lab, apply, build, kw) => ({ n, t, d, a, o, r, lab, apply, build, kw });
const WEEKS = [
  W(
    1,
    'The control hierarchy & the APC value case',
    'proj',
    'hier',
    [
      'Explain the layers: field → regulatory → ARC → MPC → RTO → planning',
      'Describe how variance reduction lets you move closer to constraints',
      'List the typical benefit categories and their size',
    ],
    ['king', 'qin_badgwell', 'controlglobal', 'mcmillan_unleashed'],
    {
      id: 'loop:flow',
      task: 'Open every lab once. In Loop Tuning, run the flow loop with default tuning and note IAE, overshoot and Ms.',
    },
    'Sketch the control hierarchy for one Woodside train you support. Where is the money? Which constraints are active most of the time?',
    'One-page “APC value map” for your unit: constraints, economics, current control layer.',
    'advanced process control overview benefits'
  ),
  W(
    2,
    'Laplace, transfer functions & FOPDT',
    'dyn',
    'fopdt',
    [
      'Derive the first-order response and the 63.2 % rule',
      'Identify K, τ, θ from a step test',
      'Use the half rule to reduce higher-order models',
    ],
    ['seborg', 'apm_pdc', 'controlguru', 'learncheme'],
    {
      id: 'tool:fit',
      task: 'Use the Step-Test Fitter on three data sets. Then run Loop Tuning in manual with an OP step and fit K, τ, θ yourself.',
    },
    'Pull a historian step (OP move in manual) for a real loop and fit FOPDT parameters.',
    'FOPDT parameter table for 5 loops on your unit.',
    'first order plus dead time model step test'
  ),
  W(
    3,
    'Integrating, inverse-response & higher-order processes',
    'dyn',
    'dyn2',
    [
      'Recognise integrating and near-integrating behaviour (τ ≫ θ)',
      'Explain inverse response and its root cause (RHP zero)',
      'Compute the lag-dominant vs deadtime-dominant ratio θ/τ',
    ],
    ['seborg', 'skogestad_simc', 'apm_pdc'],
    {
      id: 'loop:level',
      task: 'Run the drum level loop (integrating). Compare SIMC τc=θ vs smooth tuning — watch OP travel vs level deviation.',
    },
    'Find an integrating loop (level, pressure in a gas header) and a near-integrating one in your plant.',
    'Classify 20 loops on your unit by dynamics type.',
    'integrating process control level'
  ),
  W(
    4,
    'First-principles dynamic modeling',
    'dyn',
    'model',
    [
      'Write mass, component and energy balances for a tank, exchanger and drum',
      'Linearise around an operating point',
      'Simulate in Python (GEKKO / SciPy)',
    ],
    ['apm_pdc', 'gekko', 'bequette', 'python_control'],
    {
      id: 'tool:fit',
      task: 'Write a 30-line Python model of a heated tank. Compare its step response to an FOPDT fit.',
    },
    'Choose one critical unit item (e.g. separator, cold box) and write its governing balances.',
    'Jupyter notebook: heated-tank model + linearisation + FOPDT comparison.',
    'dynamic process modeling python gekko'
  ),
  W(
    5,
    'Measurements, noise & filtering',
    'inst',
    'meas',
    [
      'Know the dynamics and failure modes of flow, level, pressure, temperature and analyser measurements',
      "Choose a PV filter without adding phase lag you can't afford",
      'Understand analyser sample-time and deadtime',
    ],
    ['liptak', 'mcmillan_tuning', 'controlglobal'],
    {
      id: 'loop:flow',
      task: 'Add measurement noise and a PV filter in Loop Tuning. Find the filter time where Ms starts to degrade.',
    },
    'Review an analyser loop: sample time, deadtime, validation logic.',
    'Measurement health checklist for your unit.',
    'process measurement noise filtering control'
  ),
  W(
    6,
    'Control valves: characteristics, stiction & backlash',
    'inst',
    'valve',
    [
      'Explain installed vs inherent characteristics',
      'Detect stiction from PV/OP patterns',
      'Know positioner, actuator and sizing basics',
    ],
    ['mcmillan_tuning', 'choudhury_stiction', 'liptak'],
    {
      id: 'loop:pressure',
      task: 'Enable stiction (S=2, J=1) in Loop Tuning. Observe the limit cycle and the square OP/PV signature.',
    },
    'Look for stiction signatures on 3 loops (triangular OP, square PV).',
    'Valve health report: top 5 suspect valves with evidence.',
    'control valve stiction detection'
  ),
  W(
    7,
    'The PID algorithm in depth',
    'pid',
    'pid',
    [
      'Ideal vs series vs parallel forms and unit conversions',
      'P/I/D on error vs PV; derivative kick; setpoint weighting',
      'Anti-windup and bumpless transfer',
    ],
    ['astrom_pid', 'controlguru', 'mcmillan_tuning', 'king'],
    {
      id: 'loop:temp',
      task: 'Compare PI vs PID on the temperature loop. Turn derivative on/off; watch OP noise vs IAE.',
    },
    'Document the PID form and units used in your DCS (Yokogawa / Honeywell / DeltaV).',
    'Cheat-sheet: your DCS PID algorithm, units, conversion formulas.',
    'PID algorithm forms derivative kick anti windup'
  ),
  W(
    8,
    'Tuning I: Lambda, IMC & SIMC',
    'pid',
    'tune',
    [
      'Apply Lambda tuning for self-regulating and integrating loops',
      'Choose λ / τc for robustness vs speed',
      'Coordinate tuning across loops (λ ratios)',
    ],
    ['skogestad_simc', 'controlguru', 'mcmillan_tuning', 'astrom_pid'],
    { id: 'tool:tune', task: 'Use the Tuning Calculator on all 5 Loop Lab presets, then verify each in Loop Tuning.' },
    "Retune one real loop with Lambda (with operations' blessing). Record before/after.",
    'Before/after tuning report with trend screenshots.',
    'lambda tuning IMC SIMC PID'
  ),
  W(
    9,
    'Tuning II: classic rules, autotuners & robustness',
    'pid',
    'robust',
    [
      'Contrast Ziegler–Nichols, Cohen–Coon, AMIGO vs Lambda',
      'Use Ms, gain margin and phase margin as robustness targets',
      'Read a Nyquist plot',
    ],
    ['astrom_pid', 'skogestad_mvfc', 'brunton'],
    { id: 'loop:temp', task: 'Apply ZN, Cohen-Coon, AMIGO and SIMC to the temperature loop. Rank them by IAE and Ms.' },
    'Estimate Ms for three tuned loops on your unit using identified models.',
    'Robustness table and Nyquist screenshots.',
    'gain margin phase margin nyquist PID robustness'
  ),
  W(
    10,
    'Frequency response & stability',
    'dyn',
    'robust',
    ['Bode plots of FOPDT; deadtime phase lag', 'Ultimate gain/period; relay test', 'Resonance, oscillation diagnosis'],
    ['seborg', 'brunton', 'douglas'],
    {
      id: 'loop:comp',
      task: 'Increase Kc on the composition loop until it oscillates. Record Ku and Pu, compare to ZN predictions.',
    },
    'Find an oscillating loop; estimate its period and suspect the cause (tuning, valve, interaction).',
    'Oscillation diagnosis write-up.',
    'bode plot frequency response control'
  ),
  W(
    11,
    'Level control: tight vs averaging',
    'pid',
    'level',
    [
      'Choose between tight and averaging level control',
      'Use surge capacity to filter flow disturbances',
      'Tune integrating loops by arrest time',
    ],
    ['mcmillan_tuning', 'controlguru', 'king'],
    {
      id: 'loop:level',
      task: 'Tune the drum level for averaging: allow ±10 % level swing, minimise outlet flow movement.',
    },
    'Identify every level loop that feeds a downstream unit; are they averaging where they should be?',
    'Level control philosophy for your unit.',
    'averaging level control surge tank tuning'
  ),
  W(
    12,
    'Phase 1 capstone: base-layer audit',
    'cpm',
    'cpm',
    [
      'Run a full regulatory audit: modes, tuning, valves, instruments',
      'Prioritise fixes by economic impact',
      'Present findings to operations',
    ],
    ['desborough_miller', 'jelali', 'controlstation'],
    { id: 'loop:pressure', task: 'Audit all 5 Loop Lab presets: tune each, record Ms and IAE, build a scorecard.' },
    'Run the audit on a real unit: % loops in normal mode, oscillating, saturated.',
    'Base-layer audit report + prioritised action list.',
    'control loop audit performance assessment'
  ),
  W(
    13,
    'Cascade control',
    'arc',
    'cascade',
    [
      'When cascade helps (fast secondary, disturbance in secondary)',
      'Tuning order: inner first; 3–5× speed separation',
      'Mode handling, initialisation and windup',
    ],
    ['seborg', 'king', 'controlguru', 'shinskey'],
    {
      id: 'arc:cascade',
      task: 'Run the fired heater: single loop vs cascade. Increase fuel-pressure drop and compare.',
    },
    'List the cascades on your unit. Are inner loops in AUTO/CAS? Are speed ratios correct?',
    'Cascade review checklist + one cascade redesign proposal.',
    'cascade control fired heater'
  ),
  W(
    14,
    'Feedforward & ratio control',
    'arc',
    'ff',
    [
      'Static vs dynamic feedforward; lead-lag and deadtime compensation',
      'Ratio control and its relation to feedforward',
      'Feedforward gain errors and trim',
    ],
    ['seborg', 'king', 'controlguru', 'shinskey'],
    {
      id: 'arc:ff',
      task: 'Exchanger: compare FB only, static FF, dynamic FF. Then add a 30 % FF gain error. Also run Ratio control.',
    },
    'Find a measured disturbance (feed rate, ambient temperature) worth feeding forward.',
    'Feedforward design sheet with identified Gd/Gp and lead-lag settings.',
    'feedforward control lead lag ratio'
  ),
  W(
    15,
    'Override & selector control',
    'arc',
    'override',
    [
      'Constraint control with high/low selectors',
      'External reset feedback to prevent windup',
      'Operator visibility of the active controller',
    ],
    ['shinskey', 'mcmillan_tuning', 'king'],
    {
      id: 'arc:override',
      task: 'Compare no anti-windup, clamp-only, and external reset feedback. Explain the pressure overshoot.',
    },
    'Find selector logic on compressors or fired heaters. Which anti-windup method is used?',
    'Override strategy diagram for a compressor or furnace.',
    'override selector control external reset feedback'
  ),
  W(
    16,
    'Split range & valve-position (mid-ranging) control',
    'arc',
    'split',
    [
      'Design split-range with correct gaps/overlaps and gain matching',
      'Use valve-position control to optimise a slow MV',
      'Alternatives: two controllers with offset setpoints',
    ],
    ['mcmillan_tuning', 'king', 'shinskey'],
    {
      id: 'arc:split',
      task: 'Split-range pressure control: compare no-gap vs a 10 % deadband at the split. Watch the limit cycle.',
    },
    'Review a split-range loop: are the valve gains matched? Is there a deadband?',
    'Split-range characterisation sheet.',
    'split range control valve position control'
  ),
  W(
    17,
    'Deadtime compensation',
    'arc',
    'smith',
    ['Smith predictor and IMC structure', 'Sensitivity to deadtime model error', 'When to use MPC instead'],
    ['seborg', 'astrom_pid', 'bequette'],
    { id: 'arc:smith', task: 'Compare PI, Smith predictor, and Smith with 25 % then 50 % deadtime error.' },
    'Identify a deadtime-dominant loop (analyser, long transport line).',
    'Deadtime compensation recommendation memo.',
    'smith predictor dead time compensation'
  ),
  W(
    18,
    'Nonlinearity: characterisation & gain scheduling',
    'arc',
    'nonlin',
    [
      'Log transforms for high-purity composition',
      'Valve and process characterisation',
      'Gain scheduling on throughput',
    ],
    ['skogestad_mvfc', 'king', 'shinskey'],
    {
      id: 'loop:comp',
      task: 'Run the composition loop at K=1.2 and at K=2.4 with the same tuning. Design a gain schedule.',
    },
    'Find a loop whose behaviour changes with rate. Plot gain vs throughput.',
    'Gain schedule table for one loop.',
    'gain scheduling nonlinear process control'
  ),
  W(
    19,
    'Interaction, RGA & decoupling',
    'arc',
    'rga',
    [
      'Compute RGA, Niederlinski index and condition number',
      'Choose pairings; spot ill-conditioned systems',
      'Static and dynamic decouplers',
    ],
    ['skogestad_mvfc', 'seborg', 'wood_berry'],
    {
      id: 'tool:rga',
      task: 'Compute the RGA of Wood–Berry and Shell fractionator. Then run Wood–Berry with decentralised PI in MPC Studio.',
    },
    'Pick a 2×2 on your unit (e.g. top/bottom temperature) and compute its RGA.',
    'Pairing analysis with recommendation.',
    'relative gain array pairing decoupling'
  ),
  W(
    20,
    'Control performance monitoring',
    'cpm',
    'cpm',
    [
      'KPIs: service factor, % time in mode, oscillation index, Harris index',
      'Automated oscillation and stiction detection',
      'Turn monitoring into a work process',
    ],
    ['desborough_miller', 'harris_index', 'jelali', 'thornhill'],
    {
      id: 'loop:temp',
      task: 'Detune then aggressively tune the temperature loop. Compute variance and IAE — relate to Harris index concept.',
    },
    'Build a weekly loop KPI report from historian data.',
    'CPM dashboard spec (KPIs, thresholds, owners).',
    'control performance monitoring harris index'
  ),
  W(
    21,
    'Plantwide control & inventory structure',
    'proc',
    'plantwide',
    [
      'Throughput manipulator (TPM) placement',
      'Self-consistent inventory control',
      "Skogestad's top-down/bottom-up procedure",
    ],
    ['luyben_plantwide', 'skogestad_plantwide', 'te_process'],
    { id: 'tool:rga', task: 'Read the Tennessee Eastman problem and sketch its inventory control structure.' },
    'Where is the TPM on your train? Is inventory control consistent with it?',
    'Plantwide control structure diagram for one train.',
    'plantwide control throughput manipulator Skogestad'
  ),
  W(
    22,
    'Distillation control fundamentals',
    'proc',
    'distill',
    [
      'Energy balance vs material balance schemes (LV, DV, LB…)',
      'Tray temperature selection and pressure compensation',
      'Dual composition control & interaction',
    ],
    ['luyben_distill', 'kister', 'skogestad_mvfc', 'wood_berry'],
    { id: 'mpc:woodberry', task: 'Wood–Berry: step XD setpoint with decentralised PI. Observe interaction on XB.' },
    'Draw the control scheme of a fractionator you support. Which configuration is it?',
    'Column control assessment with improvement list.',
    'distillation column control configuration'
  ),
  W(
    23,
    'Compressors, anti-surge & LNG regulatory layer',
    'proc',
    'compressor',
    [
      'Surge, choke, surge control line and margin',
      'Anti-surge vs performance control interaction',
      'Refrigerant compressor control in LNG (C3/MR)',
    ],
    ['mokhatab_lng', 'ccc_compressor', 'controlglobal'],
    {
      id: 'arc:override',
      task: 'Treat the override lab as a compressor: flow controller with a pressure limit. Relate to anti-surge recycle.',
    },
    'Review the anti-surge and performance controls on a refrigerant compressor at Woodside.',
    'Compressor control one-pager.',
    'compressor anti surge control LNG'
  ),
  W(
    24,
    'Phase 2 capstone: ARC strategy for a fired heater',
    'arc',
    'cascade',
    [
      'Combine cascade, feedforward, override, ratio (air/fuel) and pass balancing',
      'Write a functional specification',
      'Plan commissioning',
    ],
    ['king', 'shinskey', 'isa_51'],
    {
      id: 'arc:cascade',
      task: 'Run cascade, feedforward and override labs back-to-back; capture the best configuration for each.',
    },
    'Choose a real heater/reboiler and redesign its ARC.',
    'Functional Design Specification (FDS) for a heater ARC package.',
    'fired heater combustion control cross limiting'
  ),
  W(
    25,
    'Inferentials I: soft-sensor design',
    'inf',
    'inferential',
    [
      'Choose inputs from process knowledge',
      'Lab bias updating and timestamping',
      'Validation, outlier rejection and analyser fallback',
    ],
    ['kadlec_soft', 'king', 'fortuna_soft'],
    {
      id: 'sysid',
      task: 'Use System ID with heavy noise and drift to feel how bias update and model structure matter.',
    },
    'Find a lab-measured quality on your unit that would benefit from an inferential.',
    'Inferential specification: inputs, model form, bias update logic.',
    'soft sensor inferential process industry'
  ),
  W(
    26,
    'Inferentials II: regression, PLS & first-principles',
    'inf',
    'inferential',
    [
      'Multiple linear regression, PCA, PLS',
      'Dynamic compensation of inputs',
      'First-principles (e.g. pressure-compensated temperature) inferentials',
    ],
    ['kadlec_soft', 'sklearn', 'pandas'],
    { id: 'tool:fit', task: 'Build a PLS inferential in Python on historian data (or a public dataset).' },
    'Assemble 6 months of lab and process data for a target property.',
    'Notebook + validation plot for your inferential.',
    'PLS regression soft sensor python'
  ),
  W(
    27,
    'MPC concepts: receding horizon & step-response models',
    'mpc',
    'mpc',
    [
      'Explain prediction, horizon, receding horizon',
      'Build a step-response (FIR) model',
      'Bias (feedback) correction',
    ],
    ['qin_badgwell', 'cutler_dmc', 'rawlings', 'mathworks_mpc_vid'],
    { id: 'mpc:woodberry', task: 'Run MPC on Wood–Berry and watch the predicted trajectory update every minute.' },
    'Which MPC applications run at your site? What are their CVs/MVs/DVs?',
    'One-page MPC explainer for operators.',
    'model predictive control explained'
  ),
  W(
    28,
    'MPC math: the dynamic controller',
    'mpc',
    'dmc',
    ['Derive the DMC least-squares law', 'Role of P, M and move suppression', 'Constraint handling: QP vs clipping'],
    ['rawlings', 'camacho', 'maciejowski', 'cutler_dmc'],
    { id: 'mpc:woodberry', task: 'Vary move suppression 2 → 200 and horizons. Plot speed vs MV aggressiveness.' },
    'Find the dynamic tuning parameters in your MPC (e.g. move suppression, CV ECE / give-up).',
    'Derivation notebook: DMC from first principles in NumPy.',
    'dynamic matrix control derivation'
  ),
  W(
    29,
    'Steady-state optimizer: LP/QP targets',
    'opt',
    'lp',
    [
      'Degrees of freedom and constraint pushing',
      'LP vs QP economics; cost signs',
      'CV rank / priority and infeasibility handling',
    ],
    ['qin_badgwell', 'edgar_opt', 'king'],
    { id: 'lp', task: 'In the LP Optimizer, change costs and limits. Watch the optimum jump between vertices.' },
    'What are the LP costs in your controller and who set them? Are they current?',
    'LP cost review with economics justification.',
    'linear programming MPC steady state optimizer'
  ),
  W(
    30,
    'System ID I: plant test design',
    'sid',
    'sysid',
    [
      'Step, PRBS and GBN signals; switching time and amplitude',
      'Test duration rule of thumb',
      'Safety and operator coordination for tests',
    ],
    ['zhu_book', 'ljung', 'zhu_paper'],
    {
      id: 'sysid',
      task: 'Identify the hidden process with a step, then PRBS, then GBN at the same amplitude. Compare fit %.',
    },
    'Draft a step-test plan for one MV on a real controller.',
    'Plant test plan template with safety limits.',
    'PRBS step test design system identification'
  ),
  W(
    31,
    'System ID II: model structures & quality',
    'sid',
    'sysid',
    [
      'FIR, ARX, OE, Box-Jenkins, subspace',
      'Bias from noise/drift; why OE often wins',
      'Gain consistency and collinearity',
    ],
    ['ljung', 'sippy', 'matlab_sysid', 'zhu_book'],
    { id: 'sysid', task: 'Add drift and noise. Compare ARX vs output-error fits — explain the difference.' },
    'Review an existing model matrix: signs, gain ratios, deadtimes, unity-gain checks.',
    'Model review checklist.',
    'ARX output error model identification'
  ),
  W(
    32,
    'System ID III: closed-loop & automated testing',
    'sid',
    'sysid2',
    [
      'Closed-loop identification pitfalls',
      'Automated stepping (SmartStep, Profit Stepper)',
      'Model maintenance and adaptive approaches',
    ],
    ['zhu_paper', 'aspen_dmc3', 'honeywell_profit'],
    {
      id: 'sysid',
      task: 'Run PRBS with small amplitude (SNR ~1). Find the minimum amplitude that still yields a good model.',
    },
    'Ask your vendor/peers how automated testing is used in Woodside APC.',
    'Comparison note: manual vs automated testing.',
    'closed loop identification automated step testing MPC'
  ),
  W(
    33,
    'MPC tuning',
    'mpc',
    'mpctune',
    [
      'CV weights, ECE / equal-concern errors',
      'Move suppression vs model uncertainty',
      'Robustness to gain and deadtime error',
    ],
    ['darby_nikolaou', 'rawlings', 'king'],
    { id: 'mpc:woodberry', task: 'Add 30 % gain mismatch. Retune the controller until it is robust again.' },
    'Review a controller that operators complain about. Is it a tuning or model issue?',
    'Tuning philosophy document for your MPC.',
    'MPC tuning move suppression robustness'
  ),
  W(
    34,
    'MPC design & functional specification',
    'mpc',
    'design',
    ['Selecting CVs, MVs, DVs; sub-controllers', 'Constraint inventory and priority ranking', 'Writing the FDS'],
    ['king', 'darby_nikolaou', 'qin_badgwell'],
    {
      id: 'mpc:shell',
      task: 'Shell fractionator: set Y7 as a zone CV and U3 IRV at minimum. Observe the economic push.',
    },
    'Draft the variable list (CV/MV/DV) for a new or revamped controller.',
    'MPC FDS draft.',
    'MPC controller design functional specification'
  ),
  W(
    35,
    'Commissioning MPC',
    'plat',
    'commission',
    [
      'Prediction mode, open-loop validation, closed-loop by MV',
      'Operator training and acceptance',
      'Post-commissioning performance check',
    ],
    ['king', 'aspen_dmc3', 'honeywell_profit'],
    {
      id: 'mpc:shell',
      task: 'Commission like real life: start in Manual (prediction only), then MPC one disturbance at a time.',
    },
    'Write the commissioning sequence for your next APC project.',
    'Commissioning checklist and sign-off sheet.',
    'MPC commissioning advanced process control'
  ),
  W(
    36,
    'Commercial MPC platforms',
    'plat',
    'platforms',
    [
      'AspenTech DMC3, Honeywell Profit Controller (RMPCT), Yokogawa, Emerson, AVEVA',
      'DCS interface: watchdogs, shedding, handshake',
      'Licensing, servers, cybersecurity (IEC 62443)',
    ],
    ['aspen_dmc3', 'honeywell_profit', 'yokogawa_apc', 'emerson_mpc', 'aveva_apc', 'iec62443'],
    { id: 'mpc:woodberry', task: 'Map each concept in MPC Studio to its DMC3 / Profit Controller equivalent.' },
    'Document the APC architecture at your site (servers, OPC, DCS interface).',
    'Platform comparison matrix.',
    'DMC3 Profit Controller comparison'
  ),
  W(
    37,
    'Nonlinear & adaptive MPC',
    'mpc',
    'nmpc',
    [
      'Gain scheduling MPC, ramp/integrating CVs',
      'NMPC with first-principles models',
      'Polymer/grade change applications',
    ],
    ['rawlings', 'do_mpc', 'casadi', 'apm_do'],
    {
      id: 'mpc:woodberry',
      task: 'Change the plant gain via mismatch to emulate a new operating region. How much detuning is needed?',
    },
    'Where in your plant is a linear model inadequate?',
    'Notebook: small NMPC in do-mpc or GEKKO.',
    'nonlinear MPC python do-mpc'
  ),
  W(
    38,
    'Unit deep dive: crude & vacuum distillation',
    'proc',
    'refining',
    ['Crude unit control objectives: cut points, furnace, pumparounds', 'Typical MPC structure', 'Economic drivers'],
    ['king', 'kister', 'hydrocarbon_proc'],
    { id: 'mpc:shell', task: 'Interpret the Shell fractionator as a crude-like column: draws vs end points.' },
    'Compare to your Citgo experience — what did the crude MPC push against?',
    'Crude unit APC reference design.',
    'crude distillation unit advanced process control'
  ),
  W(
    39,
    'Unit deep dive: FCC & reforming',
    'proc',
    'refining',
    [
      'FCC heat balance, regenerator, wet gas compressor constraints',
      'Reformer WAIT and octane control',
      'Typical CVs/MVs',
    ],
    ['sadeghbeigi', 'king', 'hydrocarbon_proc'],
    {
      id: 'lp',
      task: 'Build an LP: two MVs, constraints from wet gas compressor and regenerator temperature (edit costs/limits).',
    },
    'Write down the 10 most common FCC APC constraints from your experience.',
    'FCC APC case study write-up.',
    'FCC advanced process control'
  ),
  W(
    40,
    'Phase 3 capstone: full MPC on the Shell fractionator',
    'mpc',
    'design',
    [
      'Design, tune and test a complete 3×3 controller',
      'Handle measured and unmeasured disturbances',
      'Demonstrate constraint pushing',
    ],
    ['prett_morari', 'rawlings', 'qin_badgwell'],
    {
      id: 'mpc:shell',
      task: 'Full scenario: setpoints, both disturbances, 20 % mismatch, MV limits. Document performance.',
    },
    'Present the capstone to a colleague as if it were a real project.',
    'Capstone report with trends and tuning rationale.',
    'Shell heavy oil fractionator control problem'
  ),
  W(
    41,
    'Unit deep dive: LNG liquefaction',
    'proc',
    'lng',
    [
      'AGRU, dehydration, scrub column, liquefaction (C3MR / DMR), NRU, end-flash',
      'LNG MPC: production max subject to compressor power, temperature approach',
      'Ambient-driven constraints',
    ],
    ['mokhatab_lng', 'lng_apc_papers', 'controlglobal'],
    { id: 'lp', task: 'Frame an LNG train LP: maximise LNG subject to C3 and MR compressor power limits.' },
    'Map the MPC(s) on a Woodside LNG train: which constraint is active on a hot day?',
    'LNG train APC opportunity map.',
    'LNG plant advanced process control'
  ),
  W(
    42,
    'Unit deep dive: ethylene cracker & cold end',
    'proc',
    'ethylene',
    [
      'Furnace severity/coil outlet temperature control',
      'Cold end: demethanizer, deethanizer, C2 splitter',
      'Recovery vs energy trade-offs',
    ],
    ['ethylene_apc', 'kister', 'king'],
    { id: 'mpc:woodberry', task: 'Treat Wood–Berry as a C2 splitter; tighten XD purity and watch steam cost rise.' },
    'Relate to your cold-end trainer project and Sasol experience.',
    'Ethylene cold-end control philosophy.',
    'ethylene plant cold end control'
  ),
  W(
    43,
    'Utilities & energy optimisation',
    'opt',
    'utilities',
    [
      'Steam header balancing, boiler load allocation',
      'Fuel gas balancing and flaring minimisation',
      'Power/steam letdown economics',
    ],
    ['edgar_opt', 'king', 'controlglobal'],
    { id: 'lp', task: 'Use the LP to allocate load between two boilers with different efficiencies.' },
    'What is the marginal cost of steam at your site? Who knows it?',
    'Utilities optimisation opportunity list.',
    'steam system optimization boiler load allocation'
  ),
  W(
    44,
    'Real-time optimisation (RTO)',
    'opt',
    'rto',
    [
      'Steady-state detection, data reconciliation, parameter estimation',
      'RTO-MPC interface and target passing',
      'Why many RTOs fail; sustainment',
    ],
    ['edgar_opt', 'biegler', 'pyomo', 'apm_do'],
    { id: 'lp', task: 'Use the LP as a mini-RTO: update a cost, re-optimise, pass targets to MPC (manually).' },
    'Does your site run RTO? If not, what would justify it?',
    'RTO feasibility screening.',
    'real time optimization refinery'
  ),
  W(
    45,
    'Benefits estimation & post-audits',
    'proj',
    'benefits',
    [
      'Same-limit / same-percent rule for variance reduction',
      'Capacity, yield, energy benefits; NPV and payback',
      'Before/after audit statistics',
    ],
    ['king', 'mcmillan_unleashed', 'controlglobal'],
    { id: 'tool:benefit', task: 'Use the Benefits Estimator for a throughput push and an energy reduction case.' },
    'Estimate the benefit of one improvement on your unit with real numbers.',
    'Benefits case with assumptions and sensitivity.',
    'APC benefits estimation variance reduction'
  ),
  W(
    46,
    'Sustainment: keeping APC alive',
    'cpm',
    'sustain',
    [
      'Service factor, CV limit health, MV wind-up',
      'Model degradation and re-testing triggers',
      'APC sustainment organisation',
    ],
    ['desborough_miller', 'jelali', 'aspen_watch'],
    {
      id: 'mpc:shell',
      task: 'Run the Shell controller with 30 % mismatch and observe what degradation looks like on trends.',
    },
    'Calculate the service factor of each MPC at your site for the last 90 days.',
    'Sustainment KPI dashboard.',
    'APC sustainment service factor'
  ),
  W(
    47,
    'Data, Python & machine learning for APC',
    'plat',
    'data',
    [
      'Historian extraction and cleaning',
      'Pandas, SciPy, scikit-learn for control engineers',
      'Where ML helps, where it hurts',
    ],
    ['pandas', 'sklearn', 'python_control', 'jupyter'],
    { id: 'tool:fit', task: 'Automate step-test fitting for 20 loops in Python.' },
    'Build a small Python toolkit for your daily APC work.',
    'Git repo: your APC Python toolkit.',
    'python for process control engineers'
  ),
  W(
    48,
    'Safety, alarms & HMI',
    'inst',
    'safety',
    [
      'ISA-18.2 alarm management lifecycle',
      'ISA-101 high-performance HMI for APC',
      'SIS boundaries (IEC 61511), MOC for APC changes',
    ],
    ['isa182', 'isa101', 'iec61511', 'hollifield_alarm', 'hp_hmi'],
    {
      id: 'arc:override',
      task: 'Review the override lab: what alarms and HMI cues would an operator need when the override is active?',
    },
    'Review APC-related alarms and the MOC process at your site.',
    'APC safety & MOC checklist.',
    'ISA 18.2 alarm management'
  ),
  W(
    49,
    'Operators, engagement & change management',
    'proj',
    'people',
    [
      'Why controllers get switched off',
      'Operator training and trust-building',
      'Communicating APC value to management',
    ],
    ['king', 'controlglobal'],
    { id: 'mpc:woodberry', task: 'Explain the Wood–Berry controller to a non-engineer using only the trend screen.' },
    'Interview two operators about APC: what do they like / hate?',
    'Operator engagement plan.',
    'operator acceptance advanced process control'
  ),
  W(
    50,
    'Leading an APC program',
    'proj',
    'leader',
    [
      'Program roadmap, standards and governance',
      'Vendor selection & contract strategy',
      'Building and mentoring a team',
    ],
    ['king', 'mcmillan_unleashed', 'isa_cap'],
    { id: 'tool:benefit', task: 'Rank five candidate projects by benefit/effort.' },
    'Draft a 3-year APC roadmap for your area.',
    'APC program roadmap.',
    'APC program management'
  ),
  W(
    51,
    'Mastery review & certification prep',
    'proj',
    'capstone',
    ['Cross-domain review of all flashcards', 'ISA CAP body of knowledge self-check', 'Mock design review'],
    ['isa_cap', 'seborg', 'king'],
    { id: 'mpc:shell', task: 'Time yourself: re-do the Phase 2 and Phase 3 capstones from scratch.' },
    'Ask a peer to grill you on any unit you support.',
    'Self-assessment: re-score all 12 domains.',
    'ISA certified automation professional exam'
  ),
  W(
    52,
    'Master capstone: teach it',
    'proj',
    'capstone',
    ['Present an APC program plan', 'Teach one module to junior engineers', 'Plan your next year of growth'],
    ['king', 'controlglobal'],
    { id: 'mpc:woodberry', task: 'Record a short walkthrough of any lab as a training video for your team.' },
    'Deliver a lunch-and-learn at work.',
    'Training module + personal development plan for year 2.',
    'teaching control engineering'
  ),
];
