/* Shared utilities: seeded random numbers, clamp, and the Lag, Delay and LeadLag blocks every simulator is built from */
const SIM = {};

/* ---------- utilities ---------- */
SIM.rng = function (seed) {
  let s = seed >>> 0 || 123456789;
  return function () {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
};
SIM.gauss = function (r) {
  let u = 0;
  while (!u) u = r();
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
SIM.clamp = clamp;

class Lag {
  constructor(tau, dt, y0 = 0) {
    this.a = tau > 1e-9 ? Math.exp(-dt / tau) : 0;
    this.y = y0;
  }
  step(u) {
    this.y = this.a * this.y + (1 - this.a) * u;
    return this.y;
  }
}
class Delay {
  constructor(theta, dt, u0 = 0) {
    this.n = Math.max(0, Math.round(theta / dt));
    this.buf = new Array(this.n).fill(u0);
  }
  step(u) {
    if (!this.n) return u;
    this.buf.push(u);
    return this.buf.shift();
  }
}
class LeadLag {
  constructor(tLead, tLag, dt) {
    this.r = tLag > 1e-9 ? tLead / tLag : 1;
    this.lag = new Lag(tLag, dt);
  }
  step(u) {
    const l = this.lag.step(u);
    return this.r * u + (1 - this.r) * l;
  }
}
SIM.Lag = Lag;
SIM.Delay = Delay;
SIM.LeadLag = LeadLag;
