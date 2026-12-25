/* Code Compendium: the viewer. Everything particular to an app comes from its data (BOOK.app).
   A small single-page app: the address after # says what to show (#/file/novena/0300-novena?L=12), each view is built
   from the JSON in data/, and code is coloured in the browser the way VS Code colours it. */
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* every app's compendium is on the same site (woodenbehere.github.io), so they share localStorage: each keeps its
   settings and edited examples under its own folder's name, e.g. "cc:/RoseGardenOfMary/compendium/:try.first-edit" */
const NS = 'cc:' + new URL('.', location.href).pathname + ':';
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(NS + k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) {}
  },
};

/* ---------- data ---------- */
const cache = new Map();
function load(name, text) {
  if (!cache.has(name))
    cache.set(
      name,
      fetch('data/' + name).then(r => {
        if (!r.ok) throw new Error(name + ': ' + r.status);
        return text ? r.text() : r.json();
      })
    );
  return cache.get(name);
}
const fileJson = id => load('files/' + id + '.json');
const fileCode = id => load('code/' + id + '.txt', true);
let BOOK, SYMS;
const ORDER = []; /* every file and chapter in reading order, for previous / next */

/* ---------- settings ---------- */
const settings = Object.assign({ theme: 'dark', size: 12.5, wrap: false }, store.get('settings', {}));
function applySettings() {
  document.documentElement.classList.toggle('light', settings.theme === 'light');
  document.documentElement.style.setProperty('--code-size', settings.size + 'px');
  document.querySelector('meta[name=theme-color]').content = settings.theme === 'light' ? '#f6f2ea' : '#16141d';
}
applySettings();
const read = new Set(store.get('read', []));
const markRead = (id, on) => {
  on ? read.add(id) : read.delete(id);
  store.set('read', [...read]);
};

