/* Tuning rules: half-rule model reduction and the Lambda, SIMC, IMC, AMIGO, Ziegler–Nichols and Cohen–Coon formulas */
/* ---------- tuning rules ---------- */
SIM.halfRule = function (tau1, tau2, theta) {
  if (tau2 > tau1) [tau1, tau2] = [tau2, tau1]; // the rule splits the smaller lag
  return { tau: tau1 + tau2 / 2, theta: theta + tau2 / 2 };
};
SIM.approx = function (p) {
  // reduce loop-lab process to FOPDT / integrating+deadtime for tuning rules
  if (p.type === 'int') return { type: 'int', K: p.K, tau: 0, theta: p.theta + (p.tau1 || 0) + (p.tau2 || 0) };
  const h = SIM.halfRule(p.tau1, p.tau2 || 0, p.theta);
  return { type: 'self', K: p.K, tau: h.tau, theta: h.theta };
};
SIM.tuning = function (m, opt = {}) {
  // m: {type:'self'|'int', K, tau, theta}; returns array of {name, Kc, Ti, Td, note}
  const K = Math.abs(m.K),
    tau = Math.max(m.tau, 1e-6),
    th = Math.max(m.theta, 1e-6),
    out = [];
  const lf = opt.lambdaFactor || 1;
  if (m.type === 'int') {
    const lam = Math.max(lf * 3 * th, th);
    const TiL = 2 * lam + th;
    out.push({
      name: 'Lambda (integrating)',
      Kc: TiL / (K * (lam + th) ** 2),
      Ti: TiL,
      Td: 0,
      note: 'λ = ' + lam.toFixed(1) + ' (arrest time)',
    });
    const tc = opt.tc || th;
    out.push({ name: 'SIMC PI (τc=θ)', Kc: 1 / (K * (tc + th)), Ti: 4 * (tc + th), Td: 0, note: 'Skogestad 2003' });
    out.push({ name: 'SIMC PI (τc=3θ, smooth)', Kc: 1 / (K * (4 * th)), Ti: 16 * th, Td: 0, note: 'Robust/averaging' });
    out.push({ name: 'Ziegler–Nichols PI (int.)', Kc: 0.9 / (K * th), Ti: 3.33 * th, Td: 0, note: 'Aggressive' });
    return out;
  }
  const lam = lf * tau;
  out.push({ name: 'Lambda / IMC-PI', Kc: tau / (K * (lam + th)), Ti: tau, Td: 0, note: 'λ = ' + lam.toFixed(1) });
  const tc = opt.tc || th;
  out.push({
    name: 'SIMC PI (τc=θ)',
    Kc: tau / (K * (tc + th)),
    Ti: Math.min(tau, 4 * (tc + th)),
    Td: 0,
    note: 'Skogestad 2003',
  });
  out.push({
    name: 'IMC-PID (Rivera)',
    Kc: (tau + th / 2) / (K * (Math.max(lam * 0.5, 0.8 * th) + th / 2)),
    Ti: tau + th / 2,
    Td: (tau * th) / (2 * tau + th),
    note: 'filter = max(0.5·λ, 0.8θ)',
  });
  out.push({
    name: 'AMIGO PI',
    Kc: 0.15 / K + ((0.35 - (th * tau) / (th + tau) ** 2) * tau) / (K * th),
    Ti: 0.35 * th + (13 * th * tau * tau) / (tau * tau + 12 * th * tau + 7 * th * th),
    Td: 0,
    note: 'Åström–Hägglund',
  });
  out.push({
    name: 'AMIGO PID',
    Kc: (0.2 + (0.45 * tau) / th) / K,
    Ti: ((0.4 * th + 0.8 * tau) / (th + 0.1 * tau)) * th,
    Td: (0.5 * th * tau) / (0.3 * th + tau),
    note: 'Åström–Hägglund',
  });
  out.push({
    name: 'Ziegler–Nichols PI',
    Kc: (0.9 * tau) / (K * th),
    Ti: 3.33 * th,
    Td: 0,
    note: 'Reaction curve — ¼ decay',
  });
  out.push({
    name: 'Ziegler–Nichols PID',
    Kc: (1.2 * tau) / (K * th),
    Ti: 2 * th,
    Td: 0.5 * th,
    note: 'Reaction curve — ¼ decay',
  });
  const r = th / tau;
  out.push({
    name: 'Cohen–Coon PI',
    Kc: (1 / K) * (tau / th) * (0.9 + r / 12),
    Ti: (th * (30 + 3 * r)) / (9 + 20 * r),
    Td: 0,
    note: 'Aggressive',
  });
  out.push({
    name: 'Cohen–Coon PID',
    Kc: (1 / K) * (tau / th) * (4 / 3 + r / 4),
    Ti: (th * (32 + 6 * r)) / (13 + 8 * r),
    Td: (4 * th) / (11 + 2 * r),
    note: 'Aggressive',
  });
  return out;
};
