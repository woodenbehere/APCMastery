/* APC Mastery — tiny canvas chart library (line, xy, radar, bars, gantt) */
(function (root) {
  'use strict';
  const C = {};
  const css = (n, d) => { try { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d; } catch (e) { return d; } };
  function prep(cv, h) {
    const dpr = window.devicePixelRatio || 1; const w = cv.clientWidth || cv.parentNode.clientWidth || 600; const H = h || cv.clientHeight || 220;
    cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, H);
    return { ctx, w, h: H };
  }
  const nice = (lo, hi, n = 5) => { const span = hi - lo || 1; const step0 = span / n; const mag = Math.pow(10, Math.floor(Math.log10(step0))); const st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || mag * 10; const a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st; const t = []; for (let v = a; v <= b + st * 1e-6; v += st) t.push(+v.toFixed(10)); return { a, b, t, st }; };
  const fmt = v => { const a = Math.abs(v); if (a >= 1e4) return v.toExponential(1); if (a >= 100) return v.toFixed(0); if (a >= 10) return v.toFixed(1); if (a >= 1) return v.toFixed(2).replace(/\.?0+$/, ''); if (a === 0) return '0'; return v.toPrecision(2); };
  C.fmt = fmt;

  C.line = function (cv, o) {
    const { ctx, w, h } = prep(cv, o.height);
    const grid = css('--grid', '#253046'), text = css('--muted', '#94a3b8'), fg = css('--text', '#e2e8f0');
    const L = 48, R = 12, T = o.title ? 26 : 14, B = o.xLabel ? 34 : 22;
    let xmin = o.xMin ?? Infinity, xmax = o.xMax ?? -Infinity, ymin = Infinity, ymax = -Infinity;
    o.series.forEach(s => { s.x.forEach((x, i) => { const y = s.y[i]; if (y == null || !isFinite(y)) return; if (o.xMin == null) xmin = Math.min(xmin, x); if (o.xMax == null) xmax = Math.max(xmax, x); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }); });
    (o.hlines || []).forEach(l => { if (isFinite(l.y) && !l.noScale) { ymin = Math.min(ymin, l.y); ymax = Math.max(ymax, l.y); } });
    if (o.yMin != null) ymin = o.yMin; if (o.yMax != null) ymax = o.yMax;
    if (!isFinite(ymin)) { ymin = 0; ymax = 1; } if (ymax - ymin < 1e-9) { ymin -= 1; ymax += 1; }
    const pad = (ymax - ymin) * 0.08; if (o.yMin == null) ymin -= pad; if (o.yMax == null) ymax += pad;
    if (!isFinite(xmin)) { xmin = 0; xmax = 1; } if (xmax === xmin) xmax = xmin + 1;
    const ny = nice(ymin, ymax, Math.max(3, Math.round((h - T - B) / 45))); if (o.yMin == null) ymin = ny.a; if (o.yMax == null) ymax = ny.b;
    const X = x => L + (x - xmin) / (xmax - xmin) * (w - L - R), Y = y => T + (1 - (y - ymin) / (ymax - ymin)) * (h - T - B);
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'; ctx.lineWidth = 1;
    if (o.bands) o.bands.forEach(b => { ctx.fillStyle = b.color; ctx.fillRect(X(b.x0), T, X(b.x1) - X(b.x0), h - T - B); });
    ctx.strokeStyle = grid; ctx.fillStyle = text; ctx.textAlign = 'right';
    ny.t.forEach(v => { if (v < ymin - 1e-9 || v > ymax + 1e-9) return; const y = Y(v); ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(w - R, y); ctx.stroke(); ctx.fillText(fmt(v), L - 5, y + 4); });
    const nx = nice(xmin, xmax, Math.max(3, Math.round((w - L - R) / 80))); ctx.textAlign = 'center';
    nx.t.forEach(v => { if (v < xmin - 1e-9 || v > xmax + 1e-9) return; const x = X(v); ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, h - B); ctx.stroke(); ctx.fillText(fmt(v), x, h - B + 14); });
    if (o.xLabel) { ctx.fillText(o.xLabel, L + (w - L - R) / 2, h - 4); }
    if (o.yLabel) { ctx.save(); ctx.translate(11, T + (h - T - B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(o.yLabel, 0, 0); ctx.restore(); }
    if (o.title) { ctx.textAlign = 'left'; ctx.fillStyle = fg; ctx.font = '600 12px system-ui, sans-serif'; ctx.fillText(o.title, L, 15); ctx.font = '11px ui-monospace, monospace'; }
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, w - L - R, h - T - B); ctx.clip();
    (o.hlines || []).forEach(l => { ctx.strokeStyle = l.color || text; ctx.setLineDash(l.dash || [5, 4]); ctx.lineWidth = l.width || 1; ctx.beginPath(); ctx.moveTo(L, Y(l.y)); ctx.lineTo(w - R, Y(l.y)); ctx.stroke(); if (l.label) { ctx.fillStyle = l.color || text; ctx.textAlign = 'right'; ctx.fillText(l.label, w - R - 3, Y(l.y) - 3); } });
    (o.vlines || []).forEach(l => { ctx.strokeStyle = l.color || text; ctx.setLineDash(l.dash || [3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(l.x), T); ctx.lineTo(X(l.x), h - B); ctx.stroke(); if (l.label) { ctx.fillStyle = l.color || text; ctx.textAlign = 'left'; ctx.fillText(l.label, X(l.x) + 3, T + 11); } });
    ctx.setLineDash([]);
    o.series.forEach(s => {
      const n = s.x.length; const stride = Math.max(1, Math.floor(n / ((w - L - R) * 2)));
      ctx.strokeStyle = s.color; ctx.lineWidth = s.width || 1.8; ctx.setLineDash(s.dash || []); ctx.globalAlpha = s.alpha ?? 1; ctx.beginPath(); let pen = false;
      for (let i = 0; i < n; i += stride) { const y = s.y[i]; if (y == null || !isFinite(y)) { pen = false; continue; } const px = X(s.x[i]), py = Y(y); if (!pen) { ctx.moveTo(px, py); pen = true; } else if (s.step) { ctx.lineTo(px, Y(s.y[Math.max(0, i - stride)] ?? y)); ctx.lineTo(px, py); } else ctx.lineTo(px, py); }
      ctx.stroke(); ctx.globalAlpha = 1;
    });
    ctx.restore(); ctx.setLineDash([]);
    if (o.legend !== false) {
      const items = o.series.filter(s => s.label); let x = L + 4, y = T + 10; ctx.textAlign = 'left'; ctx.font = '11px system-ui, sans-serif';
      items.forEach(s => { const tw = ctx.measureText(s.label).width + 26; if (x + tw > w - R) { x = L + 4; y += 14; } ctx.fillStyle = 'rgba(15,23,42,.55)'; ctx.fillRect(x - 2, y - 9, tw, 13); ctx.strokeStyle = s.color; ctx.lineWidth = 2; ctx.setLineDash(s.dash || []); ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x + 16, y - 3); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = fg; ctx.fillText(s.label, x + 20, y + 1); x += tw + 6; });
    }
    return { X, Y };
  };

  C.nyquist = function (cv, pts, Ms, o = {}) {
    const { ctx, w, h } = prep(cv, o.height || 260);
    const grid = css('--grid', '#253046'), text = css('--muted', '#94a3b8');
    const lim = 2.6, sc = Math.min(w, h) / (2 * lim) * 0.95, cx = w / 2 + sc * 0.6, cy = h / 2;
    const X = x => cx + x * sc, Y = y => cy - y * sc;
    ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(cx, cy, sc, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.arc(X(-1), cy, sc / Ms, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(X(-1), cy, 4, 0, 7); ctx.fill();
    ctx.fillStyle = text; ctx.font = '11px system-ui'; ctx.fillText('−1', X(-1) - 8, cy + 16); ctx.fillText('1/Ms circle', X(-1) - sc / Ms, cy - sc / Ms - 4);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    ctx.strokeStyle = css('--accent', '#22d3ee'); ctx.lineWidth = 2; ctx.beginPath(); pts.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
    ctx.globalAlpha = 0.35; ctx.beginPath(); pts.forEach((p, i) => { const x = X(p[0]), y = Y(-p[1]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
    ctx.fillStyle = text; ctx.fillText('Re', w - 18, cy - 4); ctx.fillText('Im', cx + 4, 12); ctx.fillText('Nyquist of L(jω) = C·G', 8, 14);
  };

  C.radar = function (cv, labels, vals, o = {}) {
    const { ctx, w, h } = prep(cv, o.height || 300);
    const grid = css('--grid', '#253046'), text = css('--muted', '#94a3b8'), acc = css('--accent', '#22d3ee');
    const cx = w / 2, cy = h / 2 + 4, r = Math.min(w, h) / 2 - 46, n = labels.length, max = o.max || 5;
    const pt = (i, v) => [cx + Math.sin(2 * Math.PI * i / n) * r * v / max, cy - Math.cos(2 * Math.PI * i / n) * r * v / max];
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    for (let k = 1; k <= max; k++) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = pt(i % n, k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    for (let i = 0; i < n; i++) { const [x, y] = pt(i, max); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); }
    const draw = (vs, col, fill) => { ctx.beginPath(); vs.forEach((v, i) => { const [x, y] = pt(i, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); };
    if (o.target) draw(o.target, 'rgba(245,158,11,.8)', 'rgba(245,158,11,.06)');
    draw(vals, acc, 'rgba(34,211,238,.22)');
    ctx.font = '11px system-ui'; ctx.fillStyle = text;
    labels.forEach((l, i) => { const [x, y] = pt(i, max + 0.75); ctx.textAlign = Math.abs(x - cx) < 10 ? 'center' : x > cx ? 'left' : 'right'; ctx.fillStyle = o.colors ? o.colors[i] : text; ctx.fillText(l, x, y + 4); });
  };

  C.bars = function (cv, labels, vals, colors, o = {}) {
    const { ctx, w, h } = prep(cv, o.height || 220);
    const grid = css('--grid', '#253046'), text = css('--muted', '#94a3b8');
    const L = 92, R = 36, T = 8, rowH = (h - T - 8) / labels.length; const max = Math.max(o.max || 0, ...vals, 1e-9);
    ctx.font = '11px system-ui';
    labels.forEach((l, i) => { const y = T + i * rowH; ctx.fillStyle = text; ctx.textAlign = 'right'; ctx.fillText(l, L - 6, y + rowH / 2 + 4); ctx.fillStyle = grid; ctx.fillRect(L, y + rowH * 0.2, w - L - R, rowH * 0.6); ctx.fillStyle = colors[i] || '#22d3ee'; ctx.fillRect(L, y + rowH * 0.2, (w - L - R) * vals[i] / max, rowH * 0.6); ctx.fillStyle = text; ctx.textAlign = 'left'; ctx.fillText(o.fmt ? o.fmt(vals[i]) : fmt(vals[i]), L + (w - L - R) * vals[i] / max + 4, y + rowH / 2 + 4); });
  };

  C.gantt = function (cv, weeks, phases, domains, curWeek, done, o = {}) {
    const { ctx, w, h } = prep(cv, o.height || 250);
    const text = css('--muted', '#94a3b8'), fg = css('--text', '#e2e8f0');
    const L = 92, R = 8, T = 22, rows = domains.length, rh = (h - T - 8) / rows, cw = (w - L - R) / 52;
    ctx.font = '10px system-ui';
    phases.forEach(p => { const x0 = L + (p.weeks[0] - 1) * cw, x1 = L + p.weeks[1] * cw; ctx.fillStyle = p.color + '22'; ctx.fillRect(x0, T, x1 - x0, h - T - 8); ctx.fillStyle = p.color; ctx.textAlign = 'center'; ctx.fillText('P' + p.n + ' ' + p.name, (x0 + x1) / 2, 12); });
    domains.forEach((d, i) => { ctx.fillStyle = d.color; ctx.textAlign = 'right'; ctx.fillText(d.short, L - 5, T + i * rh + rh / 2 + 3); });
    weeks.forEach(wk => { const i = domains.findIndex(d => d.id === wk.d); const x = L + (wk.n - 1) * cw; ctx.fillStyle = domains[i].color; ctx.globalAlpha = done && done[wk.n] ? 1 : 0.45; ctx.fillRect(x + 0.5, T + i * rh + 2, Math.max(cw - 1, 1), rh - 4); ctx.globalAlpha = 1; });
    if (curWeek >= 1 && curWeek <= 52) { const x = L + (curWeek - 0.5) * cw; ctx.strokeStyle = fg; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, h - 6); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText('you', x, h - 1 < T ? T : T - 1 + 0); }
    return { L, cw, T, rh };
  };

  C.ring = function (pct, size = 92, col) {
    const r = size / 2 - 7, c = 2 * Math.PI * r;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--grid)" stroke-width="8" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${col || 'var(--accent)'}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${c * pct / 100} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="54%" text-anchor="middle" fill="var(--text)" font-size="${size / 5}" font-weight="700">${Math.round(pct)}%</text></svg>`;
  };

  root.CH = C;
})(window);
