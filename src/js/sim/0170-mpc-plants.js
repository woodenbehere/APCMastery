/* MPC plants: the Wood–Berry and Shell fractionator models, step-response coefficients, and the simulated plant */
/* ---------- MPC plants ---------- */
SIM.plants = {
  woodberry: {
    name: 'Wood–Berry methanol/water column (2×2)',
    ref: 'Wood & Berry, Chem. Eng. Sci. 1973',
    dt: 1,
    tunit: 'min',
    N: 120,
    P: 60,
    M: 6,
    cvs: [
      {
        tag: 'XD',
        name: 'Distillate methanol',
        unit: 'mol%',
        nom: 96.25,
        sp: 96.25,
        lo: 95.5,
        hi: 97.5,
        w: 1,
        zone: false,
      },
      { tag: 'XB', name: 'Bottoms methanol', unit: 'mol%', nom: 0.5, sp: 0.5, lo: 0.2, hi: 1.0, w: 1, zone: false },
    ],
    mvs: [
      {
        tag: 'R',
        name: 'Reflux flow',
        unit: 'lb/min',
        nom: 1.95,
        lo: 1.5,
        hi: 2.4,
        rate: 0.05,
        sup: 20,
        irv: null,
        irvW: 0,
      },
      {
        tag: 'S',
        name: 'Reboiler steam',
        unit: 'lb/min',
        nom: 1.71,
        lo: 1.3,
        hi: 2.1,
        rate: 0.05,
        sup: 20,
        irv: null,
        irvW: 0,
      },
    ],
    dvs: [{ tag: 'F', name: 'Feed flow', unit: 'lb/min', nom: 2.45, measured: true, step: 0.25 }],
    G: [
      [
        { K: 12.8, tau: 16.7, th: 1 },
        { K: -18.9, tau: 21, th: 3 },
      ],
      [
        { K: 6.6, tau: 10.9, th: 7 },
        { K: -19.4, tau: 14.4, th: 3 },
      ],
    ],
    Gd: [[{ K: 3.8, tau: 14.9, th: 8.1 }], [{ K: 4.9, tau: 13.2, th: 3.4 }]],
    pidTc: [8, 10],
  },
  shell: {
    name: 'Shell heavy oil fractionator (3×3)',
    ref: 'Prett & Morari, Shell Process Control Workshop 1987',
    dt: 4,
    tunit: 'min',
    N: 90,
    P: 40,
    M: 5,
    cvs: [
      { tag: 'Y1', name: 'Top end point', unit: 'dev', nom: 0, sp: 0, lo: -0.5, hi: 0.5, w: 1, zone: false },
      { tag: 'Y2', name: 'Side end point', unit: 'dev', nom: 0, sp: 0, lo: -0.5, hi: 0.5, w: 1, zone: false },
      { tag: 'Y7', name: 'Bottoms reflux temperature', unit: 'dev', nom: 0, sp: 0, lo: -0.5, hi: 5, w: 1, zone: true },
    ],
    mvs: [
      { tag: 'U1', name: 'Top draw', unit: 'dev', nom: 0, lo: -0.5, hi: 0.5, rate: 0.1, sup: 2, irv: null, irvW: 0 },
      { tag: 'U2', name: 'Side draw', unit: 'dev', nom: 0, lo: -0.5, hi: 0.5, rate: 0.1, sup: 2, irv: null, irvW: 0 },
      {
        tag: 'U3',
        name: 'Bottoms reflux duty',
        unit: 'dev',
        nom: 0,
        lo: -0.5,
        hi: 0.5,
        rate: 0.1,
        sup: 2,
        irv: -0.5,
        irvW: 0.3,
      },
    ],
    dvs: [
      { tag: 'D1', name: 'Intermediate reflux duty', unit: 'dev', nom: 0, measured: true, step: 0.5 },
      { tag: 'D2', name: 'Upper reflux duty', unit: 'dev', nom: 0, measured: false, step: 0.5 },
    ],
    G: [
      [
        { K: 4.05, tau: 50, th: 27 },
        { K: 1.77, tau: 60, th: 28 },
        { K: 5.88, tau: 50, th: 27 },
      ],
      [
        { K: 5.39, tau: 50, th: 18 },
        { K: 5.72, tau: 60, th: 14 },
        { K: 6.9, tau: 40, th: 15 },
      ],
      [
        { K: 4.38, tau: 33, th: 20 },
        { K: 4.42, tau: 44, th: 22 },
        { K: 7.2, tau: 19, th: 0 },
      ],
    ],
    Gd: [
      [
        { K: 1.2, tau: 45, th: 27 },
        { K: 1.44, tau: 40, th: 27 },
      ],
      [
        { K: 1.52, tau: 25, th: 15 },
        { K: 1.83, tau: 20, th: 15 },
      ],
      [
        { K: 1.14, tau: 27, th: 0 },
        { K: 1.26, tau: 32, th: 0 },
      ],
    ],
    pidTc: [60, 40, 30],
  },
};

/* discrete FOPDT step response, consistent with plant discretisation */
SIM.stepCoeffs = function (g, dt, N) {
  const s = new Array(N + 1).fill(0);
  if (!g || !g.K) return s;
  const a = g.tau > 1e-9 ? Math.exp(-dt / g.tau) : 0,
    d = Math.round(g.th / dt);
  for (let m = 1; m <= N; m++) s[m] = m > d ? g.K * (1 - Math.pow(a, m - d)) : 0;
  return s;
};

/* MIMO plant (true process), with optional mismatch */
class Plant {
  constructor(def, mis = {}) {
    this.def = def;
    const dt = def.dt;
    this.ny = def.cvs.length;
    this.nu = def.mvs.length;
    this.nd = def.dvs.length;
    const gE = (mis.gain || 0) / 100,
      dE = (mis.dead || 0) / 100;
    this.blk = def.G.map((row, i) =>
      row.map((g, j) => ({
        K: g.K * (1 + gE * (i === j ? 1 : -1)),
        del: new Delay(g.th * (1 + dE), dt),
        lag: new Lag(g.tau, dt),
      }))
    );
    this.dblk = def.Gd.map(row => row.map(g => ({ K: g.K, del: new Delay(g.th, dt), lag: new Lag(g.tau, dt) })));
    this.y = new Array(this.ny).fill(0);
    this.r = SIM.rng(mis.seed || 11);
    this.noise = mis.noise || 0;
    this.ud = new Array(this.ny).fill(0);
  }
  // u, d are deviations; returns measured deviations at current time, then advances one sample
  measure() {
    return this.y.map((v, i) => v + this.ud[i] + this.noise * SIM.gauss(this.r));
  }
  advance(u, d, unmeasStep) {
    for (let i = 0; i < this.ny; i++) {
      let s = 0;
      for (let j = 0; j < this.nu; j++) {
        const b = this.blk[i][j];
        s += b.K * b.lag.step(b.del.step(u[j]));
      }
      for (let j = 0; j < this.nd; j++) {
        const b = this.dblk[i][j];
        s += b.K * b.lag.step(b.del.step(d[j]));
      }
      this.y[i] = s;
    }
  }
}
SIM.Plant = Plant;
