/* System ID Workbench engine: hidden process, test signals, ARX and output-error fitting, Nelder–Mead */
/* ---------- System identification workbench ---------- */
SIM.sysid = {};
SIM.sysid.hidden = function (seed) {
  const r = SIM.rng(seed);
  const K = (0.5 + r() * 2.5) * (r() < 0.25 ? -1 : 1),
    tau = Math.round(20 + r() * 100),
    theta = Math.round(2 + r() * 38),
    tau2 = Math.round(r() * 0.3 * tau);
  return { K: +K.toFixed(2), tau, theta, tau2 };
};
SIM.sysid.signal = function (kind, n, o, seed) {
  const r = SIM.rng(seed + 99);
  const u = new Array(n).fill(0);
  const A = o.amp || 5;
  const t0 = Math.round(n * 0.05);
  if (kind === 'step') for (let k = t0; k < n; k++) u[k] = A;
  else if (kind === 'doublet') {
    const w = o.Tsw || 60;
    for (let k = t0; k < n; k++) {
      const ph = Math.floor((k - t0) / w) % 4;
      u[k] = ph === 0 ? A : ph === 1 ? -A : 0;
    }
  } else if (kind === 'prbs') {
    const w = o.Tsw || 20;
    let s = A;
    for (let k = t0; k < n; k++) {
      if ((k - t0) % w === 0) s = r() < 0.5 ? A : -A;
      u[k] = s;
    }
  } else if (kind === 'gbn') {
    const p = 1 / (o.Tsw || 30);
    let s = A;
    for (let k = t0; k < n; k++) {
      if (r() < p) s = -s;
      u[k] = s;
    }
  }
  return u;
};
SIM.sysid.simulate = function (proc, u, dt, o, seed) {
  const r = SIM.rng(seed + 7);
  const d = new Delay(proc.theta, dt),
    l1 = new Lag(proc.tau, dt),
    l2 = new Lag(proc.tau2 || 0, dt),
    ld = new Lag(40, dt);
  const y = [],
    yt = [];
  let drift = 0,
    dist = 0,
    x = 0;
  for (let k = 0; k < u.length; k++) {
    if (o.drift) drift += o.drift * SIM.gauss(r) * 0.05;
    if (o.dist && r() < 1 / 400) dist = (r() - 0.5) * 2 * o.dist;
    const dd = ld.step(dist);
    yt.push(x);
    y.push(x + drift + dd + (o.noise || 0) * SIM.gauss(r));
    x = proc.K * l2.step(l1.step(d.step(u[k])));
  }
  return { y, yt };
};
SIM.solve = function (A, b) {
  // Gaussian elimination, partial pivoting; A is array of rows (copied)
  const n = b.length;
  const M = A.map((r, i) => r.slice().concat([b[i]]));
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) M[p][c] = 1e-14;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      if (!f) continue;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
};
SIM.sysid.fitARX = function (u, y, dt, dmax) {
  const u0 = u[0],
    y0 = y[0];
  let best = null;
  for (let d = 0; d <= dmax; d++) {
    const XtX = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      Xty = [0, 0, 0];
    for (let k = d + 1; k < y.length; k++) {
      const x = [y[k - 1] - y0, u[k - 1 - d] - u0, 1],
        yy = y[k] - y0;
      for (let i = 0; i < 3; i++) {
        Xty[i] += x[i] * yy;
        for (let j = 0; j < 3; j++) XtX[i][j] += x[i] * x[j];
      }
    }
    const th = SIM.solve(XtX, Xty);
    let sse = 0;
    for (let k = d + 1; k < y.length; k++) {
      const e = y[k] - y0 - (th[0] * (y[k - 1] - y0) + th[1] * (u[k - 1 - d] - u0) + th[2]);
      sse += e * e;
    }
    if (!best || sse < best.sse) best = { d, a: th[0], b: th[1], c: th[2], sse };
  }
  const a = clamp(best.a, 1e-6, 0.99999);
  return { K: best.b / (1 - a), tau: -dt / Math.log(a), theta: best.d * dt, method: 'ARX(1,1,d)' };
};
SIM.fopdtSim = function (m, u, dt) {
  const d = new Delay(m.theta, dt),
    l = new Lag(m.tau, dt),
    l2 = new Lag(m.tau2 || 0, dt);
  const y = [];
  let x = 0;
  const u0 = u[0];
  for (let k = 0; k < u.length; k++) {
    y.push(x);
    x = m.K * l2.step(l.step(d.step(u[k] - u0)));
  }
  return y;
};
SIM.nelderMead = function (f, x0, steps, iters = 300) {
  const n = x0.length;
  let P = [x0.slice()];
  for (let i = 0; i < n; i++) {
    const x = x0.slice();
    x[i] += steps[i];
    P.push(x);
  }
  let F = P.map(f);
  for (let it = 0; it < iters; it++) {
    const idx = F.map((v, i) => i).sort((a, b) => F[a] - F[b]);
    P = idx.map(i => P[i]);
    F = idx.map(i => F[i]);
    const c = new Array(n).fill(0);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += P[i][j] / n;
    const xr = c.map((v, j) => v + (v - P[n][j])),
      fr = f(xr);
    if (fr < F[0]) {
      const xe = c.map((v, j) => v + 2 * (v - P[n][j])),
        fe = f(xe);
      if (fe < fr) {
        P[n] = xe;
        F[n] = fe;
      } else {
        P[n] = xr;
        F[n] = fr;
      }
    } else if (fr < F[n - 1]) {
      P[n] = xr;
      F[n] = fr;
    } else {
      const xc = c.map((v, j) => v + 0.5 * (P[n][j] - v)),
        fc = f(xc);
      if (fc < F[n]) {
        P[n] = xc;
        F[n] = fc;
      } else {
        for (let i = 1; i <= n; i++) {
          P[i] = P[i].map((v, j) => P[0][j] + 0.5 * (v - P[0][j]));
          F[i] = f(P[i]);
        }
      }
    }
  }
  let b = 0;
  for (let i = 1; i <= n; i++) if (F[i] < F[b]) b = i;
  return { x: P[b], f: F[b] };
};
SIM.sysid.fitOE = function (u, y, dt, init) {
  const y0 = y[0];
  const cost = p => {
    const m = { K: p[0], tau: Math.max(p[1], dt * 0.2), theta: Math.max(p[2], 0) };
    const ys = SIM.fopdtSim(m, u, dt);
    let s = 0,
      mean = 0;
    for (let k = 0; k < y.length; k++) mean += y[k] - y0 - ys[k];
    mean /= y.length;
    for (let k = 0; k < y.length; k++) {
      const e = y[k] - y0 - ys[k] - mean;
      s += e * e;
    }
    return s;
  };
  const r = SIM.nelderMead(
    cost,
    [init.K, Math.max(init.tau, 2), init.theta],
    [Math.abs(init.K) * 0.2 + 0.1, init.tau * 0.3 + 2, 5],
    260
  );
  return { K: r.x[0], tau: Math.max(r.x[1], dt * 0.2), theta: Math.max(r.x[2], 0), method: 'Output-error FOPDT' };
};
SIM.fitPct = function (y, yhat) {
  let m = 0;
  y.forEach(v => (m += v));
  m /= y.length;
  let a = 0,
    b = 0;
  for (let i = 0; i < y.length; i++) {
    a += (y[i] - yhat[i]) ** 2;
    b += (y[i] - m) ** 2;
  }
  return 100 * (1 - Math.sqrt(a / (b || 1)));
};
