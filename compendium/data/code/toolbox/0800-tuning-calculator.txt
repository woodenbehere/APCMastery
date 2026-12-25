/* Tools: the tab bar and the tuning calculator */
/* ---------- TOOLS ---------- */
function vTools(p) {
  const sub = p[0] || 'tune';
  const tabs = `<div class="tabs">${[
    ['tune', '🎚️ Tuning'],
    ['fit', '📈 Step-test fitter'],
    ['rga', '🔢 RGA'],
    ['benefit', '💰 Benefits'],
    ['units', '🔁 Converters'],
  ]
    .map(([k, l]) => `<a class="btn sm ${sub === k ? 'on' : ''}" href="#/tools/${k}">${l}</a>`)
    .join('')}</div>`;
  (({ tune: tTune, fit: tFit, rga: tRga, benefit: tBen, units: tUnits })[sub] || tTune)(tabs);
}
function tTune(tabs) {
  view.innerHTML = `<h2>Tuning calculator</h2>${tabs}<div class="card"><div class="ctl"><label class="f">Process type<select id="tt"><option value="self">Self-regulating FOPDT</option><option value="int">Integrating + deadtime</option></select></label><label class="f">K (or K′ for integrating)<input type="number" step="any" id="tk" value="2"></label><label class="f">τ<input type="number" step="any" id="ttau" value="100"></label><label class="f">θ<input type="number" step="any" id="tth" value="25"></label><label class="f">λ factor (× τ; × 3θ if integrating)<input type="number" step="any" id="tl" value="1"></label><label class="f">Time units<select id="tu"><option>s</option><option>min</option></select></label></div></div><div class="card tbl-wrap" id="tout"></div>
    <div class="card"><h4 style="margin-top:0">Notes</h4><ul class="small"><li>Results are for the ISA ideal form, with Kc in %/% (dimensionless) once K is in %/%.</li><li>Repeats/min = 1/Ti[min]. PB = 100/Kc.</li><li>For series-form DCS blocks, convert with the Converters tab.</li></ul></div>${footer()}`;
  const calc = () => {
    const type = $('#tt').value,
      K = num($('#tk').value, 1),
      tau = num($('#ttau').value, 1),
      th = Math.max(1e-6, num($('#tth').value, 1)),
      u = $('#tu').value;
    const rs = SIM.tuning({ type, K, tau, theta: th }, { lambdaFactor: num($('#tl').value, 1) });
    const toMin = u === 's' ? 1 / 60 : 1;
    $('#tout').innerHTML =
      `<table><tr><th>Rule</th><th>Kc</th><th>PB %</th><th>Ti (${u})</th><th>rpm</th><th>Td (${u})</th><th>Note</th><th></th></tr>${rs.map((r, i) => `<tr><td>${r.name}</td><td class="mono">${f2(r.Kc, 3)}</td><td class="mono">${f2(100 / r.Kc, 0)}</td><td class="mono">${f2(r.Ti, 2)}</td><td class="mono">${f2(1 / (r.Ti * toMin), 3)}</td><td class="mono">${f2(r.Td, 2)}</td><td class="tiny muted">${esc(r.note)}</td><td><button class="sm" data-send="${i}">Simulate</button></td></tr>`).join('')}</table><p class="tiny muted">θ/τ = ${type === 'int' ? '—' : f2(th / tau, 2)} ${type === 'int' ? '' : th / tau < 0.2 ? '(lag-dominant: easy)' : th / tau < 1 ? '(balanced)' : '(deadtime-dominant: consider Smith/MPC)'}</p>`;
    $$('[data-send]').forEach(
      b =>
        (b.onclick = () => {
          const r = rs[b.dataset.send];
          loopCfg = {
            preset: 'custom',
            proc: { type, K, tau1: tau, tau2: 0, theta: th },
            pid: { Kc: +r.Kc.toFixed(4), Ti: +r.Ti.toFixed(2), Td: +r.Td.toFixed(2) },
            T: Math.max(20 * th, 8 * tau + 4 * th) || 1000,
            sp: 10,
            load: 5,
            noise: 0,
            pvFilter: 0,
            S: 0,
            J: 0,
            manual: false,
            lf: 1,
          };
          SIM.loopPresets.custom = {
            name: 'Custom (from calculator)',
            type,
            K,
            tau1: tau,
            tau2: 0,
            theta: th,
            T: loopCfg.T,
            sp: 10,
            load: 5,
            noise: 0,
            unit: u,
          };
          location.hash = '#/lab/loop/custom';
        })
    );
  };
  $$('#tt,#tk,#ttau,#tth,#tl,#tu').forEach(e => (e.oninput = calc));
  calc();
}
