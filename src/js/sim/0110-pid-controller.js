/* The PID controller: ISA ideal form, derivative on PV with a filter, conditional-integration anti-windup */
/* Positional ISA PID with derivative on PV, filtered D, conditional-integration anti-windup */
class PID {
  constructor(o) {
    this.Kc = o.Kc;
    this.Ti = o.Ti || 1e9;
    this.Td = o.Td || 0;
    this.dt = o.dt;
    this.lo = o.lo ?? 0;
    this.hi = o.hi ?? 100;
    this.bias = o.bias ?? 50;
    this.I = 0;
    this.D = 0;
    this.pvPrev = null;
    this.alpha = 0.1;
    this.naive = !!o.naive;
  }
  step(sp, pv) {
    const e = sp - pv;
    const P = this.Kc * e;
    if (this.pvPrev === null) this.pvPrev = pv;
    if (this.Td > 0) {
      const aT = this.alpha * this.Td;
      this.D = (aT / (aT + this.dt)) * this.D - ((this.Kc * this.Td) / (aT + this.dt)) * (pv - this.pvPrev);
    }
    this.pvPrev = pv;
    const dI = ((this.Kc * this.dt) / this.Ti) * e;
    let raw = this.bias + P + this.I + dI + this.D;
    if (this.naive || (raw <= this.hi && raw >= this.lo) || (raw > this.hi && dI < 0) || (raw < this.lo && dI > 0))
      this.I += dI;
    raw = this.bias + P + this.I + this.D;
    this.out = clamp(raw, this.lo, this.hi);
    return this.out;
  }
}
SIM.PID = PID;
