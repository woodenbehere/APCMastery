/* Chart basics: theme colours, canvas sizing for sharp lines, nice axis ticks and number formatting */
const C = {};
const css = (n, d) => {
  try {
    return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;
  } catch (e) {
    return d;
  }
};
function prep(cv, h) {
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth || cv.parentNode.clientWidth || 600;
  const H = h || cv.clientHeight || 220;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(H * dpr);
  cv.style.height = H + 'px';
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, H);
  return { ctx, w, h: H };
}
const nice = (lo, hi, n = 5) => {
  const span = hi - lo || 1;
  const step0 = span / n;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || mag * 10;
  const a = Math.floor(lo / st) * st,
    b = Math.ceil(hi / st) * st;
  const t = [];
  for (let v = a; v <= b + st * 1e-6; v += st) t.push(+v.toFixed(10));
  return { a, b, t, st };
};
const fmt = v => {
  const a = Math.abs(v);
  if (a >= 1e4) return v.toExponential(1);
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2).replace(/\.?0+$/, '');
  if (a === 0) return '0';
  return v.toPrecision(2);
};
C.fmt = fmt;
