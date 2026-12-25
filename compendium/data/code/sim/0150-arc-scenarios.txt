/* ARC Studio engines: cascade, feedforward, Smith predictor, override, ratio and split-range scenarios */
/* ---------- ARC scenarios ---------- */
SIM.arc = {};

// 1. Cascade: fired heater outlet temperature -> fuel gas flow
SIM.arc.cascade = function (o = {}) {
  const dt = 0.5,
    T = 1600,
    n = T / dt;
  const pDrop = o.pDrop ?? 0.2,
    feedDist = o.feedDist ?? -8;
  function run(mode) {
    const lagF = new Lag(3, dt, 50),
      del = new Delay(15, dt),
      l1 = new Lag(60, dt),
      l2 = new Lag(20, dt),
      lagD = new Lag(40, dt);
    const tic =
      mode === 'cascade'
        ? new PID({ Kc: 0.8, Ti: 70, dt, bias: 50, lo: 0, hi: 100 })
        : new PID({ Kc: 0.8, Ti: 70, dt, bias: 50 });
    const fic = new PID({ Kc: 1.0, Ti: 3, dt, bias: 50 });
    const R = { t: [], T: [], SP: [], F: [], Fsp: [], V: [] };
    let F = 50,
      Tout = 400,
      v = 50;
    for (let k = 0; k <= n; k++) {
      const t = k * dt;
      const sp = 400 + (t >= 60 ? 10 : 0);
      const pf = t >= 450 ? 1 - pDrop : 1;
      const fd = t >= 1000 ? feedDist : 0;
      let fsp = null;
      if (mode === 'cascade') {
        fsp = tic.step(sp, Tout);
        v = fic.step(fsp, F);
      } else {
        v = tic.step(sp, Tout);
      }
      R.t.push(t);
      R.T.push(Tout);
      R.SP.push(sp);
      R.F.push(F);
      R.Fsp.push(fsp);
      R.V.push(v);
      F = lagF.step(v * pf);
      Tout = 400 + 1.5 * l2.step(l1.step(del.step(F - 50))) + lagD.step(fd);
    }
    return R;
  }
  return { single: run('single'), cascade: run('cascade') };
};

// 2. Feedforward: exchanger outlet temperature with inlet temperature disturbance
SIM.arc.feedforward = function (o = {}) {
  const dt = 1,
    T = 1300,
    n = T / dt;
  const dist = o.dist ?? -10;
  const Kp = 1.2,
    tp = 40,
    thp = 10,
    Kd = 0.8,
    td = 60,
    thd = 20;
  const gErr = 1 + (o.ffGainErr || 0) / 100;
  function run(mode) {
    const pd = new Delay(thp, dt),
      pl = new Lag(tp, dt),
      dd = new Delay(thd, dt),
      dl = new Lag(td, dt);
    const pid = new PID({ Kc: 1.6, Ti: 40, dt, bias: 50 });
    const ffDel = new Delay(thd - thp, dt),
      ffLL = new LeadLag(tp, td, dt);
    const R = { t: [], T: [], SP: [], OP: [], FF: [], D: [] };
    let Tout = 150;
    for (let k = 0; k <= n; k++) {
      const t = k * dt;
      const d = t >= 100 && t < 700 ? dist : t >= 700 ? dist * 0.4 : 0;
      const fb = pid.step(150, Tout) - 50;
      let ff = 0;
      if (mode === 'static') ff = -(Kd / Kp) * d * gErr;
      if (mode === 'dynamic') ff = -(Kd / Kp) * ffLL.step(ffDel.step(d)) * gErr;
      const op = clamp(50 + fb + ff, 0, 100);
      R.t.push(t);
      R.T.push(Tout);
      R.SP.push(150);
      R.OP.push(op);
      R.FF.push(ff);
      R.D.push(d);
      Tout = 150 + Kp * pl.step(pd.step(op - 50)) + Kd * dl.step(dd.step(d));
    }
    return R;
  }
  return { fb: run('fb'), static: run('static'), dynamic: run('dynamic') };
};

// 3. Smith predictor on a long-deadtime loop
SIM.arc.smith = function (o = {}) {
  const dt = 1,
    T = 1600,
    n = T / dt;
  const K = 1,
    tau = 30,
    th = 120;
  const mm = 1 + (o.mismatch ?? 25) / 100;
  function run(mode) {
    const pd = new Delay(th, dt),
      pl = new Lag(tau, dt);
    const thm = mode === 'smithErr' ? th * mm : th;
    const m0 = new Lag(tau, dt),
      md = new Delay(thm, dt);
    const pid =
      mode === 'pi' ? new PID({ Kc: 0.125, Ti: 30, dt, bias: 50 }) : new PID({ Kc: 1.5, Ti: 30, dt, bias: 50 });
    const R = { t: [], PV: [], SP: [], OP: [] };
    let y = 0,
      ym0 = 0,
      ymd = 0,
      op = 50;
    for (let k = 0; k <= n; k++) {
      const t = k * dt;
      const sp = 50 + (t >= 20 ? 10 : 0);
      const ld = t >= 800 ? 5 : 0;
      const pv = 50 + y;
      const fbk = mode === 'pi' ? pv : pv + (ym0 - ymd);
      op = pid.step(sp, fbk);
      R.t.push(t);
      R.PV.push(pv);
      R.SP.push(sp);
      R.OP.push(op);
      y = K * pl.step(pd.step(op - 50 + ld));
      ym0 = K * m0.step(op - 50);
      ymd = md.step(ym0);
    }
    return R;
  }
  return { pi: run('pi'), smith: run('smith'), smithErr: run('smithErr') };
};

