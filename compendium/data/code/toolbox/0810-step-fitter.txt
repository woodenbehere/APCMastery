/* Tools: the step-test fitter (two-point and output-error) */
function tFit(tabs) {
  const ex = (() => {
    const m = { K: 1.8, tau: 45, theta: 12, tau2: 8 };
    const u = new Array(300).fill(0).map((_, i) => (i >= 10 ? 5 : 0));
    const y = SIM.fopdtSim(m, u, 1);
    const r = SIM.rng(5);
    return y.map((v, i) => `${i},${(50 + v + 0.08 * SIM.gauss(r)).toFixed(3)}`).join('\n');
  })();
  view.innerHTML = `<h2>Step-test fitter</h2>${tabs}<div class="card"><p class="small muted">Paste time,PV pairs (one per line, CSV) from a manual OP step. Enter the OP step size and when it happened. The tool fits FOPDT with the two-point (Smith 28.3/63.2 %) method and an output-error optimisation.</p><textarea id="fd" style="min-height:140px;font-family:var(--mono);font-size:12px">${ex}</textarea>
    <div class="ctl" style="margin-top:8px"><label class="f">OP step size (%)<input type="number" step="any" id="fo" value="5"></label><label class="f">Step time<input type="number" step="any" id="ft" value="10"></label><button class="pri" id="fgo">Fit model</button></div></div><div class="grid g3" id="fres"></div><div class="card"><canvas id="fc"></canvas></div>${footer()}`;
  const go = () => {
    const rows = $('#fd')
      .value.trim()
      .split(/\n+/)
      .map(l => l.split(/[,;\t ]+/).map(Number))
      .filter(r => r.length >= 2 && isFinite(r[0]) && isFinite(r[1]));
    if (rows.length < 10) {
      $('#fres').innerHTML = '<div class="kpi bad">Need at least 10 data rows.</div>';
      return;
    }
    const t = rows.map(r => r[0]),
      y = rows.map(r => r[1]),
      du = num($('#fo').value, 1),
      ts = num($('#ft').value, 0);
    const pre = y.filter((_, i) => t[i] <= ts);
    const y0 = pre.length ? pre.reduce((a, b) => a + b) / pre.length : y[0];
    const tail = y.slice(-Math.max(3, Math.floor(y.length * 0.08)));
    const yf = tail.reduce((a, b) => a + b) / tail.length;
    const dy = yf - y0;
    const cross = fr => {
      for (let i = 0; i < y.length; i++) if (t[i] >= ts && (y[i] - y0) / dy >= fr) return t[i] - ts;
      return null;
    };
    const t28 = cross(0.283),
      t63 = cross(0.632);
    const tau2p = 1.5 * (t63 - t28),
      th2p = Math.max(0, t63 - tau2p),
      K = dy / du;
    const dt = (t[t.length - 1] - t[0]) / (t.length - 1);
    const u = t.map(x => (x >= ts ? du : 0));
    const oe = SIM.sysid.fitOE(u, y, dt, { K, tau: Math.max(tau2p / dt, 1), theta: th2p / dt });
    oe.tau *= dt;
    oe.theta *= dt;
    const sim = m => SIM.fopdtSim({ K: m.K, tau: m.tau / dt, theta: m.theta / dt }, u, dt).map(v => v + y0);
    $('#fres').innerHTML =
      `<div class="kpi"><div class="l">Two-point method</div><div class="mono small">K = ${f2(K, 3)}<br>τ = ${f2(tau2p, 2)}<br>θ = ${f2(th2p, 2)}</div><div class="tiny muted">t28 = ${f2(t28, 1)}, t63 = ${f2(t63, 1)}</div></div><div class="kpi"><div class="l">Output-error fit</div><div class="mono small">K = ${f2(oe.K, 3)}<br>τ = ${f2(oe.tau, 2)}<br>θ = ${f2(oe.theta, 2)}</div><div class="tiny muted">fit ${f2(SIM.fitPct(y, sim(oe)), 1)}%</div></div><div class="kpi"><div class="l">Next steps</div><div class="small">θ/τ = ${f2(oe.theta / oe.tau, 2)}<br><a href="#/tools/tune">Open the tuning calculator →</a></div></div>`;
    redraw = () =>
      CH.line($('#fc'), {
        series: [
          { x: t, y, color: getVar('--pv'), label: 'data' },
          { x: t, y: sim({ K, tau: tau2p, theta: th2p }), color: '#f59e0b', label: 'two-point', dash: [5, 3] },
          { x: t, y: sim(oe), color: '#22c55e', label: 'output-error' },
        ],
        title: 'Step response fit',
        height: 260,
        xLabel: 'time',
        vlines: [{ x: ts, label: 'OP step' }],
      });
    redraw();
  };
  $('#fgo').onclick = go;
  go();
}
