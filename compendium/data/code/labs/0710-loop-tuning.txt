/* Loop Tuning Studio screen: process and controller inputs, tuning rules, trends, metrics and Nyquist */
/* ----- Loop tuning lab ----- */
let loopPrev = null,
  loopCfg = null;
function labLoop(preset) {
  preset = SIM.loopPresets[preset] ? preset : 'temp';
  if (!loopCfg || loopCfg.preset !== preset) {
    const P = SIM.loopPresets[preset];
    const ap = SIM.approx(P);
    const t = SIM.tuning(ap)[1];
    loopCfg = {
      preset,
      proc: { type: P.type, K: P.K, tau1: P.tau1, tau2: P.tau2, theta: P.theta },
      pid: { Kc: +t.Kc.toFixed(3), Ti: +t.Ti.toFixed(2), Td: 0 },
      T: P.T,
      sp: P.sp,
      load: P.load,
      noise: P.noise,
      pvFilter: 0,
      S: 0,
      J: 0,
      manual: false,
      lf: 1,
    };
    loopPrev = null;
  }
  const c = loopCfg,
    P = SIM.loopPresets[preset];
  const inp = (id, v, lab, step = 'any') =>
    `<label class="f">${lab}<input type="number" id="${id}" value="${v}" step="${step}"></label>`;
  view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🎛️ Loop Tuning Studio</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(SIM.loopPresets)
      .map(([k, v]) => `<a class="btn sm ${k === preset ? 'on' : ''}" href="#/lab/loop/${k}">${esc(v.name)}</a>`)
      .join('')}</div>
    <div class="grid g2"><div class="card"><h4 style="margin-top:0">Process (time unit: ${P.unit})</h4><div class="ctl">
      <label class="f">Type<select id="ptype"><option value="self" ${c.proc.type === 'self' ? 'selected' : ''}>Self-regulating</option><option value="int" ${c.proc.type === 'int' ? 'selected' : ''}>Integrating</option></select></label>
      ${inp('pK', c.proc.K, c.proc.type === 'int' ? 'K′ (%/s per %)' : 'Gain K (%/%)')}${inp('pt1', c.proc.tau1, 'τ1 lag')}${inp('pt2', c.proc.tau2, 'τ2 lag')}${inp('pth', c.proc.theta, 'Deadtime θ')}${inp('pT', c.T, 'Sim time')}${inp('psp', c.sp, 'SP step')}${inp('pld', c.load, 'Load step')}${inp('pn', c.noise, 'Noise σ')}${inp('pf', c.pvFilter, 'PV filter τf')}${inp('pS', c.S, 'Stiction S %')}${inp('pJ', c.J, 'Slip J %')}</div>
      <label class="row small" style="margin-top:8px"><input type="checkbox" id="pman" ${c.manual ? 'checked' : ''}> Open-loop test (manual: OP steps by “SP step” %)</label></div>
    <div class="card"><h4 style="margin-top:0">Controller (ISA ideal PID, D on PV)</h4><div class="ctl">${inp('cK', c.pid.Kc, 'Kc (%/%)')}${inp('cI', c.pid.Ti, 'Ti (' + P.unit + ')')}${inp('cD', c.pid.Td, 'Td (' + P.unit + ')')}</div>
      <h4>Tuning rules <span class="muted tiny">(FOPDT approx: <span id="approx"></span>)</span></h4><div class="row"><select id="rule"></select><label class="f" style="flex-direction:row;align-items:center;gap:6px" title="Lambda rules: λ = factor × τ; for an integrating process, arrest time λ = factor × 3θ">λ factor<input type="number" id="lf" value="${c.lf}" step="0.25" style="width:70px"></label><button id="apply">Apply rule</button></div>
      <div class="row" style="margin-top:10px"><button class="pri" id="run">▶ Run simulation</button><button id="clr">Clear ghost</button></div><p class="tiny muted">The grey ghost trace is your previous run, so you can compare tunings directly.</p></div></div>
    <div class="grid g4" id="kpis"></div>
    <div class="card"><canvas id="cpv"></canvas><canvas id="cop" style="margin-top:8px"></canvas></div>
    <div class="grid g2"><div class="card"><canvas id="nyq"></canvas></div><div class="card"><h4 style="margin-top:0">Robustness</h4><div id="rob" class="grid g2"></div><p class="small muted">Targets: Ms 1.2–1.6, GM ≥ 2, PM 45–60°. The red circle around −1 has radius 1/Ms. If the Nyquist curve gets close to −1, the loop is close to instability.</p><details><summary>What to try</summary><ul class="small"><li>Compare SIMC with Ziegler–Nichols: look at overshoot and Ms.</li><li>Add stiction S=2, J=1 and watch the limit cycle.</li><li>Raise the PV filter until Ms degrades.</li><li>Double K in the process without retuning. This is what happens when the plant gain changes.</li></ul></details></div></div>${footer()}`;
  const rules = () => SIM.tuning(SIM.approx(readProc()), { lambdaFactor: num($('#lf').value, 1) });
  function readProc() {
    return {
      type: $('#ptype').value,
      K: num($('#pK').value, 1),
      tau1: num($('#pt1').value, 1),
      tau2: num($('#pt2').value, 0),
      theta: num($('#pth').value, 0),
    };
  }
  const fillRules = () => {
    const ap = SIM.approx(readProc());
    $('#approx').textContent =
      ap.type === 'int'
        ? `K′=${f2(ap.K, 4)}, θ=${f2(ap.theta, 1)}`
        : `K=${f2(ap.K)}, τ=${f2(ap.tau, 1)}, θ=${f2(ap.theta, 1)}`;
    $('#rule').innerHTML = rules()
      .map(
        (r, i) =>
          `<option value="${i}">${r.name} → Kc ${f2(r.Kc, 3)}, Ti ${f2(r.Ti, 1)}${r.Td ? ', Td ' + f2(r.Td, 1) : ''}</option>`
      )
      .join('');
    $('#rule').selectedIndex = 1;
  };
  fillRules();
  ['ptype', 'pK', 'pt1', 'pt2', 'pth', 'lf'].forEach(id => $('#' + id).addEventListener('change', fillRules));
  $('#apply').onclick = () => {
    const r = rules()[$('#rule').value];
    $('#cK').value = +r.Kc.toFixed(4);
    $('#cI').value = +r.Ti.toFixed(2);
    $('#cD').value = +r.Td.toFixed(2);
    run();
  };
  $('#clr').onclick = () => {
    loopPrev = null;
    run(true);
  };
  let last = null;
  function run(noShift) {
    Object.assign(c, {
      proc: readProc(),
      pid: { Kc: num($('#cK').value), Ti: num($('#cI').value, 1e9), Td: num($('#cD').value) },
      T: num($('#pT').value, P.T),
      sp: num($('#psp').value),
      load: num($('#pld').value),
      noise: num($('#pn').value),
      pvFilter: num($('#pf').value),
      S: num($('#pS').value),
      J: num($('#pJ').value),
      manual: $('#pman').checked,
      lf: num($('#lf').value, 1),
    });
    if (!noShift && last) loopPrev = last;
    last = SIM.runLoop({
      proc: c.proc,
      pid: c.pid,
      T: c.T,
      sp: c.sp,
      load: c.load,
      noise: c.noise,
      pvFilter: c.pvFilter,
      stiction: { S: c.S, J: Math.min(c.J, c.S) },
      manual: c.manual,
    });
    const rb = SIM.robustness(c.proc, c.pid, c.pvFilter);
    last.rb = rb;
    S.stats.loopRuns++;
    if (!c.manual && rb.Ms <= 1.4 && last.m.overshoot <= 5 && last.m.settled) S.stats.robust = true;
    save();
    draw();
  }
  function draw() {
    if (!last) return;
    const m = last.m,
      rb = last.rb;
    const cls = (v, g, w) => (v <= g ? 'good' : v <= w ? 'warn' : 'bad');
    $('#kpis').innerHTML =
      `<div class="kpi"><div class="v">${f2(m.iaeSP, 1)}</div><div class="l">IAE setpoint</div></div><div class="kpi"><div class="v">${f2(m.iaeLD, 1)}</div><div class="l">IAE load</div></div><div class="kpi"><div class="v ${cls(m.overshoot, 5, 20)}">${f2(m.overshoot, 1)}%</div><div class="l">overshoot</div></div><div class="kpi"><div class="v">${m.settled ? f2(m.settle, 1) : '∞'}</div><div class="l">settling (±5 %) ${P.unit}</div></div><div class="kpi"><div class="v">${f2(m.maxDevLd, 2)}</div><div class="l">max load deviation</div></div><div class="kpi"><div class="v">${f2(m.travel, 0)}</div><div class="l">OP travel (wear)</div></div><div class="kpi"><div class="v ${cls(rb.Ms, 1.6, 2)}">${f2(rb.Ms)}</div><div class="l">Ms (max sensitivity)</div></div>${loopPrev ? `<div class="kpi"><div class="v">${f2(loopPrev.m.iaeSP + loopPrev.m.iaeLD, 0)} → ${f2(m.iaeSP + m.iaeLD, 0)}</div><div class="l">total IAE ghost → now</div></div>` : ''}`;
    $('#rob').innerHTML =
      `<div class="kpi"><div class="v ${cls(rb.Ms, 1.6, 2)}">${f2(rb.Ms)}</div><div class="l">Ms</div></div><div class="kpi"><div class="v ${rb.GM >= 2 ? 'good' : rb.GM >= 1.5 ? 'warn' : 'bad'}">${isFinite(rb.GM) ? f2(rb.GM) : '∞'}</div><div class="l">Gain margin</div></div><div class="kpi"><div class="v ${rb.PM >= 45 ? 'good' : rb.PM >= 30 ? 'warn' : 'bad'}">${rb.PM == null ? '—' : f2(rb.PM, 0) + '°'}</div><div class="l">Phase margin</div></div><div class="kpi"><div class="v">${rb.wc ? f2(1 / rb.wc, 1) : '—'}</div><div class="l">1/ωc (${P.unit})</div></div>`;
    const ser = [
      { x: last.t, y: last.sp, color: getVar('--sp'), label: 'SP', width: 1.4 },
      { x: last.t, y: last.pv, color: getVar('--pv'), label: 'PV', width: 1.6 },
    ];
    if (loopPrev)
      ser.unshift({ x: loopPrev.t, y: loopPrev.pv, color: '#64748b', label: 'PV (previous)', width: 1.4, alpha: 0.8 });
    CH.line($('#cpv'), {
      series: ser,
      title: 'PV & SP',
      yLabel: '%',
      height: 260,
      vlines: [{ x: last.t[Math.round(last.t.length / 2)], label: 'load step' }],
    });
    const os = [{ x: last.t, y: last.op, color: getVar('--op'), label: 'OP', width: 1.4 }];
    if (c.S > 0) os.push({ x: last.t, y: last.valve, color: '#f97316', label: 'valve position', width: 1.4 });
    if (loopPrev)
      os.unshift({ x: loopPrev.t, y: loopPrev.op, color: '#64748b', label: 'OP (previous)', alpha: 0.7, width: 1.2 });
    CH.line($('#cop'), {
      series: os,
      title: 'Controller output',
      yLabel: '%',
      xLabel: 'time (' + P.unit + ')',
      height: 190,
    });
    CH.nyquist($('#nyq'), rb.nyq, rb.Ms, { height: 280 });
  }
  $('#run').onclick = () => run();
  redraw = draw;
  run(true);
}
