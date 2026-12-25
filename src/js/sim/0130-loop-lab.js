/* Loop Tuning Studio engine: the five process presets and the closed-loop simulation with its performance metrics */
/* ---------- PID loop lab ---------- */
SIM.loopPresets = {
  flow: {
    name: 'Flow loop (FIC)',
    type: 'self',
    K: 1.0,
    tau1: 2,
    tau2: 0.5,
    theta: 0.5,
    T: 90,
    sp: 10,
    load: 8,
    noise: 0.6,
    unit: 's',
  },
  pressure: {
    name: 'Gas pressure (PIC)',
    type: 'self',
    K: 1.5,
    tau1: 12,
    tau2: 2,
    theta: 1.5,
    T: 300,
    sp: 8,
    load: 6,
    noise: 0.15,
    unit: 's',
  },
  temp: {
    name: 'Exchanger outlet temperature (TIC)',
    type: 'self',
    K: 2.0,
    tau1: 90,
    tau2: 20,
    theta: 15,
    T: 2400,
    sp: 8,
    load: 5,
    noise: 0.08,
    unit: 's',
  },
  level: {
    name: 'Drum level (LIC) — integrating',
    type: 'int',
    K: 0.02,
    tau1: 3,
    tau2: 0,
    theta: 2,
    T: 2400,
    sp: 10,
    load: 5,
    noise: 0.25,
    unit: 's',
  },
  comp: {
    name: 'Column tray temperature / composition (AIC)',
    type: 'self',
    K: 1.2,
    tau1: 600,
    tau2: 150,
    theta: 180,
    T: 12000,
    sp: 5,
    load: 4,
    noise: 0.05,
    unit: 's',
  },
};

/* A sticky control valve: the two-parameter data-driven model of Choudhury, Thornhill & Shah (2005).
   S = deadband + stickband, J = slip jump, both in % of span. The valve sticks whenever its input stops or reverses.
   To move again the input must travel more than S if it reversed, or more than J if it carries on the same way; the
   valve then slips to (S − J)/2 behind the input and follows it at that offset while the input keeps moving. */
class StickyValve {
  constructor(S, J, x0) {
    this.S = S;
    this.J = Math.min(J, S);
    this.x = x0;
    this.uPrev = x0;
    this.us = x0;
    this.stuck = true;
    this.dir = 0;
    this.stuckDir = 0;
  }
  step(u) {
    const { S, J } = this;
    if (S <= 0) return (this.x = this.uPrev = u);
    const du = u - this.uPrev;
    this.uPrev = u;
    if (!this.stuck && (du === 0 || Math.sign(du) !== this.dir)) {
      this.stuck = true; // the input stopped or reversed: the valve sticks where it is
      this.us = u - du;
      this.stuckDir = this.dir;
    }
    if (this.stuck) {
      const dev = u - this.us,
        d = Math.sign(dev);
      if (Math.abs(dev) > (d === this.stuckDir ? J : S)) {
        this.stuck = false;
        this.dir = d;
        this.x = u - (d * (S - J)) / 2;
      }
    } else this.x = u - (this.dir * (S - J)) / 2;
    return this.x;
  }
}
SIM.StickyValve = StickyValve;
SIM.runLoop = function (c) {
  // c: {proc:{type,K,tau1,tau2,theta}, pid:{Kc,Ti,Td}, T, sp, spT, load, loadT, noise, pvFilter, stiction:{S,J}, seed}
  const p = c.proc;
  const minTau = Math.max(Math.min(p.tau1 || 1, p.tau2 > 0 ? p.tau2 : 1e9, p.theta > 0 ? p.theta : 1e9), 0.05);
  const dt = Math.max(c.T / 6000, Math.min(minTau / 10, c.T / 600));
  const n = Math.ceil(c.T / dt);
  const r = SIM.rng(c.seed || 7);
  const delay = new Delay(p.theta, dt),
    l1 = new Lag(p.tau1, dt),
    l2 = new Lag(p.tau2 || 0, dt),
    filt = new Lag(c.pvFilter || 0, dt, 50);
  const sgn = p.K >= 0 ? 1 : -1;
  const pid = new PID({ Kc: c.pid.Kc * sgn, Ti: c.pid.Ti > 0 ? c.pid.Ti : 1e9, Td: c.pid.Td || 0, dt, bias: 50 });
  let y = 0,
    vp = 50;
  const S = (c.stiction && c.stiction.S) || 0,
    J = (c.stiction && c.stiction.J) || 0;
  const vlv = new StickyValve(S, J, 50);
  const t = [],
    pv = [],
    sp = [],
    op = [],
    valve = [],
    pvt = [];
  const spT = c.spT ?? c.T * 0.05,
    loadT = c.loadT ?? c.T * 0.5;
  let pvm = 50,
    opv = 50;
  for (let k = 0; k <= n; k++) {
    const tk = k * dt;
    const spk = 50 + (tk >= spT ? c.sp : 0);
    const ld = tk >= loadT ? c.load : 0;
    const meas = 50 + y + (c.noise || 0) * SIM.gauss(r);
    pvm = c.pvFilter > 0 ? filt.step(meas) : meas;
    opv = c.manual ? 50 + (tk >= spT ? c.sp : 0) : pid.step(spk, pvm);
    vp = vlv.step(opv);
    t.push(tk);
    pv.push(pvm);
    pvt.push(50 + y);
    sp.push(spk);
    op.push(opv);
    valve.push(vp);
    const u = vp - 50 + ld;
    const x = l2.step(l1.step(delay.step(u)));
    if (p.type === 'int') y += p.K * x * dt;
    else y = p.K * x;
  }
  // metrics
  const m = { dt };
  let iaeSP = 0,
    iaeLD = 0,
    peak = 0,
    lastOut = null,
    maxDevLd = 0,
    travel = 0;
  const dsp = c.sp || 1e-9,
    band = Math.abs(dsp) * 0.05;
  for (let k = 1; k < t.length; k++) {
    const e = Math.abs(sp[k] - pvt[k]);
    travel += Math.abs(op[k] - op[k - 1]);
    if (t[k] >= spT && t[k] < loadT) {
      iaeSP += e * dt;
      const over = (pvt[k] - sp[k]) * Math.sign(dsp);
      if (over > peak) peak = over;
      if (e > band) lastOut = t[k];
    } else if (t[k] >= loadT) {
      iaeLD += e * dt;
      if (e > maxDevLd) maxDevLd = e;
    }
  }
  m.iaeSP = iaeSP;
  m.iaeLD = iaeLD;
  m.overshoot = Math.max(0, (peak / Math.abs(dsp)) * 100);
  m.settle = lastOut === null ? 0 : lastOut - spT;
  m.settled = lastOut === null || lastOut < loadT - 2 * dt;
  m.maxDevLd = maxDevLd;
  m.travel = travel;
  return { t, pv, pvt, sp, op, valve, m };
};
