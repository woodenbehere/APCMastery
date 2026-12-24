/* MPC Studio run loop: the live session (plant, MPC, PI benchmark), tuning in deviation units, and one execution step */
/* ----- MPC Studio ----- */
let MS = null;
function mpcNew(key, keepCfg) {
  const def = keepCfg && MS && MS.key === key ? MS.def : JSON.parse(JSON.stringify(SIM.plants[key]));
  const mis = MS && MS.key === key ? MS.mis : { gain: 0, dead: 0, noise: 0 };
  MS = {
    key,
    def,
    mis,
    mode: MS && MS.key === key ? MS.mode : 'mpc',
    running: false,
    speed: MS && MS.key === key ? MS.speed : 2,
    k: 0,
    u: def.mvs.map(() => 0),
    d: def.dvs.map(() => 0),
    hist: [],
    last: null,
    manual: def.mvs.map(() => 0),
  };
  MS.plant = new SIM.Plant(def, mis);
  MS.mpc = new SIM.MPC(def);
  MS.mpc.setHorizons(def.P, def.M);
  MS.pi = new SIM.MultiPI(def);
}
function mpcCfg() {
  const d = MS.def;
  return {
    cvs: d.cvs.map(c => ({ sp: c.sp - c.nom, lo: c.lo - c.nom, hi: c.hi - c.nom, w: Math.max(0, c.w), zone: c.zone })),
    mvs: d.mvs.map(m => ({
      lo: m.lo - m.nom,
      hi: m.hi - m.nom,
      rate: Math.max(1e-6, m.rate),
      sup: Math.max(1e-6, m.sup),
      irv: m.irv === null || m.irv === '' || m.irv === undefined ? null : m.irv - m.nom,
      irvW: m.irvW || 0,
    })),
    dvs: d.dvs,
  };
}
function mpcStep() {
  const y = MS.plant.measure();
  const cfg = mpcCfg();
  let r;
  if (MS.mode === 'mpc') r = MS.mpc.step(y, MS.u, MS.d, cfg);
  else {
    const du =
      MS.mode === 'pid'
        ? MS.pi.step(y, MS.u, cfg).du
        : MS.manual.map((m, j) => SIM.clamp(m, cfg.mvs[j].lo - MS.u[j], cfg.mvs[j].hi - MS.u[j]));
    MS.manual = MS.manual.map(() => 0);
    r = MS.mpc.step(y, MS.u, MS.d, cfg, du);
  }
  MS.u = MS.u.map((v, j) => v + r.du[j]);
  MS.plant.advance(MS.u, MS.d);
  const d = MS.def;
  MS.hist.push({
    t: MS.k * d.dt,
    y: y.map((v, i) => v + d.cvs[i].nom),
    u: MS.u.map((v, j) => v + d.mvs[j].nom),
    sp: d.cvs.map(c => (c.zone ? null : c.sp)),
    lo: d.cvs.map(c => c.lo),
    hi: d.cvs.map(c => c.hi),
    dv: MS.d.slice(),
  });
  if (MS.hist.length > 400) MS.hist.shift();
  MS.last = r;
  MS.k++;
  S.stats.mpcSteps++;
}
