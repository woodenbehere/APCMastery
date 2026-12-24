/* System ID Workbench screen: test design, identification and reveal */
/* ----- System ID lab ----- */
const SID = {
  seed: Math.floor(Math.random() * 1e6),
  kind: 'prbs',
  amp: 5,
  Tsw: 30,
  n: 1500,
  noise: 0.3,
  drift: 0,
  dist: 0,
  data: null,
  fits: null,
  reveal: false,
};
function labSysid() {
  const s = SID;
  const tr = SIM.sysid.hidden(s.seed);
  view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🔬 System ID Workbench</h2></div>
    <div class="card"><p class="small muted">A hidden process (FOPDT plus an optional second lag) sits behind this screen. Design a plant test, run it, identify a model, then reveal the truth. Time unit: 1 sample = 1 min.</p>
    <div class="ctl"><label class="f">Test signal<select id="sk">${['step', 'doublet', 'prbs', 'gbn'].map(k => `<option ${k === s.kind ? 'selected' : ''} value="${k}">${k.toUpperCase()}</option>`).join('')}</select></label><label class="f">Amplitude (% MV)<input type="number" id="sa" value="${s.amp}"></label><label class="f">Switch time / period<input type="number" id="st" value="${s.Tsw}"></label><label class="f">Test length (samples)<input type="number" id="sn" value="${s.n}"></label><label class="f">Noise σ<input type="number" step="any" id="sno" value="${s.noise}"></label><label class="f">Drift (random walk)<input type="number" step="any" id="sd" value="${s.drift}"></label><label class="f">Unmeasured upsets<input type="number" step="any" id="sdi" value="${s.dist}"></label></div>
    <div class="row" style="margin-top:10px"><button class="pri" id="srun">▶ Run plant test</button><button id="sfit" ${s.data ? '' : 'disabled'}>🧮 Identify models</button><button id="srev">${s.reveal ? 'Hide' : '👁️ Reveal'} true process</button><button id="snew">🎲 New hidden process</button></div></div>
    <div id="sres" class="grid g3"></div><div class="card"><canvas id="sc1"></canvas><canvas id="sc2" style="margin-top:8px"></canvas></div><div class="card"><canvas id="sc3"></canvas></div>
    <div class="card"><details><summary>Test design guidance</summary><ul class="small"><li>A <b>step</b> is intuitive but weak against drift. A single step gives you one look at the gain.</li><li><b>PRBS</b>: set the switch time to about ⅓ of the shortest time constant. Amplitude should be at least 3–5 × noise σ.</li><li><b>GBN</b> with a long average switch time puts more energy at low frequency, which helps gain accuracy (Zhu).</li><li>Turn on drift and compare ARX with output-error. ARX gain becomes biased.</li><li>Test length: aim for 6–10 settling times.</li></ul></details></div>${footer()}`;
  const read = () =>
    Object.assign(s, {
      kind: $('#sk').value,
      amp: num($('#sa').value, 5),
      Tsw: Math.max(1, num($('#st').value, 30)),
      n: Math.max(100, Math.min(20000, num($('#sn').value, 1500))),
      noise: num($('#sno').value),
      drift: num($('#sd').value),
      dist: num($('#sdi').value),
    });
  $('#srun').onclick = () => {
    read();
    const u = SIM.sysid.signal(s.kind, s.n, { amp: s.amp, Tsw: s.Tsw }, s.seed + s.n);
    const sim = SIM.sysid.simulate(
      tr,
      u,
      1,
      { noise: s.noise, drift: s.drift, dist: s.dist },
      s.seed + Math.floor(Math.random() * 1000)
    );
    s.data = { u, y: sim.y, yt: sim.yt };
    s.fits = null;
    labSysid();
  };
  $('#sfit').onclick = () => {
    const { u, y } = s.data;
    const arx = SIM.sysid.fitARX(u, y, 1, 80);
    const oe = SIM.sysid.fitOE(u, y, 1, { K: arx.K, tau: Math.max(arx.tau, 3), theta: arx.theta });
    [arx, oe].forEach(m => {
      m.sim = SIM.fopdtSim(m, u, 1);
      const y0 = y[0];
      const ys = y.map(v => v - y0);
      const off = ys.reduce((a, v, i) => a + v - m.sim[i], 0) / ys.length;
      m.sim = m.sim.map(v => v + off + y0);
      m.fit = SIM.fitPct(y, m.sim);
    });
    s.fits = { arx, oe };
    S.stats.bestFit = Math.max(S.stats.bestFit, oe.fit, arx.fit);
    save();
    labSysid();
  };
  $('#srev').onclick = () => {
    s.reveal = !s.reveal;
    labSysid();
  };
  $('#snew').onclick = () => {
    s.seed = Math.floor(Math.random() * 1e6);
    s.data = null;
    s.fits = null;
    s.reveal = false;
    labSysid();
  };
  const err = (e, t) =>
    t
      ? ` <span class="${Math.abs((e - t) / t) < 0.1 ? 'good' : Math.abs((e - t) / t) < 0.25 ? 'warn' : 'bad'}">(${f2(((e - t) / Math.abs(t)) * 100, 0)}%)</span>`
      : '';
  const mrow = (m, n) =>
    `<div class="kpi"><div class="l">${n}</div><div class="mono small">K = ${f2(m.K, 3)}${s.reveal ? err(m.K, tr.K) : ''}<br>τ = ${f2(m.tau, 1)}${s.reveal ? err(m.tau, tr.tau + tr.tau2 / 2) : ''}<br>θ = ${f2(m.theta, 1)}${s.reveal ? err(m.theta, tr.theta + tr.tau2 / 2) : ''}</div><div class="v">${f2(m.fit, 1)}%</div><div class="l">fit to data</div></div>`;
  $('#sres').innerHTML =
    (s.fits
      ? mrow(s.fits.arx, 'ARX(1,1,d) — least squares') + mrow(s.fits.oe, 'Output-error FOPDT — simulation fit')
      : '') +
    (s.fits && s.fits.arx.fit < s.fits.oe.fit - 15
      ? `<div class="kpi small"><div class="l">Why is ARX so far off?</div>ARX regresses on the <i>noisy</i> previous output, so measurement noise and drift bias the estimate (smaller gain, wrong τ). Output-error compares a noise-free simulation with the data, which is why commercial MPC ID tools favour OE/FIR-type fits.</div>`
      : '') +
    (s.reveal
      ? `<div class="kpi"><div class="l">True process</div><div class="mono small">K = ${tr.K}<br>τ1 = ${tr.tau}, τ2 = ${tr.tau2}<br>θ = ${tr.theta}<br>half-rule FOPDT: τ=${f2(tr.tau + tr.tau2 / 2, 1)}, θ=${f2(tr.theta + tr.tau2 / 2, 1)}</div></div>`
      : '');
  redraw = () => {
    if (!s.data) {
      CH.line($('#sc1'), {
        series: [{ x: [0, 1], y: [0, 0], color: '#64748b' }],
        title: 'Run a plant test to see data',
        height: 160,
        legend: false,
      });
      $('#sc2').style.display = 'none';
      $('#sc3').style.display = 'none';
      return;
    }
    const t = s.data.u.map((_, i) => i);
    const ser = [{ x: t, y: s.data.y, color: getVar('--pv'), label: 'measured CV', width: 1.2 }];
    if (s.fits) {
      ser.push({ x: t, y: s.fits.arx.sim, color: '#ef4444', label: 'ARX sim', width: 1.6 });
      ser.push({ x: t, y: s.fits.oe.sim, color: '#22c55e', label: 'OE sim', width: 1.6 });
    }
    if (s.reveal)
      ser.push({ x: t, y: s.data.yt, color: '#f59e0b', label: 'true noise-free', dash: [4, 3], width: 1.2 });
    CH.line($('#sc1'), { series: ser, title: 'CV response', height: 250 });
    $('#sc2').style.display = '';
    CH.line($('#sc2'), {
      series: [{ x: t, y: s.data.u, color: getVar('--op'), label: 'MV test signal', step: true }],
      title: 'MV',
      height: 150,
      xLabel: 'sample (min)',
    });
    if (s.fits) {
      $('#sc3').style.display = '';
      const n = Math.max(200, Math.round((tr.tau + tr.theta) * 6));
      const u = new Array(n).fill(0).map((_, i) => (i > 0 ? 1 : 0));
      const tt = u.map((_, i) => i);
      const sr = [
        { x: tt, y: SIM.fopdtSim(s.fits.arx, u, 1), color: '#ef4444', label: 'ARX unit step' },
        { x: tt, y: SIM.fopdtSim(s.fits.oe, u, 1), color: '#22c55e', label: 'OE unit step' },
      ];
      if (s.reveal)
        sr.push({
          x: tt,
          y: SIM.fopdtSim({ K: tr.K, tau: tr.tau, theta: tr.theta, tau2: tr.tau2 }, u, 1),
          color: '#f59e0b',
          label: 'true',
          dash: [5, 3],
        });
      CH.line($('#sc3'), {
        series: sr,
        title: 'Identified unit-step responses (what the MPC would use)',
        height: 220,
        xLabel: 'min',
      });
    } else $('#sc3').style.display = 'none';
  };
  redraw();
}
