/* Two-MV steady-state LP by vertex enumeration, matrix inverse and determinant, RGA, Niederlinski index, condition number */
/* ---------- Steady-state LP (2 MV) by vertex enumeration ---------- */
SIM.lp2 = function (cons, c) {
  // cons: [{a:[a1,a2], b, label}] meaning a·x <= b ; c: cost vector (minimise)
  const pts = [];
  for (let i = 0; i < cons.length; i++)
    for (let j = i + 1; j < cons.length; j++) {
      const A = cons[i].a,
        B = cons[j].a;
      const det = A[0] * B[1] - A[1] * B[0];
      if (Math.abs(det) < 1e-12) continue;
      const x = (cons[i].b * B[1] - A[1] * cons[j].b) / det,
        y = (A[0] * cons[j].b - cons[i].b * B[0]) / det;
      if (cons.every(k => k.a[0] * x + k.a[1] * y <= k.b + 1e-9)) pts.push({ x, y, act: [i, j] });
    }
  if (!pts.length) return { feasible: false, poly: [] };
  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length,
    cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  pts.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
  let best = pts[0];
  pts.forEach(p => {
    if (c[0] * p.x + c[1] * p.y < c[0] * best.x + c[1] * best.y - 1e-12) best = p;
  });
  return { feasible: true, poly: pts, opt: best, obj: c[0] * best.x + c[1] * best.y };
};

/* RGA */
SIM.inv = function (A) {
  const n = A.length;
  return A.map((_, i) =>
    SIM.solve(
      A,
      A.map((__, k) => (k === i ? 1 : 0))
    )
  ).reduce(
    (M, col, j) => {
      col.forEach((v, i) => {
        M[i][j] = v;
      });
      return M;
    },
    A.map(r => r.map(() => 0))
  );
};
SIM.det = function (A) {
  const n = A.length;
  const M = A.map(r => r.slice());
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-15) return 0;
    if (p !== c) {
      [M[p], M[c]] = [M[c], M[p]];
      d = -d;
    }
    d *= M[c][c];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let k = c; k < n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return d;
};
SIM.rga = function (G) {
  const Gi = SIM.inv(G);
  return G.map((r, i) => r.map((g, j) => g * Gi[j][i]));
};
SIM.niederlinski = function (G) {
  let p = 1;
  G.forEach((r, i) => (p *= r[i]));
  return SIM.det(G) / p;
};
SIM.condNumber2 = function (G) {
  // 2-norm condition number via eigen of G^T G (power iteration)
  const n = G.length;
  const GtG = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => G.reduce((s, r) => s + r[i] * r[j], 0))
  );
  const pow = A => {
    let v = new Array(n).fill(1);
    let l = 0;
    for (let k = 0; k < 200; k++) {
      const w = A.map(r => r.reduce((s, a, j) => s + a * v[j], 0));
      l = Math.hypot(...w);
      v = w.map(x => x / (l || 1));
    }
    return l;
  };
  const lmax = pow(GtG);
  const inv = SIM.inv(GtG);
  const lminInv = pow(inv);
  return Math.sqrt(lmax * lminInv);
};

if (typeof module !== 'undefined' && module.exports) module.exports = SIM;
else root.SIM = SIM;