/* ---------- colouring code like VS Code ---------- */
const CONTROL = new Set('if else return for while do break continue switch case default throw try catch finally await yield import export from'.split(' '));
const TYPES = new Set('Math Object Array Set Map JSON Number String Promise Date Error Symbol Boolean RegExp WeakMap Image Path2D Float32Array Uint8Array Uint8ClampedArray Int16Array AudioContext OfflineAudioContext URL Intl Reflect Proxy console window document navigator localStorage performance requestAnimationFrame setTimeout setInterval clearTimeout clearInterval'.split(' '));
const SOFTKW = new Set(['let', 'of', 'async', 'static', 'get', 'set']);
function tokenize(code) {
  /* returns [{s, e, cls, br, name}] covering the code (gaps are plain) */
  const out = [];
  const comments = [];
  let toks;
  try {
    toks = [...acorn.tokenizer(code, { ecmaVersion: 'latest', allowReturnOutsideFunction: true, allowHashBang: true, onComment: (block, text, s, e) => comments.push({ s, e, cls: 'm' }) })];
  } catch (err) {
    return comments.length ? comments : null;
  }
  const stack = [];
  let depth = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i],
      ty = t.type,
      lb = ty.label;
    const prev = toks[i - 1],
      next = toks[i + 1];
    let cls = null,
      br = 0,
      name = null;
    if (ty.keyword) cls = CONTROL.has(ty.keyword) ? 'c' : 'k';
    else if (lb === 'name') {
      const v = t.value;
      const afterDot = prev && (prev.type.label === '.' || prev.type.label === '?.');
      const call = next && (next.type.label === '(' || (next.type.label === '`' && !afterDot));
      if (SOFTKW.has(v) && !afterDot && !(next && (next.type.label === ':' || next.type.label === '(' || next.type.label === '='))) cls = 'k';
      else if (v === 'undefined' || v === 'NaN' || v === 'Infinity') cls = 'k';
      else if (prev && prev.type.keyword === 'function') cls = 'f';
      else if (call) cls = 'f';
      else if (!afterDot && TYPES.has(v)) cls = 'T';
      else if (/^[A-Z][A-Z0-9_]*$/.test(v) && v.length > 1) cls = 'K';
      else cls = 'v';
      if (!afterDot) name = v;
    } else if (lb === 'string') cls = 's';
    else if (lb === 'num' || lb === 'bigint') cls = 'n';
    else if (lb === 'regexp') cls = 'r';
    else if (lb === 'template' || lb === '`' || lb === 'invalidTemplate') cls = 's';
    else if (lb === '${') {
      cls = 'tp';
      stack.push('t');
    } else if (lb === '{' || lb === '(' || lb === '[') {
      if (lb === '{') stack.push('b');
      br = (depth++ % 3) + 1;
    } else if (lb === '}' || lb === ')' || lb === ']') {
      if (lb === '}' && stack.pop() === 't') cls = 'tp';
      else br = (--depth % 3) + 1;
      if (depth < 0) depth = 0;
    } else if (lb === '=>') cls = 'k';
    if (br) cls = 'b' + (((br - 1) % 3) + 1);
    if (cls) out.push({ s: t.start, e: t.end, cls, name });
  }
  for (const c of comments) out.push(c);
  out.sort((a, b) => a.s - b.s);
  return out;
}
function tokenizeOther(code, lang) {
  const out = [];
  const add = (re, cls) => {
    for (const m of code.matchAll(re)) out.push({ s: m.index, e: m.index + m[0].length, cls });
  };
  if (lang === 'css') {
    add(/\/\*[\s\S]*?\*\//g, 'm');
    add(/(^|[{};])\s*([^{};@]+)(?=\{)/gm, 'f');
    add(/[\w-]+(?=\s*:)/g, 'v');
    add(/#[0-9a-fA-F]{3,8}\b|\b\d+(\.\d+)?(px|em|rem|%|vh|vw|s|ms|deg)?\b/g, 'n');
  } else if (lang === 'html') {
    add(/<!--[\s\S]*?-->/g, 'm');
    add(/<\/?[a-zA-Z][\w-]*/g, 'k');
    add(/\s[\w-:]+(?==)/g, 'v');
    add(/"[^"\n]*"/g, 's');
  } else if (lang === 'json' || lang === 'yml') {
    add(/"(?:[^"\\\n]|\\.)*"(?=\s*:)|^\s*[\w-]+(?=:)/gm, 'v');
    add(/:\s*("(?:[^"\\\n]|\\.)*")/g, 's');
    add(/#.*$/gm, 'm');
    add(/\b(true|false|null)\b/g, 'k');
  } else if (lang === 'py') {
    add(/#.*$/gm, 'm');
    add(/"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, 's');
    add(/\b(def|return|import|from|for|in|if|elif|else|with|as|while|not|and|or|try|except|raise|class|None|True|False|lambda)\b/g, 'c');
    add(/\b\d+\b/g, 'n');
  }
  out.sort((a, b) => a.s - b.s || b.e - a.e);
  const clean = [];
  let end = 0;
  for (const t of out)
    if (t.s >= end) {
      clean.push(t);
      end = t.e;
    }
  return clean;
}
/* turn code + tokens into one HTML string per line */
function highlightLines(code, lang) {
  const toks = lang === 'js' ? tokenize(code) : tokenizeOther(code, lang);
  const lines = [];
  let cur = '';
  let pos = 0;
  const emit = (text, cls, name) => {
    const parts = text.split('\n');
    parts.forEach((p, i) => {
      if (i > 0) {
        lines.push(cur);
        cur = '';
      }
      if (!p) return;
      const linkable = name && SYMS && Object.prototype.hasOwnProperty.call(SYMS, name);
      cur += cls ? `<span class="${cls}${linkable ? ' x' : ''}"${linkable ? ` data-s="${esc(name)}"` : ''}>${esc(p)}</span>` : esc(p);
    });
  };
  for (const t of toks || []) {
    if (t.s < pos) continue;
    if (t.s > pos) emit(code.slice(pos, t.s));
    emit(code.slice(t.s, t.e), t.cls, t.name);
    pos = t.e;
  }
  emit(code.slice(pos));
  lines.push(cur);
  if (code.endsWith('\n')) lines.pop();
  return lines;
}
const HL = new Map();
async function linesOf(id, lang) {
  const key = id;
  if (!HL.has(key)) HL.set(key, fileCode(id).then(code => highlightLines(code, lang)));
  return HL.get(key);
}
/* a block of code, lines a..b (1-based, inclusive) */
function codeBlock(lines, a, b, opts = {}) {
  const box = document.createElement('div');
  box.className = 'code' + (settings.wrap ? ' wrap' : '');
  const limit = opts.collapse && b - a + 1 > opts.collapse ? opts.collapse : Infinity;
  const render = upto => {
    let h = '';
    for (let i = a; i <= Math.min(b, upto); i++) h += `<div class="ln${opts.hl && i >= opts.hl[0] && i <= opts.hl[1] ? ' hl' : ''}" id="${opts.idp || 'L'}${i}"><span class="g">${i}</span><span class="t">${lines[i - 1] || ' '}</span></div>`;
    return h;
  };
  if (limit === Infinity) box.innerHTML = render(b);
  else {
    box.innerHTML = render(a + limit - 1) + `<button class="more">Show all ${b - a + 1} lines ▾</button>`;
    box.querySelector('.more').onclick = () => (box.innerHTML = render(b));
  }
  return box;
}

/* tapping a name in the code shows where it's defined */
document.addEventListener('click', e => {
  const x = e.target.closest('.x');
  const pop = $('#pop');
  if (!x) {
    if (!e.target.closest('#pop')) pop.hidden = true;
    return;
  }
  const name = x.dataset.s,
    d = SYMS[name];
  if (!d) return;
  const [p, l, k, hooks] = d;
  const id = idOf(p);
  pop.innerHTML = `<b>${esc(name)}</b> <span class="tag">${esc(k)}</span><div class="mono">${esc(p)}:${l}</div>
    <div class="btnrow"><a class="btn primary" href="#/file/${id}?L=${l}">Go to definition</a>${hooks ? `<a class="btn" href="#/hooks?q=${encodeURIComponent(name)}">Changed by ${hooks} hook${hooks > 1 ? 's' : ''}</a>` : ''}
    <a class="btn" href="#/search?q=${encodeURIComponent(name)}&t=x">Find uses</a></div>`;
  pop.hidden = false;
  const r = x.getBoundingClientRect();
  pop.style.left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + innerWidth - pop.offsetWidth - 8)) + 'px';
  pop.style.top = window.scrollY + r.bottom + 6 + 'px';
});
const idOf = p => p.replace(/^src\/js\//, '').replace(/\.(m?js|css|html|py|json|webmanifest|md|yml)$/, '');

/* ---------- layout ---------- */
const main = $('#main');
function setCrumbs(list) {
  $('#crumbs').innerHTML = list.map(([t, h]) => (h ? `<a href="${h}">${esc(t)}</a>` : esc(t))).join(' › ');
}
function drawer(open) {
  $('#drawer').classList.toggle('open', open);
  $('#scrim').classList.toggle('on', open);
}
$('#menuBtn').onclick = () => drawer(!$('#drawer').classList.contains('open'));
$('#scrim').onclick = () => drawer(false);
$('#searchBtn').onclick = () => (location.hash = '#/search');
$('#setBtn').onclick = () => (location.hash = '#/settings');
function partPct(P) {
  let n = 0,
    c = 0;
  for (const it of P.items) if (it.files) for (const f of it.files) (n += f.n), (c += (f.n * f.c) / 100);
  return n ? Math.round((c / n) * 100) : 0;
}
function buildDrawer() {
  const cur = location.hash;
  let h = `<h3>Contents</h3>`;
  for (const P of BOOK.parts) {
    const open = store.get('open.' + P.id, false) || cur.includes(P.id) || P.items.some(it => cur.includes('/' + it.id));
    h += `<details class="toc-part" data-p="${P.id}"${open ? ' open' : ''}><summary>${P.icon} ${esc(P.title)}<span class="pct">${partPct(P)}%</span></summary><ul class="toc-list">`;
    h += `<li><a href="#/part/${P.id}">Overview</a></li>`;
    for (const it of P.items) h += it.type === 'chapter' ? `<li><a href="#/chapter/${it.id}">${esc(it.t)}</a></li>` : `<li><a href="#/folder/${it.id}">📁 ${esc(it.t)}</a></li>`;
    h += `</ul></details>`;
  }
  h += `<details class="toc-part" open><summary>📎 Appendices</summary><ul class="toc-list">`;
  for (const A of BOOK.appendix) h += `<li><a href="#/${A.route}">${A.icon} ${esc(A.title)}</a></li>`;
  h += `<li><a href="#/settings">⚙ Settings</a></li></ul></details>`;
  $('#drawer').innerHTML = h;
  $('#drawer').querySelectorAll('details[data-p]').forEach(d => d.addEventListener('toggle', () => store.set('open.' + d.dataset.p, d.open)));
  markCurrent();
}
function markCurrent() {
  const h = location.hash.split('?')[0];
  $('#drawer').querySelectorAll('a').forEach(a => a.classList.toggle('cur', a.getAttribute('href') === h));
}
function shotHtml(names) {
  if (!names || !names.length) return '';
  return `<div class="shots">${names
    .map(n => {
      const S = SHOTS[n] || {};
      return `<figure data-img="img/${n}.webp" data-cap="${esc(S.caption || n)}"><img loading="lazy" src="img/${n}.webp" alt="${esc(S.caption || n)}"><figcaption>${esc(S.caption || n)}</figcaption></figure>`;
    })
    .join('')}</div>`;
}
let SHOTS = {};
document.addEventListener('click', e => {
  const f = e.target.closest('figure[data-img]');
  if (f) {
    const lb = $('#lightbox');
    lb.querySelector('img').src = f.dataset.img;
    lb.querySelector('p').textContent = f.dataset.cap;
    lb.hidden = false;
  } else if (e.target.closest('#lightbox')) $('#lightbox').hidden = true;
});
const fileRow = f =>
  `<li><a href="#/file/${f.id}"><span>${read.has(f.id) ? '<span class="read-mark">✓</span>' : ''}${esc(f.t)}</span><span class="meta">${f.n} lines · ${f.c ? (f.c >= 95 ? '<span class="tag ok">explained</span>' : `<span class="tag gold">${f.c}%</span>`) : '<span class="tag">code only</span>'}${f.st ? ' <span class="tag warn">needs review</span>' : ''}</span>${f.s ? `<span class="s">${esc(f.s)}</span>` : ''}<span class="p">${esc(f.p)}</span></a></li>`;
function pager(route) {
  const i = ORDER.findIndex(o => o.r === route);
  if (i < 0) return '';
  const P = ORDER[i - 1],
    N = ORDER[i + 1];
  return `<div class="pager">${P ? `<a class="card" href="${P.r}"><small>← Previous</small>${esc(P.t)}</a>` : '<span></span>'}${N ? `<a class="card next" href="${N.r}"><small>Next →</small>${esc(N.t)}</a>` : ''}</div>`;
}

/* ---------- views ---------- */
const V = {};
V.home = () => {
  setCrumbs([]);
  const T = BOOK.totals;
  const last = store.get('last', null);
  const A = BOOK.app || {};
  let h = `<section class="hero"><h1>${esc(A.name || '')}<br><span style="color:var(--gold)">Code Compendium</span></h1>
    <p class="lede" style="margin:8px 0 0">${esc(A.lede || 'Every part of the app\'s code, explained.')} Built from the app's own source, version <span class="v">${BOOK.version}</span>.</p>
    <div class="stats"><span><b>${T.files}</b>files</span><span><b>${T.lines.toLocaleString()}</b>lines</span><span><b>${BOOK.functions.toLocaleString()}</b>functions</span><span><b>${T.explained}%</b>explained</span></div>
    <div class="btnrow">${last ? `<a class="btn primary" href="${esc(last.r)}">Continue: ${esc(last.t)}</a>` : `<a class="btn primary" href="#/chapter/welcome">Start reading</a>`}<a class="btn" href="#/search">Search</a><a class="btn" href="#/issues">Optimizations list</a></div></section>`;
  h += `<div class="grid">`;
  for (const P of BOOK.parts) {
    const pct = partPct(P);
    const nf = P.items.reduce((s, it) => s + (it.files ? it.files.length : 0), 0);
    h += `<a class="card" href="#/part/${P.id}"><span class="ico">${P.icon}</span><h3>${esc(P.title)}</h3><p>${esc(P.blurb)}</p><p style="margin-top:6px;font-size:12.5px">${nf} files · ${pct}% explained</p><div class="bar"><i style="width:${pct}%"></i></div></a>`;
  }
  h += `</div><h2>Appendices</h2><div class="grid">`;
  for (const A of BOOK.appendix) h += `<a class="card" href="#/${A.route}"><span class="ico">${A.icon}</span><h3>${esc(A.title)}</h3></a>`;
  h += `</div>`;
  main.innerHTML = h;
};
V.part = async id => {
  const P = BOOK.parts.find(p => p.id === id);
  if (!P) return V.notfound();
  setCrumbs([[P.title]]);
  let h = `<h1>${P.icon} ${esc(P.title)}</h1><p class="lede">${esc(P.blurb)}</p><div class="grid">`;
  for (const it of P.items) {
    if (it.type === 'chapter') h += `<a class="card" href="#/chapter/${it.id}"><span class="ico">📘</span><h3>${esc(it.t)}</h3><p>${esc(it.s || 'Concepts')}</p></a>`;
    else {
      const n = it.files.reduce((s, f) => s + f.n, 0),
        c = Math.round(it.files.reduce((s, f) => s + (f.n * f.c) / 100, 0) / Math.max(1, n) * 100);
      h += `<a class="card" href="#/folder/${it.id}"><span class="ico">📁</span><h3>${esc(it.t)}</h3><p>${esc(it.s || '')}</p><p style="margin-top:6px;font-size:12.5px">${it.files.length} files · ${n.toLocaleString()} lines · ${c}% explained</p><div class="bar"><i style="width:${c}%"></i></div></a>`;
    }
  }
  main.innerHTML = h + '</div>';
};
V.chapter = async id => {
  const C = await load('chapters/' + id + '.json').catch(() => null);
  if (!C) return V.notfound();
  const P = BOOK.parts.find(p => p.items.some(it => it.id === id));
  setCrumbs(P ? [[P.title, '#/part/' + P.id], [C.title]] : [[C.title]]);
  main.innerHTML = `<article class="prose"><h1>${esc(C.title)}</h1>${C.summary ? `<p class="lede">${esc(C.summary)}</p>` : ''}${shotHtml(C.shots ? C.shots.split(/[,\s]+/).filter(Boolean) : [])}${C.html}</article>${pager('#/chapter/' + id)}`;
  enhanceProse(main);
  store.set('last', { r: '#/chapter/' + id, t: C.title });
};
V.folder = async id => {
  const D = await load('folders/' + id.replace(/\//g, '__') + '.json').catch(() => null);
  if (!D) return V.notfound();
  const P = BOOK.parts.find(p => p.items.some(it => it.id === id));
  setCrumbs([[P ? P.title : '', P ? '#/part/' + P.id : ''], [D.title || id]]);
  const n = D.files.reduce((s, f) => s + f.n, 0);
  main.innerHTML = `<article class="prose"><div class="fhead"><div class="path">${id === 'project' ? 'the project around the app' : id === 'css' ? 'src/css/' : 'src/js/' + esc(id) + '/'}</div></div><h1>📁 ${esc(D.title || id)}</h1>
    ${D.summary ? `<p class="lede">${esc(D.summary)}</p>` : ''}<p class="lede" style="font-size:14px">${D.files.length} files · ${n.toLocaleString()} lines</p>${shotHtml(D.shots ? D.shots.split(/[,\s]+/).filter(Boolean) : [])}${D.html || ''}</article>
    <h2>The files, in the order they run</h2><ul class="filelist">${D.files.map(fileRow).join('')}</ul>${pager('#/folder/' + id)}`;
  enhanceProse(main);
};

V.file = async (id, q) => {
  const F = await fileJson(id).catch(() => null);
  if (!F) return V.notfound();
  const lines = await linesOf(id, F.lang);
  const P = BOOK.parts.find(p => p.items.some(it => it.id === F.folder));
  setCrumbs([[P ? P.title : '', P ? '#/part/' + P.id : ''], [F.folder, '#/folder/' + F.folder], [F.t]]);
  const tab = q.tab || store.get('tab', 'explained');
  const L = q.L ? +q.L : 0;
  store.set('last', { r: '#/file/' + id, t: F.t });
  main.className = 'wide';
  main.innerHTML = `<div class="fhead"><div class="path">${esc(F.p)}</div><h1>${esc(F.t)}</h1>
    <div>${F.since ? `<span class="tag gold">added in ${esc(F.since)}</span>` : ''}<span class="tag">${F.n} lines</span>${F.syms.filter(s => s.k === 'function').length ? `<span class="tag">${F.syms.filter(s => s.k === 'function').length} functions</span>` : ''}${F.hooked.length ? `<span class="tag">${F.hooked.length} hooks</span>` : ''}
    ${F.c ? (F.c >= 95 ? '<span class="tag ok">explained</span>' : `<span class="tag gold">${F.c}% explained</span>`) : '<span class="tag">not yet explained</span>'}${F.st ? `<span class="tag warn">${F.st} part${F.st > 1 ? 's' : ''} need review</span>` : ''}</div>
    ${F.s ? `<p class="lede" style="margin-top:8px">${esc(F.s)}</p>` : ''}</div>
    <div class="tabs"><button data-t="explained">Explained</button><button data-t="code">Code</button><button data-t="links">Connections</button><span class="sp"></span>
    <button data-read>${read.has(id) ? '✓ Read' : 'Mark as read'}</button></div><div id="tabBody"></div>${pager('#/file/' + id)}
    <div class="outline"><button class="fab" id="olBtn">☰ Outline</button></div>`;
  const body = $('#tabBody');
  const show = t => {
    main.querySelectorAll('.tabs button[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    store.set('tab', t);
    body.innerHTML = '';
    if (t === 'explained') explainedTab(body, F, lines, L);
    else if (t === 'code') codeTab(body, F, lines, L);
    else linksTab(body, F);
  };
  main.querySelectorAll('.tabs button[data-t]').forEach(b => (b.onclick = () => show(b.dataset.t)));
  main.querySelector('[data-read]').onclick = e => {
    markRead(id, !read.has(id));
    e.target.textContent = read.has(id) ? '✓ Read' : 'Mark as read';
  };
  $('#olBtn').onclick = () => outline(F);
  show(tab);
  if (L) setTimeout(() => {
    const el = document.getElementById('L' + L) || document.getElementById('X' + L);
    if (el) {
      el.scrollIntoView({ block: 'center' });
    }
  }, 30);
};
function explainedTab(body, F, lines, L) {
  let h = '';
  if (F.doc && F.doc.intro) h += `<div class="prose">${F.doc.intro}</div>`;
  if (!F.doc) h += `<div class="note">The line-by-line explanation of this file hasn't been written yet. Below is the file's own description and its code, section by section, with every section's own notes.</div>`;
  if (F.header && !(F.doc && F.doc.intro)) h += `<div class="card" style="margin:12px 0"><b>The author's note at the top of the file</b><div class="authornote">${esc(F.header)}</div></div>`;
  h += shotHtml(F.shots);
  body.innerHTML = h;
  const hl = L ? [L, L] : null;
  if (F.doc && F.doc.blocks.length) {
    let pos = 1;
    const add = (a, b, ex) => {
      if (b < a) return;
      const box = codeBlock(lines, a, b, { collapse: ex ? 80 : 30, hl, idp: 'X' });
      if (!ex) {
        const t = document.createElement('div');
        t.className = 'tag-new';
        t.textContent = `Lines ${a}–${b}: not explained yet`;
        box.prepend(t);
      }
      body.appendChild(box);
      if (ex) {
        const d = document.createElement('div');
        d.className = 'ex prose' + (ex.stale ? ' stale' : '');
        d.innerHTML = `<span class="lines">lines ${ex.l}–${ex.e}</span>${ex.stale ? '<div class="note warn" style="margin:4px 0 8px">This code changed after it was explained. The explanation below may be out of date.</div>' : ''}${ex.html}`;
        body.appendChild(d);
      }
    };
    for (const b of F.doc.blocks) {
      if (b.l > pos) add(pos, b.l - 1, null);
      add(b.l, b.e, b);
      pos = b.e + 1;
    }
    if (pos <= F.n) add(pos, F.n, null);
  } else {
    /* no explanation yet: the code by regions, with each region's title as a heading */
    const R = F.regions.length ? F.regions : [{ t: '', l: 1 }];
    let pos = 1;
    R.forEach((r, i) => {
      if (r.l > pos) body.appendChild(codeBlock(lines, pos, r.l - 1, { collapse: 40, hl, idp: 'X' }));
      const end = i + 1 < R.length ? R[i + 1].l - 1 : F.n;
      if (r.t) {
        const hh = document.createElement('h3');
        hh.className = 'region-h';
        hh.textContent = r.t;
        body.appendChild(hh);
      }
      body.appendChild(codeBlock(lines, r.l, end, { collapse: 60, hl, idp: 'X' }));
      pos = end + 1;
    });
  }
  enhanceProse(body);
}
function codeTab(body, F, lines, L) {
  const bar = document.createElement('div');
  bar.className = 'codebar';
  bar.innerHTML = `<span>${esc(F.p)}</span><span style="flex:1"></span><button class="btn" data-a="wrap">${settings.wrap ? 'No wrap' : 'Wrap lines'}</button><button class="btn" data-a="minus">A−</button><button class="btn" data-a="plus">A+</button><button class="btn" data-a="copy">Copy</button>`;
  body.appendChild(bar);
  const box = codeBlock(lines, 1, F.n, { hl: L ? [L, L] : null });
  body.appendChild(box);
  bar.onclick = async e => {
    const a = e.target.dataset.a;
    if (!a) return;
    if (a === 'wrap') settings.wrap = !settings.wrap;
    if (a === 'minus') settings.size = Math.max(9, settings.size - 1);
    if (a === 'plus') settings.size = Math.min(20, settings.size + 1);
    store.set('settings', settings);
    applySettings();
    if (a === 'wrap') {
      box.classList.toggle('wrap', settings.wrap);
      e.target.textContent = settings.wrap ? 'No wrap' : 'Wrap lines';
    }
    if (a === 'copy') {
      await navigator.clipboard.writeText(await fileCode(F.id)).catch(() => {});
      e.target.textContent = 'Copied';
    }
  };
}
function linksTab(body, F) {
  const fl = (p, l) => `<a href="#/file/${idOf(p)}${l ? '?L=' + l : ''}">${esc(p.replace(/^src\/js\//, ''))}${l ? ':' + l : ''}</a>`;
  let h = '';
  if (F.chains.length) {
    h += `<h2>Functions defined here that later files change</h2><p class="lede" style="font-size:14.5px">At run time the last change listed runs first, and each one can call the one before it, down to the original here.</p>`;
    for (const c of F.chains) h += `<details class="issue"><summary><b class="mono">${esc(c.n)}</b><span class="tag">${c.L.length} change${c.L.length > 1 ? 's' : ''}</span></summary><div class="body"><ol>${c.L.map(x => `<li>${fl(x.p, x.l)} — ${esc(x.label || '')}</li>`).join('')}</ol></div></details>`;
  }
  if (F.hooked.length) {
    h += `<h2>Earlier functions this file changes</h2><ul>`;
    for (const k of F.hooked) h += `<li><a href="#/file/${idOf(F.p)}?L=${k.l}" class="mono">${esc(k.n)}</a> (line ${k.l}) — change ${k.pos} of ${k.of}${k.def ? ', defined in ' + fl(k.def[0], k.def[1]) : ''}</li>`;
    h += `</ul>`;
  }
  if (F.uses.length) {
    const by = new Map();
    for (const [n, p, l] of F.uses) {
      if (!by.has(p)) by.set(p, []);
      by.get(p).push([n, l]);
    }
    h += `<h2>What this file uses from other files</h2><ul>`;
    for (const [p, L] of by) h += `<li>${fl(p)}: ${L.map(([n, l]) => `<a class="mono" href="#/file/${idOf(p)}?L=${l}">${esc(n)}</a>`).join(', ')}</li>`;
    h += `</ul>`;
  }
  if (F.usedBy.length) {
    h += `<h2>Files that use what this file defines</h2><ul>`;
    for (const [p, names] of F.usedBy) h += `<li>${fl(p)}: <span class="mono" style="font-size:13px">${names.map(esc).join(', ')}</span></li>`;
    h += `</ul>`;
  }
  if (!h) h = '<p class="lede">This file stands on its own.</p>';
  body.innerHTML = `<div class="prose">${h}</div>`;
}
function outline(F) {
  let p = $('.outline-panel');
  if (p) return p.remove();
  p = document.createElement('div');
  p.className = 'outline-panel';
  const items = [...F.regions.map(r => ({ l: r.l, h: `<span class="rg">§ ${esc(r.t)}</span>` })), ...F.syms.filter(s => s.k !== 'value' || !s.inner).map(s => ({ l: s.l, h: `<span class="k">${esc(s.k)}</span><span class="mono">${esc(s.k === 'layer' ? s.n + ' · ' + s.name : s.n)}</span>` }))].sort((a, b) => a.l - b.l);
  p.innerHTML = `<input type="search" placeholder="Filter ${items.length} items">` + items.map(it => `<a href="#/file/${F.id}?L=${it.l}" data-l="${it.l}">${it.h}<span class="ln">${it.l}</span></a>`).join('');
  document.body.appendChild(p);
  p.querySelector('input').oninput = e => {
    const q = e.target.value.toLowerCase();
    p.querySelectorAll('a').forEach(a => (a.style.display = a.textContent.toLowerCase().includes(q) ? '' : 'none'));
  };
  p.onclick = e => {
    const a = e.target.closest('a[data-l]');
    if (!a) return;
    e.preventDefault();
    const l = a.dataset.l;
    const el = document.getElementById('L' + l) || document.getElementById('X' + l);
    if (el) {
      el.scrollIntoView({ block: 'center' });
      el.classList.add('hl');
      setTimeout(() => el.classList.remove('hl'), 1800);
    } else location.hash = a.getAttribute('href');
    p.remove();
  };
}
/* code inside explanations and chapters gets coloured too */
function enhanceProse(root) {
  root.querySelectorAll('pre > code').forEach(c => {
    const lang = (c.className.match(/language-(\w+)/) || [, 'js'])[1];
    const lines = highlightLines(c.textContent.replace(/\n$/, ''), lang === 'javascript' ? 'js' : lang);
    const box = codeBlock(lines, 1, lines.length);
    box.querySelectorAll('.g').forEach(g => (g.style.display = 'none'));
    c.parentNode.replaceWith(box);
  });
  if (window.mountTries) mountTries(root);
}

V.search = async (_, q) => {
  setCrumbs([['Search']]);
  const kinds = [
    ['all', 'Everything'],
    ['c', 'Chapters'],
    ['f', 'Files'],
    ['s', 'Functions'],
    ['e', 'Explanations'],
    ['x', 'In the code'],
  ];
  let kind = q.t || 'all';
  main.innerHTML = `<h1>Search</h1><input type="search" id="q" placeholder="A function, a file, a word…${BOOK.app && BOOK.app.searchExample ? ` (e.g. ${esc(BOOK.app.searchExample)})` : ''}" value="${esc(q.q || '')}" autofocus>
    <div class="chips">${kinds.map(([k, t]) => `<button data-k="${k}" class="${k === kind ? 'on' : ''}">${t}</button>`).join('')}</div><div id="res"></div>`;
  const input = $('#q');
  const run = async () => {
    const s = input.value.trim();
    history.replaceState(null, '', '#/search?q=' + encodeURIComponent(s) + (kind !== 'all' ? '&t=' + kind : ''));
    $('#res').innerHTML = s ? (kind === 'x' ? '<div class="spin">Searching all the code…</div>' : '') : '<p class="lede">Type to search the whole compendium. "In the code" searches every line of every file.</p>';
    if (!s) return;
    if (kind === 'x') return codeSearch(s);
    const idx = await load('search.json');
    const words = s.toLowerCase().split(/\s+/).filter(Boolean);
    const scored = [];
    for (const it of idx) {
      if (kind !== 'all' && it[0] !== kind) continue;
      const t = it[1].toLowerCase(),
        b = it[2].toLowerCase();
      let sc = 0;
      for (const w of words) {
        const inT = t.includes(w),
          inB = b.includes(w);
        if (!inT && !inB) {
          sc = 0;
          break;
        }
        sc += (inT ? 10 : 0) + (t === w ? 40 : t.startsWith(w) ? 8 : 0) + (inB ? 1 : 0);
      }
      if (sc) scored.push([sc + ({ s: 3, c: 4, f: 2 }[it[0]] || 0), it]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    const TY = { c: 'chapter', d: 'folder', f: 'file', s: 'function', h: 'hook', e: 'explained', i: 'issue' };
    const hi = str => {
      let h = esc(str);
      for (const w of words) h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
      return h;
    };
    const snip = b => {
      const i = b.toLowerCase().indexOf(words[0]);
      return (i > 60 ? '…' : '') + b.slice(Math.max(0, i - 60), i + 140) + (b.length > i + 140 ? '…' : '');
    };
    $('#res').innerHTML = scored.length
      ? `<p class="lede" style="font-size:14px">${scored.length} result${scored.length > 1 ? 's' : ''}${scored.length > 300 ? ' (showing 300)' : ''}</p><ul class="results">${scored
          .slice(0, 300)
          .map(([, it]) => `<li><a href="${it[3]}"><span class="ty">${TY[it[0]]}</span>${hi(it[1])}<span class="sn">${hi(snip(it[2]))}</span></a></li>`)
          .join('')}</ul>`
      : `<p class="lede">Nothing found. Try "In the code" to search every line.</p>`;
  };
  let tm;
  input.oninput = () => {
    clearTimeout(tm);
    tm = setTimeout(run, kind === 'x' ? 400 : 120);
  };
  main.querySelector('.chips').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    kind = b.dataset.k;
    main.querySelectorAll('.chips button').forEach(x => x.classList.toggle('on', x === b));
    run();
  };
  run();
};
let ALLCODE = null;
async function codeSearch(s) {
  if (!ALLCODE) {
    const ids = BOOK.ids;
    const out = new Array(ids.length);
    let done = 0;
    await Promise.all(
      Array.from({ length: 12 }, async (_, w) => {
        for (let i = w; i < ids.length; i += 12) {
          out[i] = [ids[i], await fileCode(ids[i])];
          if (++done % 30 === 0 && $('#res')) $('#res').innerHTML = `<div class="spin">Loading the code… ${done} of ${ids.length} files</div>`;
        }
      })
    );
    ALLCODE = out;
  }
  if ($('#q').value.trim() !== s) return;
  const needle = s.toLowerCase();
  const hits = [];
  let total = 0;
  for (const [id, code] of ALLCODE) {
    const L = code.split('\n');
    for (let i = 0; i < L.length; i++)
      if (L[i].toLowerCase().includes(needle)) {
        total++;
        if (hits.length < 500) hits.push([id, i + 1, L[i]]);
      }
  }
  const re = new RegExp('(' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
  $('#res').innerHTML = `<p class="lede" style="font-size:14px">${total.toLocaleString()} line${total === 1 ? '' : 's'} in the code${total > 500 ? ' (showing the first 500)' : ''}</p><ul class="results">${hits
    .map(([id, l, t]) => `<li><a href="#/file/${id}?L=${l}&tab=code"><span class="ty">${esc(id)}:${l}</span><span class="sn mono">${esc(t.trim().slice(0, 220)).replace(re, '<mark>$1</mark>')}</span></a></li>`)
    .join('')}</ul>`;
}

V.issues = async () => {
  setCrumbs([['Optimizations & corrections']]);
  const I = await load('issues.json');
  const fl = (p, l) => `<a href="#/file/${idOf(p)}?L=${l}&tab=code">${esc(p.replace(/^src\/js\//, ''))}:${l}</a>`;
  const order = { high: 0, medium: 1, low: 2 };
  const man = [...I.manual].sort((a, b) => order[a.pri] - order[b.pri]);
  const cats = [...new Set(man.map(m => m.cat))];
  let h = `<h1>🛠️ Optimizations & corrections</h1><p class="lede">Everything found while reading the code that could be faster, clearer or more correct. The first list was found by reading each file; the second is worked out automatically every time the compendium is built.</p>
    <div class="chips" id="cf"><button class="on" data-c="">All (${man.length})</button>${cats.map(c => `<button data-c="${esc(c)}">${esc(c)} (${man.filter(m => m.cat === c).length})</button>`).join('')}</div><div id="ml">`;
  h += man.length
    ? man.map(m => `<details class="issue" data-c="${esc(m.cat)}"><summary><span class="pri-${m.pri}">●</span><b>${esc(m.title)}</b><span class="tag">${esc(m.cat)}</span><span class="tag pri-${m.pri}">${m.pri}</span></summary><div class="body prose">${m.html}</div></details>`).join('')
    : '<p class="lede">Nothing yet: findings are added as each file is reviewed.</p>';
  h += `</div><h2>Found automatically</h2>`;
  for (const a of I.auto) h += `<details class="issue"><summary><span class="pri-${a.pri}">●</span><b>${esc(a.title)}</b><span class="tag">${esc(a.cat)}</span></summary><div class="body"><p>${esc(a.text)}</p><ul>${a.items.map(x => `<li>${fl(x.p, x.l)} — <span class="mono" style="font-size:13px">${esc(x.t)}</span></li>`).join('')}</ul></div></details>`;
  main.innerHTML = h;
  enhanceProse(main);
  $('#cf').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    $('#cf').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    main.querySelectorAll('#ml .issue').forEach(d => (d.style.display = !b.dataset.c || d.dataset.c === b.dataset.c ? '' : 'none'));
  };
};
V.hooks = async (_, q) => {
  setCrumbs([['Every hook chain']]);
  const H = await load('hooks.json');
  const fl = (p, l) => `<a href="#/file/${idOf(p)}?L=${l}">${esc(p.replace(/^src\/js\//, ''))}:${l}</a>`;
  main.innerHTML = `<h1>🪝 Every hook chain</h1><p class="lede">Many functions are changed by files that come later. Each chain lists the original, then every change in the order it's applied; when the app runs, the last change runs first and can call the one before it. See the chapter <a href="#/chapter/hooks-and-layers">Hooks and layers</a>.</p>
    <input type="search" id="hq" placeholder="Filter by function name" value="${esc(q.q || '')}"><div id="hl"></div><h2>Layers</h2>${H.layers.map(g => `<p><b class="mono">${esc(g.g)}</b> (${g.L.length}): ${g.L.map(x => `${esc(x.name)} ${fl(x.p, x.l)}`).join(' · ')}</p>`).join('')}`;
  const draw = () => {
    const s = $('#hq').value.trim().toLowerCase();
    const L = H.chains.filter(c => !s || c.n.toLowerCase().includes(s));
    $('#hl').innerHTML =
      `<p class="lede" style="font-size:14px">${L.length} functions</p>` +
      L.slice(0, 400)
        .map(c => `<details class="issue"${s && L.length < 4 ? ' open' : ''}><summary><b class="mono">${esc(c.n)}</b><span class="tag">${c.L.length} change${c.L.length > 1 ? 's' : ''}</span></summary><div class="body"><p>Defined in ${c.def ? fl(c.def[0], c.def[1]) : '(no single definition)'}</p><ol>${c.L.map(x => `<li>${fl(x.p, x.l)} — ${esc(x.label)}</li>`).join('')}</ol></div></details>`)
        .join('');
  };
  $('#hq').oninput = draw;
  draw();
};
V.index = async (_, q) => {
  setCrumbs([['Index of every function']]);
  const names = Object.keys(SYMS).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  main.innerHTML = `<h1>🔤 Index of every name</h1><p class="lede">Every function, table and value the app defines at the top level, A to Z. Tap one to see where it's defined.</p>
    <div class="chips" id="kf"><button class="on" data-k="function">Functions</button><button data-k="table">Tables</button><button data-k="list">Lists</button><button data-k="value">Values</button><button data-k="">All</button></div><input type="search" id="iq" placeholder="Filter"><div id="il" class="az"></div>`;
  let k = 'function';
  const draw = () => {
    const s = $('#iq').value.trim().toLowerCase();
    const L = names.filter(n => (!k || SYMS[n][2] === k) && (!s || n.toLowerCase().includes(s)));
    $('#il').innerHTML = L.slice(0, 3000)
      .map(n => `<a href="#/file/${idOf(SYMS[n][0])}?L=${SYMS[n][1]}" class="mono">${esc(n)} <small>${esc(SYMS[n][0].replace(/^src\/js\//, '').replace(/\/\d{4}-.*/, ''))}</small></a>`)
      .join('');
  };
  $('#iq').oninput = draw;
  $('#kf').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    k = b.dataset.k;
    $('#kf').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    draw();
  };
  draw();
};
V.gallery = async () => {
  setCrumbs([['Screenshot gallery']]);
  const names = Object.keys(SHOTS);
  main.innerHTML = `<h1>🖼️ Screenshot gallery</h1><p class="lede">${names.length} screens from the app, taken by the smoke test. Each also appears beside the code that draws it.</p>${shotHtml(names)}`;
};
V.status = async () => {
  setCrumbs([["What's explained so far"]]);
  const S = await load('status.json');
  let h = `<h1>✅ What's explained so far</h1><p class="lede">${BOOK.totals.explained}% of ${BOOK.totals.lines.toLocaleString()} lines have a written explanation. Every file's code is in the compendium either way.</p>`;
  if (S.stale.length) h += `<div class="note warn"><b>${S.stale.length} explanation${S.stale.length > 1 ? 's' : ''} need review</b> because the code changed after they were written:<ul>${S.stale.map(s => `<li class="mono" style="font-size:13px">${esc(s)}</li>`).join('')}</ul></div>`;
  h += `<table class="table"><tr><th>Part</th><th class="r">Files</th><th class="r">Lines</th><th class="r">Explained</th></tr>`;
  for (const P of BOOK.parts) {
    const fs = P.items.flatMap(it => it.files || []);
    h += `<tr><td><a href="#/part/${P.id}">${P.icon} ${esc(P.title)}</a></td><td class="r">${fs.length}</td><td class="r">${fs.reduce((s, f) => s + f.n, 0).toLocaleString()}</td><td class="r">${partPct(P)}%</td></tr>`;
  }
  h += `</table><h2>Reading progress</h2><p>You've marked ${read.size} of ${BOOK.totals.files} files as read.</p>`;
  main.innerHTML = h;
};
V.settings = () => {
  setCrumbs([['Settings']]);
  main.innerHTML = `<h1>⚙ Settings</h1>
    <h3>Theme</h3><div class="chips" id="th"><button data-v="dark">VS Code Dark+</button><button data-v="light">VS Code Light+</button></div>
    <h3>Code text size</h3><div class="chips" id="sz">${[10, 11, 12, 12.5, 13, 14, 15, 16].map(v => `<button data-v="${v}">${v}px</button>`).join('')}</div>
    <h3>Long lines</h3><div class="chips" id="wr"><button data-v="0">Scroll sideways</button><button data-v="1">Wrap</button></div>
    <h3>Reading progress</h3><div class="btnrow"><button class="btn" id="clr">Clear all "read" marks</button></div>
    <h3>Offline</h3><p class="lede" style="font-size:14.5px">Pages you've opened work offline. To keep the whole book offline, open "In the code" search once: it loads every file.</p>`;
  const mark = () => {
    $('#th').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === settings.theme));
    $('#sz').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === settings.size));
    $('#wr').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === +settings.wrap));
  };
  const on = (id, f) =>
    ($(id).onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      f(b.dataset.v);
      store.set('settings', settings);
      applySettings();
      mark();
    });
  on('#th', v => (settings.theme = v));
  on('#sz', v => (settings.size = +v));
  on('#wr', v => (settings.wrap = v === '1'));
  $('#clr').onclick = () => {
    read.clear();
    store.set('read', []);
    $('#clr').textContent = 'Cleared';
  };
  mark();
};
V.notfound = () => {
  setCrumbs([]);
  main.innerHTML = `<h1>Not found</h1><p class="lede">That page isn't in this version of the compendium. <a href="#/">Back to the start</a>.</p>`;
};

