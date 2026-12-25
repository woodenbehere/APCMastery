/* Nyquist plot, radar chart and horizontal bar chart */
C.nyquist = function (cv, pts, Ms, o = {}) {
  const { ctx, w, h } = prep(cv, o.height || 260);
  const grid = css('--grid', '#253046'),
    text = css('--muted', '#94a3b8');
  const lim = 2.6,
    sc = (Math.min(w, h) / (2 * lim)) * 0.95,
    cx = w / 2 + sc * 0.6,
    cy = h / 2;
  const X = x => cx + x * sc,
    Y = y => cy - y * sc;
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.stroke();
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(cx, cy, sc, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(X(-1), cy, sc / Ms, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(X(-1), cy, 4, 0, 7);
  ctx.fill();
  ctx.fillStyle = text;
  ctx.font = '11px system-ui';
  ctx.fillText('−1', X(-1) - 8, cy + 16);
  ctx.fillText('1/Ms circle', X(-1) - sc / Ms, cy - sc / Ms - 4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.strokeStyle = css('--accent', '#22d3ee');
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = X(p[0]),
      y = Y(p[1]);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = X(p[0]),
      y = Y(-p[1]);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.fillStyle = text;
  ctx.fillText('Re', w - 18, cy - 4);
  ctx.fillText('Im', cx + 4, 12);
  ctx.fillText('Nyquist of L(jω) = C·G', 8, 14);
};

C.radar = function (cv, labels, vals, o = {}) {
  const { ctx, w, h } = prep(cv, o.height || 300);
  const grid = css('--grid', '#253046'),
    text = css('--muted', '#94a3b8'),
    acc = css('--accent', '#22d3ee');
  const cx = w / 2,
    cy = h / 2 + 4,
    r = Math.min(w, h) / 2 - 46,
    n = labels.length,
    max = o.max || 5;
  const pt = (i, v) => [
    cx + (Math.sin((2 * Math.PI * i) / n) * r * v) / max,
    cy - (Math.cos((2 * Math.PI * i) / n) * r * v) / max,
  ];
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  for (let k = 1; k <= max; k++) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = pt(i % n, k);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = pt(i, max);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  const draw = (vs, col, fill) => {
    ctx.beginPath();
    vs.forEach((v, i) => {
      const [x, y] = pt(i, v);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  if (o.target) draw(o.target, 'rgba(245,158,11,.8)', 'rgba(245,158,11,.06)');
  draw(vals, acc, 'rgba(34,211,238,.22)');
  ctx.font = '11px system-ui';
  ctx.fillStyle = text;
  labels.forEach((l, i) => {
    const [x, y] = pt(i, max + 0.75);
    const align = Math.abs(x - cx) < 10 ? 'center' : x > cx ? 'left' : 'right';
    const tw = ctx.measureText(l).width;
    /* keep every label inside the canvas on a narrow (folded) phone */
    const left = align === 'left' ? x : align === 'right' ? x - tw : x - tw / 2;
    const shift = Math.max(2 - left, 0) - Math.max(left + tw - (w - 2), 0);
    ctx.textAlign = align;
    ctx.fillStyle = o.colors ? o.colors[i] : text;
    ctx.fillText(l, x + shift, y + 4);
  });
};

C.bars = function (cv, labels, vals, colors, o = {}) {
  const { ctx, w, h } = prep(cv, o.height || 220);
  const grid = css('--grid', '#253046'),
    text = css('--muted', '#94a3b8');
  const L = 92,
    R = 36,
    T = 8,
    rowH = (h - T - 8) / labels.length;
  const max = Math.max(o.max || 0, ...vals, 1e-9);
  ctx.font = '11px system-ui';
  labels.forEach((l, i) => {
    const y = T + i * rowH;
    ctx.fillStyle = text;
    ctx.textAlign = 'right';
    ctx.fillText(l, L - 6, y + rowH / 2 + 4);
    ctx.fillStyle = grid;
    ctx.fillRect(L, y + rowH * 0.2, w - L - R, rowH * 0.6);
    ctx.fillStyle = colors[i] || '#22d3ee';
    ctx.fillRect(L, y + rowH * 0.2, ((w - L - R) * vals[i]) / max, rowH * 0.6);
    ctx.fillStyle = text;
    ctx.textAlign = 'left';
    ctx.fillText(o.fmt ? o.fmt(vals[i]) : fmt(vals[i]), L + ((w - L - R) * vals[i]) / max + 4, y + rowH / 2 + 4);
  });
};
