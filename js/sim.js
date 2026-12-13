/* APC Mastery — simulation engines
   PID loop lab, ARC scenarios, system identification, DMC-style MPC, steady-state LP.
   All engines are pure JS (no deps) so they run offline inside the PWA. */
(function (root) {
  'use strict';
  const SIM = {};

  /* ---------- utilities ---------- */
  SIM.rng = function (seed) {
    let s = (seed >>> 0) || 123456789;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  };
  SIM.gauss = function (r) { let u = 0; while (!u) u = r(); const v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  SIM.clamp = clamp;

  class Lag { constructor(tau, dt, y0 = 0) { this.a = tau > 1e-9 ? Math.exp(-dt / tau) : 0; this.y = y0; } step(u) { this.y = this.a * this.y + (1 - this.a) * u; return this.y; } }
  class Delay { constructor(theta, dt, u0 = 0) { this.n = Math.max(0, Math.round(theta / dt)); this.buf = new Array(this.n).fill(u0); } step(u) { if (!this.n) return u; this.buf.push(u); return this.buf.shift(); } }
  class LeadLag { constructor(tLead, tLag, dt) { this.r = tLag > 1e-9 ? tLead / tLag : 1; this.lag = new Lag(tLag, dt); } step(u) { const l = this.lag.step(u); return this.r * u + (1 - this.r) * l; } }
  SIM.Lag = Lag; SIM.Delay = Delay; SIM.LeadLag = LeadLag;

  /* Positional ISA PID with derivative on PV, filtered D, conditional-integration anti-windup */
  class PID {
    constructor(o) {
      this.Kc = o.Kc; this.Ti = o.Ti || 1e9; this.Td = o.Td || 0; this.dt = o.dt; this.lo = o.lo ?? 0; this.hi = o.hi ?? 100;
      this.bias = o.bias ?? 50; this.I = 0; this.D = 0; this.pvPrev = null; this.alpha = 0.1; this.naive = !!o.naive;
    }
    step(sp, pv) {
      const e = sp - pv; const P = this.Kc * e;
      if (this.pvPrev === null) this.pvPrev = pv;
      if (this.Td > 0) { const aT = this.alpha * this.Td; this.D = (aT / (aT + this.dt)) * this.D - (this.Kc * this.Td / (aT + this.dt)) * (pv - this.pvPrev); }
      this.pvPrev = pv;
      const dI = this.Kc * this.dt / this.Ti * e;
      let raw = this.bias + P + this.I + dI + this.D;
      if (this.naive || (raw <= this.hi && raw >= this.lo) || (raw > this.hi && dI < 0) || (raw < this.lo && dI > 0)) this.I += dI;
      raw = this.bias + P + this.I + this.D;
      this.out = clamp(raw, this.lo, this.hi); return this.out;
    }
  }
  SIM.PID = PID;

  /* ---------- tuning rules ---------- */
  SIM.halfRule = function (tau1, tau2, theta) { return { tau: tau1 + tau2 / 2, theta: theta + tau2 / 2 }; };
  SIM.approx = function (p) { // reduce loop-lab process to FOPDT / integrating+deadtime for tuning rules
    if (p.type === 'int') return { type: 'int', K: p.K, tau: 0, theta: p.theta + (p.tau1 || 0) + (p.tau2 || 0) };
    const h = SIM.halfRule(p.tau1, p.tau2 || 0, p.theta); return { type: 'self', K: p.K, tau: h.tau, theta: h.theta };
  };
  SIM.tuning = function (m, opt = {}) {
    // m: {type:'self'|'int', K, tau, theta}; returns array of {name, Kc, Ti, Td, note}
    const K = Math.abs(m.K), tau = Math.max(m.tau, 1e-6), th = Math.max(m.theta, 1e-6), out = [];
    const lf = opt.lambdaFactor || 1;
    if (m.type === 'int') {
      const lam = Math.max(lf * 3 * th, th);
      const TiL = 2 * lam + th; out.push({ name: 'Lambda (integrating)', Kc: TiL / (K * (lam + th) ** 2), Ti: TiL, Td: 0, note: 'λ = ' + lam.toFixed(1) + ' (arrest time)' });
      const tc = opt.tc || th; out.push({ name: 'SIMC PI (τc=θ)', Kc: 1 / (K * (tc + th)), Ti: 4 * (tc + th), Td: 0, note: 'Skogestad 2003' });
      out.push({ name: 'SIMC PI (τc=3θ, smooth)', Kc: 1 / (K * (4 * th)), Ti: 16 * th, Td: 0, note: 'Robust/averaging' });
      out.push({ name: 'Ziegler–Nichols PI (int.)', Kc: 0.9 / (K * th), Ti: 3.33 * th, Td: 0, note: 'Aggressive' });
      return out;
    }
    const lam = lf * tau;
    out.push({ name: 'Lambda / IMC-PI', Kc: tau / (K * (lam + th)), Ti: tau, Td: 0, note: 'λ = ' + lam.toFixed(1) });
    const tc = opt.tc || th;
    out.push({ name: 'SIMC PI (τc=θ)', Kc: tau / (K * (tc + th)), Ti: Math.min(tau, 4 * (tc + th)), Td: 0, note: 'Skogestad 2003' });
    out.push({ name: 'IMC-PID (Rivera)', Kc: (tau + th / 2) / (K * (Math.max(lam * 0.5, 0.25 * th) + th / 2)), Ti: tau + th / 2, Td: tau * th / (2 * tau + th), note: 'λ = max(0.5·λ, 0.25θ)' });
    out.push({ name: 'AMIGO PI', Kc: 0.15 / K + (0.35 - th * tau / (th + tau) ** 2) * tau / (K * th), Ti: 0.35 * th + 13 * th * tau * tau / (tau * tau + 12 * th * tau + 7 * th * th), Td: 0, note: 'Åström–Hägglund' });
    out.push({ name: 'AMIGO PID', Kc: (0.2 + 0.45 * tau / th) / K, Ti: (0.4 * th + 0.8 * tau) / (th + 0.1 * tau) * th, Td: 0.5 * th * tau / (0.3 * th + tau), note: 'Åström–Hägglund' });
    out.push({ name: 'Ziegler–Nichols PI', Kc: 0.9 * tau / (K * th), Ti: 3.33 * th, Td: 0, note: 'Reaction curve — ¼ decay' });
    out.push({ name: 'Ziegler–Nichols PID', Kc: 1.2 * tau / (K * th), Ti: 2 * th, Td: 0.5 * th, note: 'Reaction curve — ¼ decay' });
    const r = th / tau;
    out.push({ name: 'Cohen–Coon PI', Kc: (1 / K) * (tau / th) * (0.9 + r / 12), Ti: th * (30 + 3 * r) / (9 + 20 * r), Td: 0, note: 'Aggressive' });
    out.push({ name: 'Cohen–Coon PID', Kc: (1 / K) * (tau / th) * (4 / 3 + r / 4), Ti: th * (32 + 6 * r) / (13 + 8 * r), Td: 4 * th / (11 + 2 * r), note: 'Aggressive' });
    return out;
  };

  /* ---------- PID loop lab ---------- */
  SIM.loopPresets = {
    flow: { name: 'Flow loop (FIC)', type: 'self', K: 1.0, tau1: 2, tau2: 0.5, theta: 0.5, T: 90, sp: 10, load: 8, noise: 0.6, unit: 's' },
    pressure: { name: 'Gas pressure (PIC)', type: 'self', K: 1.5, tau1: 12, tau2: 2, theta: 1.5, T: 300, sp: 8, load: 6, noise: 0.15, unit: 's' },
    temp: { name: 'Exchanger outlet temperature (TIC)', type: 'self', K: 2.0, tau1: 90, tau2: 20, theta: 15, T: 2400, sp: 8, load: 5, noise: 0.08, unit: 's' },
    level: { name: 'Drum level (LIC) — integrating', type: 'int', K: 0.02, tau1: 3, tau2: 0, theta: 2, T: 2400, sp: 10, load: 5, noise: 0.25, unit: 's' },
    comp: { name: 'Column tray temperature / composition (AIC)', type: 'self', K: 1.2, tau1: 600, tau2: 150, theta: 180, T: 12000, sp: 5, load: 4, noise: 0.05, unit: 's' }
  };

  SIM.runLoop = function (c) {
    // c: {proc:{type,K,tau1,tau2,theta}, pid:{Kc,Ti,Td}, T, sp, spT, load, loadT, noise, pvFilter, stiction:{S,J}, seed}
    const p = c.proc; const minTau = Math.max(Math.min(p.tau1 || 1, p.tau2 > 0 ? p.tau2 : 1e9, p.theta > 0 ? p.theta : 1e9), 0.05);
    const dt = Math.max(c.T / 6000, Math.min(minTau / 10, c.T / 600));
    const n = Math.ceil(c.T / dt);
    const r = SIM.rng(c.seed || 7);
    const delay = new Delay(p.theta, dt), l1 = new Lag(p.tau1, dt), l2 = new Lag(p.tau2 || 0, dt), filt = new Lag(c.pvFilter || 0, dt, 50);
    const sgn = p.K >= 0 ? 1 : -1;
    const pid = new PID({ Kc: c.pid.Kc * sgn, Ti: c.pid.Ti > 0 ? c.pid.Ti : 1e9, Td: c.pid.Td || 0, dt, bias: 50 });
    let y = 0, vp = 50; const S = (c.stiction && c.stiction.S) || 0, J = (c.stiction && c.stiction.J) || 0;
    const t = [], pv = [], sp = [], op = [], valve = [], pvt = [];
    const spT = c.spT ?? c.T * 0.05, loadT = c.loadT ?? c.T * 0.5;
    let pvm = 50, opv = 50;
    for (let k = 0; k <= n; k++) {
      const tk = k * dt;
      const spk = 50 + (tk >= spT ? c.sp : 0);
      const ld = tk >= loadT ? c.load : 0;
      const meas = 50 + y + (c.noise || 0) * SIM.gauss(r);
      pvm = c.pvFilter > 0 ? filt.step(meas) : meas;
      opv = c.manual ? 50 + (tk >= spT ? c.sp : 0) : pid.step(spk, pvm);
      if (S > 0) { if (Math.abs(opv - vp) > S) vp = opv - Math.sign(opv - vp) * (S - J); } else vp = opv;
      t.push(tk); pv.push(pvm); pvt.push(50 + y); sp.push(spk); op.push(opv); valve.push(vp);
      const u = (vp - 50) + ld;
      const x = l2.step(l1.step(delay.step(u)));
      if (p.type === 'int') y += p.K * x * dt; else y = p.K * x;
    }
    // metrics
    const m = { dt };
    let iaeSP = 0, iaeLD = 0, peak = 0, lastOut = null, maxDevLd = 0, travel = 0;
    const dsp = c.sp || 1e-9, band = Math.abs(dsp) * 0.05;
    for (let k = 1; k < t.length; k++) {
      const e = Math.abs(sp[k] - pvt[k]);
      travel += Math.abs(op[k] - op[k - 1]);
      if (t[k] >= spT && t[k] < loadT) {
        iaeSP += e * dt; const over = (pvt[k] - sp[k]) * Math.sign(dsp); if (over > peak) peak = over;
        if (e > band) lastOut = t[k];
      } else if (t[k] >= loadT) { iaeLD += e * dt; if (e > maxDevLd) maxDevLd = e; }
    }
    m.iaeSP = iaeSP; m.iaeLD = iaeLD; m.overshoot = Math.max(0, peak / Math.abs(dsp) * 100);
    m.settle = lastOut === null ? 0 : lastOut - spT; m.settled = lastOut === null || lastOut < loadT - 2 * dt;
    m.maxDevLd = maxDevLd; m.travel = travel;
    return { t, pv, pvt, sp, op, valve, m };
  };

  /* frequency response + robustness of loop */
  SIM.robustness = function (p, pid, pvFilter) {
    const K = Math.abs(p.K), Kc = pid.Kc, Ti = pid.Ti > 0 ? pid.Ti : 1e12, Td = pid.Td || 0, a = 0.1;
    const scale = Math.max(p.tau1 + (p.tau2 || 0) + p.theta, 1e-3);
    let Ms = 0, wMs = 0, GM = Infinity, PM = null, wc = null, w180 = null; const nyq = [];
    let prevPh = null, prevMag = null;
    for (let i = 0; i <= 1600; i++) {
      const w = Math.pow(10, -3 + i * 6 / 1600) / scale;
      // C(jw)
      const cRe = Kc, cIm = -Kc / (w * Ti) + Kc * Td * w / (1 + (a * Td * w) ** 2);
      const cRe2 = cRe + Kc * Td * w * (a * Td * w) / (1 + (a * Td * w) ** 2);
      const cMag = Math.hypot(cRe2, cIm), cPh = Math.atan2(cIm, cRe2);
      let gMag = K / Math.sqrt(1 + (w * p.tau1) ** 2) / Math.sqrt(1 + (w * (p.tau2 || 0)) ** 2);
      let gPh = -w * p.theta - Math.atan(w * p.tau1) - Math.atan(w * (p.tau2 || 0));
      if (p.type === 'int') { gMag /= w; gPh -= Math.PI / 2; }
      if (pvFilter > 0) { gMag /= Math.sqrt(1 + (w * pvFilter) ** 2); gPh -= Math.atan(w * pvFilter); }
      const mag = cMag * gMag, ph = cPh + gPh;
      const re = mag * Math.cos(ph), im = mag * Math.sin(ph);
      const s = 1 / Math.hypot(1 + re, im);
      if (s > Ms) { Ms = s; wMs = w; }
      if (mag < 30) nyq.push([re, im]);
      if (prevPh !== null) {
        if (prevPh > -Math.PI && ph <= -Math.PI && w180 === null) { w180 = w; GM = 1 / mag; }
        if (prevMag > 1 && mag <= 1 && wc === null) { wc = w; PM = (ph + Math.PI) * 180 / Math.PI; }
      }
      prevPh = ph; prevMag = mag;
    }
    return { Ms, wMs, GM, PM, wc, w180, nyq };
  };

  /* ---------- ARC scenarios ---------- */
  SIM.arc = {};

  // 1. Cascade: fired heater outlet temperature -> fuel gas flow
  SIM.arc.cascade = function (o = {}) {
    const dt = 0.5, T = 1600, n = T / dt;
    const pDrop = o.pDrop ?? 0.2, feedDist = o.feedDist ?? -8;
    function run(mode) {
      const lagF = new Lag(3, dt, 50), del = new Delay(15, dt), l1 = new Lag(60, dt), l2 = new Lag(20, dt), lagD = new Lag(40, dt);
      const tic = mode === 'cascade' ? new PID({ Kc: 0.8, Ti: 70, dt, bias: 50, lo: 0, hi: 100 }) : new PID({ Kc: 0.8, Ti: 70, dt, bias: 50 });
      const fic = new PID({ Kc: 1.0, Ti: 3, dt, bias: 50 });
      const R = { t: [], T: [], SP: [], F: [], Fsp: [], V: [] };
      let F = 50, Tout = 400, v = 50;
      for (let k = 0; k <= n; k++) {
        const t = k * dt; const sp = 400 + (t >= 60 ? 10 : 0);
        const pf = t >= 450 ? 1 - pDrop : 1; const fd = t >= 1000 ? feedDist : 0;
        let fsp = null;
        if (mode === 'cascade') { fsp = tic.step(sp, Tout); v = fic.step(fsp, F); } else { v = tic.step(sp, Tout); }
        R.t.push(t); R.T.push(Tout); R.SP.push(sp); R.F.push(F); R.Fsp.push(fsp); R.V.push(v);
        F = lagF.step(v * pf);
        Tout = 400 + 1.5 * l2.step(l1.step(del.step(F - 50))) + lagD.step(fd);
      }
      return R;
    }
    return { single: run('single'), cascade: run('cascade') };
  };

  // 2. Feedforward: exchanger outlet temperature with inlet temperature disturbance
  SIM.arc.feedforward = function (o = {}) {
    const dt = 1, T = 1300, n = T / dt; const dist = o.dist ?? -10;
    const Kp = 1.2, tp = 40, thp = 10, Kd = 0.8, td = 60, thd = 20;
    const gErr = 1 + (o.ffGainErr || 0) / 100;
    function run(mode) {
      const pd = new Delay(thp, dt), pl = new Lag(tp, dt), dd = new Delay(thd, dt), dl = new Lag(td, dt);
      const pid = new PID({ Kc: 1.6, Ti: 40, dt, bias: 50 });
      const ffDel = new Delay(thd - thp, dt), ffLL = new LeadLag(tp, td, dt);
      const R = { t: [], T: [], SP: [], OP: [], FF: [], D: [] }; let Tout = 150;
      for (let k = 0; k <= n; k++) {
        const t = k * dt; const d = t >= 100 && t < 700 ? dist : (t >= 700 ? dist * 0.4 : 0);
        const fb = pid.step(150, Tout) - 50;
        let ff = 0;
        if (mode === 'static') ff = -(Kd / Kp) * d * gErr;
        if (mode === 'dynamic') ff = -(Kd / Kp) * ffLL.step(ffDel.step(d)) * gErr;
        const op = clamp(50 + fb + ff, 0, 100);
        R.t.push(t); R.T.push(Tout); R.SP.push(150); R.OP.push(op); R.FF.push(ff); R.D.push(d);
        Tout = 150 + Kp * pl.step(pd.step(op - 50)) + Kd * dl.step(dd.step(d));
      }
      return R;
    }
    return { fb: run('fb'), static: run('static'), dynamic: run('dynamic') };
  };

  // 3. Smith predictor on a long-deadtime loop
  SIM.arc.smith = function (o = {}) {
    const dt = 1, T = 1600, n = T / dt; const K = 1, tau = 30, th = 120; const mm = 1 + (o.mismatch ?? 25) / 100;
    function run(mode) {
      const pd = new Delay(th, dt), pl = new Lag(tau, dt);
      const thm = mode === 'smithErr' ? th * mm : th;
      const m0 = new Lag(tau, dt), md = new Delay(thm, dt);
      const pid = mode === 'pi' ? new PID({ Kc: 0.125, Ti: 30, dt, bias: 50 }) : new PID({ Kc: 1.5, Ti: 30, dt, bias: 50 });
      const R = { t: [], PV: [], SP: [], OP: [] }; let y = 0, ym0 = 0, ymd = 0, op = 50;
      for (let k = 0; k <= n; k++) {
        const t = k * dt; const sp = 50 + (t >= 20 ? 10 : 0); const ld = t >= 800 ? 5 : 0;
        const pv = 50 + y;
        const fbk = mode === 'pi' ? pv : pv + (ym0 - ymd);
        op = pid.step(sp, fbk);
        R.t.push(t); R.PV.push(pv); R.SP.push(sp); R.OP.push(op);
        y = K * pl.step(pd.step(op - 50 + ld));
        ym0 = K * m0.step(op - 50); ymd = md.step(ym0);
      }
      return R;
    }
    return { pi: run('pi'), smith: run('smith'), smithErr: run('smithErr') };
  };

  // 4. Override / selector control with three anti-windup approaches
  SIM.arc.override = function (o = {}) {
    const dt = 0.25, T = 900, n = T / dt; const pLim = o.pLim ?? 70;
    function run(mode) {
      const lagF = new Lag(2, dt, 50), lagP = new Lag(8, dt);
      let F = 50, P = 50, v = 50;
      const kf = { Kc: 0.6, Ti: 2 }, kp = { Kc: 2.0, Ti: 10 };
      let If = 0, Ip = 0, ff = 50, fp = 50; // integrators / external-reset filters
      const R = { t: [], F: [], Fsp: [], P: [], Plim: [], V: [], OPf: [], OPp: [], sel: [] };
      for (let k = 0; k <= n; k++) {
        const t = k * dt; const fsp = 50 + (t >= 30 ? 10 : 0); const pd = t >= 250 && t < 600 ? 25 : 0;
        const ef = fsp - F, ep = pLim - P; let of, op;
        if (mode === 'ext') {
          of = clamp(kf.Kc * ef + ff, 0, 100); op = clamp(kp.Kc * ep + fp, 0, 100);
        } else {
          of = 50 + kf.Kc * ef + If; op = 50 + kp.Kc * ep + Ip;
          if (mode === 'naive') { If += kf.Kc * dt / kf.Ti * ef; Ip += kp.Kc * dt / kp.Ti * ep; of = clamp(of, 0, 100); op = clamp(op, 0, 100); }
          else { // output clamp with conditional integration on own output only
            const dIf = kf.Kc * dt / kf.Ti * ef, dIp = kp.Kc * dt / kp.Ti * ep;
            if (!((of >= 100 && dIf > 0) || (of <= 0 && dIf < 0))) If += dIf;
            if (!((op >= 100 && dIp > 0) || (op <= 0 && dIp < 0))) Ip += dIp;
            of = clamp(of, 0, 100); op = clamp(op, 0, 100);
          }
        }
        v = Math.min(of, op);
        if (mode === 'ext') { ff += dt / kf.Ti * (v - ff); fp += dt / kp.Ti * (v - fp); }
        R.t.push(t); R.F.push(F); R.Fsp.push(fsp); R.P.push(P); R.Plim.push(pLim); R.V.push(v); R.OPf.push(of); R.OPp.push(op); R.sel.push(op < of ? 1 : 0);
        F = lagF.step(v); P = 50 + lagP.step(0.5 * (F - 50) + pd);
      }
      return R;
    }
    return { naive: run('naive'), clamp: run('clamp'), ext: run('ext') };
  };

  // 5. Ratio control: blend / air-fuel style — wild flow drives controlled flow
  SIM.arc.ratio = function (o = {}) {
    const dt = 0.5, T = 600, n = T / dt; const ratio = o.ratio ?? 0.5;
    function run(mode) {
      const lagW = new Lag(4, dt, 60), lagC = new Lag(3, dt, 30), lagQ = new Lag(25, dt, 0);
      const fic = new PID({ Kc: 0.8, Ti: 3, dt, bias: 30 });
      const R = { t: [], W: [], C: [], Csp: [], Q: [] }; let W = 60, C = 30;
      for (let k = 0; k <= n; k++) {
        const t = k * dt; const wTarget = t < 100 ? 60 : t < 300 ? 80 : 60 + 15 * Math.sin((t - 300) / 30);
        const csp = mode === 'ratio' ? ratio * W : 30;
        const v = fic.step(csp, C);
        const q = lagQ.step(W > 0 ? C / W - ratio : 0);
        R.t.push(t); R.W.push(W); R.C.push(C); R.Csp.push(csp); R.Q.push(q * 100);
        W = lagW.step(wTarget); C = lagC.step(v);
      }
      return R;
    }
    return { fixed: run('fixed'), ratio: run('ratio') };
  };

  // 6. Split range: one pressure controller, two valves (vent below 50 % OP, inert gas above 50 %)
  SIM.arc.splitRange = function (o = {}) {
    const dt = 0.5, T = 1200, n = T / dt; const gapW = o.gap ?? 10;
    function run(g) {
      const pic = new PID({ Kc: 8, Ti: 100, dt, bias: 50 }); const act = new Lag(4, dt);
      const R = { t: [], P: [], SP: [], OP: [], A: [], B: [] }; let P = 50;
      for (let k = 0; k <= n; k++) {
        const t = k * dt; const load = t < 100 ? 0 : t < 500 ? 6 : t < 900 ? -6 : 0;
        const op = pic.step(50, P); const half = g / 2;
        const A = op <= 50 - half ? (50 - half - op) / (50 - half) * 100 : 0;
        const B = op >= 50 + half ? (op - 50 - half) / (50 - half) * 100 : 0;
        R.t.push(t); R.P.push(P); R.SP.push(50); R.OP.push(op); R.A.push(A); R.B.push(B);
        const net = act.step(0.2 * (B - A) + load);
        P += dt * 0.01 * net;
      }
      return R;
    }
    return { none: run(0), gap: run(gapW) };
  };

  /* ---------- System identification workbench ---------- */
  SIM.sysid = {};
  SIM.sysid.hidden = function (seed) {
    const r = SIM.rng(seed);
    const K = (0.5 + r() * 2.5) * (r() < 0.25 ? -1 : 1), tau = Math.round(20 + r() * 100), theta = Math.round(2 + r() * 38), tau2 = Math.round(r() * 0.3 * tau);
    return { K: +K.toFixed(2), tau, theta, tau2 };
  };
  SIM.sysid.signal = function (kind, n, o, seed) {
    const r = SIM.rng(seed + 99); const u = new Array(n).fill(0); const A = o.amp || 5; const t0 = Math.round(n * 0.05);
    if (kind === 'step') for (let k = t0; k < n; k++) u[k] = A;
    else if (kind === 'doublet') { const w = o.Tsw || 60; for (let k = t0; k < n; k++) { const ph = Math.floor((k - t0) / w) % 4; u[k] = ph === 0 ? A : ph === 1 ? -A : 0; } }
    else if (kind === 'prbs') { const w = o.Tsw || 20; let s = A; for (let k = t0; k < n; k++) { if ((k - t0) % w === 0) s = r() < 0.5 ? A : -A; u[k] = s; } }
    else if (kind === 'gbn') { const p = 1 / (o.Tsw || 30); let s = A; for (let k = t0; k < n; k++) { if (r() < p) s = -s; u[k] = s; } }
    return u;
  };
  SIM.sysid.simulate = function (proc, u, dt, o, seed) {
    const r = SIM.rng(seed + 7); const d = new Delay(proc.theta, dt), l1 = new Lag(proc.tau, dt), l2 = new Lag(proc.tau2 || 0, dt), ld = new Lag(40, dt);
    const y = [], yt = []; let drift = 0, dist = 0, x = 0;
    for (let k = 0; k < u.length; k++) {
      if (o.drift) drift += (o.drift) * SIM.gauss(r) * 0.05;
      if (o.dist && r() < 1 / 400) dist = (r() - 0.5) * 2 * o.dist;
      const dd = ld.step(dist);
      yt.push(x); y.push(x + drift + dd + (o.noise || 0) * SIM.gauss(r));
      x = proc.K * l2.step(l1.step(d.step(u[k])));
    }
    return { y, yt };
  };
  SIM.solve = function (A, b) { // Gaussian elimination, partial pivoting; A is array of rows (copied)
    const n = b.length; const M = A.map((r, i) => r.slice().concat([b[i]]));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-14) M[p][c] = 1e-14;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; if (!f) continue; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
    return x;
  };
  SIM.sysid.fitARX = function (u, y, dt, dmax) {
    const u0 = u[0], y0 = y[0]; let best = null;
    for (let d = 0; d <= dmax; d++) {
      const XtX = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], Xty = [0, 0, 0];
      for (let k = d + 1; k < y.length; k++) {
        const x = [y[k - 1] - y0, u[k - 1 - d] - u0, 1], yy = y[k] - y0;
        for (let i = 0; i < 3; i++) { Xty[i] += x[i] * yy; for (let j = 0; j < 3; j++) XtX[i][j] += x[i] * x[j]; }
      }
      const th = SIM.solve(XtX, Xty); let sse = 0;
      for (let k = d + 1; k < y.length; k++) { const e = (y[k] - y0) - (th[0] * (y[k - 1] - y0) + th[1] * (u[k - 1 - d] - u0) + th[2]); sse += e * e; }
      if (!best || sse < best.sse) best = { d, a: th[0], b: th[1], c: th[2], sse };
    }
    const a = clamp(best.a, 1e-6, 0.99999);
    return { K: best.b / (1 - a), tau: -dt / Math.log(a), theta: best.d * dt, method: 'ARX(1,1,d)' };
  };
  SIM.fopdtSim = function (m, u, dt) {
    const d = new Delay(m.theta, dt), l = new Lag(m.tau, dt), l2 = new Lag(m.tau2 || 0, dt); const y = []; let x = 0; const u0 = u[0];
    for (let k = 0; k < u.length; k++) { y.push(x); x = m.K * l2.step(l.step(d.step(u[k] - u0))); }
    return y;
  };
  SIM.nelderMead = function (f, x0, steps, iters = 300) {
    const n = x0.length; let P = [x0.slice()]; for (let i = 0; i < n; i++) { const x = x0.slice(); x[i] += steps[i]; P.push(x); }
    let F = P.map(f);
    for (let it = 0; it < iters; it++) {
      const idx = F.map((v, i) => i).sort((a, b) => F[a] - F[b]); P = idx.map(i => P[i]); F = idx.map(i => F[i]);
      const c = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += P[i][j] / n;
      const xr = c.map((v, j) => v + (v - P[n][j])), fr = f(xr);
      if (fr < F[0]) { const xe = c.map((v, j) => v + 2 * (v - P[n][j])), fe = f(xe); if (fe < fr) { P[n] = xe; F[n] = fe; } else { P[n] = xr; F[n] = fr; } }
      else if (fr < F[n - 1]) { P[n] = xr; F[n] = fr; }
      else { const xc = c.map((v, j) => v + 0.5 * (P[n][j] - v)), fc = f(xc); if (fc < F[n]) { P[n] = xc; F[n] = fc; } else { for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, j) => P[0][j] + 0.5 * (v - P[0][j])); F[i] = f(P[i]); } } }
    }
    let b = 0; for (let i = 1; i <= n; i++) if (F[i] < F[b]) b = i; return { x: P[b], f: F[b] };
  };
  SIM.sysid.fitOE = function (u, y, dt, init) {
    const y0 = y[0];
    const cost = (p) => {
      const m = { K: p[0], tau: Math.max(p[1], dt * 0.2), theta: Math.max(p[2], 0) };
      const ys = SIM.fopdtSim(m, u, dt); let s = 0, mean = 0; for (let k = 0; k < y.length; k++) mean += (y[k] - y0) - ys[k]; mean /= y.length;
      for (let k = 0; k < y.length; k++) { const e = (y[k] - y0) - ys[k] - mean; s += e * e; } return s;
    };
    const r = SIM.nelderMead(cost, [init.K, Math.max(init.tau, 2), init.theta], [Math.abs(init.K) * 0.2 + 0.1, init.tau * 0.3 + 2, 5], 260);
    return { K: r.x[0], tau: Math.max(r.x[1], dt * 0.2), theta: Math.max(r.x[2], 0), method: 'Output-error FOPDT' };
  };
  SIM.fitPct = function (y, yhat) { let m = 0; y.forEach(v => m += v); m /= y.length; let a = 0, b = 0; for (let i = 0; i < y.length; i++) { a += (y[i] - yhat[i]) ** 2; b += (y[i] - m) ** 2; } return 100 * (1 - Math.sqrt(a / (b || 1))); };

  /* ---------- MPC plants ---------- */
  SIM.plants = {
    woodberry: {
      name: 'Wood–Berry methanol/water column (2×2)', ref: 'Wood & Berry, Chem. Eng. Sci. 1973', dt: 1, tunit: 'min', N: 120, P: 60, M: 6,
      cvs: [{ tag: 'XD', name: 'Distillate methanol', unit: 'mol%', nom: 96.25, sp: 96.25, lo: 95.5, hi: 97.5, w: 1, zone: false },
            { tag: 'XB', name: 'Bottoms methanol', unit: 'mol%', nom: 0.5, sp: 0.5, lo: 0.2, hi: 1.0, w: 1, zone: false }],
      mvs: [{ tag: 'R', name: 'Reflux flow', unit: 'lb/min', nom: 1.95, lo: 1.5, hi: 2.4, rate: 0.05, sup: 20, irv: null, irvW: 0 },
            { tag: 'S', name: 'Reboiler steam', unit: 'lb/min', nom: 1.71, lo: 1.3, hi: 2.1, rate: 0.05, sup: 20, irv: null, irvW: 0 }],
      dvs: [{ tag: 'F', name: 'Feed flow', unit: 'lb/min', nom: 2.45, measured: true, step: 0.25 }],
      G: [[{ K: 12.8, tau: 16.7, th: 1 }, { K: -18.9, tau: 21, th: 3 }], [{ K: 6.6, tau: 10.9, th: 7 }, { K: -19.4, tau: 14.4, th: 3 }]],
      Gd: [[{ K: 3.8, tau: 14.9, th: 8.1 }], [{ K: 4.9, tau: 13.2, th: 3.4 }]],
      pidTc: [8, 10]
    },
    shell: {
      name: 'Shell heavy oil fractionator (3×3)', ref: 'Prett & Morari, Shell Process Control Workshop 1987', dt: 4, tunit: 'min', N: 90, P: 40, M: 5,
      cvs: [{ tag: 'Y1', name: 'Top end point', unit: 'dev', nom: 0, sp: 0, lo: -0.5, hi: 0.5, w: 1, zone: false },
            { tag: 'Y2', name: 'Side end point', unit: 'dev', nom: 0, sp: 0, lo: -0.5, hi: 0.5, w: 1, zone: false },
            { tag: 'Y7', name: 'Bottoms reflux temperature', unit: 'dev', nom: 0, sp: 0, lo: -0.5, hi: 5, w: 1, zone: true }],
      mvs: [{ tag: 'U1', name: 'Top draw', unit: 'dev', nom: 0, lo: -0.5, hi: 0.5, rate: 0.1, sup: 2, irv: null, irvW: 0 },
            { tag: 'U2', name: 'Side draw', unit: 'dev', nom: 0, lo: -0.5, hi: 0.5, rate: 0.1, sup: 2, irv: null, irvW: 0 },
            { tag: 'U3', name: 'Bottoms reflux duty', unit: 'dev', nom: 0, lo: -0.5, hi: 0.5, rate: 0.1, sup: 2, irv: -0.5, irvW: 0.3 }],
      dvs: [{ tag: 'D1', name: 'Intermediate reflux duty', unit: 'dev', nom: 0, measured: true, step: 0.5 },
            { tag: 'D2', name: 'Upper reflux duty', unit: 'dev', nom: 0, measured: false, step: 0.5 }],
      G: [[{ K: 4.05, tau: 50, th: 27 }, { K: 1.77, tau: 60, th: 28 }, { K: 5.88, tau: 50, th: 27 }],
          [{ K: 5.39, tau: 50, th: 18 }, { K: 5.72, tau: 60, th: 14 }, { K: 6.90, tau: 40, th: 15 }],
          [{ K: 4.38, tau: 33, th: 20 }, { K: 4.42, tau: 44, th: 22 }, { K: 7.20, tau: 19, th: 0 }]],
      Gd: [[{ K: 1.20, tau: 45, th: 27 }, { K: 1.44, tau: 40, th: 27 }], [{ K: 1.52, tau: 25, th: 15 }, { K: 1.83, tau: 20, th: 15 }], [{ K: 1.14, tau: 27, th: 0 }, { K: 1.26, tau: 32, th: 0 }]],
      pidTc: [60, 40, 30]
    }
  };

  /* discrete FOPDT step response, consistent with plant discretisation */
  SIM.stepCoeffs = function (g, dt, N) {
    const s = new Array(N + 1).fill(0); if (!g || !g.K) return s;
    const a = g.tau > 1e-9 ? Math.exp(-dt / g.tau) : 0, d = Math.round(g.th / dt);
    for (let m = 1; m <= N; m++) s[m] = m > d ? g.K * (1 - Math.pow(a, m - d)) : 0;
    return s;
  };

  /* MIMO plant (true process), with optional mismatch */
  class Plant {
    constructor(def, mis = {}) {
      this.def = def; const dt = def.dt; this.ny = def.cvs.length; this.nu = def.mvs.length; this.nd = def.dvs.length;
      const gE = (mis.gain || 0) / 100, dE = (mis.dead || 0) / 100;
      this.blk = def.G.map((row, i) => row.map((g, j) => ({ K: g.K * (1 + gE * (i === j ? 1 : -1)), del: new Delay(g.th * (1 + dE), dt), lag: new Lag(g.tau, dt) })));
      this.dblk = def.Gd.map(row => row.map(g => ({ K: g.K, del: new Delay(g.th, dt), lag: new Lag(g.tau, dt) })));
      this.y = new Array(this.ny).fill(0); this.r = SIM.rng(mis.seed || 11); this.noise = mis.noise || 0; this.ud = new Array(this.ny).fill(0);
    }
    // u, d are deviations; returns measured deviations at current time, then advances one sample
    measure() { return this.y.map((v, i) => v + this.ud[i] + this.noise * SIM.gauss(this.r)); }
    advance(u, d, unmeasStep) {
      for (let i = 0; i < this.ny; i++) {
        let s = 0; for (let j = 0; j < this.nu; j++) { const b = this.blk[i][j]; s += b.K * b.lag.step(b.del.step(u[j])); }
        for (let j = 0; j < this.nd; j++) { const b = this.dblk[i][j]; s += b.K * b.lag.step(b.del.step(d[j])); }
        this.y[i] = s;
      }
    }
  }
  SIM.Plant = Plant;

  /* DMC-style MPC with move suppression, zone CVs, MV ideal resting values, active-set MV clipping */
  class MPC {
    constructor(def) {
      this.def = def; this.ny = def.cvs.length; this.nu = def.mvs.length; this.nd = def.dvs.length; this.dt = def.dt;
      this.N = def.N; this.P = def.P; this.M = def.M; this.build();
      this.Yp = Array.from({ length: this.ny }, () => new Array(this.N + 1).fill(0));
      this.dPrev = new Array(this.nd).fill(0);
    }
    build() {
      const { N } = this; this.S = this.def.G.map(row => row.map(g => SIM.stepCoeffs(g, this.dt, N)));
      this.Sd = this.def.Gd.map(row => row.map(g => SIM.stepCoeffs(g, this.dt, N)));
    }
    setHorizons(P, M) { this.P = Math.min(P, this.N); this.M = Math.max(1, Math.min(M, this.P)); }
    // y, d: current measured deviations; u: current MV deviations; cfg: {cvs, mvs} live tuning (deviation units)
    step(y, u, d, cfg, override) {
      const { ny, nu, nd, N, P, M } = this;
      // measured DV feedforward
      for (let j = 0; j < nd; j++) {
        if (!cfg.dvs[j].measured) continue; const dd = d[j] - this.dPrev[j]; this.dPrev[j] = d[j]; if (!dd) continue;
        for (let i = 0; i < ny; i++) for (let m = 1; m <= N; m++) this.Yp[i][m] += this.Sd[i][j][m] * dd;
      }
      const bias = y.map((v, i) => v - this.Yp[i][0]);
      // error vector
      const free = []; const e = [];
      for (let i = 0; i < ny; i++) {
        const c = cfg.cvs[i]; free.push([]);
        for (let m = 1; m <= P; m++) {
          const pr = this.Yp[i][m] + bias[i]; free[i].push(pr);
          let err; if (c.zone) err = pr < c.lo ? c.lo - pr : pr > c.hi ? c.hi - pr : 0; else err = c.sp - pr;
          e.push(err);
        }
      }
      // fixed MVs (saturated) handled by active set loop
      const fixed = new Array(nu).fill(null); let sol = null;
      for (let pass = 0; pass <= nu; pass++) {
        const free_mv = []; for (let j = 0; j < nu; j++) if (fixed[j] === null) free_mv.push(j);
        const e2 = e.slice();
        for (let j = 0; j < nu; j++) if (fixed[j] !== null) { for (let i = 0; i < ny; i++) for (let m = 1; m <= P; m++) e2[i * P + m - 1] -= this.S[i][j][m] * fixed[j]; }
        const nv = free_mv.length * M; const H = Array.from({ length: nv }, () => new Array(nv).fill(0)); const g = new Array(nv).fill(0);
        const col = (fj, l) => { const j = free_mv[fj]; const c = new Array(ny * P).fill(0); for (let i = 0; i < ny; i++) for (let m = 1; m <= P; m++) c[i * P + m - 1] = m - l >= 1 ? this.S[i][j][m - l] : 0; return c; };
        const cols = []; for (let fj = 0; fj < free_mv.length; fj++) for (let l = 0; l < M; l++) cols.push(col(fj, l));
        const wq = []; for (let i = 0; i < ny; i++) for (let m = 1; m <= P; m++) wq.push(cfg.cvs[i].w);
        for (let a = 0; a < nv; a++) {
          for (let b = a; b < nv; b++) { let s = 0; const ca = cols[a], cb = cols[b]; for (let r = 0; r < ca.length; r++) if (ca[r] && cb[r]) s += ca[r] * wq[r] * cb[r]; H[a][b] = H[b][a] = s; }
          let s = 0; const ca = cols[a]; for (let r = 0; r < ca.length; r++) s += ca[r] * wq[r] * e2[r]; g[a] = s;
        }
        for (let fj = 0; fj < free_mv.length; fj++) {
          const j = free_mv[fj], mv = cfg.mvs[j];
          for (let l = 0; l < M; l++) H[fj * M + l][fj * M + l] += mv.sup;
          if (mv.irv !== null && mv.irv !== undefined && mv.irvW > 0) { // final MV value -> IRV
            const tgt = mv.irv - u[j];
            for (let a = 0; a < M; a++) { for (let b = 0; b < M; b++) H[fj * M + a][fj * M + b] += mv.irvW * P; g[fj * M + a] += mv.irvW * P * tgt; }
          }
        }
        const x = nv ? SIM.solve(H, g) : [];
        sol = { free_mv, x };
        // check first moves
        let viol = false;
        for (let fj = 0; fj < free_mv.length; fj++) {
          const j = free_mv[fj], mv = cfg.mvs[j]; const du = x[fj * M];
          const lo = Math.max(-mv.rate, mv.lo - u[j]), hi = Math.min(mv.rate, mv.hi - u[j]);
          if (du < lo - 1e-12 || du > hi + 1e-12) { fixed[j] = clamp(du, lo, hi); viol = true; }
        }
        if (!viol) break;
      }
      const du = new Array(nu).fill(0), plan = Array.from({ length: nu }, () => new Array(M).fill(0)), clipped = new Array(nu).fill(false);
      for (let j = 0; j < nu; j++) if (fixed[j] !== null) { du[j] = fixed[j]; plan[j][0] = fixed[j]; clipped[j] = true; }
      sol.free_mv.forEach((j, fj) => { for (let l = 0; l < M; l++) plan[j][l] = sol.x[fj * M + l]; du[j] = sol.x[fj * M]; const mv = cfg.mvs[j]; du[j] = clamp(du[j], Math.max(-mv.rate, mv.lo - u[j]), Math.min(mv.rate, mv.hi - u[j])); });
      // predicted closed-loop trajectory (for display)
      const pred = [];
      for (let i = 0; i < ny; i++) {
        const row = [];
        for (let m = 1; m <= P; m++) { let v = free[i][m - 1]; for (let j = 0; j < nu; j++) for (let l = 0; l < M; l++) if (m - l >= 1) v += this.S[i][j][m - l] * plan[j][l]; row.push(v); }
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

  /* Decentralised PI benchmark for MIMO plant (diagonal pairing, SIMC tuning, velocity form) */
  class MultiPI {
    constructor(def) {
      this.def = def; this.ePrev = new Array(def.cvs.length).fill(null);
      this.tun = def.cvs.map((c, i) => { const g = def.G[i][i]; const tc = def.pidTc ? def.pidTc[i] : Math.max(g.th, g.tau / 2); return { Kc: g.tau / (g.K * (tc + g.th)), Ti: Math.min(g.tau, 4 * (tc + g.th)) }; });
    }
    step(y, u, cfg) {
      const du = [];
      for (let i = 0; i < y.length; i++) {
        const c = cfg.cvs[i], mv = cfg.mvs[i]; const e = c.sp - y[i];
        const ep = this.ePrev[i] === null ? e : this.ePrev[i]; this.ePrev[i] = e;
        let d = this.tun[i].Kc * ((e - ep) + this.def.dt / this.tun[i].Ti * e);
        d = clamp(d, Math.max(-mv.rate * 3, mv.lo - u[i]), Math.min(mv.rate * 3, mv.hi - u[i])); du.push(d);
      }
      return { du };
    }
  }
  SIM.MultiPI = MultiPI;

  /* ---------- Steady-state LP (2 MV) by vertex enumeration ---------- */
  SIM.lp2 = function (cons, c) {
    // cons: [{a:[a1,a2], b, label}] meaning a·x <= b ; c: cost vector (minimise)
    const pts = [];
    for (let i = 0; i < cons.length; i++) for (let j = i + 1; j < cons.length; j++) {
      const A = cons[i].a, B = cons[j].a; const det = A[0] * B[1] - A[1] * B[0]; if (Math.abs(det) < 1e-12) continue;
      const x = (cons[i].b * B[1] - A[1] * cons[j].b) / det, y = (A[0] * cons[j].b - cons[i].b * B[0]) / det;
      if (cons.every(k => k.a[0] * x + k.a[1] * y <= k.b + 1e-9)) pts.push({ x, y, act: [i, j] });
    }
    if (!pts.length) return { feasible: false, poly: [] };
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length, cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    pts.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
    let best = pts[0]; pts.forEach(p => { if (c[0] * p.x + c[1] * p.y < c[0] * best.x + c[1] * best.y - 1e-12) best = p; });
    return { feasible: true, poly: pts, opt: best, obj: c[0] * best.x + c[1] * best.y };
  };

  /* RGA */
  SIM.inv = function (A) { const n = A.length; return A.map((_, i) => SIM.solve(A, A.map((__, k) => (k === i ? 1 : 0)))).reduce((M, col, j) => { col.forEach((v, i) => { M[i][j] = v; }); return M; }, A.map(r => r.map(() => 0))); };
  SIM.det = function (A) { const n = A.length; const M = A.map(r => r.slice()); let d = 1; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (Math.abs(M[p][c]) < 1e-15) return 0; if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; d = -d; } d *= M[c][c]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k < n; k++) M[r][k] -= f * M[c][k]; } } return d; };
  SIM.rga = function (G) { const Gi = SIM.inv(G); return G.map((r, i) => r.map((g, j) => g * Gi[j][i])); };
  SIM.niederlinski = function (G) { let p = 1; G.forEach((r, i) => p *= r[i]); return SIM.det(G) / p; };
  SIM.condNumber2 = function (G) { // 2-norm condition number via eigen of G^T G (power iteration)
    const n = G.length; const GtG = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => G.reduce((s, r) => s + r[i] * r[j], 0)));
    const pow = (A) => { let v = new Array(n).fill(1); let l = 0; for (let k = 0; k < 200; k++) { const w = A.map(r => r.reduce((s, a, j) => s + a * v[j], 0)); l = Math.hypot(...w); v = w.map(x => x / (l || 1)); } return l; };
    const lmax = pow(GtG); const inv = SIM.inv(GtG); const lminInv = pow(inv); return Math.sqrt(lmax * lminInv);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SIM; else root.SIM = SIM;
})(typeof window !== 'undefined' ? window : globalThis);
