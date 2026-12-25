/* The 52-week roadmap chart and the progress ring */
C.gantt = function (cv, weeks, phases, domains, curWeek, done, o = {}) {
  const { ctx, w, h } = prep(cv, o.height || 250);
  const text = css('--muted', '#94a3b8'),
    fg = css('--text', '#e2e8f0');
  const L = 92,
    R = 8,
    T = 22,
    rows = domains.length,
    rh = (h - T - 8) / rows,
    cw = (w - L - R) / 52;
  ctx.font = '10px system-ui';
  phases.forEach(p => {
    const x0 = L + (p.weeks[0] - 1) * cw,
      x1 = L + p.weeks[1] * cw;
    ctx.fillStyle = p.color + '22';
    ctx.fillRect(x0, T, x1 - x0, h - T - 8);
    ctx.fillStyle = p.color;
    ctx.textAlign = 'center';
    ctx.fillText('P' + p.n + ' ' + p.name, (x0 + x1) / 2, 12);
  });
  domains.forEach((d, i) => {
    ctx.fillStyle = d.color;
    ctx.textAlign = 'right';
    ctx.fillText(d.short, L - 5, T + i * rh + rh / 2 + 3);
  });
  weeks.forEach(wk => {
    const i = domains.findIndex(d => d.id === wk.d);
    const x = L + (wk.n - 1) * cw;
    ctx.fillStyle = domains[i].color;
    ctx.globalAlpha = done && done[wk.n] ? 1 : 0.45;
    ctx.fillRect(x + 0.5, T + i * rh + 2, Math.max(cw - 1, 1), rh - 4);
    ctx.globalAlpha = 1;
  });
  if (curWeek >= 1 && curWeek <= 52) {
    const x = L + (curWeek - 0.5) * cw;
    ctx.strokeStyle = fg;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x, T);
    ctx.lineTo(x, h - 6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText('you', x, T - 1); // just above the first row
  }
  return { L, cw, T, rh };
};

C.ring = function (pct, size = 92, col) {
  const r = size / 2 - 7,
    c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--grid)" stroke-width="8" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${col || 'var(--accent)'}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${(c * pct) / 100} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="54%" text-anchor="middle" fill="var(--text)" font-size="${size / 5}" font-weight="700">${Math.round(pct)}%</text></svg>`;
};

root.CH = C;
