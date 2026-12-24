/* MPC Studio trends: CV and MV charts with the MPC's predicted trajectory and planned moves, and the status line */
function drawMpc() {
  if (!MS || !$('#mstat')) return;
  const d = MS.def,
    H = MS.hist;
  if (!H.length) return;
  const t = H.map(h => h.t);
  const now = t[t.length - 1];
  const r = MS.last;
  const P = MS.mpc.P;
  const ft = Array.from({ length: P }, (_, m) => now + (m + 1) * d.dt);
  d.cvs.forEach((c, i) => {
    const ser = [{ x: t, y: H.map(h => h.y[i]), color: getVar('--pv'), label: c.tag + ' measured', width: 1.8 }];
    if (!c.zone) ser.push({ x: t, y: H.map(h => h.sp[i]), color: getVar('--sp'), label: 'SP', width: 1.3, step: true });
    if (r && r.pred && MS.mode === 'mpc')
      ser.push({
        x: [now].concat(ft),
        y: [H[H.length - 1].y[i]].concat(r.pred[i].map(v => v + c.nom)),
        color: '#a78bfa',
        label: 'MPC prediction',
        dash: [5, 4],
        width: 1.6,
      });
    CH.line($('#mcv' + i), {
      series: ser,
      title: `${c.tag} — ${c.name} (${c.unit})${c.zone ? ' · zone' : ''}`,
      height: 210,
      hlines: [
        { y: c.lo, color: '#ef4444', label: 'lo' },
        { y: c.hi, color: '#ef4444', label: 'hi', noScale: c.hi - c.lo > 3 },
      ],
      vlines: [{ x: now, label: 'now', color: '#64748b' }],
      xMax: now + P * d.dt,
    });
  });
  d.mvs.forEach((m, j) => {
    const ser = [{ x: t, y: H.map(h => h.u[j]), color: getVar('--op'), label: m.tag, step: true, width: 1.8 }];
    if (r && r.plan && MS.mode === 'mpc') {
      let v = H[H.length - 1].u[j];
      const xs = [now],
        ys = [v];
      for (let l = 1; l < MS.mpc.M; l++) {
        v += r.plan[j][l];
        xs.push(now + l * d.dt);
        ys.push(v);
      }
      xs.push(now + P * d.dt);
      ys.push(v);
      ser.push({ x: xs, y: ys, color: '#f59e0b', label: 'planned moves', dash: [4, 3], step: true });
    }
    if (m.irv !== null && m.irv !== undefined && m.irvW > 0)
      ser.push({
        x: [t[0], now + P * d.dt],
        y: [m.irv, m.irv],
        color: '#22c55e',
        label: 'IRV',
        dash: [2, 3],
        width: 1,
      });
    CH.line($('#mmv' + j), {
      series: ser,
      title: `${m.tag} — ${m.name} (${m.unit})`,
      height: 180,
      hlines: [
        { y: m.lo, color: '#ef4444', label: 'lo' },
        { y: m.hi, color: '#ef4444', label: 'hi' },
      ],
      vlines: [{ x: now, color: '#64748b' }],
      xMax: now + P * d.dt,
    });
  });
  const modeTxt = {
    mpc: 'MPC (DMC, active-set MV limits)',
    pid: 'Decentralised PI (SIMC, diagonal pairing)',
    man: 'Manual — MPC in prediction mode',
  }[MS.mode];
  $('#mstat').innerHTML =
    `t = ${f2(now, 0)} ${d.tunit} · exec #${MS.k} · ${modeTxt}${r && r.bias ? ' · bias [' + r.bias.map(b => f2(b, 3)).join(', ') + ']' : ''}${
      r && r.clipped && r.clipped.some(Boolean) && MS.mode === 'mpc'
        ? ' · <span class="warn">MV at limit: ' +
          d.mvs
            .filter((_, j) => r.clipped[j])
            .map(m => m.tag)
            .join(', ') +
          '</span>'
        : ''
    } · DV [${MS.d.map((v, j) => d.dvs[j].tag + '=' + f2(v + (d.dvs[j].nom || 0), 2)).join(', ')}]`;
}
