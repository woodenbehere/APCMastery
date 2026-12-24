/* The Labs screen: one card per simulator */
/* ---------- LAB HUB ---------- */
function vLab(p) {
  const sub = p[0];
  if (sub === 'loop') return labLoop(p[1]);
  if (sub === 'arc') return labArc(p[1] || 'cascade');
  if (sub === 'sysid') return labSysid();
  if (sub === 'mpc') return labMpc(p[1] || 'woodberry');
  if (sub === 'lp') return labLP(p[1]);
  const cards = [
    [
      '🎛️',
      'Loop Tuning Studio',
      'Five plant loops: flow, pressure, temperature, integrating level and composition. Ten tuning rules, stiction, noise, PV filter, live IAE/overshoot, and a Nyquist robustness plot.',
      '#/lab/loop/temp',
    ],
    [
      '🧩',
      'ARC Studio',
      'Fired-heater cascade, exchanger feedforward, Smith predictor, override/selector with anti-windup, ratio and split-range. Each one is compared side by side.',
      '#/lab/arc/cascade',
    ],
    [
      '🔬',
      'System ID Workbench',
      'Plant-test a hidden process with step, doublet, PRBS or GBN under noise and drift. Fit ARX and output-error models, then reveal the true model.',
      '#/lab/sysid',
    ],
    [
      '🧠',
      'MPC Studio — Wood–Berry',
      'Live DMC-style MPC on the classic 2×2 methanol/water column with a feed disturbance. Compare against decentralised PI and add model mismatch.',
      '#/lab/mpc/woodberry',
    ],
    [
      '🏭',
      'MPC Studio — Shell Fractionator',
      'The 3×3 Shell heavy-oil fractionator benchmark with zone CVs, an economic MV target, and measured and unmeasured disturbances.',
      '#/lab/mpc/shell',
    ],
    [
      '📐',
      'Steady-State LP Optimizer',
      'See the feasible region and optimal vertex for a column energy minimisation, an illustrative LNG train capacity push, and boiler load allocation.',
      '#/lab/lp',
    ],
  ];
  view.innerHTML = `<h2>Simulation labs</h2><p class="muted small">Every engine runs in your browser and works offline. Treat them as a flight simulator: try things here that you would never try on a live plant.</p>
    <div class="grid g2">${cards.map(c => `<a class="card lab-card" href="${c[3]}" style="text-decoration:none;color:inherit"><div class="em">${c[0]}</div><h3 style="margin:6px 0">${c[1]}</h3><p class="small muted" style="margin:0">${c[2]}</p></a>`).join('')}</div>
    <div class="card"><h3 style="margin-top:0">Suggested lab progression</h3><ol class="small"><li>Loop Tuning: fit, tune, check robustness (Phase 1)</li><li>ARC Studio: every scenario with and without the strategy (Phase 2)</li><li>System ID: design tests until you consistently get &gt; 90 % fit (Phase 3)</li><li>MPC Studio: tune, add mismatch, re-tune, then push economics (Phase 3)</li><li>LP Optimizer: costs, constraints, vertices (Phases 3–4)</li></ol></div>${footer()}`;
}
