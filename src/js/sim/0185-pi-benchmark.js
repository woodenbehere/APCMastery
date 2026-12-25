/* Decentralised PI benchmark for the MPC plants (diagonal pairing, SIMC tuning, velocity form) */
/* Decentralised PI benchmark for MIMO plant (diagonal pairing, SIMC tuning, velocity form) */
class MultiPI {
  constructor(def) {
    this.def = def;
    this.ePrev = new Array(def.cvs.length).fill(null);
    this.tun = def.cvs.map((c, i) => {
      const g = def.G[i][i];
      const tc = def.pidTc ? def.pidTc[i] : Math.max(g.th, g.tau / 2);
      return { Kc: g.tau / (g.K * (tc + g.th)), Ti: Math.min(g.tau, 4 * (tc + g.th)) };
    });
  }
  step(y, u, cfg) {
    const du = [];
    for (let i = 0; i < y.length; i++) {
      const c = cfg.cvs[i],
        mv = cfg.mvs[i];
      const e = c.sp - y[i];
      const ep = this.ePrev[i] === null ? e : this.ePrev[i];
      this.ePrev[i] = e;
      let d = this.tun[i].Kc * (e - ep + (this.def.dt / this.tun[i].Ti) * e);
      d = clamp(d, Math.max(-mv.rate, mv.lo - u[i]), Math.min(mv.rate, mv.hi - u[i])); // the same move limit as the MPC
      du.push(d);
    }
    return { du };
  }
}
SIM.MultiPI = MultiPI;
