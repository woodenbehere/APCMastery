/* The line chart used by every trend: axes, grid, limit lines, markers, series and legend */
C.line = function (cv, o) {
  const { ctx, w, h } = prep(cv, o.height);
  const grid = css('--grid', '#253046'),
    text = css('--muted', '#94a3b8'),
    fg = css('--text', '#e2e8f0'),
    panel = css('--panel', '#111a2e');
  const L = 48,
    R = 12,
    T = o.title ? 26 : 14,
    B = o.xLabel ? 34 : 22;
  let xmin = o.xMin ?? Infinity,
    xmax = o.xMax ?? -Infinity,
    ymin = Infinity,
    ymax = -Infinity;
  o.series.forEach(s => {
    s.x.forEach((x, i) => {
      const y = s.y[i];
      if (y == null || !isFinite(y)) return;
      if (o.xMin == null) xmin = Math.min(xmin, x);
      if (o.xMax == null) xmax = Math.max(xmax, x);
      ymin = Math.min(ymin, y);
      ymax = Math.max(ymax, y);
    });
  });
  (o.hlines || []).forEach(l => {
    if (isFinite(l.y) && !l.noScale) {
      ymin = Math.min(ymin, l.y);
      ymax = Math.max(ymax, l.y);
    }
  });
  if (o.yMin != null) ymin = o.yMin;
  if (o.yMax != null) ymax = o.yMax;
  if (!isFinite(ymin)) {
    ymin = 0;
    ymax = 1;
  }
  if (ymax - ymin < 1e-9) {
    ymin -= 1;
    ymax += 1;
  }
  const pad = (ymax - ymin) * 0.08;
  if (o.yMin == null) ymin -= pad;
  if (o.yMax == null) ymax += pad;
  if (!isFinite(xmin)) {
    xmin = 0;
    xmax = 1;
  }
  if (xmax === xmin) xmax = xmin + 1;
  const ny = nice(ymin, ymax, Math.max(3, Math.round((h - T - B) / 45)));
  if (o.yMin == null) ymin = ny.a;
  if (o.yMax == null) ymax = ny.b;
  const X = x => L + ((x - xmin) / (xmax - xmin)) * (w - L - R),
    Y = y => T + (1 - (y - ymin) / (ymax - ymin)) * (h - T - B);
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.lineWidth = 1;
  if (o.bands)
    o.bands.forEach(b => {
      ctx.fillStyle = b.color;
      ctx.fillRect(X(b.x0), T, X(b.x1) - X(b.x0), h - T - B);
    });
  ctx.strokeStyle = grid;
  ctx.fillStyle = text;
  ctx.textAlign = 'right';
  ny.t.forEach(v => {
    if (v < ymin - 1e-9 || v > ymax + 1e-9) return;
    const y = Y(v);
    ctx.beginPath();
    ctx.moveTo(L, y);
    ctx.lineTo(w - R, y);
    ctx.stroke();
    ctx.fillText(fmt(v), L - 5, y + 4);
  });
  const nx = nice(xmin, xmax, Math.max(3, Math.round((w - L - R) / 80)));
  ctx.textAlign = 'center';
  nx.t.forEach(v => {
    if (v < xmin - 1e-9 || v > xmax + 1e-9) return;
    const x = X(v);
    ctx.beginPath();
    ctx.moveTo(x, T);
    ctx.lineTo(x, h - B);
    ctx.stroke();
    ctx.fillText(fmt(v), x, h - B + 14);
  });
  if (o.xLabel) {
    ctx.fillText(o.xLabel, L + (w - L - R) / 2, h - 4);
  }
  if (o.yLabel) {
    ctx.save();
    ctx.translate(11, T + (h - T - B) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(o.yLabel, 0, 0);
    ctx.restore();
  }
  if (o.title) {
    ctx.textAlign = 'left';
    ctx.fillStyle = fg;
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(o.title, L, 15);
    ctx.font = '11px ui-monospace, monospace';
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(L, T, w - L - R, h - T - B);
  ctx.clip();
  (o.hlines || []).forEach(l => {
    ctx.strokeStyle = l.color || text;
    ctx.setLineDash(l.dash || [5, 4]);
    ctx.lineWidth = l.width || 1;
    ctx.beginPath();
    ctx.moveTo(L, Y(l.y));
    ctx.lineTo(w - R, Y(l.y));
    ctx.stroke();
    if (l.label) {
      ctx.fillStyle = l.color || text;
      ctx.textAlign = 'right';
      ctx.fillText(l.label, w - R - 3, Y(l.y) - 3);
    }
  });
  (o.vlines || []).forEach(l => {
    ctx.strokeStyle = l.color || text;
    ctx.setLineDash(l.dash || [3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(X(l.x), T);
    ctx.lineTo(X(l.x), h - B);
    ctx.stroke();
    if (l.label) {
      ctx.fillStyle = l.color || text;
      ctx.textAlign = 'left';
      ctx.fillText(l.label, X(l.x) + 3, T + 11);
    }
  });
  ctx.setLineDash([]);
  o.series.forEach(s => {
    const n = s.x.length;
    const stride = Math.max(1, Math.floor(n / ((w - L - R) * 2)));
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width || 1.8;
    ctx.setLineDash(s.dash || []);
    ctx.globalAlpha = s.alpha ?? 1;
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i < n; i += stride) {
      const y = s.y[i];
      if (y == null || !isFinite(y)) {
        pen = false;
        continue;
      }
      const px = X(s.x[i]),
        py = Y(y);
      if (!pen) {
        ctx.moveTo(px, py);
        pen = true;
      } else if (s.step) {
        ctx.lineTo(px, Y(s.y[Math.max(0, i - stride)] ?? y));
        ctx.lineTo(px, py);
      } else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
  ctx.restore();
  ctx.setLineDash([]);
  if (o.legend !== false) {
    const items = o.series.filter(s => s.label);
    let x = L + 4,
      y = T + 10;
    ctx.textAlign = 'left';
    ctx.font = '11px system-ui, sans-serif';
    items.forEach(s => {
      const tw = ctx.measureText(s.label).width + 26;
      if (x + tw > w - R) {
        x = L + 4;
        y += 14;
      }
      ctx.fillStyle = panel; // the theme's panel colour, so the legend reads in light and dark
      ctx.fillRect(x - 2, y - 9, tw, 13);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.setLineDash(s.dash || []);
      ctx.beginPath();
      ctx.moveTo(x, y - 3);
      ctx.lineTo(x + 16, y - 3);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = fg;
      ctx.fillText(s.label, x + 20, y + 1);
      x += tw + 6;
    });
  }
  return { X, Y };
};
