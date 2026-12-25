/* MPC Studio screen: mode buttons, disturbances, CV and MV tables, horizons, mismatch, and the run timer */
function labMpc(key) {
  key = SIM.plants[key] ? key : 'woodberry';
  if (!MS || MS.key !== key) mpcNew(key);
  const d = MS.def;
  const cvRows = d.cvs
    .map(
      (c, i) =>
        `<tr><td><b>${c.tag}</b> <span class="muted tiny">${esc(c.name)} (${c.unit})</span></td><td><input data-cv="${i}" data-f="sp" type="number" step="any" value="${c.sp}"></td><td><input data-cv="${i}" data-f="lo" type="number" step="any" value="${c.lo}"></td><td><input data-cv="${i}" data-f="hi" type="number" step="any" value="${c.hi}"></td><td><input data-cv="${i}" data-f="zone" type="checkbox" ${c.zone ? 'checked' : ''}></td><td><input data-cv="${i}" data-f="w" type="number" step="any" value="${c.w}"></td></tr>`
    )
    .join('');
  const mvRows = d.mvs
    .map(
      (m, j) =>
        `<tr><td><b>${m.tag}</b> <span class="muted tiny">${esc(m.name)} (${m.unit})</span></td><td><input data-mv="${j}" data-f="lo" type="number" step="any" value="${m.lo}"></td><td><input data-mv="${j}" data-f="hi" type="number" step="any" value="${m.hi}"></td><td><input data-mv="${j}" data-f="rate" type="number" step="any" value="${m.rate}"></td><td><input data-mv="${j}" data-f="sup" type="number" step="any" value="${m.sup}"></td><td><input data-mv="${j}" data-f="irv" type="number" step="any" value="${m.irv ?? ''}" placeholder="none"></td><td><input data-mv="${j}" data-f="irvW" type="number" step="any" value="${m.irvW}"></td><td><button class="sm" data-man="${j}" data-s="-1">−</button><button class="sm" data-man="${j}" data-s="1">+</button></td></tr>`
    )
    .join('');
  view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🧠 MPC Studio</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(SIM.plants)
      .map(([k, v]) => `<a class="btn sm ${k === key ? 'on' : ''}" href="#/lab/mpc/${k}">${esc(v.name)}</a>`)
      .join('')}</div>
    <div class="card"><div class="row"><div class="tabs" style="margin:0">${[
      ['mpc', '🧠 MPC'],
      ['pid', '🎛️ Decentralised PI'],
      ['man', '✋ Manual'],
    ]
      .map(([m, l]) => `<button class="sm ${MS.mode === m ? 'on' : ''}" data-mode="${m}">${l}</button>`)
      .join(
        ''
      )}</div><span style="flex:1"></span><button class="pri" id="mrun">${MS.running ? '⏸ Pause' : '▶ Run'}</button><button id="mstep">Step</button><button id="mreset">↺ Reset</button><label class="f" style="flex-direction:row;align-items:center;gap:6px">Speed<select id="mspd">${[1, 2, 5, 10, 20].map(v => `<option ${v === MS.speed ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <div class="row small" style="margin-top:8px">${d.dvs.map((v, j) => `<span class="pill">${v.measured ? '📡 measured' : '❓ unmeasured'} DV ${v.tag} ${esc(v.name)}</span><button class="sm" data-dv="${j}" data-s="1">+${v.step}</button><button class="sm" data-dv="${j}" data-s="-1">−${v.step}</button><button class="sm" data-dv="${j}" data-s="0">0</button>`).join(' ')}</div>
    <div class="status" id="mstat" style="margin-top:8px"></div></div>
    <div class="grid g2" id="mcharts">${d.cvs.map((c, i) => `<div class="card"><canvas id="mcv${i}"></canvas></div>`).join('')}${d.mvs.map((m, j) => `<div class="card"><canvas id="mmv${j}"></canvas></div>`).join('')}</div>
    <div class="card"><h4 style="margin-top:0">Controlled variables</h4><div class="tbl-wrap"><table class="mpc-tbl"><tr><th>CV</th><th>SP</th><th>Low</th><th>High</th><th>Zone</th><th>Weight</th></tr>${cvRows}</table></div>
    <h4>Manipulated variables</h4><div class="tbl-wrap"><table class="mpc-tbl"><tr><th>MV</th><th>Low</th><th>High</th><th>Max move</th><th>Move supp.</th><th>IRV target</th><th>IRV wt</th><th>Manual</th></tr>${mvRows}</table></div>
    <div class="ctl" style="margin-top:10px"><label class="f">Prediction horizon P<input type="number" id="mP" value="${MS.mpc.P}"></label><label class="f">Control horizon M<input type="number" id="mM" value="${MS.mpc.M}"></label><label class="f">Plant gain mismatch %<input type="number" id="mg" value="${MS.mis.gain}"></label><label class="f">Plant deadtime mismatch %<input type="number" id="md" value="${MS.mis.dead}"></label><label class="f">Measurement noise σ<input type="number" step="any" id="mn" value="${MS.mis.noise}"></label></div><p class="tiny muted">Mismatch changes the true plant, not the controller model. It is applied on Reset. Gain mismatch raises the diagonal gains and lowers the off-diagonal ones, the worst case for interaction. Model: ${esc(d.ref)}. Execution interval ${d.dt} ${d.tunit}.</p></div>
    <div class="card"><h4 style="margin-top:0">Model matrix (step responses)</h4><canvas id="mmodel"></canvas><details><summary>Exercises</summary><ol class="small"><li>Step the first CV setpoint in MPC mode, then in decentralised PI. Compare the interaction on the other CVs.</li><li>Raise move suppression ×10. What happens to speed and robustness?</li><li>Set gain mismatch to 40 %, Reset, and retune until the response is smooth again.</li><li>Fire the measured DV, then an unmeasured one (Shell). Watch the bias term remove the offset.</li><li>Shell: make Y7 a zone CV and push U3 to its IRV at −0.5. This is economic optimisation through spare degrees of freedom.</li><li>Tighten an MV limit until it saturates. The active-set logic re-optimises the other MVs.</li></ol></details></div>${footer()}`;
  $$('[data-cv]').forEach(
    e =>
      (e.onchange = () => {
        const c = d.cvs[e.dataset.cv];
        c[e.dataset.f] = e.type === 'checkbox' ? e.checked : num(e.value);
        if (!MS.running) drawMpc();
      })
  );
  $$('[data-mv]').forEach(
    e =>
      (e.onchange = () => {
        const m = d.mvs[e.dataset.mv];
        m[e.dataset.f] = e.dataset.f === 'irv' && e.value === '' ? null : num(e.value);
      })
  );
  $$('[data-man]').forEach(
    b =>
      (b.onclick = () => {
        MS.manual[b.dataset.man] += num(b.dataset.s) * d.mvs[b.dataset.man].rate * 2;
        if (MS.mode !== 'man') toast('Manual moves apply only in ✋ Manual mode');
      })
  );
  $$('[data-mode]').forEach(
    b =>
      (b.onclick = () => {
        MS.mode = b.dataset.mode;
        if (MS.mode === 'pid') MS.pi = new SIM.MultiPI(d);
        $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
        drawMpc();
      })
  );
  $$('[data-dv]').forEach(
    b =>
      (b.onclick = () => {
        const j = +b.dataset.dv,
          s = +b.dataset.s;
        MS.d[j] = s === 0 ? 0 : MS.d[j] + s * d.dvs[j].step;
        toast(`DV ${d.dvs[j].tag} = ${f2(MS.d[j] + (d.dvs[j].nom || 0), 2)}`);
      })
  );
  $('#mP').onchange = $('#mM').onchange = () => {
    MS.mpc.setHorizons(Math.max(2, num($('#mP').value, d.P)), Math.max(1, num($('#mM').value, d.M)));
  };
  $('#mn').onchange = () => {
    MS.mis.noise = num($('#mn').value);
    MS.plant.noise = MS.mis.noise;
  };
  $('#mspd').onchange = e => (MS.speed = +e.target.value);
  const tick = () => {
    for (let i = 0; i < MS.speed; i++) mpcStep();
    drawMpc();
  };
  let timer = null;
  const start = () => {
    MS.running = true;
    $('#mrun').textContent = '⏸ Pause';
    timer = setInterval(tick, 260);
  };
  const stop = () => {
    MS.running = false;
    if ($('#mrun')) $('#mrun').textContent = '▶ Run';
    clearInterval(timer);
    save();
  };
  $('#mrun').onclick = () => (MS.running ? stop() : start());
  $('#mstep').onclick = () => {
    mpcStep();
    drawMpc();
  };
  $('#mreset').onclick = () => {
    stop();
    MS.mis.gain = num($('#mg').value);
    MS.mis.dead = num($('#md').value);
    MS.mis.noise = num($('#mn').value);
    const P = MS.mpc.P,
      M = MS.mpc.M;
    mpcNew(key, true);
    MS.mpc.setHorizons(P, M);
    for (let i = 0; i < 3; i++) mpcStep();
    drawMpc();
  };
  cleanup = () => {
    clearInterval(timer);
    MS.running = false;
    save();
  };
  if (!MS.hist.length) for (let i = 0; i < 3; i++) mpcStep();
  redraw = drawMpc;
  drawMpc();
  if (MS.running) start();
  // model matrix plot
  const mm = $('#mmodel');
  const ser = [];
  const cols = ['#22d3ee', '#a78bfa', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#eab308', '#6366f1'];
  d.cvs.forEach((c, i) =>
    d.mvs.forEach((m, j) => {
      const s = SIM.stepCoeffs(d.G[i][j], d.dt, d.N);
      ser.push({
        x: s.map((_, k) => k * d.dt),
        y: s,
        color: cols[(i * d.mvs.length + j) % cols.length],
        label: c.tag + '/' + m.tag + ' K=' + d.G[i][j].K,
      });
    })
  );
  CH.line(mm, { series: ser, title: 'Unit step responses (CV per unit MV)', height: 230, xLabel: d.tunit });
}
