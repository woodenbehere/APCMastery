/* Tools: RGA, Niederlinski index, condition number and pairing */
function tRga(tabs) {
  const presets = {
    wb: [
      [12.8, -18.9],
      [6.6, -19.4],
    ],
    shell: [
      [4.05, 1.77, 5.88],
      [5.39, 5.72, 6.9],
      [4.38, 4.42, 7.2],
    ],
    ident: [
      [1, 0.2],
      [0.3, 1],
    ],
  };
  let G = presets.wb;
  const render = () => {
    view.innerHTML = `<h2>RGA & interaction analysis</h2>${tabs}<div class="card"><div class="row"><button class="sm" data-p="wb">Wood–Berry</button><button class="sm" data-p="shell">Shell fractionator</button><button class="sm" data-p="ident">Mild interaction</button><button class="sm" id="sz">${G.length === 2 ? '→ 3×3' : '→ 2×2'}</button></div>
      <h4>Steady-state gain matrix G (rows = CVs, cols = MVs)</h4><table style="width:auto">${G.map((r, i) => `<tr>${r.map((v, j) => `<td><input type="number" step="any" data-g="${i},${j}" value="${v}" style="width:84px"></td>`).join('')}</tr>`).join('')}</table></div><div class="card" id="rout"></div>${footer()}`;
    $$('[data-p]').forEach(
      b =>
        (b.onclick = () => {
          G = JSON.parse(JSON.stringify(presets[b.dataset.p]));
          render();
        })
    );
    $('#sz').onclick = () => {
      G =
        G.length === 2
          ? [
              [1, 0.2, 0.1],
              [0.3, 1, 0.2],
              [0.1, 0.2, 1],
            ]
          : [
              [1, 0.2],
              [0.3, 1],
            ];
      render();
    };
    $$('[data-g]').forEach(
      e =>
        (e.oninput = () => {
          const [i, j] = e.dataset.g.split(',').map(Number);
          G[i][j] = num(e.value);
          calc();
        })
    );
    calc();
  };
  const calc = () => {
    const det = SIM.det(G);
    if (Math.abs(det) < 1e-12) {
      $('#rout').innerHTML = '<p class="bad">Singular gain matrix — CVs cannot be controlled independently.</p>';
      return;
    }
    const L = SIM.rga(G),
      NI = SIM.niederlinski(G),
      cn = SIM.condNumber2(G);
    const n = G.length;
    const perms =
      n === 2
        ? [
            [0, 1],
            [1, 0],
          ]
        : [
            [0, 1, 2],
            [0, 2, 1],
            [1, 0, 2],
            [1, 2, 0],
            [2, 0, 1],
            [2, 1, 0],
          ];
    const sc = perms
      .map(p => ({ p, ok: p.every((j, i) => L[i][j] > 0), s: p.reduce((a, j, i) => a + Math.abs(L[i][j] - 1), 0) }))
      .sort((a, b) => b.ok - a.ok || a.s - b.s);
    const best = sc[0];
    const col = v =>
      v < 0
        ? '#ef4444'
        : v > 0.67 && v < 1.5
          ? '#22c55e'
          : v >= 1.5 && v < 4
            ? '#f59e0b'
            : v >= 4
              ? '#ef4444'
              : '#f59e0b';
    $('#rout').innerHTML =
      `<h4 style="margin-top:0">Relative gain array Λ</h4><table style="width:auto">${L.map((r, i) => `<tr>${r.map((v, j) => `<td class="mono" style="color:${col(v)};${best.p[i] === j ? 'outline:2px solid ' + col(v) + ';border-radius:6px' : ''}">${f2(v, 3)}</td>`).join('')}</tr>`).join('')}</table>
      <div class="grid g3" style="margin-top:10px"><div class="kpi"><div class="v">${best.p.map((j, i) => 'CV' + (i + 1) + '↔MV' + (j + 1)).join(' ')}</div><div class="l">recommended pairing</div></div><div class="kpi"><div class="v ${NI > 0 ? 'good' : 'bad'}">${f2(NI, 3)}</div><div class="l">Niederlinski index (diagonal) ${NI < 0 ? '— unstable with integral action' : ''}</div></div><div class="kpi"><div class="v ${cn < 10 ? 'good' : cn < 50 ? 'warn' : 'bad'}">${f2(cn, 1)}</div><div class="l">condition number γ(G)</div></div></div>
      <p class="small muted">Green: λ ≈ 1 (little interaction). Amber: strong interaction. Red: negative or very large values. Avoid those pairings. A high condition number means the MV directions are nearly collinear, so MPC models need very accurate gain ratios.</p>`;
  };
  render();
}
