/* Topic guides: refining, LNG, ethylene, utilities, RTO, benefits, sustainment, data, safety, people, leadership */
art(
  'refining',
  'Refining units: crude, vacuum, FCC, reforming',
  'proc',
  `
<ul><li><b>Crude/vacuum</b>: CVs are cut points (inferred ASTM), furnace COT and passes, pumparound duties, overhead pressure, flooding. MVs are draws, pumparound flows, furnace firing and stripping steam. Economics: maximise valuable cuts and minimise energy.</li><li><b>FCC</b>: heat balance. Riser outlet temperature, regenerator temperatures and O₂, wet gas compressor and air blower limits, slide valve ΔP. MVs are feed rate, ROT, preheat and air.</li><li><b>Reformer</b>: WAIT vs octane (RON) target, H₂/HC ratio and recycle compressor limits.</li></ul>`
);

art(
  'lng',
  'LNG trains & APC',
  'proc',
  `
<p>Typical train: inlet → acid gas removal (AGRU) → dehydration → mercury removal → scrub column/NGL → liquefaction (propane-precooled mixed refrigerant, C3MR, or DMR) → end flash/NRU → storage.</p>
<ul><li><b>Main objective</b>: maximise LNG production, or minimise specific power, subject to driver power, compressor speed and surge, MCHE temperature profiles and approaches, and LNG specs (HHV, N₂, C5+).</li><li><b>Key DVs</b>: ambient temperature (it drives propane condensing and turbine power), feed gas composition and pressure.</li><li><b>Typical MVs</b>: MR composition and flows (LMR/HMR), JT valve openings, propane levels/pressures, feed rate.</li><li>MR inventory and composition control are slow and interacting, which makes them a strong MPC case.</li></ul>`
);

art(
  'ethylene',
  'Ethylene plants: furnaces & cold end',
  'proc',
  `<ul><li><b>Furnaces</b>: control coil outlet temperature (severity), the steam/HC ratio and pass balancing. Run length (coking) trades off against yield.</li><li><b>Cold end</b>: demethanizer (ethylene loss overhead), deethanizer, C2 splitter (polymer-grade ethylene at 99.95 %+) with propylene/ethylene refrigeration limits.</li><li>The economic push is recovery against refrigeration compressor power. A C2 splitter behaves like a high-purity Wood–Berry column.</li></ul>`
);

art(
  'utilities',
  'Utilities & energy optimisation',
  'opt',
  `<ul><li><b>Steam header balance</b>: letdowns vs turbines vs vents. Marginal steam cost changes with which header balances.</li><li><b>Boiler load allocation</b>: equal incremental cost. Load the most efficient boiler first, within its limits. This is an LP/QP.</li><li><b>Fuel gas</b>: balance makeup vs flaring, and Wobbe index control for turbines.</li><li><b>Cooling water / air coolers</b>: fan staging, and pressure optimisation of columns (floating pressure).</li></ul>`
);

art(
  'rto',
  'Real-time optimisation (RTO)',
  'opt',
  `${D.rto}<p>RTO uses a rigorous steady-state model. It updates model parameters from plant data, then solves an NLP to find optimal targets for the MPC. It succeeds when the model is good, the economics change often, and there are enough degrees of freedom. It fails when models degrade or ownership lapses.</p>`
);

art(
  'benefits',
  'Benefits estimation & post-audit',
  'proj',
  `
<div class="eq">Δtarget = k·(σ<sub>before</sub> − σ<sub>after</sub>) ; benefit = Δtarget × sensitivity × value × hours</div>
<ul><li>Use historian data from stable, comparable periods. Remove shutdowns and outliers.</li><li>Typical improvement assumptions: σ reduced by 35–50 % for MPC over good PID on interacting units.</li><li>Post-audit with on/off comparisons, normalising for feed and ambient conditions.</li><li>Report NPV, payback and sensitivity to the assumptions. Be conservative because credibility compounds.</li></ul>`
);

art(
  'sustain',
  'Sustaining APC',
  'cpm',
  `<ul><li><b>KPIs</b>: service factor, % MVs in service, % CVs at limits (good), % MVs at limits (could be an issue), LP objective, prediction errors.</li><li><b>Triggers to re-test</b>: persistent prediction error, a process revamp, changed catalyst, new operating region.</li><li><b>Organisation</b>: a named owner for each controller, monthly reviews with operations, and documented limit changes.</li><li>Industry experience shows APC benefits decay within 1–3 years without sustainment.</li></ul>`
);

art(
  'data',
  'Data, Python & ML for APC engineers',
  'plat',
  `
<pre>import pandas as pd, numpy as np
df = pd.read_csv('historian.csv', parse_dates=['time'], index_col='time')
df = df.resample('1min').mean().interpolate(limit=5)
# simple oscillation check: autocorrelation of control error
e = (df.SP - df.PV).dropna()
acf = [e.autocorr(l) for l in range(1, 200)]</pre>
<ul><li>Useful libraries: pandas, numpy, scipy.signal, python-control, SIPPY, scikit-learn and GEKKO.</li><li>ML is useful for inferentials, anomaly detection and pattern finding. Be careful with closed-loop data (correlation is not causation) and extrapolation.</li><li>Keep your toolkit in git and document it with notebooks.</li></ul>`
);

art(
  'safety',
  'Safety, alarms, HMI & MOC for APC',
  'inst',
  `<ul><li>APC writes only to the BPCS. The SIS is independent (IEC 61511). APC must never be a protection layer.</li><li><b>ISA-18.2</b>: alarm rationalisation. APC alarms should be few and actionable, with no alarms that fire every time the MPC shuts off.</li><li><b>ISA-101 HMI</b>: show CV limits, active constraints, MV status and why the controller is moving.</li><li><b>MOC</b>: treat limit changes, model changes and tuning changes as controlled changes, with an audit trail.</li><li><b>Cybersecurity (IEC 62443)</b>: APC servers sit between the IT and OT layers, so segment and patch them.</li></ul>`
);

art(
  'people',
  'Operators & change management',
  'proj',
  `<p>Most switched-off controllers fail for human reasons. Involve operators from the benefits study onward. Name the controller after the unit, not the vendor. Explain each move in plain language. Respond fast to complaints, and celebrate wins publicly with operations' names on them.</p>`
);
art(
  'leader',
  'Leading an APC program',
  'proj',
  `<ul><li>Have a portfolio roadmap ranked by benefit, effort and readiness of the base layer.</li><li>Set standards: naming conventions, FDS templates, a testing playbook, KPI definitions.</li><li>Vendor strategy: decide what to keep in-house and what to outsource. Own the models and the know-how.</li><li>Grow people: rotation, mentoring, a certification path (ISA CAP), and teaching through labs like these.</li></ul>`
);
art(
  'capstone',
  'Mastery & capstones',
  'proj',
  `<p>Mastery means being able to <b>explain</b>, <b>do</b> and <b>teach</b> every layer. For the capstone, choose one unit and produce the complete set: base-layer audit, ARC redesign, MPC FDS, test plan, model review, tuning rationale, benefit case and sustainment plan. Then teach it.</p>`
);

const ART = { A, D };
if (typeof module !== 'undefined' && module.exports) module.exports = ART;
else root.APCART = ART;
