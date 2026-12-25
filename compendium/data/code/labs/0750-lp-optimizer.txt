/* LP Optimizer screen: presets, limits, costs, the feasible-region chart and the optimal targets */
/* ----- LP optimizer ----- */
const LPP = {
  column: {
    name: 'Column energy minimisation (Wood–Berry gains)',
    mv: [
      { n: 'Reflux R', u: 'lb/min', nom: 1.95, lo: 1.5, hi: 2.4, c: 1 },
      { n: 'Steam S', u: 'lb/min', nom: 1.71, lo: 1.3, hi: 2.1, c: 2 },
    ],
    cv: [
      { n: 'XD distillate purity', u: 'mol%', nom: 96.25, lo: 96.0, hi: 99, g: [12.8, -18.9], gd: 3.8 },
      { n: 'XB bottoms impurity', u: 'mol%', nom: 0.5, lo: -5, hi: 0.8, g: [6.6, -19.4], gd: 4.9 },
    ],
    dv: { n: 'Feed change ΔF', u: 'lb/min', v: 0, min: -0.3, max: 0.3 },
    note: 'Steady-state gains from the Wood–Berry model. Costs are per lb/min. The LP finds the cheapest reflux and steam that hold both purity specs.',
  },
  lng: {
    name: 'LNG train capacity push (illustrative)',
    mv: [
      { n: 'Feed gas rate', u: '% design', nom: 100, lo: 85, hi: 108, c: -1 },
      { n: 'MR circulation', u: '% design', nom: 100, lo: 85, hi: 108, c: 0.15 },
    ],
    cv: [
      { n: 'C3 compressor power', u: '% max', nom: 92, lo: 0, hi: 100, g: [0.7, 0.25], gd: 1.0 },
      { n: 'MR compressor power', u: '% max', nom: 99, lo: 0, hi: 100, g: [0.5, 0.7], gd: 0.1 },
      { n: 'LNG rundown temp', u: '°C', nom: -160, lo: -165, hi: -158.5, g: [0.12, -0.2], gd: 0.05 },
    ],
    dv: { n: 'Ambient vs design', u: '°C', v: 0, min: -10, max: 15 },
    note: 'Illustrative gains only. Negative feed cost means “maximise production”. Move the ambient slider and watch the active constraint change: on a cold day the feed rate is at its maximum; around design ambient the MR compressor power limits production; on a hot day the propane (C3) compressor power takes over, because precooling gets harder. The rundown temperature is active throughout.',
  },
  boilers: {
    name: 'Boiler load allocation',
    mv: [
      { n: 'Boiler 1 steam', u: 't/h', nom: 50, lo: 20, hi: 80, c: 1.0 },
      { n: 'Boiler 2 steam', u: 't/h', nom: 50, lo: 20, hi: 80, c: 1.15 },
    ],
    cv: [
      { n: 'Total steam vs demand', u: 't/h', nom: 100, lo: 100, hi: 100.5, g: [1, 1], gd: 1 },
      { n: 'Boiler 1 NOx', u: 'ppm', nom: 40, lo: 0, hi: 52, g: [0.8, 0], gd: 0 },
    ],
    dv: { n: 'Demand change', u: 't/h', v: 0, min: -30, max: 40 },
    note: 'Fuel cost per t of steam for each boiler. The cheaper boiler is loaded until a constraint (NOx or max load) binds. That is equal incremental cost loading with limits.',
  },
};
function labLP(key) {
  key = LPP[key] ? key : 'column';
  const L = LPP[key];
  view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">📐 Steady-State LP Optimizer</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(LPP)
      .map(([k, v]) => `<a class="btn sm ${k === key ? 'on' : ''}" href="#/lab/lp/${k}">${esc(v.name)}</a>`)
      .join('')}</div>
    <div class="card"><p class="small muted">${esc(L.note)}</p><div class="tbl-wrap"><table class="mpc-tbl"><tr><th>MV</th><th>Low</th><th>High</th><th>Cost / unit</th></tr>${L.mv.map((m, j) => `<tr><td>${esc(m.n)} <span class="tiny muted">${m.u}</span></td><td><input data-m="${j}" data-f="lo" type="number" step="any" value="${m.lo}"></td><td><input data-m="${j}" data-f="hi" type="number" step="any" value="${m.hi}"></td><td><input data-m="${j}" data-f="c" type="number" step="any" value="${m.c}"></td></tr>`).join('')}</table></div>
    <div class="tbl-wrap"><table class="mpc-tbl" style="margin-top:8px"><tr><th>CV</th><th>Low</th><th>High</th><th>Gains (MV1, MV2)</th></tr>${L.cv.map((c, i) => `<tr><td>${esc(c.n)} <span class="tiny muted">${c.u}</span></td><td><input data-c="${i}" data-f="lo" type="number" step="any" value="${c.lo}"></td><td><input data-c="${i}" data-f="hi" type="number" step="any" value="${c.hi}"></td><td class="mono small">${c.g.join(', ')}</td></tr>`).join('')}</table></div>
    <label class="f" style="margin-top:10px">${esc(L.dv.n)} (${L.dv.u}): <b id="dvv">${L.dv.v}</b><input type="range" id="dv" min="${L.dv.min}" max="${L.dv.max}" step="${(L.dv.max - L.dv.min) / 100}" value="${L.dv.v}"></label></div>
    <div class="grid g2"><div class="card"><canvas id="lpc"></canvas></div><div class="card" id="lpr"></div></div>${footer()}`;
  $$('[data-m]').forEach(
    e =>
      (e.oninput = () => {
        L.mv[e.dataset.m][e.dataset.f] = num(e.value);
        draw();
      })
  );
  $$('[data-c]').forEach(
    e =>
      (e.oninput = () => {
        L.cv[e.dataset.c][e.dataset.f] = num(e.value);
        draw();
      })
  );
  $('#dv').oninput = e => {
    L.dv.v = num(e.target.value);
    $('#dvv').textContent = f2(L.dv.v, 2);
    draw();
  };
  function solve() {
    const cons = [];
    L.mv.forEach((m, j) => {
      const a = [0, 0];
      a[j] = 1;
      cons.push({ a, b: m.hi, label: m.n + ' high' });
      const b = [0, 0];
      b[j] = -1;
      cons.push({ a: b, b: -m.lo, label: m.n + ' low' });
    });
    L.cv.forEach(c => {
      const off = c.nom - c.g[0] * L.mv[0].nom - c.g[1] * L.mv[1].nom + c.gd * L.dv.v;
      cons.push({ a: [c.g[0], c.g[1]], b: c.hi - off, label: c.n + ' high', cv: c });
      cons.push({ a: [-c.g[0], -c.g[1]], b: -(c.lo - off), label: c.n + ' low', cv: c });
      c.off = off;
    });
    return {
      cons,
      r: SIM.lp2(
        cons,
        L.mv.map(m => m.c)
      ),
    };
  }
  let counted = false;
  function draw() {
    const { cons, r } = solve();
    const cv = $('#lpc');
    const x0 = L.mv[0].lo - (L.mv[0].hi - L.mv[0].lo) * 0.15,
      x1 = L.mv[0].hi + (L.mv[0].hi - L.mv[0].lo) * 0.15,
      y0 = L.mv[1].lo - (L.mv[1].hi - L.mv[1].lo) * 0.15,
      y1 = L.mv[1].hi + (L.mv[1].hi - L.mv[1].lo) * 0.15;
    const cols = [
      '#64748b',
      '#64748b',
      '#64748b',
      '#64748b',
      '#22d3ee',
      '#22d3ee',
      '#f59e0b',
      '#f59e0b',
      '#ec4899',
      '#ec4899',
    ];
    const ser = cons.map((k, i) => {
      const pts = [];
      for (let s = 0; s <= 1; s += 0.01) {
        const x = x0 + (x1 - x0) * s;
        if (Math.abs(k.a[1]) > 1e-12) pts.push([x, (k.b - k.a[0] * x) / k.a[1]]);
      }
      if (Math.abs(k.a[1]) < 1e-12) {
        const x = k.b / k.a[0];
        return {
          x: [x, x],
          y: [y0, y1],
          color: cols[i] || '#94a3b8',
          width: 1.2,
          dash: i < 4 ? [4, 4] : [],
          label: i < 4 ? null : i % 2 ? null : k.cv ? k.cv.n : null,
        };
      }
      return {
        x: pts.map(p => p[0]),
        y: pts.map(p => p[1]),
        color: cols[i] || '#94a3b8',
        width: 1.2,
        dash: i < 4 ? [4, 4] : [],
        label: k.cv && i % 2 === 0 ? k.cv.n + ' limits' : null,
      };
    });
    if (r.feasible) {
      const poly = r.poly.concat([r.poly[0]]);
      ser.push({
        x: poly.map(p => p.x),
        y: poly.map(p => p.y),
        color: '#22c55e',
        width: 2.6,
        label: 'feasible region',
      });
      ser.push({ x: [r.opt.x, r.opt.x + 1e-9], y: [r.opt.y, r.opt.y], color: '#22c55e', width: 10, label: 'optimum' });
      const c = L.mv.map(m => m.c);
      const ob = r.obj;
      if (Math.abs(c[1]) > 1e-9)
        ser.push({
          x: [x0, x1],
          y: [(ob - c[0] * x0) / c[1], (ob - c[0] * x1) / c[1]],
          color: '#a78bfa',
          dash: [2, 3],
          width: 1.3,
          label: 'iso-cost through optimum',
        });
    }
    ser.push({
      x: [L.mv[0].nom, L.mv[0].nom + 1e-9],
      y: [L.mv[1].nom, L.mv[1].nom],
      color: '#f59e0b',
      width: 8,
      label: 'current operation',
    });
    CH.line(cv, {
      series: ser,
      title: 'MV space: constraints, feasible region, optimum',
      xLabel: L.mv[0].n + ' (' + L.mv[0].u + ')',
      yLabel: L.mv[1].n,
      xMin: x0,
      xMax: x1,
      yMin: y0,
      yMax: y1,
      height: 380,
    });
    if (!r.feasible) {
      $('#lpr').innerHTML =
        `<h3 style="margin-top:0" class="bad">Infeasible</h3><p>No MV combination satisfies every limit. A real MPC would give up the lowest-ranked CV limits first (soft constraints / priority ranking). Relax a CV limit or change the DV.</p>`;
      return;
    }
    if (!counted) {
      counted = true; // one solve per visit counts towards Vertex Hunter (not every slider step)
      S.stats.lp++;
      save();
    }
    const act = r.opt.act.map(i => cons[i].label);
    const cvv = L.cv.map(c => c.off + c.g[0] * r.opt.x + c.g[1] * r.opt.y);
    $('#lpr').innerHTML =
      `<h3 style="margin-top:0">Optimal steady-state targets</h3><table><tr><th>Variable</th><th>Current</th><th>Target</th></tr>${L.mv.map((m, j) => `<tr><td>${esc(m.n)}</td><td class="mono">${f2(m.nom, 3)}</td><td class="mono good">${f2(j ? r.opt.y : r.opt.x, 3)}</td></tr>`).join('')}${L.cv.map((c, i) => `<tr><td>${esc(c.n)}</td><td class="mono">${f2(c.off + c.g[0] * L.mv[0].nom + c.g[1] * L.mv[1].nom, 3)}</td><td class="mono">${f2(cvv[i], 3)}</td></tr>`).join('')}</table>
      <h4>Active constraints (${act.length} = degrees of freedom)</h4><ul>${act.map(a => `<li>${esc(a)}</li>`).join('')}</ul><p class="small muted">Objective = ${f2(r.obj, 4)}. Change a cost sign or magnitude and the optimum jumps to another vertex. Commercial controllers use QP terms or cost tolerances to stop that jumping.</p>`;
  }
  redraw = draw;
  draw();
}