// 4. Override / selector control with three anti-windup approaches
SIM.arc.override = function (o = {}) {
  const dt = 0.25,
    T = 900,
    n = T / dt;
  const pLim = o.pLim ?? 70;
  function run(mode) {
    const lagF = new Lag(2, dt, 50),
      lagP = new Lag(8, dt);
    let F = 50,
      P = 50,
      v = 50;
    const kf = { Kc: 0.6, Ti: 2 },
      kp = { Kc: 2.0, Ti: 10 };
    let If = 0,
      Ip = 0,
      ff = 50,
      fp = 50; // integrators / external-reset filters
    const R = { t: [], F: [], Fsp: [], P: [], Plim: [], V: [], OPf: [], OPp: [], sel: [] };
    for (let k = 0; k <= n; k++) {
      const t = k * dt;
      const fsp = 50 + (t >= 30 ? 10 : 0);
      const pd = t >= 250 && t < 600 ? 25 : 0;
      const ef = fsp - F,
        ep = pLim - P;
      let of, op;
      if (mode === 'ext') {
        of = clamp(kf.Kc * ef + ff, 0, 100);
        op = clamp(kp.Kc * ep + fp, 0, 100);
      } else {
        of = 50 + kf.Kc * ef + If;
        op = 50 + kp.Kc * ep + Ip;
        if (mode === 'naive') {
          If += ((kf.Kc * dt) / kf.Ti) * ef;
          Ip += ((kp.Kc * dt) / kp.Ti) * ep;
          of = clamp(of, 0, 100);
          op = clamp(op, 0, 100);
        } else {
          // output clamp with conditional integration on own output only
          const dIf = ((kf.Kc * dt) / kf.Ti) * ef,
            dIp = ((kp.Kc * dt) / kp.Ti) * ep;
          if (!((of >= 100 && dIf > 0) || (of <= 0 && dIf < 0))) If += dIf;
          if (!((op >= 100 && dIp > 0) || (op <= 0 && dIp < 0))) Ip += dIp;
          of = clamp(of, 0, 100);
          op = clamp(op, 0, 100);
        }
      }
      v = Math.min(of, op);
      if (mode === 'ext') {
        ff += (dt / kf.Ti) * (v - ff);
        fp += (dt / kp.Ti) * (v - fp);
      }
      R.t.push(t);
      R.F.push(F);
      R.Fsp.push(fsp);
      R.P.push(P);
      R.Plim.push(pLim);
      R.V.push(v);
      R.OPf.push(of);
      R.OPp.push(op);
      R.sel.push(op < of ? 1 : 0);
      F = lagF.step(v);
      P = 50 + lagP.step(0.5 * (F - 50) + pd);
    }
    return R;
  }
  return { naive: run('naive'), clamp: run('clamp'), ext: run('ext') };
};

// 5. Ratio control: blend / air-fuel style — wild flow drives controlled flow
SIM.arc.ratio = function (o = {}) {
  const dt = 0.5,
    T = 600,
    n = T / dt;
  const ratio = o.ratio ?? 0.5;
  function run(mode) {
    const lagW = new Lag(4, dt, 60),
      lagC = new Lag(3, dt, 30),
      lagQ = new Lag(25, dt, 0);
    const fic = new PID({ Kc: 0.8, Ti: 3, dt, bias: 30 });
    const R = { t: [], W: [], C: [], Csp: [], Q: [] };
    let W = 60,
      C = 30;
    for (let k = 0; k <= n; k++) {
      const t = k * dt;
      const wTarget = t < 100 ? 60 : t < 300 ? 80 : 60 + 15 * Math.sin((t - 300) / 30);
      const csp = mode === 'ratio' ? ratio * W : 30;
      const v = fic.step(csp, C);
      const q = lagQ.step(W > 0 ? C / W - ratio : 0);
      R.t.push(t);
      R.W.push(W);
      R.C.push(C);
      R.Csp.push(csp);
      R.Q.push(q * 100);
      W = lagW.step(wTarget);
      C = lagC.step(v);
    }
    return R;
  }
  return { fixed: run('fixed'), ratio: run('ratio') };
};

// 6. Split range: one pressure controller, two valves (vent below 50 % OP, inert gas above 50 %)
SIM.arc.splitRange = function (o = {}) {
  const dt = 0.5,
    T = 1200,
    n = T / dt;
  const gapW = o.gap ?? 10;
  function run(g) {
    const pic = new PID({ Kc: 8, Ti: 100, dt, bias: 50 });
    const act = new Lag(4, dt);
    const R = { t: [], P: [], SP: [], OP: [], A: [], B: [] };
    let P = 50;
    for (let k = 0; k <= n; k++) {
      const t = k * dt;
      const load = t < 100 ? 0 : t < 500 ? 6 : t < 900 ? -6 : 0;
      const op = pic.step(50, P);
      const half = g / 2;
      const A = op <= 50 - half ? ((50 - half - op) / (50 - half)) * 100 : 0;
      const B = op >= 50 + half ? ((op - 50 - half) / (50 - half)) * 100 : 0;
      R.t.push(t);
      R.P.push(P);
      R.SP.push(50);
      R.OP.push(op);
      R.A.push(A);
      R.B.push(B);
      const net = act.step(0.2 * (B - A) + load);
      P += dt * 0.01 * net;
    }
    return R;
  }
  return { none: run(0), gap: run(gapW) };
};
