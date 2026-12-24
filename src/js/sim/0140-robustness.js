/* Frequency response of the loop: maximum sensitivity Ms, gain and phase margins, and the Nyquist points */
/* frequency response + robustness of loop */
SIM.robustness = function (p, pid, pvFilter) {
  const K = Math.abs(p.K),
    Kc = pid.Kc,
    Ti = pid.Ti > 0 ? pid.Ti : 1e12,
    Td = pid.Td || 0,
    a = 0.1;
  const scale = Math.max(p.tau1 + (p.tau2 || 0) + p.theta, 1e-3);
  let Ms = 0,
    wMs = 0,
    GM = Infinity,
    PM = null,
    wc = null,
    w180 = null;
  const nyq = [];
  let prevPh = null,
    prevMag = null;
  for (let i = 0; i <= 1600; i++) {
    const w = Math.pow(10, -3 + (i * 6) / 1600) / scale;
    // C(jw)
    const cRe = Kc,
      cIm = -Kc / (w * Ti) + (Kc * Td * w) / (1 + (a * Td * w) ** 2);
    const cRe2 = cRe + (Kc * Td * w * (a * Td * w)) / (1 + (a * Td * w) ** 2);
    const cMag = Math.hypot(cRe2, cIm),
      cPh = Math.atan2(cIm, cRe2);
    let gMag = K / Math.sqrt(1 + (w * p.tau1) ** 2) / Math.sqrt(1 + (w * (p.tau2 || 0)) ** 2);
    let gPh = -w * p.theta - Math.atan(w * p.tau1) - Math.atan(w * (p.tau2 || 0));
    if (p.type === 'int') {
      gMag /= w;
      gPh -= Math.PI / 2;
    }
    if (pvFilter > 0) {
      gMag /= Math.sqrt(1 + (w * pvFilter) ** 2);
      gPh -= Math.atan(w * pvFilter);
    }
    const mag = cMag * gMag,
      ph = cPh + gPh;
    const re = mag * Math.cos(ph),
      im = mag * Math.sin(ph);
    const s = 1 / Math.hypot(1 + re, im);
    if (s > Ms) {
      Ms = s;
      wMs = w;
    }
    if (mag < 30) nyq.push([re, im]);
    if (prevPh !== null) {
      if (prevPh > -Math.PI && ph <= -Math.PI && w180 === null) {
        w180 = w;
        GM = 1 / mag;
      }
      if (prevMag > 1 && mag <= 1 && wc === null) {
        wc = w;
        PM = ((ph + Math.PI) * 180) / Math.PI;
      }
    }
    prevPh = ph;
    prevMag = mag;
  }
  return { Ms, wMs, GM, PM, wc, w180, nyq };
};
