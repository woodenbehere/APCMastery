/* Live examples: the app's own code in an editor, run as you type, with the result drawn underneath.

   Each example (data/try/<id>.json, made by tools/tries.mjs) holds the code for the editor and the rest of the app
   code it needs. Runs happen in a Web Worker made fresh for every run: it can't touch this page, its saved data or the
   game, and it is stopped after a few seconds, so a loop that never ends only stops that run. Inside the worker the
   example can call:
     print(...)            a line of text              table(rows, columns)   a table
     chart({...})          a line or bar chart         picture(w, h, {zoom})  a canvas to draw on
     svg(markup, {width, caption, dark})   an SVG drawing, shown with the app's colours (the roses, icons, header rosary)
     soundDesk()           a stand-in for Web Audio that records every note, so the page can play it afterwards
     notes(events, spb)    a piano roll of the app's music events ({b: beat, m: midi note, d: beats, i: instrument})
   Edits are saved on this device (localStorage, per example) until Reset. */
'use strict';
(() => {
  /* ---------------- the worker ---------------- */
  const RUNNER = String.raw`
'use strict';
const OUT = [], PICS = [], SKIPS = [], BUFS = [];
let OPS = null, NID = 0, cutShort = false;
const send = o => postMessage({ t: 'out', o });
const fmt = v => {
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e4) / 1e4);
  if (v === undefined) return 'undefined';
  if (typeof v === 'function') return 'function ' + (v.name || '');
  try { const s = JSON.stringify(v, (k, x) => (typeof x === 'number' && !Number.isInteger(x) ? Math.round(x * 1e4) / 1e4 : x)); return s && s.length > 2000 ? s.slice(0, 2000) + '…' : s; } catch (e) { return String(v); }
};
self.print = (...a) => send({ t: 'text', s: a.map(fmt).join(' ') });
self.console = { log: print, info: print, warn: (...a) => send({ t: 'text', s: a.map(fmt).join(' '), warn: 1 }), error: (...a) => send({ t: 'text', s: a.map(fmt).join(' '), warn: 1 }), table: r => table(r) };
self.table = (rows, cols) => {
  rows = Array.from(rows || []);
  if (!cols && rows.length && !Array.isArray(rows[0])) cols = Object.keys(rows[0]);
  const body = rows.slice(0, 400).map(r => (Array.isArray(r) ? r : cols.map(c => r[c])).map(fmt));
  send({ t: 'table', cols: cols || null, rows: body, more: Math.max(0, rows.length - 400) });
};
self.chart = spec => send({ t: 'chart', spec: JSON.parse(JSON.stringify(spec)) });
self.svg = (markup, o = {}) => send({ t: 'svg', s: String(markup), w: +o.width || 0, cap: o.caption || '', dark: !!o.dark });
self.picture = (w, h, o = {}) => {
  const cv = new OffscreenCanvas(Math.max(1, w | 0), Math.max(1, h | 0));
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  if (o.bg) { c.fillStyle = o.bg; c.fillRect(0, 0, w, h); }
  PICS.push(cv);
  send({ t: 'pic', i: PICS.length - 1, w, h, zoom: o.zoom || 0, cap: o.caption || '' });
  return c;
};
/* make the last picture playable: a grid of cells over it, and the moves a player may make, each [from cell, to cell,
   what to add to state.moves]. Tapping a from cell and then a to cell adds that move and runs the example again. */
self.tapGrid = (g, moves) => send({ t: 'grid', i: PICS.length - 1, x0: g.x0 || 0, y0: g.y0 || 0, cell: g.cell, cols: g.cols, rows: g.rows, moves: JSON.parse(JSON.stringify(moves)) });
/* moves as buttons: [label, what to add to state.moves] for each; pressing one runs the example again with it */
self.buttons = list => send({ t: 'buttons', list: JSON.parse(JSON.stringify(list)) });
self.notes = (ev, spb = 0.5, o = {}) => send({ t: 'notes', ev: Array.from(ev).slice(0, 4000).map(e => ({ b: +e.b, m: +e.m || 0, d: +e.d || 0.25, i: String(e.i || ''), v: +e.v || 0.5 })), spb, cap: o.caption || '' });
let seedState = 0;
self.seed = n => { seedState = n >>> 0 || 1; Math.random = () => { seedState = (seedState + 0x6d2b79f5) >>> 0; let t = seedState; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
self.__skip = (name, e) => SKIPS.push(name);
/* the page and the browser, as much as the app's code expects */
const store = new Map();
self.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear(), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
const stubEl = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, removeEventListener() {}, appendChild(x) { return x; }, setAttribute() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) });
self.document = {
  createElement: tag => (/^canvas$/i.test(tag) ? Object.assign(new OffscreenCanvas(300, 150), { style: {} }) : stubEl()),
  getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: stubEl(), documentElement: stubEl(), hidden: false, visibilityState: 'visible',
};
self.window = self;
self.innerWidth = 800; self.innerHeight = 600; self.devicePixelRatio = 1;
self.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
self.requestAnimationFrame = () => 0; self.cancelAnimationFrame = () => {};
self.Image = class { constructor() { this.width = 0; this.height = 0; } };
/* Web Audio, recorded */
const rec = op => { if (!OPS) OPS = []; if (OPS.length > 300000) { cutShort = true; return; } OPS.push(op); };
const ser = v => (v && v.__id !== undefined ? { ref: v.__id } : v instanceof Float32Array ? { f32: Array.from(v) } : v);
const TIMED = { setValueAtTime: [1], linearRampToValueAtTime: [1], exponentialRampToValueAtTime: [1], setTargetAtTime: [1], cancelScheduledValues: [0], cancelAndHoldAtTime: [0], setValueCurveAtTime: [1] };
function param(owner, name, v) {
  const p = { __owner: owner, __pname: name, _v: v, defaultValue: v, minValue: -3.4e38, maxValue: 3.4e38 };
  Object.defineProperty(p, 'value', { get() { return this._v; }, set(x) { this._v = x; rec(['pset', owner, name, x]); } });
  for (const m of Object.keys(TIMED)) p[m] = (...a) => { if (m !== 'cancelScheduledValues' && m !== 'cancelAndHoldAtTime') p._v = a[0] instanceof Float32Array ? p._v : a[0]; rec(['pcall', owner, name, m, a.map(ser)]); return p; };
  return p;
}
const PARAMS = { createGain: { gain: 1 }, createOscillator: { frequency: 440, detune: 0 }, createBiquadFilter: { frequency: 350, Q: 1, gain: 0, detune: 0 }, createDelay: { delayTime: 0 }, createDynamicsCompressor: { threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25 }, createBufferSource: { playbackRate: 1, detune: 0 }, createStereoPanner: { pan: 0 }, createWaveShaper: {}, createConstantSource: { offset: 1 } };
function audioNode(kind, args) {
  const id = ++NID;
  rec(['new', id, kind, args.map(ser)]);
  const P = {};
  for (const [k, v] of Object.entries(PARAMS[kind] || {})) P[k] = param(id, k, v);
  const t = { __id: id, type: kind === 'createOscillator' ? 'sine' : kind === 'createBiquadFilter' ? 'lowpass' : undefined, numberOfInputs: 1, numberOfOutputs: 1 };
  return new Proxy(t, {
    get(o, k) {
      if (k in P) return P[k];
      if (k === 'connect') return (d, a, b) => { if (d && d.__pname) rec(['con', id, d.__owner, d.__pname, a | 0, 0]); else if (d) rec(['con', id, d.__id, null, a | 0, b | 0]); return d; };
      if (k === 'disconnect') return (...a) => rec(['dis', id]);
      if (k === 'start' || k === 'stop') return (...a) => rec(['call', id, k, a]);
      if (k === 'setPeriodicWave') return w => rec(['call', id, 'setPeriodicWave', [ser(w)]]);
      if (k === 'addEventListener' || k === 'removeEventListener') return () => {};
      return o[k];
    },
    set(o, k, v) { o[k] = v; rec(['set', id, k, ser(v)]); return true; },
  });
}
self.soundDesk = () => {
  const c = { sampleRate: 44100, currentTime: 0, state: 'running', destination: { __id: 0 }, listener: {}, resume: () => Promise.resolve(), suspend: () => Promise.resolve(), close: () => Promise.resolve(), addEventListener() {} };
  for (const k of Object.keys(PARAMS)) c[k] = (...a) => audioNode(k, a);
  c.createPeriodicWave = (re, im, o) => { const id = ++NID; rec(['new', id, 'createPeriodicWave', [Array.from(re), Array.from(im), o || {}]]); return { __id: id }; };
  c.createBuffer = (ch, len, sr) => {
    const id = ++NID; rec(['new', id, 'createBuffer', [ch, len, sr]]);
    const data = Array.from({ length: ch }, () => new Float32Array(len));
    BUFS.push([id, data]);
    return { __id: id, length: len, sampleRate: sr, numberOfChannels: ch, duration: len / sr, getChannelData: i => data[i], copyToChannel: (src, i, o = 0) => data[i].set(src, o) };
  };
  return c;
};
self.AudioContext = self.webkitAudioContext = function () { return soundDesk(); };
/* what a recorded audio parameter does over time (the Web Audio rules, simplified): [[t, value], …] */
self.curve = (p, t0 = 0, t1 = 1, n = 200) => {
  let v0 = p.defaultValue;
  const ev = [];
  for (const o of OPS || []) {
    if (o[1] !== p.__owner || o[2] !== p.__pname) continue;
    if (o[0] === 'pset') v0 = o[3];
    else if (o[0] === 'pcall') {
      const [m, a] = [o[3], o[4]];
      if (m === 'setValueAtTime') ev.push({ k: 'set', v: a[0], t: a[1] });
      else if (m === 'linearRampToValueAtTime') ev.push({ k: 'lin', v: a[0], t: a[1] });
      else if (m === 'exponentialRampToValueAtTime') ev.push({ k: 'exp', v: a[0], t: a[1] });
      else if (m === 'setTargetAtTime') ev.push({ k: 'tgt', v: a[0], t: a[1], c: a[2] });
    }
  }
  ev.sort((a, b) => a.t - b.t);
  const at = t => {
    let v = v0, tp = 0;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      if (e.k === 'lin' || e.k === 'exp') {
        if (t < e.t) { const f = Math.max(0, (t - tp) / (e.t - tp || 1)); return e.k === 'lin' ? v + (e.v - v) * f : v > 0 && e.v > 0 ? v * Math.pow(e.v / v, f) : v; }
        v = e.v; tp = e.t; continue;
      }
      if (e.t > t) break;
      if (e.k === 'set') { v = e.v; tp = e.t; }
      else {
        const nx = ev[i + 1], end = nx ? Math.min(t, nx.t) : t;
        const vv = e.v + (v - e.v) * Math.exp(-(end - e.t) / e.c);
        if (!nx || t < nx.t) return vv;
        v = vv; tp = nx.t;
      }
    }
    return v;
  };
  return Array.from({ length: n }, (_, k) => { const t = t0 + ((t1 - t0) * k) / (n - 1); return [t, at(t)]; });
};
/* the harmonics a recorded PeriodicWave was made from */
self.waveOf = w => { const o = (OPS || []).find(o => o[0] === 'new' && o[1] === w.__id); return o ? { re: o[3][0], im: o[3][1] } : null; };
let phaseURL = null;
onmessage = e => {
  try { runAll(e.data); }
  catch (x) { postMessage({ t: 'done', err: { msg: String((x && x.message) || x), line: null }, ms: 0, skips: SKIPS, pics: [], ops: null, bufs: [] }); }
};
function runAll({ phases, input, state }) {
  self.state = state || { moves: [] };
  const t0 = performance.now();
  let err = null;
  for (const ph of phases) {
    if (ph.name === 'input') {
      /* the chosen input button, worked out once the app's code is loaded (it may name game values) */
      try { self.input = input === undefined ? undefined : (0, eval)('(' + input + ')'); }
      catch (x) { err = { msg: 'The input ' + input + ' could not be worked out: ' + x.message, line: null }; break; }
      continue;
    }
    if (!ph.code) continue;
    const url = URL.createObjectURL(new Blob([ph.code], { type: 'text/javascript' }));
    try { importScripts(url); }
    catch (x) {
      let line = null, col = null;
      const st = String((x && x.stack) || '');
      const m = st.split(url + ':')[1];
      if (m) { const mm = /^(\d+):(\d+)/.exec(m); if (mm) { line = +mm[1]; col = +mm[2]; } }
      if (line == null && x && x.lineNumber != null && ph.user) line = x.lineNumber;
      err = { msg: (x && x.name ? x.name + ': ' : '') + (x && x.message !== undefined ? x.message : String(x)), line: ph.user && line != null ? line + ph.off : null, col, game: !ph.user, phase: ph.name };
      break;
    }
  }
  const ms = performance.now() - t0;
  const bitmaps = PICS.map(cv => cv.transferToImageBitmap());
  const bufs = BUFS.map(([id, d]) => [id, d]);
  let st = null;
  try { st = JSON.parse(JSON.stringify(self.state)); } catch (x) {}
  postMessage({ t: 'done', err, ms, skips: SKIPS, pics: bitmaps, ops: OPS, bufs, cutShort, state: st }, [...bitmaps, ...bufs.flatMap(([, d]) => d.map(a => a.buffer))]);
}
`;
  let runnerURL = null;
  const SPLIT = '// ── Try it ──';
  const queue = [];
  let running = 0;
  const MAX = 2;
  function pump() {
    while (running < MAX && queue.length) {
      const job = queue.shift();
      running++;
      job().finally(() => {
        running--;
        pump();
      });
    }
  }
  /* run one version of an example's code; resolves with what it showed */
  function run(T, code, input, onOut, state) {
    return new Promise(resolve =>
      (queue.push(
        () =>
          new Promise(done => {
            if (!runnerURL) runnerURL = URL.createObjectURL(new Blob([RUNNER], { type: 'text/javascript' }));
            const at = code.indexOf(SPLIT);
            const top = at < 0 ? '' : code.slice(0, at);
            const bottom = at < 0 ? code : code.slice(at);
            const offTop = 0,
              offBottom = at < 0 ? 0 : top.split('\n').length - 1;
            /* syntax first, here, so the line is exact in every browser */
            for (const [part, off] of [
              [top, offTop],
              [bottom, offBottom],
            ]) {
              try {
                acorn.parse(part, { ecmaVersion: 'latest', allowReturnOutsideFunction: true });
              } catch (x) {
                const line = x.loc ? x.loc.line + off : null;
                resolve({ err: { msg: 'SyntaxError: ' + x.message.replace(/\s*\(\d+:\d+\)$/, ''), line, col: x.loc && x.loc.column + 1 }, ms: 0, outs: [] });
                return done();
              }
            }
            const w = new Worker(runnerURL);
            const outs = [];
            let over = false;
            const finish = r => {
              if (over) return;
              over = true;
              clearTimeout(timer);
              w.terminate();
              resolve({ outs, ...r });
              done();
            };
            const limit = (T.time || 3) * 1000;
            const timer = setTimeout(() => finish({ err: { msg: `Stopped after ${limit / 1000} seconds. Is there a loop that never ends?`, line: null }, timedOut: true }), limit);
            w.onmessage = e => {
              const m = e.data;
              if (m.t === 'out') {
                outs.push(m.o);
                if (onOut) onOut(m.o);
              } else if (m.t === 'done') finish(m);
            };
            w.onerror = e => {
              e.preventDefault();
              finish({ err: { msg: e.message, line: null } });
            };
            w.postMessage({
              input,
              state: state ? JSON.parse(JSON.stringify(state)) : null,
              phases: [
                { name: 'game', code: T.early, user: false, off: 0 },
                { name: 'yours', code: top, user: true, off: offTop },
                { name: 'game', code: T.late, user: false, off: 0 },
                { name: 'input' },
                { name: 'yours', code: bottom, user: true, off: offBottom },
              ],
            });
          })
      ),
      pump())
    );
  }

  /* ---------------- drawing the results ---------------- */
  const PAL = ['#e2b25a', '#8cc4ff', '#7fc58f', '#e0683c', '#c586c0', '#4ec9b0'];
  function chartSvg(spec) {
    const W = 640,
      H = 300,
      L = 58,
      R = 14,
      Tp = 16,
      B = 40;
    const series = (spec.series || (spec.values ? [{ name: spec.name || '', values: spec.values }] : [])).map(s => ({ ...s, values: (s.values || []).map(Number) }));
    const n = Math.max(1, ...series.map(s => s.values.length));
    const labels = spec.labels || Array.from({ length: n }, (_, i) => i + (spec.from ?? 0));
    const all = series.flatMap(s => s.values).filter(Number.isFinite);
    let lo = Math.min(0, ...all),
      hi = Math.max(...all, lo + 1);
    if (spec.min !== undefined) lo = spec.min;
    if (spec.max !== undefined) hi = spec.max;
    const bar = spec.type === 'bar';
    const X = i => L + (bar ? ((i + 0.5) * (W - L - R)) / n : n === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (n - 1));
    const Y = v => Tp + (H - Tp - B) * (1 - (v - lo) / (hi - lo || 1));
    const nice = v => (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.abs(v) >= 1e4 ? Math.round(v / 1e3) + 'k' : Math.round(v * 100) / 100);
    let g = '';
    for (let k = 0; k <= 4; k++) {
      const v = lo + ((hi - lo) * k) / 4,
        y = Y(v);
      g += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="grid"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${nice(v)}</text>`;
    }
    if (lo < 0 && hi > 0) g += `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" class="zero"/>`;
    const step = Math.ceil(n / 10);
    for (let i = 0; i < n; i += step) g += `<text x="${X(i)}" y="${H - B + 16}" text-anchor="middle">${esc(String(labels[i] ?? ''))}</text>`;
    series.forEach((s, si) => {
      const col = s.color || PAL[si % PAL.length];
      if (bar) {
        const bw = ((W - L - R) / n) * (0.8 / series.length);
        s.values.forEach((v, i) => {
          if (!Number.isFinite(v)) return;
          const x = X(i) - (bw * series.length) / 2 + si * bw,
            y0 = Y(Math.max(lo, 0)),
            y1 = Y(v);
          g += `<rect x="${x}" y="${Math.min(y0, y1)}" width="${Math.max(1, bw - 1)}" height="${Math.abs(y1 - y0)}" fill="${col}"><title>${esc(String(labels[i]))}: ${v}</title></rect>`;
        });
      } else {
        const pts = s.values.map((v, i) => (Number.isFinite(v) ? `${X(i).toFixed(1)},${Y(v).toFixed(1)}` : '')).filter(Boolean);
        g += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`;
        if (n <= 40) s.values.forEach((v, i) => Number.isFinite(v) && (g += `<circle cx="${X(i)}" cy="${Y(v)}" r="2.6" fill="${col}"><title>${esc(String(labels[i]))}: ${v}</title></circle>`));
      }
    });
    if (spec.x) g += `<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle" class="ax">${esc(spec.x)}</text>`;
    if (spec.y) g += `<text x="12" y="${(Tp + H - B) / 2}" text-anchor="middle" class="ax" transform="rotate(-90 12 ${(Tp + H - B) / 2})">${esc(spec.y)}</text>`;
    const legend = series.length > 1 || (series[0] && series[0].name) ? `<div class="try-legend">${series.map((s, i) => `<span><i style="background:${s.color || PAL[i % PAL.length]}"></i>${esc(s.name || 'series ' + (i + 1))}</span>`).join('')}</div>` : '';
    return `<figure class="try-chart">${spec.title ? `<figcaption>${esc(spec.title)}</figcaption>` : ''}<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>${legend}</figure>`;
  }
  const INST_COL = {};
  const instCol = name => INST_COL[name] || (INST_COL[name] = `hsl(${(Object.keys(INST_COL).length * 67 + 30) % 360} 70% 62%)`);
  function pianoRoll(o, holder) {
    const ev = o.ev.filter(e => e.m > 0),
      perc = o.ev.filter(e => !(e.m > 0));
    if (!o.ev.length) {
      holder.innerHTML = '<p class="try-note">No notes.</p>';
      return;
    }
    const lanes = [...new Set(perc.map(e => e.i))];
    const beats = Math.max(...o.ev.map(e => e.b + e.d)),
      lo = ev.length ? Math.min(...ev.map(e => e.m)) - 1 : 60,
      hi = ev.length ? Math.max(...ev.map(e => e.m)) + 1 : 59;
    const pxB = Math.max(10, Math.min(24, 1400 / beats)),
      rowH = Math.max(3, Math.min(8, 260 / Math.max(1, hi - lo + 1))),
      laneH = 9;
    const W = Math.ceil(beats * pxB) + 30,
      top = ev.length ? Math.ceil((hi - lo + 1) * rowH) + 4 : 0,
      H = top + lanes.length * laneH + (lanes.length ? 6 : 0);
    const cv = document.createElement('canvas');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    c.fillStyle = getComputedStyle(holder).getPropertyValue('--code-bg') || '#1e1e1e';
    c.fillRect(0, 0, W, H);
    for (let m = lo; m <= hi; m++)
      if ([1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12)) {
        c.fillStyle = '#ffffff08';
        c.fillRect(0, (hi - m) * rowH + 2, W, rowH);
      }
    if (lanes.length) {
      c.fillStyle = '#ffffff0c';
      c.fillRect(0, top + 2, W, lanes.length * laneH + 2);
    }
    for (let b = 0; b <= beats; b++) {
      c.fillStyle = b % 4 ? '#ffffff10' : '#ffffff30';
      c.fillRect(b * pxB, 0, 1, H);
    }
    for (const e of ev) {
      c.fillStyle = instCol(e.i);
      c.globalAlpha = 0.45 + 0.55 * Math.min(1, e.v * 1.4);
      c.fillRect(e.b * pxB + 0.5, (hi - e.m) * rowH + 2, Math.max(2, e.d * pxB - 1), Math.max(2, rowH - 1));
    }
    for (const e of perc) {
      c.fillStyle = instCol(e.i);
      c.globalAlpha = 0.45 + 0.55 * Math.min(1, e.v * 1.4);
      c.fillRect(e.b * pxB + 0.5, top + 4 + lanes.indexOf(e.i) * laneH, Math.max(3, Math.min(pxB / 2, e.d * pxB - 1)), laneH - 2);
    }
    c.globalAlpha = 1;
    const names = [...new Set(o.ev.map(e => e.i))];
    holder.innerHTML = `<div class="try-legend">${names.map(n => `<span><i style="background:${instCol(n)}"></i>${esc(n || 'note')}</span>`).join('')}<span class="try-note">${Math.round(beats)} beats · ${o.ev.length} notes</span></div>`;
    const sc = document.createElement('div');
    sc.className = 'try-roll';
    const head = document.createElement('div');
    head.className = 'try-head-line';
    sc.append(cv, head);
    holder.append(sc);
    holder._roll = { pxB, spb: o.spb, head, sc };
  }
  /* play what soundDesk recorded, with real Web Audio */
  let playing = null;
  function stopSound() {
    if (playing) {
      try {
        playing.ac.close();
      } catch (e) {}
      cancelAnimationFrame(playing.raf);
      if (playing.btn) playing.btn.textContent = '▶ Play';
      if (playing.roll) playing.roll.head.style.display = 'none';
      playing = null;
    }
  }
  function playOps(ops, bufs, btn, roll) {
    stopSound();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const T0 = ac.currentTime + 0.15;
    const N = new Map([[0, ac.destination]]);
    const data = new Map(bufs || []);
    const de = v => (v && typeof v === 'object' ? (v.ref !== undefined ? N.get(v.ref) : v.f32 ? new Float32Array(v.f32) : v) : v);
    let end = 0;
    const at = t => {
      const x = T0 + (+t || 0);
      end = Math.max(end, x);
      return x;
    };
    for (const op of ops) {
      try {
        const [k, id] = op;
        if (k === 'new') {
          const [, , kind, args] = op;
          let n;
          if (kind === 'createPeriodicWave') n = ac.createPeriodicWave(new Float32Array(args[0]), new Float32Array(args[1]), args[2]);
          else if (kind === 'createBuffer') {
            n = ac.createBuffer(args[0], args[1], args[2]);
            const d = data.get(id);
            if (d) d.forEach((a, i) => n.copyToChannel(a, i));
          } else n = ac[kind](...args.map(de));
          N.set(id, n);
        } else if (k === 'set') {
          const n = N.get(id);
          if (n) n[op[2]] = de(op[3]);
        } else if (k === 'pset') {
          const p = N.get(id) && N.get(id)[op[2]];
          if (p) p.value = op[3];
        } else if (k === 'pcall') {
          const p = N.get(id) && N.get(id)[op[2]];
          const m = op[3],
            a = op[4].map(de);
          if (m === 'setValueAtTime' || m === 'linearRampToValueAtTime' || m === 'exponentialRampToValueAtTime' || m === 'setTargetAtTime' || m === 'setValueCurveAtTime') a[1] = at(a[1]);
          else a[0] = at(a[0]);
          if (m === 'exponentialRampToValueAtTime' && !(a[0] > 0 || a[0] < 0)) a[0] = 1e-4;
          if (p) p[m](...a);
        } else if (k === 'con') {
          const a = N.get(id),
            d = N.get(op[2]);
          if (a && d) op[3] ? a.connect(d[op[3]], op[4]) : a.connect(d, op[4], op[5]);
        } else if (k === 'dis') {
          const n = N.get(id);
          if (n) n.disconnect();
        } else if (k === 'call') {
          const n = N.get(id),
            m = op[2],
            a = op[3].map(de);
          if (m === 'start' || m === 'stop') a[0] = at(a[0]);
          if (n) n[m](...a);
        }
      } catch (e) {
        /* one bad note shouldn't stop the tune */
      }
    }
    playing = { ac, btn, roll };
    btn.textContent = '■ Stop';
    const tick = () => {
      if (!playing || playing.ac !== ac) return;
      const t = ac.currentTime - T0;
      if (roll && roll.spb) {
        roll.head.style.display = 'block';
        const x = (t / roll.spb) * roll.pxB;
        roll.head.style.left = x + 'px';
        if (x > roll.sc.scrollLeft + roll.sc.clientWidth - 40 || x < roll.sc.scrollLeft) roll.sc.scrollLeft = x - 40;
      }
      if (ac.currentTime > end + 1.5) return stopSound();
      playing.raf = requestAnimationFrame(tick);
    };
    playing.raf = requestAnimationFrame(tick);
  }
  /* a picture you can play on: tap a piece, its moves are marked, tap where it goes */
  function playable(cv, g, onTap) {
    const wrap = document.createElement('div');
    wrap.className = 'try-play-wrap';
    cv.replaceWith(wrap);
    wrap.append(cv);
    const layer = document.createElement('div');
    layer.className = 'try-marks';
    wrap.append(layer);
    const from = new Set(g.moves.map(m => m[0]));
    let sel = -1,
      moved = false; /* one move per board: the next board comes with the answer */
    const box = (cell, cls) => {
      const r = cv.getBoundingClientRect(),
        k = r.width / cv.width,
        x = g.x0 + (cell % g.cols) * g.cell,
        y = g.y0 + Math.floor(cell / g.cols) * g.cell;
      return `<i class="${cls}" style="left:${x * k}px;top:${y * k}px;width:${g.cell * k}px;height:${g.cell * k}px"></i>`;
    };
    const mark = () => (layer.innerHTML = sel < 0 ? [...from].map(c => box(c, 'can')).join('') : box(sel, 'sel') + g.moves.filter(m => m[0] === sel).map(m => box(m[1], 'to')).join(''));
    cv.style.cursor = 'pointer';
    cv.addEventListener('click', e => {
      if (moved) return;
      const r = cv.getBoundingClientRect(),
        k = r.width / cv.width,
        col = Math.floor(((e.clientX - r.left) / k - g.x0) / g.cell),
        row = Math.floor(((e.clientY - r.top) / k - g.y0) / g.cell);
      if (col < 0 || row < 0 || col >= g.cols || row >= g.rows) return;
      const cell = row * g.cols + col,
        m = sel >= 0 && g.moves.find(x => x[0] === sel && x[1] === cell);
      if (m) {
        moved = true;
        layer.innerHTML = '';
        return onTap(m[2]);
      }
      sel = from.has(cell) && cell !== sel ? cell : -1;
      mark();
    });
    requestAnimationFrame(mark);
  }
  /* one run's results into a box */
  function renderOuts(box, res, onTap) {
    const grids = [];
    box.innerHTML = '';
    const pics = [];
    let roll = null;
    for (const o of res.outs) {
      if (o.t === 'text') {
        let pre = box.lastElementChild;
        if (!pre || !pre.classList.contains('try-text') || !!o.warn !== pre.classList.contains('warn')) {
          pre = document.createElement('pre');
          pre.className = 'try-text' + (o.warn ? ' warn' : '');
          box.append(pre);
        }
        pre.textContent += (pre.textContent ? '\n' : '') + o.s;
      } else if (o.t === 'table') {
        const d = document.createElement('div');
        d.className = 'try-table';
        const num = s => /^-?[\d,.]+%?$/.test(s);
        d.innerHTML = `<table>${o.cols ? `<thead><tr>${o.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${o.rows.map(r => `<tr>${r.map(c => `<td${num(c) ? ' class="num"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${o.more ? `<p class="try-note">…and ${o.more} more rows</p>` : ''}`;
        box.append(d);
      } else if (o.t === 'chart') {
        const d = document.createElement('div');
        d.innerHTML = chartSvg(o.spec);
        box.append(d.firstChild);
      } else if (o.t === 'svg') {
        /* an SVG drawing (the app draws its roses, icons and the header rosary as SVG text). It is shown inline so the
           app's colours (.try-svg in app.css) apply, after taking out anything that could run code. */
        const f = document.createElement('figure');
        f.className = 'try-svg' + (o.dark ? ' dark' : '');
        let m = o.s.trim();
        if (!/^<svg[\s>]/.test(m)) m = `<svg viewBox="-26 -26 52 52" width="104" height="104">${m}</svg>`;
        if (!/xmlns=/.test(m)) m = m.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        const doc = new DOMParser().parseFromString(m, 'image/svg+xml'),
          el = doc.documentElement;
        if (el.nodeName === 'svg') {
          el.querySelectorAll('script,foreignObject').forEach(x => x.remove());
          for (const x of [el, ...el.querySelectorAll('*')])
            for (const a of [...x.attributes]) if (/^on/i.test(a.name) || /javascript:/i.test(a.value)) x.removeAttribute(a.name);
          if (o.w) el.setAttribute('width', o.w);
          f.append(document.importNode(el, true));
        } else f.textContent = 'That SVG could not be read: ' + (el.textContent || '').slice(0, 200);
        if (o.cap) {
          const c = document.createElement('figcaption');
          c.textContent = o.cap;
          f.append(c);
        }
        let row = box.lastElementChild;
        if (!row || !row.classList.contains('try-pics')) {
          row = document.createElement('div');
          row.className = 'try-pics';
          box.append(row);
        }
        row.append(f);
      } else if (o.t === 'pic') {
        const f = document.createElement('figure');
        f.className = 'try-pic';
        const cv = document.createElement('canvas');
        cv.width = o.w;
        cv.height = o.h;
        const z = o.zoom || Math.max(1, Math.min(8, Math.floor(560 / Math.max(o.w, o.h * 1.4))));
        cv.style.width = o.w * z + 'px';
        f.append(cv);
        if (o.cap) {
          const c = document.createElement('figcaption');
          c.textContent = o.cap;
          f.append(c);
        }
        let row = box.lastElementChild;
        if (!row || !row.classList.contains('try-pics')) {
          row = document.createElement('div');
          row.className = 'try-pics';
          box.append(row);
        }
        row.append(f);
        pics[o.i] = cv;
      } else if (o.t === 'grid') {
        grids.push(o);
      } else if (o.t === 'buttons') {
        const d = document.createElement('div');
        d.className = 'btnrow try-moves';
        for (const [label, move] of o.list) {
          const b = document.createElement('button');
          b.className = 'btn';
          b.textContent = label;
          b.disabled = !onTap;
          b.onclick = () => {
            d.querySelectorAll('button').forEach(x => (x.disabled = true));
            onTap(move);
          };
          d.append(b);
        }
        box.append(d);
      } else if (o.t === 'notes') {
        const d = document.createElement('div');
        d.className = 'try-notes';
        if (o.cap) d.innerHTML = `<p class="try-note">${esc(o.cap)}</p>`;
        box.append(d);
        const inner = document.createElement('div');
        d.append(inner);
        pianoRoll(o, inner);
        roll = inner._roll;
      }
    }
    for (const g of grids) if (pics[g.i] && onTap) playable(pics[g.i], g, onTap);
    (res.pics || []).forEach((bm, i) => {
      const cv = pics[i];
      if (cv && bm) cv.getContext('bitmaprenderer') ? cv.getContext('bitmaprenderer').transferFromImageBitmap(bm) : cv.getContext('2d').drawImage(bm, 0, 0);
    });
    if (res.ops && res.ops.length) {
      const b = document.createElement('button');
      b.className = 'btn primary try-play';
      b.textContent = '▶ Play';
      b.onclick = () => (playing && playing.btn === b ? stopSound() : playOps(res.ops, res.bufs, b, roll));
      box.prepend(b);
      if (res.cutShort) b.insertAdjacentHTML('afterend', '<span class="try-note"> (cut short: very many notes)</span>');
    }
    if (!res.outs.length && !res.err && !(res.ops && res.ops.length)) box.innerHTML = '<p class="try-note">It ran, but showed nothing. Use print(…), table(…), chart(…) or picture(…) to see a result.</p>';
  }

  /* ---------------- the editor ---------------- */
  const saved = id => store.get('try.' + id, null);
  const save = (id, v) => store.set('try.' + id, v);
  const forget = id => {
    try {
      localStorage.removeItem(NS + 'try.' + id);
    } catch (e) {}
  };
  const KIND = {
    art: ['🎨', 'Art', 'Change a colour, a size or a step and the picture redraws.'],
    music: ['🎵', 'Music', 'Change the notes or the instrument, then press Play to hear it.'],
    rules: ['⚖️', 'Rules', 'Change a number in the rules and the results update.'],
    logic: ['🧩', 'Logic', 'Pick an input, or change the code, and see what comes out.'],
  };
  const KEYS = ['⇥', '{', '}', '(', ')', '[', ']', "'", ';', '=', '+', '-', '*', '/', '<', '>', '.', ',', '?', ':', '!', '&', '|'];
  function insert(ta, s) {
    ta.focus();
    if (!document.execCommand || !document.execCommand('insertText', false, s)) {
      ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  }
  async function mount(el) {
    if (el._try) return;
    el._try = 1;
    const id = el.dataset.try;
    let T;
    try {
      T = await load('try/' + id + '.json');
    } catch (e) {
      el.innerHTML = `<p class="try-wait">This live example couldn't load${navigator.onLine ? '' : " (you're offline and it isn't saved yet)"}.</p>`;
      return;
    }
    const K = KIND[T.kind] || KIND.logic;
    const mine = saved(id);
    let code = mine ? mine.code : T.code;
    let state = (mine && mine.state) || null;
    let input = mine && mine.input !== undefined ? mine.input : T.inputs.length ? 0 : -1;
    if (input >= T.inputs.length) input = T.inputs.length ? 0 : -1;
    el.className = 'try kind-' + T.kind;
    el.innerHTML = `<div class="try-top"><span class="try-k">${K[0]} ${K[1]}</span><b class="try-title">${esc(T.title)}</b><span class="tag gold try-edited" hidden>edited</span></div>
      <p class="try-hint">${K[2]} <span class="try-src">${T.src.length ? 'The top part is the app\'s own code, copied from ' + T.src.map(([n, p, l]) => `<a href="#/file/${idOf(p)}?L=${l}">${esc(n)}</a>`).join(', ') + '. Below <code>Try it</code> is code that uses it.' : ''}${T.hooked && T.hooked.length ? ` In the app, later files also wrap ${T.hooked.map(n => `<a href="#/hooks?q=${encodeURIComponent(n)}">${esc(n)}</a>`).join(', ')}; this is its own part.` : ''}</span></p>
      ${mine && mine.base !== T.hash ? `<p class="try-changed">The app's code for this example has changed since you edited it. Your version is kept; Reset loads the new one.</p>` : ''}
      ${T.inputs.length ? `<div class="chips try-inputs">${T.inputs.map(([l], i) => `<button data-i="${i}">${esc(l)}</button>`).join('')}</div>` : ''}
      <div class="try-ed"><div class="try-gut" aria-hidden="true"></div><div class="try-area"><pre class="try-hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code for ${esc(T.title)}"></textarea></div></div>
      <div class="try-keys" aria-hidden="true">${KEYS.map(k => `<button tabindex="-1">${esc(k)}</button>`).join('')}</div>
      <div class="try-bar"><button class="btn primary try-run">▶ Run</button><button class="btn try-reset">Reset</button><button class="btn try-cmp">Compare with the app's</button>${T.play ? '<button class="btn try-back">Take back</button><button class="btn try-new">Start over</button>' : ''}<span class="try-status"></span></div>
      <div class="try-err" hidden></div>
      <div class="try-outs"><div class="try-out"></div></div>
      ${T.ideas.length ? `<details class="try-ideas"${mine ? '' : ' open'}><summary>Things to try</summary><ul>${T.ideas.map(s => `<li>${inlineMd(s)}</li>`).join('')}</ul></details>` : ''}`;
    const ta = el.querySelector('textarea'),
      hl = el.querySelector('.try-hl'),
      gut = el.querySelector('.try-gut'),
      st = el.querySelector('.try-status'),
      errBox = el.querySelector('.try-err'),
      outs = el.querySelector('.try-outs'),
      out = el.querySelector('.try-out'),
      edited = el.querySelector('.try-edited');
    let errLine = null,
      cmp = false,
      seq = 0;
    const paint = () => {
      const lines = highlightLines(code, 'js');
      hl.innerHTML = lines.map(l => l || ' ').join('\n') + '\n';
      const n = code.split('\n').length;
      let g = '';
      for (let i = 1; i <= n; i++) g += `<span${i === errLine ? ' class="bad"' : ''}>${i}</span>`;
      gut.innerHTML = g;
      const longest = Math.max(20, ...code.split('\n').map(l => l.replace(/\t/g, '  ').length));
      ta.style.width = `calc(${longest + 3}ch + 16px)`;
      hl.style.width = ta.style.width;
      ta.style.height = n * 1.55 + 'em';
      ta.style.height = `calc(${n * 1.55}em + 16px)`;
      edited.hidden = code === T.code;
    };
    ta.value = code;
    const setInput = i => {
      input = i;
      el.querySelectorAll('.try-inputs button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    };
    setInput(input);
    paint();
    const playing = () => !!(state && state.moves && state.moves.length);
    const persist = () => (code === T.code && input === (T.inputs.length ? 0 : -1) && !playing() ? forget(id) : save(id, { code, base: T.hash, input, state }));
    let asked = null; /* the game as it stood when you last moved, before the answer: Compare lets the app's own code answer it too */
    const tap = move => {
      state = state || { moves: [] };
      (state.moves = state.moves || []).push(move);
      asked = JSON.parse(JSON.stringify(state));
      persist();
      go();
    };
    const go = async () => {
      const my = ++seq;
      st.textContent = 'Running…';
      const inp = input >= 0 ? T.inputs[input][1] : undefined;
      const fresh = document.createElement('div');
      fresh.className = 'try-out';
      const res = await run(T, code, inp, null, state);
      if (my !== seq) return;
      /* only the newest run's game counts: an older one finishing late mustn't put its moves back */
      if (!res.err && res.state) {
        state = res.state;
        persist();
      }
      renderOuts(fresh, res, tap);
      let orig = null;
      if (cmp) {
        orig = document.createElement('div');
        orig.className = 'try-out';
        renderOuts(orig, await run(T, T.code, inp, null, asked || state));
        if (my !== seq) return;
      }
      outs.innerHTML = '';
      if (cmp) {
        outs.classList.add('two');
        const a = document.createElement('div'),
          b = document.createElement('div');
        a.innerHTML = '<p class="try-label">Yours</p>';
        b.innerHTML = '<p class="try-label">The app\'s</p>';
        a.append(fresh);
        b.append(orig);
        outs.append(a, b);
      } else {
        outs.classList.remove('two');
        outs.append(fresh);
      }
      errLine = res.err && res.err.line;
      if (res.err) {
        errBox.hidden = false;
        const where = res.err.line ? `<button class="try-goto">line ${res.err.line}</button>: ` : res.err.game ? 'In the app code loaded beside yours: ' : '';
        const skip = res.skips && res.skips.length && /ReferenceError|TypeError/.test(res.err.msg) ? `<p class="try-note">Parts of the app that need the real page weren't loaded here: ${res.skips.slice(0, 12).map(esc).join(', ')}${res.skips.length > 12 ? '…' : ''}.</p>` : '';
        errBox.innerHTML = `${where}${esc(res.err.msg)}${skip}`;
        const gb = errBox.querySelector('.try-goto');
        if (gb)
          gb.onclick = () => {
            const ls = code.split('\n');
            const pos = ls.slice(0, res.err.line - 1).join('\n').length + (res.err.line > 1 ? 1 : 0);
            ta.focus();
            ta.setSelectionRange(pos, pos + (ls[res.err.line - 1] || '').length);
            gut.children[res.err.line - 1] && gut.children[res.err.line - 1].scrollIntoView({ block: 'center' });
          };
        st.textContent = res.timedOut ? '' : 'Error';
      } else {
        errBox.hidden = true;
        st.textContent = `Ran in ${res.ms < 1 ? '<1' : Math.round(res.ms)} ms`;
      }
      paint();
    };
    let timer = 0;
    ta.addEventListener('input', () => {
      code = ta.value;
      persist();
      errLine = null;
      paint();
      clearTimeout(timer);
      timer = setTimeout(go, 650);
    });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        insert(ta, '  ');
      } else if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        const before = ta.value.slice(0, ta.selectionStart);
        const ind = (before.split('\n').pop().match(/^\s*/) || [''])[0];
        const extra = /[{[(]\s*$/.test(before) ? '  ' : '';
        e.preventDefault();
        insert(ta, '\n' + ind + extra);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(timer);
        go();
      }
    });
    el.querySelector('.try-keys').addEventListener('pointerdown', e => {
      const b = e.target.closest('button');
      if (!b) return;
      e.preventDefault();
      insert(ta, b.textContent === '⇥' ? '  ' : b.textContent);
    });
    el.querySelector('.try-run').onclick = () => {
      clearTimeout(timer);
      go();
    };
    const rb = el.querySelector('.try-reset');
    let armed = 0;
    rb.onclick = () => {
      if (code === T.code) {
        rb.textContent = 'Nothing to reset';
        setTimeout(() => (rb.textContent = 'Reset'), 1400);
        return;
      }
      if (!armed) {
        armed = setTimeout(() => {
          armed = 0;
          rb.textContent = 'Reset';
          rb.classList.remove('warn');
        }, 3000);
        rb.textContent = 'Tap again to reset';
        rb.classList.add('warn');
        return;
      }
      clearTimeout(armed);
      armed = 0;
      rb.textContent = 'Reset';
      rb.classList.remove('warn');
      code = T.code;
      ta.value = code;
      forget(id);
      const ch = el.querySelector('.try-changed');
      if (ch) ch.remove();
      setInput(T.inputs.length ? 0 : -1);
      paint();
      go();
    };
    /* a playable example: take back the last move (the example says how many entries that is, state.back), or start over */
    if (T.play) {
      el.querySelector('.try-back').onclick = () => {
        if (!playing()) return;
        state.moves.splice(-Math.max(1, Math.min(state.back || 1, state.moves.length)));
        state.back = 1;
        asked = null;
        persist();
        go();
      };
      el.querySelector('.try-new').onclick = () => {
        state = asked = null;
        persist();
        go();
      };
    }
    const cb = el.querySelector('.try-cmp');
    cb.onclick = () => {
      cmp = !cmp;
      cb.classList.toggle('on', cmp);
      go();
    };
    el.querySelectorAll('.try-inputs button').forEach(
      b =>
        (b.onclick = () => {
          setInput(+b.dataset.i);
          persist();
          go();
        })
    );
    el._go = go;
    if (new URLSearchParams(location.hash.split('?')[1] || '').get('try') === id) setTimeout(() => el.scrollIntoView({ block: 'start' }), 80);
    /* run when it comes into view, so a page of examples doesn't all start at once */
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (es.some(x => x.isIntersecting)) {
          io.disconnect();
          go();
        }
      }, { rootMargin: '300px' });
      io.observe(el);
    } else go();
  }
  const inlineMd = s =>
    esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  window.mountTries = root => root.querySelectorAll('.try[data-try]').forEach(mount);
  window.runTry = run; /* for tools/try-check.js */
  /* the Examples page: every live example in the book */
  V.examples = async () => {
    setCrumbs([['Live examples']]);
    const L = await load('tries.json');
    const by = {};
    for (const [id, t, k, r] of L) (by[k] = by[k] || []).push([id, t, r]);
    let h = `<h1>🧪 Live examples</h1><p class="lede">${L.length} pieces of the app's real code that you can change and run. Your edits stay on this device until you press Reset on that example.</p>`;
    for (const k of Object.keys(KIND))
      if (by[k]) {
        h += `<h2>${KIND[k][0]} ${KIND[k][1]}</h2><ul class="try-list">`;
        for (const [id, t, r] of by[k]) h += `<li><a href="${r}?try=${id}">${esc(t)}</a>${saved(id) ? ' <span class="tag gold">edited</span>' : ''}</li>`;
        h += '</ul>';
      }
    main.innerHTML = h;
  };
  /* Settings: keep every example for offline use, and forget every edit */
  const settingsView = V.settings;
  V.settings = () => {
    settingsView();
    main.insertAdjacentHTML(
      'beforeend',
      `<h3>Live examples</h3><p class="lede" style="font-size:14.5px">Examples on pages you've opened work offline. Your edits are kept on this device until you reset them.</p>
      <div class="btnrow"><button class="btn" id="tryAll">Save every example for offline</button><button class="btn" id="tryForget">Reset every example</button></div>`
    );
    $('#tryAll').onclick = async () => {
      const b = $('#tryAll');
      try {
        const L = await load('tries.json');
        let n = 0;
        for (const [id] of L) {
          await load('try/' + id + '.json');
          b.textContent = `Saving… ${++n} of ${L.length}`;
        }
        b.textContent = `All ${L.length} examples saved`;
      } catch (e) {
        b.textContent = navigator.onLine ? "Couldn't save them all" : "You're offline";
      }
    };
    let armed = 0;
    $('#tryForget').onclick = () => {
      const b = $('#tryForget');
      if (!armed) {
        armed = setTimeout(() => ((armed = 0), (b.textContent = 'Reset every example')), 3000);
        b.textContent = 'Tap again: this forgets every edit';
        return;
      }
      clearTimeout(armed);
      armed = 0;
      let n = 0;
      try {
        for (const k of Object.keys(localStorage)) if (k.startsWith(NS + 'try.')) localStorage.removeItem(k), n++;
      } catch (e) {}
      b.textContent = n ? `Reset ${n} example${n > 1 ? 's' : ''}` : 'Nothing to reset';
    };
  };
  mountTries(document);
})();