/* ---------- router ---------- */
async function route() {
  drawer(false);
  $('#pop').hidden = true;
  const old = $('.outline-panel');
  if (old) old.remove();
  const h = location.hash.slice(1) || '/';
  const [path, qs] = h.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  const [, view, ...rest] = path.split('/');
  main.className = '';
  main.innerHTML = '<div class="spin">Loading…</div>';
  try {
    await (V[view || 'home'] || V.notfound)(rest.join('/'), q);
  } catch (e) {
    main.innerHTML = `<h1>Couldn't load this page</h1><p class="lede">${esc(e.message)}. If you're offline, this page hasn't been saved for offline reading yet.</p>`;
  }
  markCurrent();
  if (!q.L) window.scrollTo(0, 0);
}
async function boot() {
  [BOOK, SYMS, SHOTS] = await Promise.all([load('book.json'), load('symbols.json'), load('shots.json')]);
  for (const P of BOOK.parts) {
    ORDER.push({ r: '#/part/' + P.id, t: P.title });
    for (const it of P.items) {
      if (it.type === 'chapter') ORDER.push({ r: '#/chapter/' + it.id, t: it.t });
      else {
        ORDER.push({ r: '#/folder/' + it.id, t: it.t });
        for (const f of it.files) ORDER.push({ r: '#/file/' + f.id, t: f.t });
      }
    }
  }
  document.body.classList.add('has-drawer');
  buildDrawer();
  addEventListener('hashchange', route);
  route();
}
boot();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
