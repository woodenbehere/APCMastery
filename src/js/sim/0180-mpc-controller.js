/* The MPC controller: DMC-style prediction, bias correction, move suppression, zone CVs, IRVs and active-set MV limits */
/* DMC-style MPC with move suppression, zone CVs, MV ideal resting values, active-set MV clipping */
class MPC {
  constructor(def) {
    this.def = def;
    this.ny = def.cvs.length;
    this.nu = def.mvs.length;
    this.nd = def.dvs.length;
    this.dt = def.dt;
    this.N = def.N;
    this.P = def.P;
    this.M = def.M;
    this.build();
    this.Yp = Array.from({ length: this.ny }, () => new Array(this.N + 1).fill(0));
    this.dPrev = new Array(this.nd).fill(0);
  }
  build() {
    const { N } = this;
    this.S = this.def.G.map(row => row.map(g => SIM.stepCoeffs(g, this.dt, N)));
    this.Sd = this.def.Gd.map(row => row.map(g => SIM.stepCoeffs(g, this.dt, N)));
  }
  setHorizons(P, M) {
    this.P = Math.min(P, this.N);
    this.M = Math.max(1, Math.min(M, this.P));
  }
  // y, d: current measured deviations; u: current MV deviations; cfg: {cvs, mvs} live tuning (deviation units)
  step(y, u, d, cfg, override) {
    const { ny, nu, nd, N, P, M } = this;
    // measured DV feedforward
    for (let j = 0; j < nd; j++) {
      if (!cfg.dvs[j].measured) continue;
      const dd = d[j] - this.dPrev[j];
      this.dPrev[j] = d[j];
      if (!dd) continue;
      for (let i = 0; i < ny; i++) for (let m = 1; m <= N; m++) this.Yp[i][m] += this.Sd[i][j][m] * dd;
    }
    const bias = y.map((v, i) => v - this.Yp[i][0]);
    // error vector
    const free = [];
    const e = [];
    for (let i = 0; i < ny; i++) {
      const c = cfg.cvs[i];
      free.push([]);
      for (let m = 1; m <= P; m++) {
        const pr = this.Yp[i][m] + bias[i];
        free[i].push(pr);
        let err;
        if (c.zone) err = pr < c.lo ? c.lo - pr : pr > c.hi ? c.hi - pr : 0;
        else err = c.sp - pr;
        e.push(err);
      }
    }
    // fixed MVs (saturated) handled by active set loop
    const fixed = new Array(nu).fill(null);
    let sol = null;
    for (let pass = 0; pass <= nu; pass++) {
      const free_mv = [];
      for (let j = 0; j < nu; j++) if (fixed[j] === null) free_mv.push(j);
      const e2 = e.slice();
      for (let j = 0; j < nu; j++)
        if (fixed[j] !== null) {
          for (let i = 0; i < ny; i++) for (let m = 1; m <= P; m++) e2[i * P + m - 1] -= this.S[i][j][m] * fixed[j];
        }
      const nv = free_mv.length * M;
      const H = Array.from({ length: nv }, () => new Array(nv).fill(0));
      const g = new Array(nv).fill(0);
      const col = (fj, l) => {
        const j = free_mv[fj];
        const c = new Array(ny * P).fill(0);
        for (let i = 0; i < ny; i++)
          for (let m = 1; m <= P; m++) c[i * P + m - 1] = m - l >= 1 ? this.S[i][j][m - l] : 0;
        return c;
      };
      const cols = [];
      for (let fj = 0; fj < free_mv.length; fj++) for (let l = 0; l < M; l++) cols.push(col(fj, l));
      const wq = [];
      for (let i = 0; i < ny; i++) for (let m = 1; m <= P; m++) wq.push(cfg.cvs[i].w);
      for (let a = 0; a < nv; a++) {
        for (let b = a; b < nv; b++) {
          let s = 0;
          const ca = cols[a],
            cb = cols[b];
          for (let r = 0; r < ca.length; r++) if (ca[r] && cb[r]) s += ca[r] * wq[r] * cb[r];
          H[a][b] = H[b][a] = s;
        }
        let s = 0;
        const ca = cols[a];
        for (let r = 0; r < ca.length; r++) s += ca[r] * wq[r] * e2[r];
        g[a] = s;
      }
      for (let fj = 0; fj < free_mv.length; fj++) {
        const j = free_mv[fj],
          mv = cfg.mvs[j];
        for (let l = 0; l < M; l++) H[fj * M + l][fj * M + l] += mv.sup;
        if (mv.irv !== null && mv.irv !== undefined && mv.irvW > 0) {
          // final MV value -> IRV
          const tgt = mv.irv - u[j];
          for (let a = 0; a < M; a++) {
            for (let b = 0; b < M; b++) H[fj * M + a][fj * M + b] += mv.irvW * P;
            g[fj * M + a] += mv.irvW * P * tgt;
          }
        }
      }
      const x = nv ? SIM.solve(H, g) : [];
      sol = { free_mv, x };
      // check first moves
      let viol = false;
      for (let fj = 0; fj < free_mv.length; fj++) {
        const j = free_mv[fj],
          mv = cfg.mvs[j];
        const du = x[fj * M];
        const lo = Math.max(-mv.rate, mv.lo - u[j]),
          hi = Math.min(mv.rate, mv.hi - u[j]);
        if (du < lo - 1e-12 || du > hi + 1e-12) {
          fixed[j] = clamp(du, lo, hi);
          viol = true;
        }
      }
      if (!viol) break;
    }
    const du = new Array(nu).fill(0),
      plan = Array.from({ length: nu }, () => new Array(M).fill(0)),
      clipped = new Array(nu).fill(false);
    for (let j = 0; j < nu; j++)
      if (fixed[j] !== null) {
        du[j] = fixed[j];
        plan[j][0] = fixed[j];
        clipped[j] = true;
      }
    sol.free_mv.forEach((j, fj) => {
      for (let l = 0; l < M; l++) plan[j][l] = sol.x[fj * M + l];
      du[j] = sol.x[fj * M];
      const mv = cfg.mvs[j];
      du[j] = clamp(du[j], Math.max(-mv.rate, mv.lo - u[j]), Math.min(mv.rate, mv.hi - u[j]));
    });
    // predicted closed-loop trajectory (for display)
    const pred = [];
    for (let i = 0; i < ny; i++) {
      const row = [];
      for (let m = 1; m <= P; m++) {
        let v = free[i][m - 1];
        for (let j = 0; j < nu; j++) for (let l = 0; l < M; l++) if (m - l >= 1) v += this.S[i][j][m - l] * plan[j][l];
        row.push(v);
      }
      pred.push(row);
    }
    // apply first move (or the externally applied move, when MPC is in standby) to the model and shift
    const dua = override || du;
    for (let i = 0; i < ny; i++) {
      for (let j = 0; j < nu; j++) if (dua[j]) for (let m = 1; m <= N; m++) this.Yp[i][m] += this.S[i][j][m] * dua[j];
      for (let m = 0; m < N; m++) this.Yp[i][m] = this.Yp[i][m + 1];
    }
    return { du: dua, mpcDu: du, plan, pred, bias, clipped };
  }
}
SIM.MPC = MPC;
