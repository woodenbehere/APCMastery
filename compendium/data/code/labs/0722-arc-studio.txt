/* ARC Studio screen: the six scenarios, their inputs, scores and comparison charts */
const ARCS = {
  cascade: {
    name: 'Cascade',
    icon: '🔥',
    title: 'Fired heater: outlet temperature → fuel gas flow',
    desc: 'The TIC either drives the fuel valve directly (single loop) or sets the FIC setpoint (cascade). At t=450 s the fuel-gas header pressure drops. At t=1000 s the feed inlet temperature falls.',
    params: [
      ['pDrop', 'Header pressure drop (fraction)', 0.2],
      ['feedDist', 'Feed temp disturbance (°C)', -8],
    ],
    learn: 'cascade',
  },
  ff: {
    name: 'Feedforward',
    icon: '➡️',
    title: 'Exchanger outlet temperature with inlet temperature disturbance',
    desc: 'The inlet temperature steps at t=100 s and partly recovers at t=700 s. Compare feedback only, static feedforward, and dynamic (lead-lag + deadtime) feedforward.',
    params: [
      ['dist', 'Inlet temp step (°C)', -10],
      ['ffGainErr', 'FF gain error (%)', 0],
    ],
    learn: 'ff',
  },
  smith: {
    name: 'Smith predictor',
    icon: '⏳',
    title: 'Deadtime-dominant loop: θ = 4τ',
    desc: 'PI tuned with SIMC, compared with an aggressive PI wrapped in a Smith predictor, with and without deadtime model error. SP step at 20 s, load at 800 s.',
    params: [['mismatch', 'Deadtime model error (%)', 25]],
    learn: 'smith',
  },
  override: {
    name: 'Override',
    icon: '🔀',
    title: 'Flow control with high-pressure override (low selector)',
    desc: 'The FIC normally drives the valve. A downstream restriction (t=250–600 s) pushes pressure above the limit, and the PIC takes over through a low selector. Compare three anti-windup methods.',
    params: [['pLim', 'Pressure limit', 70]],
    learn: 'override',
  },
  ratio: {
    name: 'Ratio',
    icon: '⚖️',
    title: 'Ratio control: controlled flow tracks a wild flow',
    desc: 'The wild stream steps and then oscillates. With a fixed flow setpoint the blend ratio drifts. With ratio control the setpoint follows R × wild flow.',
    params: [['ratio', 'Target ratio R', 0.5]],
    learn: 'ff',
  },
  split: {
    name: 'Split range',
    icon: '✂️',
    title: 'Pressure control with vent and inert-gas valves',
    desc: 'The PIC output below 50 % opens the vent, and above 50 % opens the inert gas. The load reverses sign, which forces the OP through the split point. A deadband gap at the split is a dead zone the output must cross before either valve acts, so recovery is slower and the deviation larger.',
    params: [['gap', 'Deadband at split (% OP)', 10]],
    learn: 'split',
  },
};
const arcParams = {};
function labArc(sc) {
  const A = ARCS[sc] || ARCS.cascade;
  sc = ARCS[sc] ? sc : 'cascade';
  const pv = (arcParams[sc] = arcParams[sc] || Object.fromEntries(A.params.map(p => [p[0], p[2]])));
  view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🧩 ARC Studio</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(ARCS)
      .map(([k, v]) => `<a class="btn sm ${k === sc ? 'on' : ''}" href="#/lab/arc/${k}">${v.icon} ${v.name}</a>`)
      .join('')}</div>
    <div class="card"><h3 style="margin-top:0">${esc(A.title)}</h3><p class="small muted">${esc(A.desc)}</p>${window.APCART.D[A.learn === 'ff' && sc === 'ratio' ? 'ff' : A.learn] || ''}
    <div class="ctl">${A.params.map(p => `<label class="f">${p[1]}<input type="number" step="any" id="ap_${p[0]}" value="${pv[p[0]]}"></label>`).join('')}<button class="pri" id="arun">▶ Run</button></div><p class="tiny"><a href="#/learn/topic/${A.learn}">📘 Read the topic guide</a></p></div>
    <div id="akpi" class="grid g3"></div><div class="card" id="acharts"></div>${footer()}`;
  let res = null;
  const run = () => {
    A.params.forEach(p => (pv[p[0]] = num($('#ap_' + p[0]).value, p[2])));
    res = SIM.arc[sc === 'ff' ? 'feedforward' : sc === 'split' ? 'splitRange' : sc](pv);
    S.stats.arc[sc] = 1;
    save();
    draw();
  };
  const C1 = '#ef4444',
    C2 = '#22d3ee',
    C3 = '#22c55e',
    SP = getVar('--sp');
  const iae = (y, sp, dt = 1) => {
    let s = 0;
    for (let i = 0; i < y.length; i++) s += Math.abs(y[i] - (Array.isArray(sp) ? sp[i] : sp));
    return s * dt;
  };
  function charts(list) {
    $('#acharts').innerHTML = list.map((_, i) => `<canvas id="ac${i}" style="margin-bottom:8px"></canvas>`).join('');
    list.forEach((o, i) => CH.line($('#ac' + i), o));
  }
  function kpis(arr) {
    $('#akpi').innerHTML = arr
      .map(
        k =>
          `<div class="kpi"><div class="v" style="color:${k.c || 'inherit'}">${k.v}</div><div class="l">${k.l}</div></div>`
      )
      .join('');
  }
  function draw() {
    if (!res) return;
    if (sc === 'cascade') {
      const a = res.single,
        b = res.cascade;
      kpis([
        { v: f2(iae(a.T, a.SP, 0.5), 0), l: 'IAE single loop', c: C1 },
        { v: f2(iae(b.T, b.SP, 0.5), 0), l: 'IAE cascade', c: C2 },
        {
          v:
            f2(Math.max(...a.T.slice(900, 2000).map(v => Math.abs(v - 410))), 2) +
            ' → ' +
            f2(Math.max(...b.T.slice(900, 2000).map(v => Math.abs(v - 410))), 2),
          l: 'max dev from pressure upset (°C)',
        },
      ]);
      charts([
        {
          title: 'Heater outlet temperature (°C)',
          height: 240,
          series: [
            { x: a.t, y: a.SP, color: SP, label: 'SP', width: 1.2 },
            { x: a.t, y: a.T, color: C1, label: 'single loop' },
            { x: b.t, y: b.T, color: C2, label: 'cascade' },
          ],
          vlines: [
            { x: 450, label: 'fuel ΔP' },
            { x: 1000, label: 'feed temp' },
          ],
        },
        {
          title: 'Fuel gas flow (%)',
          height: 190,
          series: [
            { x: a.t, y: a.F, color: C1, label: 'single loop' },
            { x: b.t, y: b.F, color: C2, label: 'cascade' },
            { x: b.t, y: b.Fsp, color: SP, label: 'FIC SP (cascade)', dash: [4, 3], width: 1.2 },
          ],
        },
        {
          title: 'Fuel valve (%)',
          height: 170,
          xLabel: 'time (s)',
          series: [
            { x: a.t, y: a.V, color: C1, label: 'single' },
            { x: b.t, y: b.V, color: C2, label: 'cascade' },
          ],
        },
      ]);
    }
    if (sc === 'ff') {
      const a = res.fb,
        b = res.static,
        c = res.dynamic;
      kpis([
        { v: f2(iae(a.T, 150), 0), l: 'IAE feedback only', c: C1 },
        { v: f2(iae(b.T, 150), 0), l: 'IAE + static FF', c: SP },
        { v: f2(iae(c.T, 150), 0), l: 'IAE + dynamic FF', c: C3 },
      ]);
      charts([
        {
          title: 'Outlet temperature (°C)',
          height: 250,
          series: [
            { x: a.t, y: a.SP, color: '#64748b', label: 'SP', width: 1 },
            { x: a.t, y: a.T, color: C1, label: 'FB only' },
            { x: b.t, y: b.T, color: SP, label: 'FB + static FF' },
            { x: c.t, y: c.T, color: C3, label: 'FB + dynamic FF' },
          ],
        },
        {
          title: 'Steam valve OP (%)',
          height: 190,
          series: [
            { x: a.t, y: a.OP, color: C1, label: 'FB only' },
            { x: b.t, y: b.OP, color: SP, label: 'static' },
            { x: c.t, y: c.OP, color: C3, label: 'dynamic' },
          ],
        },
        {
          title: 'Inlet temperature disturbance (°C)',
          height: 140,
          xLabel: 'time (s)',
          series: [{ x: a.t, y: a.D, color: '#94a3b8', label: 'disturbance', step: true }],
        },
      ]);
    }
    if (sc === 'smith') {
      const a = res.pi,
        b = res.smith,
        c = res.smithErr;
      kpis([
        { v: f2(iae(a.PV, a.SP), 0), l: 'IAE PI (SIMC)', c: C1 },
        { v: f2(iae(b.PV, b.SP), 0), l: 'IAE Smith (perfect model)', c: C3 },
        { v: f2(iae(c.PV, c.SP), 0), l: `IAE Smith (θ error ${pv.mismatch}%)`, c: SP },
      ]);
      charts([
        {
          title: 'PV',
          height: 260,
          series: [
            { x: a.t, y: a.SP, color: '#64748b', label: 'SP', width: 1 },
            { x: a.t, y: a.PV, color: C1, label: 'PI' },
            { x: b.t, y: b.PV, color: C3, label: 'Smith' },
            { x: c.t, y: c.PV, color: SP, label: 'Smith, model error' },
          ],
          vlines: [{ x: 800, label: 'load' }],
        },
        {
          title: 'OP (%)',
          height: 190,
          xLabel: 'time (s)',
          series: [
            { x: a.t, y: a.OP, color: C1, label: 'PI' },
            { x: b.t, y: b.OP, color: C3, label: 'Smith' },
            { x: c.t, y: c.OP, color: SP, label: 'Smith err' },
          ],
        },
      ]);
    }
    if (sc === 'override') {
      const a = res.naive,
        b = res.clamp,
        c = res.ext;
      const mx = r => Math.max(...r.P);
      kpis([
        { v: f2(mx(a), 1), l: 'peak P — no anti-windup', c: C1 },
        { v: f2(mx(b), 1), l: 'peak P — output clamp only', c: SP },
        { v: f2(mx(c), 1), l: 'peak P — external reset', c: C3 },
      ]);
      charts([
        {
          title: 'Downstream pressure',
          height: 230,
          series: [
            { x: a.t, y: a.Plim, color: '#64748b', label: 'limit', dash: [5, 4], width: 1 },
            { x: a.t, y: a.P, color: C1, label: 'no anti-windup' },
            { x: b.t, y: b.P, color: SP, label: 'clamp' },
            { x: c.t, y: c.P, color: C3, label: 'ext. reset' },
          ],
        },
        {
          title: 'Flow',
          height: 190,
          series: [
            { x: a.t, y: a.Fsp, color: '#64748b', label: 'FIC SP', width: 1 },
            { x: a.t, y: a.F, color: C1, label: 'none' },
            { x: b.t, y: b.F, color: SP, label: 'clamp' },
            { x: c.t, y: c.F, color: C3, label: 'ext. reset' },
          ],
        },
        {
          title: 'PIC output (unselected controller winds up)',
          height: 190,
          xLabel: 'time (s)',
          series: [
            { x: a.t, y: a.OPp, color: C1, label: 'none' },
            { x: b.t, y: b.OPp, color: SP, label: 'clamp' },
            { x: c.t, y: c.OPp, color: C3, label: 'ext. reset' },
            { x: c.t, y: c.V, color: '#a78bfa', label: 'valve (ext.)', dash: [4, 3] },
          ],
        },
      ]);
    }
    if (sc === 'ratio') {
      const a = res.fixed,
        b = res.ratio;
      kpis([
        { v: f2(Math.max(...a.Q.map(Math.abs)), 1) + '%', l: 'max ratio error — fixed SP', c: C1 },
        { v: f2(Math.max(...b.Q.map(Math.abs)), 1) + '%', l: 'max ratio error — ratio control', c: C3 },
      ]);
      charts([
        {
          title: 'Flows',
          height: 230,
          series: [
            { x: a.t, y: a.W, color: '#94a3b8', label: 'wild flow' },
            { x: a.t, y: a.C, color: C1, label: 'controlled (fixed SP)' },
            { x: b.t, y: b.C, color: C3, label: 'controlled (ratio)' },
          ],
        },
        {
          title: 'Blend ratio error (% of target, filtered)',
          height: 190,
          xLabel: 'time (s)',
          series: [
            { x: a.t, y: a.Q, color: C1, label: 'fixed SP' },
            { x: b.t, y: b.Q, color: C3, label: 'ratio' },
          ],
        },
      ]);
    }
    if (sc === 'split') {
      const a = res.none,
        b = res.gap;
      const late = r => Math.max(...r.P.slice(300).map(v => Math.abs(v - 50)));
      kpis([
        { v: f2(late(a), 2), l: 'max |P − SP| — no gap', c: C3 },
        { v: f2(late(b), 2), l: `max |P − SP| — ${pv.gap} % gap`, c: C1 },
      ]);
      charts([
        {
          title: 'Vessel pressure',
          height: 230,
          series: [
            { x: a.t, y: a.SP, color: '#64748b', label: 'SP', width: 1 },
            { x: a.t, y: a.P, color: C3, label: 'no gap' },
            { x: b.t, y: b.P, color: C1, label: 'gap at split' },
          ],
        },
        {
          title: 'Controller OP (%)',
          height: 180,
          series: [
            { x: a.t, y: a.OP, color: C3, label: 'no gap' },
            { x: b.t, y: b.OP, color: C1, label: 'gap' },
          ],
          hlines: [{ y: 50, label: 'split point' }],
        },
        {
          title: 'Valve openings — gap case (%)',
          height: 170,
          xLabel: 'time (s)',
          series: [
            { x: b.t, y: b.A, color: '#f59e0b', label: 'vent A' },
            { x: b.t, y: b.B, color: '#22c55e', label: 'inert gas B' },
          ],
        },
      ]);
    }
  }
  $('#arun').onclick = run;
  redraw = draw;
  run();
}
