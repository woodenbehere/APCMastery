/* Small helpers that draw SVG boxes, arrows, summing junctions and labels */
const svg = (w, h, body) =>
  `<svg class="diag" viewBox="0 0 ${w} ${h}" role="img"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dah"/></marker></defs>${body}</svg>`;
const box = (x, y, w, h, t, c = '') =>
  `<rect class="db ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>` +
  String(t)
    .split('|')
    .map(
      (s, i, a) =>
        `<text class="dt" x="${x + w / 2}" y="${y + h / 2 + 4 + (i - (a.length - 1) / 2) * 14}" text-anchor="middle">${s}</text>`
    )
    .join('');
const ar = (pts, c = '') => `<polyline class="dl ${c}" points="${pts}" marker-end="url(#ah)"/>`;
const ln = (pts, c = '') => `<polyline class="dl ${c}" points="${pts}"/>`;
const sum = (x, y) =>
  `<circle class="db" cx="${x}" cy="${y}" r="11"/><text class="dt" x="${x}" y="${y + 5}" text-anchor="middle">Σ</text>`;
const tx = (x, y, t, a = 'middle', c = '') =>
  `<text class="dt sm ${c}" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
