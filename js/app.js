/* APC Mastery — application */
(function () {
  'use strict';
  const { DOMAINS, PHASES, DAY_TYPES, WEEKS, RES, CARDS, TIPS, ACH } = window.APCDATA;
  const ARTS = window.APCART.A;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dom = id => DOMAINS.find(d => d.id === id) || DOMAINS[0];
  const num = (v, d = 0) => { const x = parseFloat(v); return isFinite(x) ? x : d; };
  const f2 = (v, n = 2) => (v == null || !isFinite(v)) ? '—' : (+v).toFixed(n);

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const daysBetween = (a, b) => Math.round((parseKey(keyOf(b)) - parseKey(keyOf(a))) / 864e5);
  const todayKey = () => keyOf(new Date());
  const nextMonday = () => { const d = new Date(); const w = d.getDay(); return keyOf(addDays(d, w === 1 ? 0 : (8 - w) % 7)); };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fmtDate = k => { const d = parseKey(k); return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); };

  /* ---------- state ---------- */
  const KEY = 'apc-mastery.v1';
  const defaults = () => ({ settings: { name: 'JD', start: nextMonday(), minutes: 45, time: '06:00', theme: 'dark' }, done: {}, checks: {}, notes: {}, mins: {}, skills: {}, target: {}, bookmarks: {}, read: {}, cards: {}, cardReviews: 0, journal: [], ach: {}, weekDone: {}, stats: { loopRuns: 0, arc: {}, mpcSteps: 0, bestFit: 0, lp: 0, robust: false } });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.stats = Object.assign(defaults().stats, S.stats); S.settings = Object.assign(defaults().settings, S.settings); } catch (e) { S = defaults(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } checkAch(); };
  const applyTheme = () => document.documentElement.classList.toggle('light', S.settings.theme === 'light');
  applyTheme();

  /* ---------- program logic ---------- */
  const dayInfo = k => { const idx = daysBetween(parseKey(S.settings.start), parseKey(k)); if (idx < 0 || idx >= 364) return null; const w = WEEKS[Math.floor(idx / 7)]; return { idx, week: w, type: DAY_TYPES[idx % 7], key: k, phase: PHASES.find(p => w.n >= p.weeks[0] && w.n <= p.weeks[1]) }; };
  const weekStartKey = n => keyOf(addDays(parseKey(S.settings.start), (n - 1) * 7));
  const curWeek = () => { const i = dayInfo(todayKey()); if (i) return i.week.n; const d = daysBetween(parseKey(S.settings.start), new Date()); return d < 0 ? 0 : 53; };
  const weekDaysDone = n => { let c = 0; for (let i = 0; i < 7; i++) if (S.done[keyOf(addDays(parseKey(weekStartKey(n)), i))]) c++; return c; };
  const weekComplete = n => !!S.weekDone[n] || weekDaysDone(n) >= 6;
  const labHref = id => { if (!id) return '#/lab'; const [a, b] = id.split(':'); if (a === 'loop') return '#/lab/loop/' + b; if (a === 'arc') return '#/lab/arc/' + b; if (a === 'mpc') return '#/lab/mpc/' + b; if (a === 'tool') return '#/tools/' + b; return '#/lab/' + a; };
  const labName = id => ({ loop: 'Loop Tuning Studio', arc: 'ARC Studio', mpc: 'MPC Studio', sysid: 'System ID Workbench', lp: 'LP Optimizer', tool: 'Tools' })[id.split(':')[0]];
  const resById = id => RES.find(r => r.id === id);
  function tasks(info) {
    const w = info.week, t = info.type.id, a = ARTS[w.a];
    switch (t) {
      case 'learn': return [{ text: 'Study: ' + (a ? a.title : w.t), href: '#/learn/topic/' + w.a }].concat(w.o.map(o => ({ text: 'Objective: ' + o })));
      case 'read': return w.r.map(id => { const r = resById(id); return r ? { text: 'Read: ' + r.title + ' — ' + r.by, url: r.url } : null; }).filter(Boolean).concat([{ text: 'Derive the key equations from today\'s topic by hand, in your notebook' }]);
      case 'lab': return [{ text: w.lab.task, href: labHref(w.lab.id) }, { text: 'Record 3 observations in today\'s notes' }];
      case 'apply': return [{ text: w.apply }, { text: 'Pull a historian trend that illustrates the concept' }];
      case 'review': return [{ text: 'Review flashcards: ' + dom(w.d).name, href: '#/learn/cards/' + w.d }, { text: 'Journal: what surprised you this week? What will you do differently at work?', href: '#/progress' }, { text: 'Re-rate your ' + dom(w.d).short + ' skill (Progress)', href: '#/progress' }];
      case 'build': return [{ text: 'Deliverable: ' + w.build }, { text: 'Save it to your APC portfolio folder' }];
      default: return [{ text: 'Watch something light on this topic', url: window.APCDATA.yt(w.kw) }, { text: 'Rest. Mastery is built over long, steady stretches of work.' }];
    }
  }
  function streak() {
    let s = 0; let d = new Date();
    for (let i = 0; i < 400; i++) { const k = keyOf(d); const inf = dayInfo(k); if (S.done[k]) s++; else if (i === 0 || (inf && inf.type.id === 'rest')) { } else break; d = addDays(d, -1); }
    return s;
  }
  const totalDone = () => Object.values(S.done).filter(Boolean).length;
  const totalMins = () => Object.values(S.mins).reduce((a, b) => a + num(b), 0);
  const progressPct = () => { let c = 0; for (let n = 1; n <= 52; n++) if (weekComplete(n)) c++; return c / 52 * 100; };

  /* ---------- achievements ---------- */
  function achState() {
    const st = S.stats, ph = p => { for (let n = p.weeks[0]; n <= p.weeks[1]; n++) if (!weekComplete(n)) return false; return true; };
    return { first_day: totalDone() >= 1, streak7: streak() >= 7, streak30: streak() >= 30, days50: totalDone() >= 50, days150: totalDone() >= 150, phase1: ph(PHASES[0]), phase2: ph(PHASES[1]), phase3: ph(PHASES[2]), phase4: ph(PHASES[3]), loop10: st.loopRuns >= 10, robust: !!st.robust, arc_all: ['cascade', 'ff', 'smith', 'override', 'ratio', 'split'].every(k => st.arc[k]), sysid80: st.bestFit >= 90, mpc_run: st.mpcSteps >= 200, lp_opt: st.lp >= 1, cards50: S.cardReviews >= 50, journal10: S.journal.length >= 10, library10: Object.values(S.read).filter(Boolean).length >= 10 };
  }
  let achBusy = false;
  function checkAch() {
    if (achBusy) return; achBusy = true; const st = achState(); const neu = ACH.filter(a => st[a.id] && !S.ach[a.id]);
    if (neu.length) { neu.forEach(a => S.ach[a.id] = keyOf(new Date())); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } toast(neu.map(a => a.icon + ' Achievement: ' + a.name).join('<br>')); }
    achBusy = false;
  }
  function toast(html) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }

  /* ---------- router ---------- */
  const view = $('#view'); let cleanup = null, redraw = null;
  window.addEventListener('resize', () => { clearTimeout(window._rz); window._rz = setTimeout(() => redraw && redraw(), 150); });
  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { } cleanup = null; } redraw = null;
    const h = location.hash.replace(/^#\/?/, '') || 'home'; const p = h.split('/');
    $$('nav.bottom a').forEach(a => a.classList.toggle('on', a.dataset.r === p[0]));
    window.scrollTo(0, 0);
    const R = { home: vHome, plan: vPlan, learn: vLearn, lab: vLab, tools: vTools, library: vLibrary, progress: vProgress, settings: vSettings, week: vWeek };
    (R[p[0]] || vHome)(p.slice(1));
  }
  window.addEventListener('hashchange', route);

  /* ---------- HOME ---------- */
  function vHome() {
    const tk = todayKey(), inf = dayInfo(tk), st = streak(), cw = curWeek();
    const hr = new Date().getHours(); const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    let today = '';
    if (inf) {
      const w = inf.week, d = dom(w.d);
      today = `<div class="card hl"><div class="row"><span class="pill" style="border-color:${inf.phase.color};color:${inf.phase.color}">Phase ${inf.phase.n} · ${esc(inf.phase.name)}</span><span class="pill" style="border-color:${d.color};color:${d.color}">${esc(d.name)}</span><span class="pill">Week ${w.n} · Day ${inf.idx % 7 + 1}</span></div>
      <h2 style="margin-top:10px">${inf.type.icon} ${inf.type.name}: ${esc(w.t)}</h2><p class="muted small">${esc(inf.type.desc)}</p>
      ${tasks(inf).map((t, i) => `<label class="chk"><input type="checkbox" data-ck="${i}" ${S.checks[tk] && S.checks[tk][i] ? 'checked' : ''}><span>${esc(t.text)} ${t.href ? `<a href="${t.href}">open →</a>` : ''}${t.url ? `<a href="${t.url}" target="_blank" rel="noopener">link ↗</a>` : ''}</span></label>`).join('')}
      <div class="row" style="margin-top:12px"><button class="pri" id="markDone">${S.done[tk] ? '✓ Day complete' : 'Mark today complete'}</button><a class="btn" href="#/plan/${tk}">Notes & details</a><a class="btn" href="${labHref(w.lab.id)}">🧪 ${labName(w.lab.id)}</a></div></div>`;
    } else {
      const before = daysBetween(parseKey(S.settings.start), new Date()) < 0;
      today = `<div class="card hl"><h2>${before ? 'Your program starts ' + fmtDate(S.settings.start) : '🏆 Program complete'}</h2><p class="muted">${before ? 'Get a head start: explore the labs, browse the library, and rate your current skills on the Progress page.' : 'You finished the 52-week curriculum. Re-run capstones, teach, and set a new start date for year 2 in Settings.'}</p><div class="row"><a class="btn pri" href="#/lab">Explore the labs</a><a class="btn" href="#/progress">Rate my skills</a><a class="btn" href="#/settings">Change start date</a></div></div>`;
    }
    const strip = cw >= 1 && cw <= 52 ? `<div class="card"><div class="row"><h3 style="margin:0">This week — W${cw}: ${esc(WEEKS[cw - 1].t)}</h3><span class="sp"></span><a href="#/week/${cw}" class="small">week plan →</a></div><div class="week-strip" style="margin-top:10px">${[0, 1, 2, 3, 4, 5, 6].map(i => { const k = keyOf(addDays(parseKey(weekStartKey(cw)), i)); const di = dayInfo(k); return `<a class="wd ${k === tk ? 'today' : ''} ${S.done[k] ? 'done' : ''}" href="#/plan/${k}" style="text-decoration:none;color:inherit"><div class="tiny muted">${parseKey(k).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</div><div style="font-size:18px">${di.type.icon}</div><div>${di.type.name}</div>${S.done[k] ? '<div class="good tiny">✓ done</div>' : ''}</a>`; }).join('')}</div></div>` : '';
    view.innerHTML = `
    <div class="card hero"><div class="row"><div style="flex:1;min-width:220px"><div class="muted small">${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div><h2 style="margin:2px 0 4px">${greet}, ${esc(S.settings.name)}.</h2><div class="muted small">52 weeks · 12 domains · 6 simulators · ${RES.length} curated resources</div></div>${CH.ring(progressPct(), 96)}</div>
    <div class="grid g4" style="margin-top:12px"><div class="kpi"><div class="v">🔥 ${st}</div><div class="l">day streak</div></div><div class="kpi"><div class="v">${totalDone()}</div><div class="l">study days done</div></div><div class="kpi"><div class="v">${(totalMins() / 60).toFixed(1)}</div><div class="l">hours logged</div></div><div class="kpi"><div class="v">${Object.keys(S.ach).length}/${ACH.length}</div><div class="l">achievements</div></div></div></div>
    ${today}${strip}
    <div class="grid g2"><div class="card"><div class="row"><h3 style="margin:0">Competency radar</h3><span class="sp"></span><a class="small" href="#/progress">rate →</a></div><canvas id="radar"></canvas></div>
    <div class="card"><h3 style="margin-top:0">💡 Tip of the day</h3><p>${esc(TIPS[(new Date().getDate() + new Date().getMonth()) % TIPS.length])}</p><h3>Quick launch</h3><div class="grid g2"><a class="btn" href="#/lab/loop/temp">🎛️ Loop Tuning</a><a class="btn" href="#/lab/arc/cascade">🧩 ARC Studio</a><a class="btn" href="#/lab/sysid">🔬 System ID</a><a class="btn" href="#/lab/mpc/woodberry">🧠 MPC Studio</a><a class="btn" href="#/lab/lp">📐 LP Optimizer</a><a class="btn" href="#/learn/cards">🃏 Flashcards</a></div></div></div>
    <div class="card"><div class="row"><h3 style="margin:0">52-week roadmap</h3><span class="sp"></span><a class="small" href="#/learn">curriculum →</a></div><canvas id="gantt"></canvas><p class="tiny muted">Each block is a week, placed in its domain row. Solid blocks are completed weeks. Tap the Learn tab to open any week.</p></div>
    ${footer()}`;
    $$('[data-ck]').forEach(c => c.onchange = () => { S.checks[tk] = S.checks[tk] || {}; S.checks[tk][c.dataset.ck] = c.checked; const all = tasks(inf).every((_, i) => S.checks[tk][i]); if (all && !S.done[tk]) { S.done[tk] = true; if (!S.mins[tk]) S.mins[tk] = S.settings.minutes; toast('✓ Day complete — nice work!'); } save(); vHome(); });
    const md = $('#markDone'); if (md) md.onclick = () => { S.done[tk] = !S.done[tk]; if (S.done[tk] && !S.mins[tk]) S.mins[tk] = S.settings.minutes; save(); vHome(); };
    redraw = () => { CH.radar($('#radar'), DOMAINS.map(d => d.short), DOMAINS.map(d => num(S.skills[d.id], 1)), { height: 300, target: DOMAINS.map(d => num(S.target[d.id], 5)), colors: DOMAINS.map(d => d.color) }); const done = {}; for (let n = 1; n <= 52; n++) done[n] = weekComplete(n); CH.gantt($('#gantt'), WEEKS, PHASES, DOMAINS, cw, done, { height: 260 }); };
    redraw();
  }

  /* ---------- PLAN / CALENDAR ---------- */
  let calMonth = null;
  function vPlan(p, keepMonth) {
    const sel = p[0] && /^\d{4}-\d{2}-\d{2}$/.test(p[0]) ? p[0] : todayKey();
    if (!calMonth || !keepMonth) { const d = parseKey(sel); calMonth = new Date(d.getFullYear(), d.getMonth(), 1); }
    const first = new Date(calMonth), startDow = (first.getDay() + 6) % 7; const gridStart = addDays(first, -startDow);
    const cells = []; for (let i = 0; i < 42; i++) { const d = addDays(gridStart, i); const k = keyOf(d); const inf = dayInfo(k); cells.push(`<div class="d ${d.getMonth() !== calMonth.getMonth() ? 'out' : ''} ${k === todayKey() ? 'today' : ''} ${k === sel ? 'sel' : ''} ${S.done[k] ? 'done' : ''}" data-k="${k}"><div class="n">${d.getDate()}</div>${inf ? `<span class="ic">${inf.type.icon}</span><div class="wk">W${inf.week.n} ${esc(inf.type.name)}</div><div class="bar" style="background:${dom(inf.week.d).color}"></div>` : ''}</div>`); }
    const inf = dayInfo(sel);
    let detail = `<div class="card"><h3 style="margin-top:0">${fmtDate(sel)}</h3><p class="muted">Outside the 52-week program window. Program starts ${fmtDate(S.settings.start)}.</p></div>`;
    if (inf) {
      const w = inf.week, d = dom(w.d), ts = tasks(inf);
      detail = `<div class="card hl"><div class="row"><span class="pill" style="color:${inf.phase.color};border-color:${inf.phase.color}">P${inf.phase.n} ${esc(inf.phase.name)}</span><span class="pill" style="color:${d.color};border-color:${d.color}">${esc(d.name)}</span><a class="pill" href="#/week/${w.n}">Week ${w.n} plan</a></div>
      <h3>${fmtDate(sel)} — ${inf.type.icon} ${inf.type.name}</h3><h4>${esc(w.t)}</h4>
      ${ts.map((t, i) => `<label class="chk"><input type="checkbox" data-ck="${i}" ${S.checks[sel] && S.checks[sel][i] ? 'checked' : ''}><span>${esc(t.text)} ${t.href ? `<a href="${t.href}">open →</a>` : ''}${t.url ? `<a href="${t.url}" target="_blank" rel="noopener">link ↗</a>` : ''}</span></label>`).join('')}
      <div class="row" style="margin-top:12px"><label class="f">Minutes studied<input type="number" id="mins" value="${S.mins[sel] || ''}" placeholder="${S.settings.minutes}"></label><button class="pri" id="dd">${S.done[sel] ? '✓ Completed' : 'Mark complete'}</button></div>
      <label class="f" style="margin-top:10px">Notes / observations<textarea id="notes" placeholder="What did you learn? Lab observations, plant ideas…">${esc(S.notes[sel] || '')}</textarea></label></div>`;
    }
    view.innerHTML = `<div class="row"><h2 style="margin:0">Study calendar</h2><span class="sp" style="flex:1"></span><button class="sm" id="ics">📅 Export .ics</button><a class="btn sm" href="#/week/${Math.max(1, Math.min(52, curWeek() || 1))}">Week view</a></div>
    <div class="card" style="margin-top:10px"><div class="row"><button class="sm" id="pm">‹</button><h3 style="margin:0;flex:1;text-align:center">${MONTHS[calMonth.getMonth()]} ${calMonth.getFullYear()}</h3><button class="sm" id="nm">›</button><button class="sm" id="tm">Today</button></div>
    <div class="cal" style="margin-top:10px">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<div class="h">${x}</div>`).join('')}${cells.join('')}</div>
    <div class="row tiny muted" style="margin-top:10px">${DAY_TYPES.map(t => `<span>${t.icon} ${t.name}</span>`).join(' · ')}</div>
    <div class="row tiny" style="margin-top:6px">${DOMAINS.map(d => `<span class="legend-dot"><span class="dot" style="background:${d.color}"></span>${d.short}</span>`).join('')}</div></div>
    ${detail}
    <div class="card"><h3 style="margin-top:0">How the weekly rhythm works</h3><div class="tbl-wrap"><table><tr><th>Day</th><th>Focus</th><th>What you do</th></tr>${DAY_TYPES.map((t, i) => `<tr><td>${i + 1}</td><td>${t.icon} ${t.name}</td><td class="muted">${esc(t.desc)}</td></tr>`).join('')}</table></div><p class="tiny muted">The day count starts on your program start date (Settings). Move the start date to pause or re-sync the plan.</p></div>${footer()}`;
    $$('.cal .d').forEach(c => c.onclick = () => { location.hash = '#/plan/' + c.dataset.k; });
    $('#pm').onclick = () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); vPlanKeep(sel); };
    $('#nm').onclick = () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); vPlanKeep(sel); };
    $('#tm').onclick = () => { calMonth = null; location.hash = '#/plan/' + todayKey(); };
    $('#ics').onclick = exportICS;
    if (inf) {
      $$('[data-ck]').forEach(c => c.onchange = () => { S.checks[sel] = S.checks[sel] || {}; S.checks[sel][c.dataset.ck] = c.checked; if (tasks(inf).every((_, i) => S.checks[sel][i])) { S.done[sel] = true; if (!S.mins[sel]) S.mins[sel] = S.settings.minutes; } save(); vPlanKeep(sel); });
      $('#dd').onclick = () => { S.done[sel] = !S.done[sel]; if (S.done[sel] && !S.mins[sel]) S.mins[sel] = S.settings.minutes; save(); vPlanKeep(sel); };
      $('#notes').oninput = e => { S.notes[sel] = e.target.value; save(); };
      $('#mins').onchange = e => { S.mins[sel] = num(e.target.value); save(); };
    }
  }
  function vPlanKeep(sel) { if (location.hash !== '#/plan/' + sel) history.replaceState(null, '', '#/plan/' + sel); vPlan([sel], true); }

  function exportICS() {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Parden Web Apps//APC Mastery//EN', 'CALSCALE:GREGORIAN'];
    const [hh, mm] = (S.settings.time || '06:00').split(':').map(Number); const dur = S.settings.minutes || 45;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    for (let i = 0; i < 364; i++) {
      const d = addDays(parseKey(S.settings.start), i), k = keyOf(d), inf = dayInfo(k); if (!inf) continue;
      const s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm), e = new Date(s.getTime() + dur * 6e4);
      const f = x => x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + 'T' + pad(x.getHours()) + pad(x.getMinutes()) + '00';
      lines.push('BEGIN:VEVENT', 'UID:apcm-' + k + '@pardenwebapps', 'DTSTAMP:' + stamp, 'DTSTART:' + f(s), 'DTEND:' + f(e), 'SUMMARY:' + icsEsc(`APC W${inf.week.n} ${inf.type.icon} ${inf.type.name}: ${inf.week.t}`), 'DESCRIPTION:' + icsEsc(tasks(inf).map(t => '• ' + t.text).join('\n')), 'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'APC-Mastery-plan.ics'; document.body.appendChild(a); a.click(); a.remove();
    toast('📅 Calendar file downloaded — open it to add 364 study sessions.');
  }

  /* ---------- WEEK ---------- */
  function vWeek(p) {
    const n = Math.max(1, Math.min(52, parseInt(p[0]) || 1)), w = WEEKS[n - 1], d = dom(w.d), ph = PHASES.find(x => n >= x.weeks[0] && n <= x.weeks[1]);
    view.innerHTML = `<div class="row"><a class="btn sm" href="#/week/${Math.max(1, n - 1)}">‹ W${Math.max(1, n - 1)}</a><span style="flex:1"></span><a class="btn sm" href="#/week/${Math.min(52, n + 1)}">W${Math.min(52, n + 1)} ›</a></div>
    <div class="card hl" style="margin-top:10px"><div class="row"><span class="pill" style="color:${ph.color};border-color:${ph.color}">Phase ${ph.n} · ${esc(ph.name)}</span><span class="pill" style="color:${d.color};border-color:${d.color}">${esc(d.name)}</span><span class="pill">starts ${fmtDate(weekStartKey(n))}</span></div>
    <h2 style="margin-top:10px">Week ${n}: ${esc(w.t)}</h2>
    <h3>Objectives</h3><ul>${w.o.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    <h3>Core topic</h3><p><a href="#/learn/topic/${w.a}">📘 ${esc(ARTS[w.a].title)}</a></p>
    <h3>Resources</h3><ul>${w.r.map(id => { const r = resById(id); return `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.title)}</a> <span class="muted small">— ${esc(r.by)}</span></li>`; }).join('')}<li><a href="${window.APCDATA.yt(w.kw)}" target="_blank" rel="noopener">YouTube: “${esc(w.kw)}”</a></li></ul>
    <h3>Lab</h3><p>${esc(w.lab.task)}</p><a class="btn" href="${labHref(w.lab.id)}">🧪 Open ${labName(w.lab.id)}</a>
    <h3>Apply to your plant</h3><p>${esc(w.apply)}</p><h3>Deliverable</h3><p>${esc(w.build)}</p>
    <div class="row" style="margin-top:12px"><button class="pri" id="wd">${weekComplete(n) ? '✓ Week complete' : 'Mark week complete'}</button><span class="muted small">${weekDaysDone(n)}/7 days done</span></div></div>
    <div class="card"><h3 style="margin-top:0">Day by day</h3>${[0, 1, 2, 3, 4, 5, 6].map(i => { const k = keyOf(addDays(parseKey(weekStartKey(n)), i)); const di = dayInfo(k); return `<div class="chk"><span style="font-size:18px">${di.type.icon}</span><div style="flex:1"><a href="#/plan/${k}"><b>${di.type.name}</b></a> <span class="muted small">${fmtDate(k)}</span><div class="small muted">${esc(tasks(di)[0].text)}</div></div>${S.done[k] ? '<span class="good">✓</span>' : ''}</div>`; }).join('')}</div>${footer()}`;
    $('#wd').onclick = () => { S.weekDone[n] = !weekComplete(n); save(); vWeek([n]); };
  }

  /* ---------- LEARN ---------- */
  function vLearn(p) {
    const sub = p[0] || 'roadmap';
    const tabs = `<div class="tabs">${[['roadmap', '🗺️ Roadmap'], ['topics', '📘 Topics'], ['cards', '🃏 Flashcards']].map(([k, l]) => `<a class="btn sm ${sub === k || (sub === 'topic' && k === 'topics') ? 'on' : ''}" href="#/learn/${k}">${l}</a>`).join('')}</div>`;
    if (sub === 'topic') return vTopic(p[1], tabs);
    if (sub === 'topics') return vTopics(tabs);
    if (sub === 'cards') return vCards(p[1], tabs);
    const cw = curWeek();
    view.innerHTML = `<h2>Curriculum</h2>${tabs}
    ${PHASES.map(ph => { let c = 0; for (let n = ph.weeks[0]; n <= ph.weeks[1]; n++) if (weekComplete(n)) c++; const tot = ph.weeks[1] - ph.weeks[0] + 1; return `<div class="card"><div class="row"><h3 style="margin:0;color:${ph.color}">Phase ${ph.n}: ${esc(ph.name)}</h3><span class="sp" style="flex:1"></span><span class="small muted">${c}/${tot} weeks</span></div><p class="small muted">${esc(ph.goal)}</p><div class="prog"><i style="width:${c / tot * 100}%"></i></div>
      ${WEEKS.filter(w => w.n >= ph.weeks[0] && w.n <= ph.weeks[1]).map(w => { const d = dom(w.d); return `<details ${w.n === cw ? 'open' : ''}><summary><span class="dot" style="background:${d.color}"></span> W${w.n} · ${esc(w.t)} ${weekComplete(w.n) ? '<span class="good">✓</span>' : ''} ${w.n === cw ? '<span class="pill">current</span>' : ''}</summary><div class="small" style="margin-top:6px"><div class="muted">${esc(d.name)} · starts ${fmtDate(weekStartKey(w.n))}</div><ul>${w.o.map(o => `<li>${esc(o)}</li>`).join('')}</ul><div class="row"><a class="btn sm" href="#/week/${w.n}">Week plan</a><a class="btn sm" href="#/learn/topic/${w.a}">📘 Topic</a><a class="btn sm" href="${labHref(w.lab.id)}">🧪 Lab</a></div></div></details>`; }).join('')}</div>`; }).join('')}
    <div class="card"><h3 style="margin-top:0">Domain map</h3><canvas id="gantt"></canvas></div>${footer()}`;
    redraw = () => { const done = {}; for (let n = 1; n <= 52; n++) done[n] = weekComplete(n); CH.gantt($('#gantt'), WEEKS, PHASES, DOMAINS, cw, done, { height: 260 }); }; redraw();
  }
  function vTopics(tabs) {
    view.innerHTML = `<h2>Knowledge base</h2>${tabs}<p class="muted small">${Object.keys(ARTS).length} topic guides with diagrams and equations, organised by domain.</p>
    ${DOMAINS.map(d => { const as = Object.values(ARTS).filter(a => a.dom === d.id); if (!as.length) return ''; return `<div class="card"><h3 style="margin-top:0;color:${d.color}">${esc(d.name)}</h3>${as.map(a => `<div class="chk"><a href="#/learn/topic/${a.id}">${esc(a.title)}</a><span class="sp" style="flex:1"></span><span class="tiny muted">W${WEEKS.filter(w => w.a === a.id).map(w => w.n).join(', ')}</span></div>`).join('')}</div>`; }).join('')}${footer()}`;
  }
  function vTopic(id, tabs) {
    const a = ARTS[id]; if (!a) { location.hash = '#/learn/topics'; return; }
    const d = dom(a.dom); const wks = WEEKS.filter(w => w.a === id); const rs = RES.filter(r => r.doms.includes(a.dom)).slice(0, 8);
    view.innerHTML = `${tabs}<div class="card article"><span class="pill" style="color:${d.color};border-color:${d.color}">${esc(d.name)}</span><h2 style="margin-top:10px">${esc(a.title)}</h2>${a.body}
    ${wks.length ? `<h3>In the curriculum</h3><div class="row">${wks.map(w => `<a class="btn sm" href="#/week/${w.n}">W${w.n}: ${esc(w.t)}</a>`).join('')}</div>` : ''}
    <h3>Go deeper</h3><ul>${rs.map(r => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.title)}</a> <span class="muted small">— ${esc(r.by)}</span></li>`).join('')}</ul></div>${footer()}`;
  }
  function vCards(filter, tabs) {
    const now = Date.now(); const IV = [0, 1, 3, 7, 14, 30, 60];
    const pool = CARDS.filter(c => !filter || filter === 'all' || c.d === filter);
    const due = pool.filter(c => { const s = S.cards[c.id]; return !s || s.due <= now; });
    const card = due[Math.floor(Math.random() * due.length)] || pool[Math.floor(Math.random() * pool.length)];
    const learned = pool.filter(c => S.cards[c.id] && S.cards[c.id].box >= 3).length;
    view.innerHTML = `<h2>Flashcards</h2>${tabs}<div class="row"><select id="cf"><option value="all">All domains (${CARDS.length})</option>${DOMAINS.map(d => `<option value="${d.id}" ${filter === d.id ? 'selected' : ''}>${esc(d.name)} (${CARDS.filter(c => c.d === d.id).length})</option>`).join('')}</select><span class="muted small">${due.length} due · ${learned}/${pool.length} learned · ${S.cardReviews} reviews</span></div>
    <div class="card" style="margin-top:12px">${card ? `<div class="flash" id="fl"><div><div class="tiny muted" style="margin-bottom:8px">${esc(dom(card.d).name)} · tap to flip</div><div id="fq">${esc(card.q)}</div></div></div>
    <div class="row" style="margin-top:12px;justify-content:center"><button id="again">↺ Again</button><button id="hard">Hard</button><button class="pri" id="good">✓ Got it</button></div><p class="tiny muted" style="text-align:center">Spaced repetition: correct answers come back after 1, 3, 7, 14, 30, then 60 days.</p>` : '<p>No cards.</p>'}</div>
    <div class="card"><h3 style="margin-top:0">Leitner boxes</h3><canvas id="boxes"></canvas></div>${footer()}`;
    $('#cf').onchange = e => location.hash = '#/learn/cards/' + e.target.value;
    if (card) {
      let flipped = false; $('#fl').onclick = () => { flipped = !flipped; $('#fq').textContent = flipped ? card.a : card.q; $('#fl').classList.toggle('back', flipped); };
      const grade = g => { const s = S.cards[card.id] || { box: 0 }; s.box = g === 'good' ? Math.min(6, s.box + 1) : g === 'hard' ? Math.max(1, s.box) : 0; s.due = now + IV[s.box] * 864e5; S.cards[card.id] = s; S.cardReviews++; save(); vCards(filter, tabs); };
      $('#again').onclick = () => grade('again'); $('#hard').onclick = () => grade('hard'); $('#good').onclick = () => grade('good');
    }
    redraw = () => { const b = [0, 0, 0, 0, 0, 0, 0]; pool.forEach(c => b[S.cards[c.id] ? S.cards[c.id].box : 0]++); CH.bars($('#boxes'), ['New/again', 'Box 1 (1d)', 'Box 2 (3d)', 'Box 3 (7d)', 'Box 4 (14d)', 'Box 5 (30d)', 'Box 6 (60d)'], b, ['#64748b', '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#22d3ee'], { height: 200, fmt: v => v.toFixed(0) }); }; redraw();
  }

  /* ---------- LAB HUB ---------- */
  function vLab(p) {
    const sub = p[0];
    if (sub === 'loop') return labLoop(p[1]);
    if (sub === 'arc') return labArc(p[1] || 'cascade');
    if (sub === 'sysid') return labSysid();
    if (sub === 'mpc') return labMpc(p[1] || 'woodberry');
    if (sub === 'lp') return labLP(p[1]);
    const cards = [
      ['🎛️', 'Loop Tuning Studio', 'Five plant loops: flow, pressure, temperature, integrating level and composition. Ten tuning rules, stiction, noise, PV filter, live IAE/overshoot, and a Nyquist robustness plot.', '#/lab/loop/temp'],
      ['🧩', 'ARC Studio', 'Fired-heater cascade, exchanger feedforward, Smith predictor, override/selector with anti-windup, ratio and split-range. Each one is compared side by side.', '#/lab/arc/cascade'],
      ['🔬', 'System ID Workbench', 'Plant-test a hidden process with step, doublet, PRBS or GBN under noise and drift. Fit ARX and output-error models, then reveal the true model.', '#/lab/sysid'],
      ['🧠', 'MPC Studio — Wood–Berry', 'Live DMC-style MPC on the classic 2×2 methanol/water column with a feed disturbance. Compare against decentralised PI and add model mismatch.', '#/lab/mpc/woodberry'],
      ['🏭', 'MPC Studio — Shell Fractionator', 'The 3×3 Shell heavy-oil fractionator benchmark with zone CVs, an economic MV target, and measured and unmeasured disturbances.', '#/lab/mpc/shell'],
      ['📐', 'Steady-State LP Optimizer', 'See the feasible region and optimal vertex for a column energy minimisation, an illustrative LNG train capacity push, and boiler load allocation.', '#/lab/lp']
    ];
    view.innerHTML = `<h2>Simulation labs</h2><p class="muted small">Every engine runs in your browser and works offline. Treat them as a flight simulator: try things here that you would never try on a live plant.</p>
    <div class="grid g2">${cards.map(c => `<a class="card lab-card" href="${c[3]}" style="text-decoration:none;color:inherit"><div class="em">${c[0]}</div><h3 style="margin:6px 0">${c[1]}</h3><p class="small muted" style="margin:0">${c[2]}</p></a>`).join('')}</div>
    <div class="card"><h3 style="margin-top:0">Suggested lab progression</h3><ol class="small"><li>Loop Tuning: fit, tune, check robustness (Phase 1)</li><li>ARC Studio: every scenario with and without the strategy (Phase 2)</li><li>System ID: design tests until you consistently get &gt; 90 % fit (Phase 3)</li><li>MPC Studio: tune, add mismatch, re-tune, then push economics (Phase 3)</li><li>LP Optimizer: costs, constraints, vertices (Phases 3–4)</li></ol></div>${footer()}`;
  }

  /* ----- Loop tuning lab ----- */
  let loopPrev = null, loopCfg = null;
  function labLoop(preset) {
    preset = SIM.loopPresets[preset] ? preset : 'temp';
    if (!loopCfg || loopCfg.preset !== preset) { const P = SIM.loopPresets[preset]; const ap = SIM.approx(P); const t = SIM.tuning(ap)[1]; loopCfg = { preset, proc: { type: P.type, K: P.K, tau1: P.tau1, tau2: P.tau2, theta: P.theta }, pid: { Kc: +t.Kc.toFixed(3), Ti: +t.Ti.toFixed(2), Td: 0 }, T: P.T, sp: P.sp, load: P.load, noise: P.noise, pvFilter: 0, S: 0, J: 0, manual: false, lf: 1 }; loopPrev = null; }
    const c = loopCfg, P = SIM.loopPresets[preset];
    const inp = (id, v, lab, step = 'any') => `<label class="f">${lab}<input type="number" id="${id}" value="${v}" step="${step}"></label>`;
    view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🎛️ Loop Tuning Studio</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(SIM.loopPresets).map(([k, v]) => `<a class="btn sm ${k === preset ? 'on' : ''}" href="#/lab/loop/${k}">${esc(v.name)}</a>`).join('')}</div>
    <div class="grid g2"><div class="card"><h4 style="margin-top:0">Process (time unit: ${P.unit})</h4><div class="ctl">
      <label class="f">Type<select id="ptype"><option value="self" ${c.proc.type === 'self' ? 'selected' : ''}>Self-regulating</option><option value="int" ${c.proc.type === 'int' ? 'selected' : ''}>Integrating</option></select></label>
      ${inp('pK', c.proc.K, c.proc.type === 'int' ? "K′ (%/s per %)" : 'Gain K (%/%)')}${inp('pt1', c.proc.tau1, 'τ1 lag')}${inp('pt2', c.proc.tau2, 'τ2 lag')}${inp('pth', c.proc.theta, 'Deadtime θ')}${inp('pT', c.T, 'Sim time')}${inp('psp', c.sp, 'SP step')}${inp('pld', c.load, 'Load step')}${inp('pn', c.noise, 'Noise σ')}${inp('pf', c.pvFilter, 'PV filter τf')}${inp('pS', c.S, 'Stiction S %')}${inp('pJ', c.J, 'Slip J %')}</div>
      <label class="row small" style="margin-top:8px"><input type="checkbox" id="pman" ${c.manual ? 'checked' : ''}> Open-loop test (manual: OP steps by “SP step” %)</label></div>
    <div class="card"><h4 style="margin-top:0">Controller (ISA ideal PID, D on PV)</h4><div class="ctl">${inp('cK', c.pid.Kc, 'Kc (%/%)')}${inp('cI', c.pid.Ti, 'Ti (' + P.unit + ')')}${inp('cD', c.pid.Td, 'Td (' + P.unit + ')')}</div>
      <h4>Tuning rules <span class="muted tiny">(FOPDT approx: <span id="approx"></span>)</span></h4><div class="row"><select id="rule"></select><label class="f" style="flex-direction:row;align-items:center;gap:6px">λ/τ<input type="number" id="lf" value="${c.lf}" step="0.25" style="width:70px"></label><button id="apply">Apply rule</button></div>
      <div class="row" style="margin-top:10px"><button class="pri" id="run">▶ Run simulation</button><button id="clr">Clear ghost</button></div><p class="tiny muted">The grey ghost trace is your previous run, so you can compare tunings directly.</p></div></div>
    <div class="grid g4" id="kpis"></div>
    <div class="card"><canvas id="cpv"></canvas><canvas id="cop" style="margin-top:8px"></canvas></div>
    <div class="grid g2"><div class="card"><canvas id="nyq"></canvas></div><div class="card"><h4 style="margin-top:0">Robustness</h4><div id="rob" class="grid g2"></div><p class="small muted">Targets: Ms 1.2–1.6, GM ≥ 2, PM 45–60°. The red circle around −1 has radius 1/Ms. If the Nyquist curve gets close to −1, the loop is close to instability.</p><details><summary>What to try</summary><ul class="small"><li>Compare SIMC with Ziegler–Nichols: look at overshoot and Ms.</li><li>Add stiction S=2, J=1 and watch the limit cycle.</li><li>Raise the PV filter until Ms degrades.</li><li>Double K in the process without retuning. This is what happens when the plant gain changes.</li></ul></details></div></div>${footer()}`;
    const rules = () => SIM.tuning(SIM.approx(readProc()), { lambdaFactor: num($('#lf').value, 1) });
    function readProc() { return { type: $('#ptype').value, K: num($('#pK').value, 1), tau1: num($('#pt1').value, 1), tau2: num($('#pt2').value, 0), theta: num($('#pth').value, 0) }; }
    const fillRules = () => { const ap = SIM.approx(readProc()); $('#approx').textContent = ap.type === 'int' ? `K′=${f2(ap.K, 4)}, θ=${f2(ap.theta, 1)}` : `K=${f2(ap.K)}, τ=${f2(ap.tau, 1)}, θ=${f2(ap.theta, 1)}`; $('#rule').innerHTML = rules().map((r, i) => `<option value="${i}">${r.name} → Kc ${f2(r.Kc, 3)}, Ti ${f2(r.Ti, 1)}${r.Td ? ', Td ' + f2(r.Td, 1) : ''}</option>`).join(''); $('#rule').selectedIndex = 1; };
    fillRules(); ['ptype', 'pK', 'pt1', 'pt2', 'pth', 'lf'].forEach(id => $('#' + id).addEventListener('change', fillRules));
    $('#apply').onclick = () => { const r = rules()[$('#rule').value]; $('#cK').value = +r.Kc.toFixed(4); $('#cI').value = +r.Ti.toFixed(2); $('#cD').value = +r.Td.toFixed(2); run(); };
    $('#clr').onclick = () => { loopPrev = null; run(true); };
    let last = null;
    function run(noShift) {
      Object.assign(c, { proc: readProc(), pid: { Kc: num($('#cK').value), Ti: num($('#cI').value, 1e9), Td: num($('#cD').value) }, T: num($('#pT').value, P.T), sp: num($('#psp').value), load: num($('#pld').value), noise: num($('#pn').value), pvFilter: num($('#pf').value), S: num($('#pS').value), J: num($('#pJ').value), manual: $('#pman').checked, lf: num($('#lf').value, 1) });
      if (!noShift && last) loopPrev = last;
      last = SIM.runLoop({ proc: c.proc, pid: c.pid, T: c.T, sp: c.sp, load: c.load, noise: c.noise, pvFilter: c.pvFilter, stiction: { S: c.S, J: Math.min(c.J, c.S) }, manual: c.manual });
      const rb = SIM.robustness(c.proc, c.pid, c.pvFilter); last.rb = rb;
      S.stats.loopRuns++; if (!c.manual && rb.Ms <= 1.4 && last.m.overshoot <= 5 && last.m.settled) S.stats.robust = true; save();
      draw();
    }
    function draw() {
      if (!last) return; const m = last.m, rb = last.rb;
      const cls = (v, g, w) => v <= g ? 'good' : v <= w ? 'warn' : 'bad';
      $('#kpis').innerHTML = `<div class="kpi"><div class="v">${f2(m.iaeSP, 1)}</div><div class="l">IAE setpoint</div></div><div class="kpi"><div class="v">${f2(m.iaeLD, 1)}</div><div class="l">IAE load</div></div><div class="kpi"><div class="v ${cls(m.overshoot, 5, 20)}">${f2(m.overshoot, 1)}%</div><div class="l">overshoot</div></div><div class="kpi"><div class="v">${m.settled ? f2(m.settle, 1) : '∞'}</div><div class="l">settling (±5 %) ${P.unit}</div></div><div class="kpi"><div class="v">${f2(m.maxDevLd, 2)}</div><div class="l">max load deviation</div></div><div class="kpi"><div class="v">${f2(m.travel, 0)}</div><div class="l">OP travel (wear)</div></div><div class="kpi"><div class="v ${cls(rb.Ms, 1.6, 2)}">${f2(rb.Ms)}</div><div class="l">Ms (max sensitivity)</div></div>${loopPrev ? `<div class="kpi"><div class="v">${f2(loopPrev.m.iaeSP + loopPrev.m.iaeLD, 0)} → ${f2(m.iaeSP + m.iaeLD, 0)}</div><div class="l">total IAE ghost → now</div></div>` : ''}`;
      $('#rob').innerHTML = `<div class="kpi"><div class="v ${cls(rb.Ms, 1.6, 2)}">${f2(rb.Ms)}</div><div class="l">Ms</div></div><div class="kpi"><div class="v ${rb.GM >= 2 ? 'good' : rb.GM >= 1.5 ? 'warn' : 'bad'}">${isFinite(rb.GM) ? f2(rb.GM) : '∞'}</div><div class="l">Gain margin</div></div><div class="kpi"><div class="v ${rb.PM >= 45 ? 'good' : rb.PM >= 30 ? 'warn' : 'bad'}">${rb.PM == null ? '—' : f2(rb.PM, 0) + '°'}</div><div class="l">Phase margin</div></div><div class="kpi"><div class="v">${rb.wc ? f2(1 / rb.wc, 1) : '—'}</div><div class="l">1/ωc (${P.unit})</div></div>`;
      const ser = [{ x: last.t, y: last.sp, color: getVar('--sp'), label: 'SP', width: 1.4 }, { x: last.t, y: last.pv, color: getVar('--pv'), label: 'PV', width: 1.6 }];
      if (loopPrev) ser.unshift({ x: loopPrev.t, y: loopPrev.pv, color: '#64748b', label: 'PV (previous)', width: 1.4, alpha: 0.8 });
      CH.line($('#cpv'), { series: ser, title: 'PV & SP', yLabel: '%', height: 260, vlines: [{ x: last.t[Math.round(last.t.length / 2)], label: 'load step' }] });
      const os = [{ x: last.t, y: last.op, color: getVar('--op'), label: 'OP', width: 1.4 }]; if (c.S > 0) os.push({ x: last.t, y: last.valve, color: '#f97316', label: 'valve position', width: 1.4 }); if (loopPrev) os.unshift({ x: loopPrev.t, y: loopPrev.op, color: '#64748b', label: 'OP (previous)', alpha: 0.7, width: 1.2 });
      CH.line($('#cop'), { series: os, title: 'Controller output', yLabel: '%', xLabel: 'time (' + P.unit + ')', height: 190 });
      CH.nyquist($('#nyq'), rb.nyq, rb.Ms, { height: 280 });
    }
    $('#run').onclick = () => run(); redraw = draw; run(true);
  }
  const getVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  /* ----- ARC lab ----- */
  const ARCS = {
    cascade: { name: 'Cascade', icon: '🔥', title: 'Fired heater: outlet temperature → fuel gas flow', desc: 'The TIC either drives the fuel valve directly (single loop) or sets the FIC setpoint (cascade). At t=450 s the fuel-gas header pressure drops. At t=1000 s the feed inlet temperature falls.', params: [['pDrop', 'Header pressure drop (fraction)', 0.2], ['feedDist', 'Feed temp disturbance (°C)', -8]], learn: 'cascade' },
    ff: { name: 'Feedforward', icon: '➡️', title: 'Exchanger outlet temperature with inlet temperature disturbance', desc: 'The inlet temperature steps at t=100 s and partly recovers at t=700 s. Compare feedback only, static feedforward, and dynamic (lead-lag + deadtime) feedforward.', params: [['dist', 'Inlet temp step (°C)', -10], ['ffGainErr', 'FF gain error (%)', 0]], learn: 'ff' },
    smith: { name: 'Smith predictor', icon: '⏳', title: 'Deadtime-dominant loop: θ = 4τ', desc: 'PI tuned with SIMC, compared with an aggressive PI wrapped in a Smith predictor, with and without deadtime model error. SP step at 20 s, load at 800 s.', params: [['mismatch', 'Deadtime model error (%)', 25]], learn: 'smith' },
    override: { name: 'Override', icon: '🔀', title: 'Flow control with high-pressure override (low selector)', desc: 'The FIC normally drives the valve. A downstream restriction (t=250–600 s) pushes pressure above the limit, and the PIC takes over through a low selector. Compare three anti-windup methods.', params: [['pLim', 'Pressure limit', 70]], learn: 'override' },
    ratio: { name: 'Ratio', icon: '⚖️', title: 'Ratio control: controlled flow tracks a wild flow', desc: 'The wild stream steps and then oscillates. With a fixed flow setpoint the blend ratio drifts. With ratio control the setpoint follows R × wild flow.', params: [['ratio', 'Target ratio R', 0.5]], learn: 'ff' },
    split: { name: 'Split range', icon: '✂️', title: 'Pressure control with vent and inert-gas valves', desc: 'The PIC output below 50 % opens the vent, and above 50 % opens the inert gas. The load reverses sign, which forces the OP through the split point. A deadband gap at the split causes cycling.', params: [['gap', 'Deadband at split (% OP)', 10]], learn: 'split' }
  };
  const arcParams = {};
  function labArc(sc) {
    const A = ARCS[sc] || ARCS.cascade; sc = ARCS[sc] ? sc : 'cascade'; const pv = arcParams[sc] = arcParams[sc] || Object.fromEntries(A.params.map(p => [p[0], p[2]]));
    view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🧩 ARC Studio</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(ARCS).map(([k, v]) => `<a class="btn sm ${k === sc ? 'on' : ''}" href="#/lab/arc/${k}">${v.icon} ${v.name}</a>`).join('')}</div>
    <div class="card"><h3 style="margin-top:0">${esc(A.title)}</h3><p class="small muted">${esc(A.desc)}</p>${window.APCART.D[A.learn === 'ff' && sc === 'ratio' ? 'ff' : A.learn] || ''}
    <div class="ctl">${A.params.map(p => `<label class="f">${p[1]}<input type="number" step="any" id="ap_${p[0]}" value="${pv[p[0]]}"></label>`).join('')}<button class="pri" id="arun">▶ Run</button></div><p class="tiny"><a href="#/learn/topic/${A.learn}">📘 Read the topic guide</a></p></div>
    <div id="akpi" class="grid g3"></div><div class="card" id="acharts"></div>${footer()}`;
    let res = null;
    const run = () => { A.params.forEach(p => pv[p[0]] = num($('#ap_' + p[0]).value, p[2])); res = SIM.arc[sc === 'ff' ? 'feedforward' : sc === 'split' ? 'splitRange' : sc](pv); S.stats.arc[sc] = 1; save(); draw(); };
    const C1 = '#ef4444', C2 = '#22d3ee', C3 = '#22c55e', SP = getVar('--sp');
    const iae = (y, sp, t0 = 0, dt = 1) => { let s = 0; for (let i = 0; i < y.length; i++) s += Math.abs(y[i] - (Array.isArray(sp) ? sp[i] : sp)); return s * dt; };
    function charts(list) { $('#acharts').innerHTML = list.map((_, i) => `<canvas id="ac${i}" style="margin-bottom:8px"></canvas>`).join(''); list.forEach((o, i) => CH.line($('#ac' + i), o)); }
    function kpis(arr) { $('#akpi').innerHTML = arr.map(k => `<div class="kpi"><div class="v" style="color:${k.c || 'inherit'}">${k.v}</div><div class="l">${k.l}</div></div>`).join(''); }
    function draw() {
      if (!res) return;
      if (sc === 'cascade') { const a = res.single, b = res.cascade; kpis([{ v: f2(iae(a.T, a.SP, 0, 0.5), 0), l: 'IAE single loop', c: C1 }, { v: f2(iae(b.T, b.SP, 0, 0.5), 0), l: 'IAE cascade', c: C2 }, { v: f2(Math.max(...a.T.slice(900, 2000).map(v => Math.abs(v - 410))), 2) + ' → ' + f2(Math.max(...b.T.slice(900, 2000).map(v => Math.abs(v - 410))), 2), l: 'max dev from pressure upset (°C)' }]);
        charts([{ title: 'Heater outlet temperature (°C)', height: 240, series: [{ x: a.t, y: a.SP, color: SP, label: 'SP', width: 1.2 }, { x: a.t, y: a.T, color: C1, label: 'single loop' }, { x: b.t, y: b.T, color: C2, label: 'cascade' }], vlines: [{ x: 450, label: 'fuel ΔP' }, { x: 1000, label: 'feed temp' }] }, { title: 'Fuel gas flow (%)', height: 190, series: [{ x: a.t, y: a.F, color: C1, label: 'single loop' }, { x: b.t, y: b.F, color: C2, label: 'cascade' }, { x: b.t, y: b.Fsp, color: SP, label: 'FIC SP (cascade)', dash: [4, 3], width: 1.2 }] }, { title: 'Fuel valve (%)', height: 170, xLabel: 'time (s)', series: [{ x: a.t, y: a.V, color: C1, label: 'single' }, { x: b.t, y: b.V, color: C2, label: 'cascade' }] }]); }
      if (sc === 'ff') { const a = res.fb, b = res.static, c = res.dynamic; kpis([{ v: f2(iae(a.T, 150), 0), l: 'IAE feedback only', c: C1 }, { v: f2(iae(b.T, 150), 0), l: 'IAE + static FF', c: SP }, { v: f2(iae(c.T, 150), 0), l: 'IAE + dynamic FF', c: C3 }]);
        charts([{ title: 'Outlet temperature (°C)', height: 250, series: [{ x: a.t, y: a.SP, color: '#64748b', label: 'SP', width: 1 }, { x: a.t, y: a.T, color: C1, label: 'FB only' }, { x: b.t, y: b.T, color: SP, label: 'FB + static FF' }, { x: c.t, y: c.T, color: C3, label: 'FB + dynamic FF' }] }, { title: 'Steam valve OP (%)', height: 190, series: [{ x: a.t, y: a.OP, color: C1, label: 'FB only' }, { x: b.t, y: b.OP, color: SP, label: 'static' }, { x: c.t, y: c.OP, color: C3, label: 'dynamic' }] }, { title: 'Inlet temperature disturbance (°C)', height: 140, xLabel: 'time (s)', series: [{ x: a.t, y: a.D, color: '#94a3b8', label: 'disturbance', step: true }] }]); }
      if (sc === 'smith') { const a = res.pi, b = res.smith, c = res.smithErr; kpis([{ v: f2(iae(a.PV, a.SP), 0), l: 'IAE PI (SIMC)', c: C1 }, { v: f2(iae(b.PV, b.SP), 0), l: 'IAE Smith (perfect model)', c: C3 }, { v: f2(iae(c.PV, c.SP), 0), l: `IAE Smith (θ error ${pv.mismatch}%)`, c: SP }]);
        charts([{ title: 'PV', height: 260, series: [{ x: a.t, y: a.SP, color: '#64748b', label: 'SP', width: 1 }, { x: a.t, y: a.PV, color: C1, label: 'PI' }, { x: b.t, y: b.PV, color: C3, label: 'Smith' }, { x: c.t, y: c.PV, color: SP, label: 'Smith, model error' }], vlines: [{ x: 800, label: 'load' }] }, { title: 'OP (%)', height: 190, xLabel: 'time (s)', series: [{ x: a.t, y: a.OP, color: C1, label: 'PI' }, { x: b.t, y: b.OP, color: C3, label: 'Smith' }, { x: c.t, y: c.OP, color: SP, label: 'Smith err' }] }]); }
      if (sc === 'override') { const a = res.naive, b = res.clamp, c = res.ext; const mx = r => Math.max(...r.P); kpis([{ v: f2(mx(a), 1), l: 'peak P — no anti-windup', c: C1 }, { v: f2(mx(b), 1), l: 'peak P — output clamp only', c: SP }, { v: f2(mx(c), 1), l: 'peak P — external reset', c: C3 }]);
        charts([{ title: 'Downstream pressure', height: 230, series: [{ x: a.t, y: a.Plim, color: '#64748b', label: 'limit', dash: [5, 4], width: 1 }, { x: a.t, y: a.P, color: C1, label: 'no anti-windup' }, { x: b.t, y: b.P, color: SP, label: 'clamp' }, { x: c.t, y: c.P, color: C3, label: 'ext. reset' }] }, { title: 'Flow', height: 190, series: [{ x: a.t, y: a.Fsp, color: '#64748b', label: 'FIC SP', width: 1 }, { x: a.t, y: a.F, color: C1, label: 'none' }, { x: b.t, y: b.F, color: SP, label: 'clamp' }, { x: c.t, y: c.F, color: C3, label: 'ext. reset' }] }, { title: 'PIC output (unselected controller winds up)', height: 190, xLabel: 'time (s)', series: [{ x: a.t, y: a.OPp, color: C1, label: 'none' }, { x: b.t, y: b.OPp, color: SP, label: 'clamp' }, { x: c.t, y: c.OPp, color: C3, label: 'ext. reset' }, { x: c.t, y: c.V, color: '#a78bfa', label: 'valve (ext.)', dash: [4, 3] }] }]); }
      if (sc === 'ratio') { const a = res.fixed, b = res.ratio; kpis([{ v: f2(Math.max(...a.Q.map(Math.abs)), 1) + '%', l: 'max ratio error — fixed SP', c: C1 }, { v: f2(Math.max(...b.Q.map(Math.abs)), 1) + '%', l: 'max ratio error — ratio control', c: C3 }]);
        charts([{ title: 'Flows', height: 230, series: [{ x: a.t, y: a.W, color: '#94a3b8', label: 'wild flow' }, { x: a.t, y: a.C, color: C1, label: 'controlled (fixed SP)' }, { x: b.t, y: b.C, color: C3, label: 'controlled (ratio)' }] }, { title: 'Blend ratio error (% of target, filtered)', height: 190, xLabel: 'time (s)', series: [{ x: a.t, y: a.Q, color: C1, label: 'fixed SP' }, { x: b.t, y: b.Q, color: C3, label: 'ratio' }] }]); }
      if (sc === 'split') { const a = res.none, b = res.gap; const late = r => Math.max(...r.P.slice(300).map(v => Math.abs(v - 50))); kpis([{ v: f2(late(a), 2), l: 'max |P − SP| — no gap', c: C3 }, { v: f2(late(b), 2), l: `max |P − SP| — ${pv.gap} % gap`, c: C1 }]);
        charts([{ title: 'Vessel pressure', height: 230, series: [{ x: a.t, y: a.SP, color: '#64748b', label: 'SP', width: 1 }, { x: a.t, y: a.P, color: C3, label: 'no gap' }, { x: b.t, y: b.P, color: C1, label: 'gap at split' }] }, { title: 'Controller OP (%)', height: 180, series: [{ x: a.t, y: a.OP, color: C3, label: 'no gap' }, { x: b.t, y: b.OP, color: C1, label: 'gap' }], hlines: [{ y: 50, label: 'split point' }] }, { title: 'Valve openings — gap case (%)', height: 170, xLabel: 'time (s)', series: [{ x: b.t, y: b.A, color: '#f59e0b', label: 'vent A' }, { x: b.t, y: b.B, color: '#22c55e', label: 'inert gas B' }] }]); }
    }
    $('#arun').onclick = run; redraw = draw; run();
  }

  /* ----- System ID lab ----- */
  const SID = { seed: Math.floor(Math.random() * 1e6), kind: 'prbs', amp: 5, Tsw: 30, n: 1500, noise: 0.3, drift: 0, dist: 0, data: null, fits: null, reveal: false };
  function labSysid() {
    const s = SID; const tr = SIM.sysid.hidden(s.seed);
    view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🔬 System ID Workbench</h2></div>
    <div class="card"><p class="small muted">A hidden process (FOPDT plus an optional second lag) sits behind this screen. Design a plant test, run it, identify a model, then reveal the truth. Time unit: 1 sample = 1 min.</p>
    <div class="ctl"><label class="f">Test signal<select id="sk">${['step', 'doublet', 'prbs', 'gbn'].map(k => `<option ${k === s.kind ? 'selected' : ''} value="${k}">${k.toUpperCase()}</option>`).join('')}</select></label><label class="f">Amplitude (% MV)<input type="number" id="sa" value="${s.amp}"></label><label class="f">Switch time / period<input type="number" id="st" value="${s.Tsw}"></label><label class="f">Test length (samples)<input type="number" id="sn" value="${s.n}"></label><label class="f">Noise σ<input type="number" step="any" id="sno" value="${s.noise}"></label><label class="f">Drift (random walk)<input type="number" step="any" id="sd" value="${s.drift}"></label><label class="f">Unmeasured upsets<input type="number" step="any" id="sdi" value="${s.dist}"></label></div>
    <div class="row" style="margin-top:10px"><button class="pri" id="srun">▶ Run plant test</button><button id="sfit" ${s.data ? '' : 'disabled'}>🧮 Identify models</button><button id="srev">${s.reveal ? 'Hide' : '👁️ Reveal'} true process</button><button id="snew">🎲 New hidden process</button></div></div>
    <div id="sres" class="grid g3"></div><div class="card"><canvas id="sc1"></canvas><canvas id="sc2" style="margin-top:8px"></canvas></div><div class="card"><canvas id="sc3"></canvas></div>
    <div class="card"><details><summary>Test design guidance</summary><ul class="small"><li>A <b>step</b> is intuitive but weak against drift. A single step gives you one look at the gain.</li><li><b>PRBS</b>: set the switch time to about ⅓ of the shortest time constant. Amplitude should be at least 3–5 × noise σ.</li><li><b>GBN</b> with a long average switch time puts more energy at low frequency, which helps gain accuracy (Zhu).</li><li>Turn on drift and compare ARX with output-error. ARX gain becomes biased.</li><li>Test length: aim for 6–10 settling times.</li></ul></details></div>${footer()}`;
    const read = () => Object.assign(s, { kind: $('#sk').value, amp: num($('#sa').value, 5), Tsw: Math.max(1, num($('#st').value, 30)), n: Math.max(100, Math.min(20000, num($('#sn').value, 1500))), noise: num($('#sno').value), drift: num($('#sd').value), dist: num($('#sdi').value) });
    $('#srun').onclick = () => { read(); const u = SIM.sysid.signal(s.kind, s.n, { amp: s.amp, Tsw: s.Tsw }, s.seed + s.n); const sim = SIM.sysid.simulate(tr, u, 1, { noise: s.noise, drift: s.drift, dist: s.dist }, s.seed + Math.floor(Math.random() * 1000)); s.data = { u, y: sim.y, yt: sim.yt }; s.fits = null; labSysid(); };
    $('#sfit').onclick = () => { const { u, y } = s.data; const arx = SIM.sysid.fitARX(u, y, 1, 80); const oe = SIM.sysid.fitOE(u, y, 1, { K: arx.K, tau: Math.max(arx.tau, 3), theta: arx.theta }); [arx, oe].forEach(m => { m.sim = SIM.fopdtSim(m, u, 1); const y0 = y[0]; const ys = y.map(v => v - y0); const off = ys.reduce((a, v, i) => a + v - m.sim[i], 0) / ys.length; m.sim = m.sim.map(v => v + off + y0); m.fit = SIM.fitPct(y, m.sim); }); s.fits = { arx, oe }; S.stats.bestFit = Math.max(S.stats.bestFit, oe.fit, arx.fit); save(); labSysid(); };
    $('#srev').onclick = () => { s.reveal = !s.reveal; labSysid(); };
    $('#snew').onclick = () => { s.seed = Math.floor(Math.random() * 1e6); s.data = null; s.fits = null; s.reveal = false; labSysid(); };
    const err = (e, t) => t ? ` <span class="${Math.abs((e - t) / t) < 0.1 ? 'good' : Math.abs((e - t) / t) < 0.25 ? 'warn' : 'bad'}">(${f2((e - t) / Math.abs(t) * 100, 0)}%)</span>` : '';
    const mrow = (m, n) => `<div class="kpi"><div class="l">${n}</div><div class="mono small">K = ${f2(m.K, 3)}${s.reveal ? err(m.K, tr.K) : ''}<br>τ = ${f2(m.tau, 1)}${s.reveal ? err(m.tau, tr.tau + tr.tau2 / 2) : ''}<br>θ = ${f2(m.theta, 1)}${s.reveal ? err(m.theta, tr.theta + tr.tau2 / 2) : ''}</div><div class="v">${f2(m.fit, 1)}%</div><div class="l">fit to data</div></div>`;
    $('#sres').innerHTML = (s.fits ? mrow(s.fits.arx, 'ARX(1,1,d) — least squares') + mrow(s.fits.oe, 'Output-error FOPDT — simulation fit') : '') + (s.fits && s.fits.arx.fit < s.fits.oe.fit - 15 ? `<div class="kpi small"><div class="l">Why is ARX so far off?</div>ARX regresses on the <i>noisy</i> previous output, so measurement noise and drift bias the estimate (smaller gain, wrong τ). Output-error compares a noise-free simulation with the data, which is why commercial MPC ID tools favour OE/FIR-type fits.</div>` : '') + (s.reveal ? `<div class="kpi"><div class="l">True process</div><div class="mono small">K = ${tr.K}<br>τ1 = ${tr.tau}, τ2 = ${tr.tau2}<br>θ = ${tr.theta}<br>half-rule FOPDT: τ=${f2(tr.tau + tr.tau2 / 2, 1)}, θ=${f2(tr.theta + tr.tau2 / 2, 1)}</div></div>` : '');
    redraw = () => {
      if (!s.data) { CH.line($('#sc1'), { series: [{ x: [0, 1], y: [0, 0], color: '#64748b' }], title: 'Run a plant test to see data', height: 160, legend: false }); $('#sc2').style.display = 'none'; $('#sc3').style.display = 'none'; return; }
      const t = s.data.u.map((_, i) => i); const ser = [{ x: t, y: s.data.y, color: getVar('--pv'), label: 'measured CV', width: 1.2 }];
      if (s.fits) { ser.push({ x: t, y: s.fits.arx.sim, color: '#ef4444', label: 'ARX sim', width: 1.6 }); ser.push({ x: t, y: s.fits.oe.sim, color: '#22c55e', label: 'OE sim', width: 1.6 }); }
      if (s.reveal) ser.push({ x: t, y: s.data.yt, color: '#f59e0b', label: 'true noise-free', dash: [4, 3], width: 1.2 });
      CH.line($('#sc1'), { series: ser, title: 'CV response', height: 250 }); $('#sc2').style.display = ''; CH.line($('#sc2'), { series: [{ x: t, y: s.data.u, color: getVar('--op'), label: 'MV test signal', step: true }], title: 'MV', height: 150, xLabel: 'sample (min)' });
      if (s.fits) { $('#sc3').style.display = ''; const n = Math.max(200, Math.round((tr.tau + tr.theta) * 6)); const u = new Array(n).fill(0).map((_, i) => i > 0 ? 1 : 0); const tt = u.map((_, i) => i); const sr = [{ x: tt, y: SIM.fopdtSim(s.fits.arx, u, 1), color: '#ef4444', label: 'ARX unit step' }, { x: tt, y: SIM.fopdtSim(s.fits.oe, u, 1), color: '#22c55e', label: 'OE unit step' }]; if (s.reveal) sr.push({ x: tt, y: SIM.fopdtSim({ K: tr.K, tau: tr.tau, theta: tr.theta, tau2: tr.tau2 }, u, 1), color: '#f59e0b', label: 'true', dash: [5, 3] }); CH.line($('#sc3'), { series: sr, title: 'Identified unit-step responses (what the MPC would use)', height: 220, xLabel: 'min' }); } else $('#sc3').style.display = 'none';
    }; redraw();
  }

  /* ----- MPC Studio ----- */
  let MS = null;
  function mpcNew(key, keepCfg) {
    const def = keepCfg && MS && MS.key === key ? MS.def : JSON.parse(JSON.stringify(SIM.plants[key]));
    const mis = MS && MS.key === key ? MS.mis : { gain: 0, dead: 0, noise: 0 };
    MS = { key, def, mis, mode: MS && MS.key === key ? MS.mode : 'mpc', running: false, speed: MS && MS.key === key ? MS.speed : 2, k: 0, u: def.mvs.map(() => 0), d: def.dvs.map(() => 0), hist: [], last: null, manual: def.mvs.map(() => 0) };
    MS.plant = new SIM.Plant(def, mis); MS.mpc = new SIM.MPC(def); MS.mpc.setHorizons(def.P, def.M); MS.pi = new SIM.MultiPI(def);
  }
  function mpcCfg() { const d = MS.def; return { cvs: d.cvs.map(c => ({ sp: c.sp - c.nom, lo: c.lo - c.nom, hi: c.hi - c.nom, w: Math.max(0, c.w), zone: c.zone })), mvs: d.mvs.map(m => ({ lo: m.lo - m.nom, hi: m.hi - m.nom, rate: Math.max(1e-6, m.rate), sup: Math.max(1e-6, m.sup), irv: m.irv === null || m.irv === '' || m.irv === undefined ? null : m.irv - m.nom, irvW: m.irvW || 0 })), dvs: d.dvs }; }
  function mpcStep() {
    const y = MS.plant.measure(); const cfg = mpcCfg(); let r;
    if (MS.mode === 'mpc') r = MS.mpc.step(y, MS.u, MS.d, cfg);
    else { const du = MS.mode === 'pid' ? MS.pi.step(y, MS.u, cfg).du : MS.manual.map((m, j) => SIM.clamp(m, cfg.mvs[j].lo - MS.u[j], cfg.mvs[j].hi - MS.u[j])); MS.manual = MS.manual.map(() => 0); r = MS.mpc.step(y, MS.u, MS.d, cfg, du); }
    MS.u = MS.u.map((v, j) => v + r.du[j]); MS.plant.advance(MS.u, MS.d);
    const d = MS.def; MS.hist.push({ t: MS.k * d.dt, y: y.map((v, i) => v + d.cvs[i].nom), u: MS.u.map((v, j) => v + d.mvs[j].nom), sp: d.cvs.map(c => c.zone ? null : c.sp), lo: d.cvs.map(c => c.lo), hi: d.cvs.map(c => c.hi), dv: MS.d.slice() });
    if (MS.hist.length > 400) MS.hist.shift();
    MS.last = r; MS.k++; S.stats.mpcSteps++;
  }
  function labMpc(key) {
    key = SIM.plants[key] ? key : 'woodberry';
    if (!MS || MS.key !== key) mpcNew(key);
    const d = MS.def;
    const cvRows = d.cvs.map((c, i) => `<tr><td><b>${c.tag}</b> <span class="muted tiny">${esc(c.name)} (${c.unit})</span></td><td><input data-cv="${i}" data-f="sp" type="number" step="any" value="${c.sp}"></td><td><input data-cv="${i}" data-f="lo" type="number" step="any" value="${c.lo}"></td><td><input data-cv="${i}" data-f="hi" type="number" step="any" value="${c.hi}"></td><td><input data-cv="${i}" data-f="zone" type="checkbox" ${c.zone ? 'checked' : ''}></td><td><input data-cv="${i}" data-f="w" type="number" step="any" value="${c.w}"></td></tr>`).join('');
    const mvRows = d.mvs.map((m, j) => `<tr><td><b>${m.tag}</b> <span class="muted tiny">${esc(m.name)} (${m.unit})</span></td><td><input data-mv="${j}" data-f="lo" type="number" step="any" value="${m.lo}"></td><td><input data-mv="${j}" data-f="hi" type="number" step="any" value="${m.hi}"></td><td><input data-mv="${j}" data-f="rate" type="number" step="any" value="${m.rate}"></td><td><input data-mv="${j}" data-f="sup" type="number" step="any" value="${m.sup}"></td><td><input data-mv="${j}" data-f="irv" type="number" step="any" value="${m.irv ?? ''}" placeholder="none"></td><td><input data-mv="${j}" data-f="irvW" type="number" step="any" value="${m.irvW}"></td><td><button class="sm" data-man="${j}" data-s="-1">−</button><button class="sm" data-man="${j}" data-s="1">+</button></td></tr>`).join('');
    view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">🧠 MPC Studio</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(SIM.plants).map(([k, v]) => `<a class="btn sm ${k === key ? 'on' : ''}" href="#/lab/mpc/${k}">${esc(v.name)}</a>`).join('')}</div>
    <div class="card"><div class="row"><div class="tabs" style="margin:0">${[['mpc', '🧠 MPC'], ['pid', '🎛️ Decentralised PI'], ['man', '✋ Manual']].map(([m, l]) => `<button class="sm ${MS.mode === m ? 'on' : ''}" data-mode="${m}">${l}</button>`).join('')}</div><span style="flex:1"></span><button class="pri" id="mrun">${MS.running ? '⏸ Pause' : '▶ Run'}</button><button id="mstep">Step</button><button id="mreset">↺ Reset</button><label class="f" style="flex-direction:row;align-items:center;gap:6px">Speed<select id="mspd">${[1, 2, 5, 10, 20].map(v => `<option ${v === MS.speed ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <div class="row small" style="margin-top:8px">${d.dvs.map((v, j) => `<span class="pill">${v.measured ? '📡 measured' : '❓ unmeasured'} DV ${v.tag} ${esc(v.name)}</span><button class="sm" data-dv="${j}" data-s="1">+${v.step}</button><button class="sm" data-dv="${j}" data-s="-1">−${v.step}</button><button class="sm" data-dv="${j}" data-s="0">0</button>`).join(' ')}</div>
    <div class="status" id="mstat" style="margin-top:8px"></div></div>
    <div class="grid g2" id="mcharts">${d.cvs.map((c, i) => `<div class="card"><canvas id="mcv${i}"></canvas></div>`).join('')}${d.mvs.map((m, j) => `<div class="card"><canvas id="mmv${j}"></canvas></div>`).join('')}</div>
    <div class="card"><h4 style="margin-top:0">Controlled variables</h4><div class="tbl-wrap"><table class="mpc-tbl"><tr><th>CV</th><th>SP</th><th>Low</th><th>High</th><th>Zone</th><th>Weight</th></tr>${cvRows}</table></div>
    <h4>Manipulated variables</h4><div class="tbl-wrap"><table class="mpc-tbl"><tr><th>MV</th><th>Low</th><th>High</th><th>Max move</th><th>Move supp.</th><th>IRV target</th><th>IRV wt</th><th>Manual</th></tr>${mvRows}</table></div>
    <div class="ctl" style="margin-top:10px"><label class="f">Prediction horizon P<input type="number" id="mP" value="${MS.mpc.P}"></label><label class="f">Control horizon M<input type="number" id="mM" value="${MS.mpc.M}"></label><label class="f">Plant gain mismatch %<input type="number" id="mg" value="${MS.mis.gain}"></label><label class="f">Plant deadtime mismatch %<input type="number" id="md" value="${MS.mis.dead}"></label><label class="f">Measurement noise σ<input type="number" step="any" id="mn" value="${MS.mis.noise}"></label></div><p class="tiny muted">Mismatch changes the true plant, not the controller model. It is applied on Reset. Gain mismatch raises the diagonal gains and lowers the off-diagonal ones, the worst case for interaction. Model: ${esc(d.ref)}. Execution interval ${d.dt} ${d.tunit}.</p></div>
    <div class="card"><h4 style="margin-top:0">Model matrix (step responses)</h4><canvas id="mmodel"></canvas><details><summary>Exercises</summary><ol class="small"><li>Step the first CV setpoint in MPC mode, then in decentralised PI. Compare the interaction on the other CVs.</li><li>Raise move suppression ×10. What happens to speed and robustness?</li><li>Set gain mismatch to 40 %, Reset, and retune until the response is smooth again.</li><li>Fire the measured DV, then an unmeasured one (Shell). Watch the bias term remove the offset.</li><li>Shell: make Y7 a zone CV and push U3 to its IRV at −0.5. This is economic optimisation through spare degrees of freedom.</li><li>Tighten an MV limit until it saturates. The active-set logic re-optimises the other MVs.</li></ol></details></div>${footer()}`;
    $$('[data-cv]').forEach(e => e.onchange = () => { const c = d.cvs[e.dataset.cv]; c[e.dataset.f] = e.type === 'checkbox' ? e.checked : num(e.value); if (!MS.running) drawMpc(); });
    $$('[data-mv]').forEach(e => e.onchange = () => { const m = d.mvs[e.dataset.mv]; m[e.dataset.f] = e.dataset.f === 'irv' && e.value === '' ? null : num(e.value); });
    $$('[data-man]').forEach(b => b.onclick = () => { MS.manual[b.dataset.man] += num(b.dataset.s) * d.mvs[b.dataset.man].rate * 2; if (MS.mode !== 'man') toast('Manual moves apply only in ✋ Manual mode'); });
    $$('[data-mode]').forEach(b => b.onclick = () => { MS.mode = b.dataset.mode; if (MS.mode === 'pid') MS.pi = new SIM.MultiPI(d); $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); drawMpc(); });
    $$('[data-dv]').forEach(b => b.onclick = () => { const j = +b.dataset.dv, s = +b.dataset.s; MS.d[j] = s === 0 ? 0 : MS.d[j] + s * d.dvs[j].step; toast(`DV ${d.dvs[j].tag} = ${f2(MS.d[j] + (d.dvs[j].nom || 0), 2)}`); });
    $('#mP').onchange = $('#mM').onchange = () => { MS.mpc.setHorizons(Math.max(2, num($('#mP').value, d.P)), Math.max(1, num($('#mM').value, d.M))); };
    $('#mn').onchange = () => { MS.mis.noise = num($('#mn').value); MS.plant.noise = MS.mis.noise; };
    $('#mspd').onchange = e => MS.speed = +e.target.value;
    const tick = () => { for (let i = 0; i < MS.speed; i++) mpcStep(); drawMpc(); };
    let timer = null; const start = () => { MS.running = true; $('#mrun').textContent = '⏸ Pause'; timer = setInterval(tick, 260); }; const stop = () => { MS.running = false; if ($('#mrun')) $('#mrun').textContent = '▶ Run'; clearInterval(timer); save(); };
    $('#mrun').onclick = () => MS.running ? stop() : start();
    $('#mstep').onclick = () => { mpcStep(); drawMpc(); };
    $('#mreset').onclick = () => { stop(); MS.mis.gain = num($('#mg').value); MS.mis.dead = num($('#md').value); MS.mis.noise = num($('#mn').value); const P = MS.mpc.P, M = MS.mpc.M; mpcNew(key, true); MS.mpc.setHorizons(P, M); for (let i = 0; i < 3; i++) mpcStep(); drawMpc(); };
    cleanup = () => { clearInterval(timer); MS.running = false; save(); };
    if (!MS.hist.length) for (let i = 0; i < 3; i++) mpcStep();
    redraw = drawMpc; drawMpc(); if (MS.running) start();
    // model matrix plot
    const mm = $('#mmodel'); const ser = []; const cols = ['#22d3ee', '#a78bfa', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#eab308', '#6366f1'];
    d.cvs.forEach((c, i) => d.mvs.forEach((m, j) => { const s = SIM.stepCoeffs(d.G[i][j], d.dt, d.N); ser.push({ x: s.map((_, k) => k * d.dt), y: s, color: cols[(i * d.mvs.length + j) % cols.length], label: c.tag + '/' + m.tag + ' K=' + d.G[i][j].K }); }));
    CH.line(mm, { series: ser, title: 'Unit step responses (CV per unit MV)', height: 230, xLabel: d.tunit });
  }
  function drawMpc() {
    if (!MS || !$('#mstat')) return; const d = MS.def, H = MS.hist; if (!H.length) return; const t = H.map(h => h.t); const now = t[t.length - 1]; const r = MS.last;
    const P = MS.mpc.P; const ft = Array.from({ length: P }, (_, m) => now + (m + 1) * d.dt);
    d.cvs.forEach((c, i) => {
      const ser = [{ x: t, y: H.map(h => h.y[i]), color: getVar('--pv'), label: c.tag + ' measured', width: 1.8 }];
      if (!c.zone) ser.push({ x: t, y: H.map(h => h.sp[i]), color: getVar('--sp'), label: 'SP', width: 1.3, step: true });
      if (r && r.pred && MS.mode === 'mpc') ser.push({ x: [now].concat(ft), y: [H[H.length - 1].y[i]].concat(r.pred[i].map(v => v + c.nom)), color: '#a78bfa', label: 'MPC prediction', dash: [5, 4], width: 1.6 });
      CH.line($('#mcv' + i), { series: ser, title: `${c.tag} — ${c.name} (${c.unit})${c.zone ? ' · zone' : ''}`, height: 210, hlines: [{ y: c.lo, color: '#ef4444', label: 'lo' }, { y: c.hi, color: '#ef4444', label: 'hi', noScale: c.hi - c.lo > 3 }], vlines: [{ x: now, label: 'now', color: '#64748b' }], xMax: now + P * d.dt });
    });
    d.mvs.forEach((m, j) => {
      const ser = [{ x: t, y: H.map(h => h.u[j]), color: getVar('--op'), label: m.tag, step: true, width: 1.8 }];
      if (r && r.plan && MS.mode === 'mpc') { let v = H[H.length - 1].u[j]; const xs = [now], ys = [v]; for (let l = 1; l < MS.mpc.M; l++) { v += r.plan[j][l]; xs.push(now + l * d.dt); ys.push(v); } xs.push(now + P * d.dt); ys.push(v); ser.push({ x: xs, y: ys, color: '#f59e0b', label: 'planned moves', dash: [4, 3], step: true }); }
      if (m.irv !== null && m.irv !== undefined && m.irvW > 0) ser.push({ x: [t[0], now + P * d.dt], y: [m.irv, m.irv], color: '#22c55e', label: 'IRV', dash: [2, 3], width: 1 });
      CH.line($('#mmv' + j), { series: ser, title: `${m.tag} — ${m.name} (${m.unit})`, height: 180, hlines: [{ y: m.lo, color: '#ef4444', label: 'lo' }, { y: m.hi, color: '#ef4444', label: 'hi' }], vlines: [{ x: now, color: '#64748b' }], xMax: now + P * d.dt });
    });
    const modeTxt = { mpc: 'MPC (DMC, active-set MV limits)', pid: 'Decentralised PI (SIMC, diagonal pairing)', man: 'Manual — MPC in prediction mode' }[MS.mode];
    $('#mstat').innerHTML = `t = ${f2(now, 0)} ${d.tunit} · exec #${MS.k} · ${modeTxt}${r && r.bias ? ' · bias [' + r.bias.map(b => f2(b, 3)).join(', ') + ']' : ''}${r && r.clipped && r.clipped.some(Boolean) && MS.mode === 'mpc' ? ' · <span class="warn">MV at limit: ' + d.mvs.filter((_, j) => r.clipped[j]).map(m => m.tag).join(', ') + '</span>' : ''} · DV [${MS.d.map((v, j) => d.dvs[j].tag + '=' + f2(v + (d.dvs[j].nom || 0), 2)).join(', ')}]`;
  }

  /* ----- LP optimizer ----- */
  const LPP = {
    column: { name: 'Column energy minimisation (Wood–Berry gains)', mv: [{ n: 'Reflux R', u: 'lb/min', nom: 1.95, lo: 1.5, hi: 2.4, c: 1 }, { n: 'Steam S', u: 'lb/min', nom: 1.71, lo: 1.3, hi: 2.1, c: 2 }], cv: [{ n: 'XD distillate purity', u: 'mol%', nom: 96.25, lo: 96.0, hi: 99, g: [12.8, -18.9], gd: 3.8 }, { n: 'XB bottoms impurity', u: 'mol%', nom: 0.5, lo: -5, hi: 0.8, g: [6.6, -19.4], gd: 4.9 }], dv: { n: 'Feed change ΔF', u: 'lb/min', v: 0, min: -0.3, max: 0.3 }, note: 'Steady-state gains from the Wood–Berry model. Costs are per lb/min. The LP finds the cheapest reflux and steam that hold both purity specs.' },
    lng: { name: 'LNG train capacity push (illustrative)', mv: [{ n: 'Feed gas rate', u: '% design', nom: 100, lo: 85, hi: 108, c: -1 }, { n: 'MR circulation', u: '% design', nom: 100, lo: 85, hi: 108, c: 0.15 }], cv: [{ n: 'C3 compressor power', u: '% max', nom: 92, lo: 0, hi: 100, g: [0.7, 0.25], gd: 0.8 }, { n: 'MR compressor power', u: '% max', nom: 90, lo: 0, hi: 100, g: [0.45, 0.75], gd: 0.5 }, { n: 'LNG rundown temp', u: '°C', nom: -160, lo: -165, hi: -158.5, g: [0.12, -0.2], gd: 0.05 }], dv: { n: 'Ambient vs design', u: '°C', v: 0, min: -10, max: 15 }, note: 'Illustrative gains only. Negative feed cost means “maximise production”. Push the ambient temperature up to see the active constraint move from MR power to C3 power, which is what happens on a hot day.' },
    boilers: { name: 'Boiler load allocation', mv: [{ n: 'Boiler 1 steam', u: 't/h', nom: 50, lo: 20, hi: 80, c: 1.0 }, { n: 'Boiler 2 steam', u: 't/h', nom: 50, lo: 20, hi: 80, c: 1.15 }], cv: [{ n: 'Total steam vs demand', u: 't/h', nom: 100, lo: 100, hi: 100.5, g: [1, 1], gd: 1 }, { n: 'Boiler 1 NOx', u: 'ppm', nom: 40, lo: 0, hi: 52, g: [0.8, 0], gd: 0 }], dv: { n: 'Demand change', u: 't/h', v: 0, min: -30, max: 40 }, note: 'Fuel cost per t of steam for each boiler. The cheaper boiler is loaded until a constraint (NOx or max load) binds. That is equal incremental cost loading with limits.' }
  };
  function labLP(key) {
    key = LPP[key] ? key : 'column'; const L = LPP[key];
    view.innerHTML = `<div class="row"><a class="btn sm" href="#/lab">‹ Labs</a><h2 style="margin:0">📐 Steady-State LP Optimizer</h2></div>
    <div class="tabs" style="margin-top:10px">${Object.entries(LPP).map(([k, v]) => `<a class="btn sm ${k === key ? 'on' : ''}" href="#/lab/lp/${k}">${esc(v.name)}</a>`).join('')}</div>
    <div class="card"><p class="small muted">${esc(L.note)}</p><div class="tbl-wrap"><table class="mpc-tbl"><tr><th>MV</th><th>Low</th><th>High</th><th>Cost / unit</th></tr>${L.mv.map((m, j) => `<tr><td>${esc(m.n)} <span class="tiny muted">${m.u}</span></td><td><input data-m="${j}" data-f="lo" type="number" step="any" value="${m.lo}"></td><td><input data-m="${j}" data-f="hi" type="number" step="any" value="${m.hi}"></td><td><input data-m="${j}" data-f="c" type="number" step="any" value="${m.c}"></td></tr>`).join('')}</table></div>
    <div class="tbl-wrap"><table class="mpc-tbl" style="margin-top:8px"><tr><th>CV</th><th>Low</th><th>High</th><th>Gains (MV1, MV2)</th></tr>${L.cv.map((c, i) => `<tr><td>${esc(c.n)} <span class="tiny muted">${c.u}</span></td><td><input data-c="${i}" data-f="lo" type="number" step="any" value="${c.lo}"></td><td><input data-c="${i}" data-f="hi" type="number" step="any" value="${c.hi}"></td><td class="mono small">${c.g.join(', ')}</td></tr>`).join('')}</table></div>
    <label class="f" style="margin-top:10px">${esc(L.dv.n)} (${L.dv.u}): <b id="dvv">${L.dv.v}</b><input type="range" id="dv" min="${L.dv.min}" max="${L.dv.max}" step="${(L.dv.max - L.dv.min) / 100}" value="${L.dv.v}"></label></div>
    <div class="grid g2"><div class="card"><canvas id="lpc"></canvas></div><div class="card" id="lpr"></div></div>${footer()}`;
    $$('[data-m]').forEach(e => e.oninput = () => { L.mv[e.dataset.m][e.dataset.f] = num(e.value); draw(); });
    $$('[data-c]').forEach(e => e.oninput = () => { L.cv[e.dataset.c][e.dataset.f] = num(e.value); draw(); });
    $('#dv').oninput = e => { L.dv.v = num(e.target.value); $('#dvv').textContent = f2(L.dv.v, 2); draw(); };
    function solve() {
      const cons = []; L.mv.forEach((m, j) => { const a = [0, 0]; a[j] = 1; cons.push({ a, b: m.hi, label: m.n + ' high' }); const b = [0, 0]; b[j] = -1; cons.push({ a: b, b: -m.lo, label: m.n + ' low' }); });
      L.cv.forEach(c => { const off = c.nom - c.g[0] * L.mv[0].nom - c.g[1] * L.mv[1].nom + c.gd * L.dv.v; cons.push({ a: [c.g[0], c.g[1]], b: c.hi - off, label: c.n + ' high', cv: c }); cons.push({ a: [-c.g[0], -c.g[1]], b: -(c.lo - off), label: c.n + ' low', cv: c }); c.off = off; });
      return { cons, r: SIM.lp2(cons, L.mv.map(m => m.c)) };
    }
    function draw() {
      const { cons, r } = solve(); const cv = $('#lpc');
      const x0 = L.mv[0].lo - (L.mv[0].hi - L.mv[0].lo) * 0.15, x1 = L.mv[0].hi + (L.mv[0].hi - L.mv[0].lo) * 0.15, y0 = L.mv[1].lo - (L.mv[1].hi - L.mv[1].lo) * 0.15, y1 = L.mv[1].hi + (L.mv[1].hi - L.mv[1].lo) * 0.15;
      const cols = ['#64748b', '#64748b', '#64748b', '#64748b', '#22d3ee', '#22d3ee', '#f59e0b', '#f59e0b', '#ec4899', '#ec4899'];
      const ser = cons.map((k, i) => { const pts = []; for (let s = 0; s <= 1; s += 0.01) { const x = x0 + (x1 - x0) * s; if (Math.abs(k.a[1]) > 1e-12) pts.push([x, (k.b - k.a[0] * x) / k.a[1]]); } if (Math.abs(k.a[1]) < 1e-12) { const x = k.b / k.a[0]; return { x: [x, x], y: [y0, y1], color: cols[i] || '#94a3b8', width: 1.2, dash: i < 4 ? [4, 4] : [], label: i < 4 ? null : (i % 2 ? null : k.cv ? k.cv.n : null) }; } return { x: pts.map(p => p[0]), y: pts.map(p => p[1]), color: cols[i] || '#94a3b8', width: 1.2, dash: i < 4 ? [4, 4] : [], label: k.cv && i % 2 === 0 ? k.cv.n + ' limits' : null }; });
      if (r.feasible) { const poly = r.poly.concat([r.poly[0]]); ser.push({ x: poly.map(p => p.x), y: poly.map(p => p.y), color: '#22c55e', width: 2.6, label: 'feasible region' }); ser.push({ x: [r.opt.x, r.opt.x + 1e-9], y: [r.opt.y, r.opt.y], color: '#22c55e', width: 10, label: 'optimum' }); const c = L.mv.map(m => m.c); const ob = r.obj; if (Math.abs(c[1]) > 1e-9) ser.push({ x: [x0, x1], y: [(ob - c[0] * x0) / c[1], (ob - c[0] * x1) / c[1]], color: '#a78bfa', dash: [2, 3], width: 1.3, label: 'iso-cost through optimum' }); }
      ser.push({ x: [L.mv[0].nom, L.mv[0].nom + 1e-9], y: [L.mv[1].nom, L.mv[1].nom], color: '#f59e0b', width: 8, label: 'current operation' });
      CH.line(cv, { series: ser, title: 'MV space: constraints, feasible region, optimum', xLabel: L.mv[0].n + ' (' + L.mv[0].u + ')', yLabel: L.mv[1].n, xMin: x0, xMax: x1, yMin: y0, yMax: y1, height: 380 });
      if (!r.feasible) { $('#lpr').innerHTML = `<h3 style="margin-top:0" class="bad">Infeasible</h3><p>No MV combination satisfies every limit. A real MPC would give up the lowest-ranked CV limits first (soft constraints / priority ranking). Relax a CV limit or change the DV.</p>`; return; }
      S.stats.lp++; save();
      const act = r.opt.act.map(i => cons[i].label); const cvv = L.cv.map(c => c.off + c.g[0] * r.opt.x + c.g[1] * r.opt.y);
      $('#lpr').innerHTML = `<h3 style="margin-top:0">Optimal steady-state targets</h3><table><tr><th>Variable</th><th>Current</th><th>Target</th></tr>${L.mv.map((m, j) => `<tr><td>${esc(m.n)}</td><td class="mono">${f2(m.nom, 3)}</td><td class="mono good">${f2(j ? r.opt.y : r.opt.x, 3)}</td></tr>`).join('')}${L.cv.map((c, i) => `<tr><td>${esc(c.n)}</td><td class="mono">${f2(c.off + c.g[0] * L.mv[0].nom + c.g[1] * L.mv[1].nom, 3)}</td><td class="mono">${f2(cvv[i], 3)}</td></tr>`).join('')}</table>
      <h4>Active constraints (${act.length} = degrees of freedom)</h4><ul>${act.map(a => `<li>${esc(a)}</li>`).join('')}</ul><p class="small muted">Objective = ${f2(r.obj, 4)}. Change a cost sign or magnitude and the optimum jumps to another vertex. Commercial controllers use QP terms or cost tolerances to stop that jumping.</p>`;
    }
    redraw = draw; draw();
  }

  /* ---------- TOOLS ---------- */
  function vTools(p) {
    const sub = p[0] || 'tune';
    const tabs = `<div class="tabs">${[['tune', '🎚️ Tuning'], ['fit', '📈 Step-test fitter'], ['rga', '🔢 RGA'], ['benefit', '💰 Benefits'], ['units', '🔁 Converters']].map(([k, l]) => `<a class="btn sm ${sub === k ? 'on' : ''}" href="#/tools/${k}">${l}</a>`).join('')}</div>`;
    ({ tune: tTune, fit: tFit, rga: tRga, benefit: tBen, units: tUnits }[sub] || tTune)(tabs);
  }
  function tTune(tabs) {
    view.innerHTML = `<h2>Tuning calculator</h2>${tabs}<div class="card"><div class="ctl"><label class="f">Process type<select id="tt"><option value="self">Self-regulating FOPDT</option><option value="int">Integrating + deadtime</option></select></label><label class="f">K (or K′ for integrating)<input type="number" step="any" id="tk" value="2"></label><label class="f">τ<input type="number" step="any" id="ttau" value="100"></label><label class="f">θ<input type="number" step="any" id="tth" value="25"></label><label class="f">λ / τ (Lambda factor)<input type="number" step="any" id="tl" value="1"></label><label class="f">Time units<select id="tu"><option>s</option><option>min</option></select></label></div></div><div class="card tbl-wrap" id="tout"></div>
    <div class="card"><h4 style="margin-top:0">Notes</h4><ul class="small"><li>Results are for the ISA ideal form, with Kc in %/% (dimensionless) once K is in %/%.</li><li>Repeats/min = 1/Ti[min]. PB = 100/Kc.</li><li>For series-form DCS blocks, convert with the Converters tab.</li></ul></div>${footer()}`;
    const calc = () => { const type = $('#tt').value, K = num($('#tk').value, 1), tau = num($('#ttau').value, 1), th = Math.max(1e-6, num($('#tth').value, 1)), u = $('#tu').value; const rs = SIM.tuning({ type, K, tau, theta: th }, { lambdaFactor: num($('#tl').value, 1) }); const toMin = u === 's' ? 1 / 60 : 1;
      $('#tout').innerHTML = `<table><tr><th>Rule</th><th>Kc</th><th>PB %</th><th>Ti (${u})</th><th>rpm</th><th>Td (${u})</th><th>Note</th><th></th></tr>${rs.map((r, i) => `<tr><td>${r.name}</td><td class="mono">${f2(r.Kc, 3)}</td><td class="mono">${f2(100 / r.Kc, 0)}</td><td class="mono">${f2(r.Ti, 2)}</td><td class="mono">${f2(1 / (r.Ti * toMin), 3)}</td><td class="mono">${f2(r.Td, 2)}</td><td class="tiny muted">${esc(r.note)}</td><td><button class="sm" data-send="${i}">Simulate</button></td></tr>`).join('')}</table><p class="tiny muted">θ/τ = ${type === 'int' ? '—' : f2(th / tau, 2)} ${type === 'int' ? '' : th / tau < 0.2 ? '(lag-dominant: easy)' : th / tau < 1 ? '(balanced)' : '(deadtime-dominant: consider Smith/MPC)'}</p>`;
      $$('[data-send]').forEach(b => b.onclick = () => { const r = rs[b.dataset.send]; loopCfg = { preset: 'custom', proc: { type, K, tau1: tau, tau2: 0, theta: th }, pid: { Kc: +r.Kc.toFixed(4), Ti: +r.Ti.toFixed(2), Td: +r.Td.toFixed(2) }, T: Math.max(20 * th, 8 * tau + 4 * th) || 1000, sp: 10, load: 5, noise: 0, pvFilter: 0, S: 0, J: 0, manual: false, lf: 1 }; SIM.loopPresets.custom = { name: 'Custom (from calculator)', type, K, tau1: tau, tau2: 0, theta: th, T: loopCfg.T, sp: 10, load: 5, noise: 0, unit: u }; location.hash = '#/lab/loop/custom'; }); };
    $$('#tt,#tk,#ttau,#tth,#tl,#tu').forEach(e => e.oninput = calc); calc();
  }
  function tFit(tabs) {
    const ex = (() => { const m = { K: 1.8, tau: 45, theta: 12, tau2: 8 }; const u = new Array(300).fill(0).map((_, i) => i >= 10 ? 5 : 0); const y = SIM.fopdtSim(m, u, 1); const r = SIM.rng(5); return y.map((v, i) => `${i},${(50 + v + 0.08 * SIM.gauss(r)).toFixed(3)}`).join('\n'); })();
    view.innerHTML = `<h2>Step-test fitter</h2>${tabs}<div class="card"><p class="small muted">Paste time,PV pairs (one per line, CSV) from a manual OP step. Enter the OP step size and when it happened. The tool fits FOPDT with the two-point (Smith 28.3/63.2 %) method and an output-error optimisation.</p><textarea id="fd" style="min-height:140px;font-family:var(--mono);font-size:12px">${ex}</textarea>
    <div class="ctl" style="margin-top:8px"><label class="f">OP step size (%)<input type="number" step="any" id="fo" value="5"></label><label class="f">Step time<input type="number" step="any" id="ft" value="10"></label><button class="pri" id="fgo">Fit model</button></div></div><div class="grid g3" id="fres"></div><div class="card"><canvas id="fc"></canvas></div>${footer()}`;
    const go = () => {
      const rows = $('#fd').value.trim().split(/\n+/).map(l => l.split(/[,;\t ]+/).map(Number)).filter(r => r.length >= 2 && isFinite(r[0]) && isFinite(r[1]));
      if (rows.length < 10) { $('#fres').innerHTML = '<div class="kpi bad">Need at least 10 data rows.</div>'; return; }
      const t = rows.map(r => r[0]), y = rows.map(r => r[1]), du = num($('#fo').value, 1), ts = num($('#ft').value, 0);
      const pre = y.filter((_, i) => t[i] <= ts); const y0 = pre.length ? pre.reduce((a, b) => a + b) / pre.length : y[0]; const tail = y.slice(-Math.max(3, Math.floor(y.length * 0.08))); const yf = tail.reduce((a, b) => a + b) / tail.length; const dy = yf - y0;
      const cross = fr => { for (let i = 0; i < y.length; i++) if (t[i] >= ts && (y[i] - y0) / dy >= fr) return t[i] - ts; return null; };
      const t28 = cross(0.283), t63 = cross(0.632); const tau2p = 1.5 * (t63 - t28), th2p = Math.max(0, t63 - tau2p), K = dy / du;
      const dt = (t[t.length - 1] - t[0]) / (t.length - 1); const u = t.map(x => x >= ts ? du : 0);
      const oe = SIM.sysid.fitOE(u, y, dt, { K, tau: Math.max(tau2p / dt, 1), theta: th2p / dt }); oe.tau *= dt; oe.theta *= dt;
      const sim = m => SIM.fopdtSim({ K: m.K, tau: m.tau / dt, theta: m.theta / dt }, u, dt).map(v => v + y0);
      $('#fres').innerHTML = `<div class="kpi"><div class="l">Two-point method</div><div class="mono small">K = ${f2(K, 3)}<br>τ = ${f2(tau2p, 2)}<br>θ = ${f2(th2p, 2)}</div><div class="tiny muted">t28 = ${f2(t28, 1)}, t63 = ${f2(t63, 1)}</div></div><div class="kpi"><div class="l">Output-error fit</div><div class="mono small">K = ${f2(oe.K, 3)}<br>τ = ${f2(oe.tau, 2)}<br>θ = ${f2(oe.theta, 2)}</div><div class="tiny muted">fit ${f2(SIM.fitPct(y, sim(oe)), 1)}%</div></div><div class="kpi"><div class="l">Next steps</div><div class="small">θ/τ = ${f2(oe.theta / oe.tau, 2)}<br><a href="#/tools/tune">Open the tuning calculator →</a></div></div>`;
      redraw = () => CH.line($('#fc'), { series: [{ x: t, y, color: getVar('--pv'), label: 'data' }, { x: t, y: sim({ K, tau: tau2p, theta: th2p }), color: '#f59e0b', label: 'two-point', dash: [5, 3] }, { x: t, y: sim(oe), color: '#22c55e', label: 'output-error' }], title: 'Step response fit', height: 260, xLabel: 'time', vlines: [{ x: ts, label: 'OP step' }] }); redraw();
    };
    $('#fgo').onclick = go; go();
  }
  function tRga(tabs) {
    const presets = { wb: [[12.8, -18.9], [6.6, -19.4]], shell: [[4.05, 1.77, 5.88], [5.39, 5.72, 6.90], [4.38, 4.42, 7.20]], ident: [[1, 0.2], [0.3, 1]] };
    let G = presets.wb;
    const render = () => {
      view.innerHTML = `<h2>RGA & interaction analysis</h2>${tabs}<div class="card"><div class="row"><button class="sm" data-p="wb">Wood–Berry</button><button class="sm" data-p="shell">Shell fractionator</button><button class="sm" data-p="ident">Mild interaction</button><button class="sm" id="sz">${G.length === 2 ? '→ 3×3' : '→ 2×2'}</button></div>
      <h4>Steady-state gain matrix G (rows = CVs, cols = MVs)</h4><table style="width:auto">${G.map((r, i) => `<tr>${r.map((v, j) => `<td><input type="number" step="any" data-g="${i},${j}" value="${v}" style="width:84px"></td>`).join('')}</tr>`).join('')}</table></div><div class="card" id="rout"></div>${footer()}`;
      $$('[data-p]').forEach(b => b.onclick = () => { G = JSON.parse(JSON.stringify(presets[b.dataset.p])); render(); });
      $('#sz').onclick = () => { G = G.length === 2 ? [[1, 0.2, 0.1], [0.3, 1, 0.2], [0.1, 0.2, 1]] : [[1, 0.2], [0.3, 1]]; render(); };
      $$('[data-g]').forEach(e => e.oninput = () => { const [i, j] = e.dataset.g.split(',').map(Number); G[i][j] = num(e.value); calc(); }); calc();
    };
    const calc = () => {
      const det = SIM.det(G); if (Math.abs(det) < 1e-12) { $('#rout').innerHTML = '<p class="bad">Singular gain matrix — CVs cannot be controlled independently.</p>'; return; }
      const L = SIM.rga(G), NI = SIM.niederlinski(G), cn = SIM.condNumber2(G); const n = G.length;
      const perms = n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      const sc = perms.map(p => ({ p, ok: p.every((j, i) => L[i][j] > 0), s: p.reduce((a, j, i) => a + Math.abs(L[i][j] - 1), 0) })).sort((a, b) => (b.ok - a.ok) || a.s - b.s);
      const best = sc[0]; const col = v => v < 0 ? '#ef4444' : v > 0.67 && v < 1.5 ? '#22c55e' : v >= 1.5 && v < 4 ? '#f59e0b' : v >= 4 ? '#ef4444' : '#f59e0b';
      $('#rout').innerHTML = `<h4 style="margin-top:0">Relative gain array Λ</h4><table style="width:auto">${L.map((r, i) => `<tr>${r.map((v, j) => `<td class="mono" style="color:${col(v)};${best.p[i] === j ? 'outline:2px solid ' + col(v) + ';border-radius:6px' : ''}">${f2(v, 3)}</td>`).join('')}</tr>`).join('')}</table>
      <div class="grid g3" style="margin-top:10px"><div class="kpi"><div class="v">${best.p.map((j, i) => 'CV' + (i + 1) + '↔MV' + (j + 1)).join(' ')}</div><div class="l">recommended pairing</div></div><div class="kpi"><div class="v ${NI > 0 ? 'good' : 'bad'}">${f2(NI, 3)}</div><div class="l">Niederlinski index (diagonal) ${NI < 0 ? '— unstable with integral action' : ''}</div></div><div class="kpi"><div class="v ${cn < 10 ? 'good' : cn < 50 ? 'warn' : 'bad'}">${f2(cn, 1)}</div><div class="l">condition number γ(G)</div></div></div>
      <p class="small muted">Green: λ ≈ 1 (little interaction). Amber: strong interaction. Red: negative or very large values. Avoid those pairings. A high condition number means the MV directions are nearly collinear, so MPC models need very accurate gain ratios.</p>`;
    };
    render();
  }
  function tBen(tabs) {
    view.innerHTML = `<h2>Benefits estimator (same-limit rule)</h2>${tabs}<div class="card"><div class="ctl"><label class="f">CV name<input id="bn" value="C3 compressor power"></label><label class="f">Limit<input type="number" step="any" id="bl" value="100"></label><label class="f">Limit type<select id="bt"><option value="hi">High limit</option><option value="lo">Low limit</option></select></label><label class="f">Current mean<input type="number" step="any" id="bm" value="94"></label><label class="f">Current σ<input type="number" step="any" id="bs" value="2.5"></label><label class="f">σ reduction with APC (%)<input type="number" step="any" id="br" value="45"></label><label class="f">k (σ to limit)<input type="number" step="any" id="bk" value="2"></label><label class="f">Value per unit shift ($/h)<input type="number" step="any" id="bv" value="1800"></label><label class="f">On-stream (h/yr)<input type="number" step="any" id="bh" value="8200"></label><label class="f">Service factor (%)<input type="number" step="any" id="bsf" value="92"></label><label class="f">Project cost ($)<input type="number" step="any" id="bc" value="1500000"></label></div></div>
    <div class="grid g4" id="bout"></div><div class="card"><canvas id="bc1"></canvas></div><div class="card small muted">Method: the new mean sits k·σ<sub>new</sub> from the limit (same violation probability). The shift Δ = new mean − old mean is valued at $/h per unit and annualised with on-stream hours and the APC service factor. If the current mean is already further from the limit than k·σ, part of the benefit comes from the operator moving closer even without APC.</div>${footer()}`;
    const calc = () => { const L = num($('#bl').value), hi = $('#bt').value === 'hi', m = num($('#bm').value), s = num($('#bs').value, 1), r = num($('#br').value) / 100, k = num($('#bk').value, 2), v = num($('#bv').value), h = num($('#bh').value), sf = num($('#bsf').value) / 100, cost = num($('#bc').value);
      const s2 = s * (1 - r), m2 = hi ? L - k * s2 : L + k * s2; const dm = hi ? m2 - m : m - m2; const ann = Math.max(0, dm) * v * h * sf; const pay = ann > 0 ? cost / ann * 12 : Infinity;
      $('#bout').innerHTML = `<div class="kpi"><div class="v">${f2(s2, 2)}</div><div class="l">new σ</div></div><div class="kpi"><div class="v">${f2(m2, 2)}</div><div class="l">new target mean</div></div><div class="kpi"><div class="v">${f2(dm, 2)}</div><div class="l">shift toward limit</div></div><div class="kpi"><div class="v good">$${(ann / 1e6).toFixed(2)}M</div><div class="l">annual benefit</div></div><div class="kpi"><div class="v">${isFinite(pay) ? f2(pay, 1) + ' mo' : '—'}</div><div class="l">simple payback</div></div>`;
      redraw = () => { const lo = Math.min(m - 4 * s, m2 - 4 * s2, L - 1), hi2 = Math.max(m + 4 * s, m2 + 4 * s2, L + 1); const xs = Array.from({ length: 300 }, (_, i) => lo + (hi2 - lo) * i / 299); const pdf = (x, mu, sg) => Math.exp(-0.5 * ((x - mu) / sg) ** 2) / (sg * Math.sqrt(2 * Math.PI)); CH.line($('#bc1'), { series: [{ x: xs, y: xs.map(x => pdf(x, m, s)), color: '#ef4444', label: 'before APC' }, { x: xs, y: xs.map(x => pdf(x, m2, s2)), color: '#22c55e', label: 'with APC' }], vlines: [{ x: L, label: 'limit', color: '#f59e0b' }], title: $('#bn').value + ': operating distribution', height: 250, yMin: 0 }); }; redraw(); };
    $$('#bout ~ *, .card input, .card select').forEach(e => e.oninput = calc); calc();
  }
  function tUnits(tabs) {
    view.innerHTML = `<h2>Converters</h2>${tabs}<div class="grid g2"><div class="card"><h4 style="margin-top:0">Gain ↔ proportional band</h4><div class="ctl"><label class="f">Kc<input type="number" step="any" id="u1" value="1.25"></label><label class="f">PB %<input type="number" step="any" id="u2" value="80"></label></div></div>
    <div class="card"><h4 style="margin-top:0">Integral units</h4><div class="ctl"><label class="f">Ti (min/repeat)<input type="number" step="any" id="u3" value="2"></label><label class="f">repeats/min<input type="number" step="any" id="u4" value="0.5"></label><label class="f">Ti (s)<input type="number" step="any" id="u5" value="120"></label></div></div>
    <div class="card"><h4 style="margin-top:0">Series (interacting) → ideal (ISA)</h4><div class="ctl"><label class="f">Kc′<input type="number" step="any" id="s1" value="1"></label><label class="f">Ti′<input type="number" step="any" id="s2" value="10"></label><label class="f">Td′<input type="number" step="any" id="s3" value="2"></label></div><p class="mono small" id="sout"></p></div>
    <div class="card"><h4 style="margin-top:0">Engineering units → %/% gain</h4><div class="ctl"><label class="f">ΔPV (eng)<input type="number" step="any" id="e1" value="5"></label><label class="f">PV span (eng)<input type="number" step="any" id="e2" value="200"></label><label class="f">ΔOP (%)<input type="number" step="any" id="e3" value="10"></label></div><p class="mono small" id="eout"></p></div></div>${footer()}`;
    $('#u1').oninput = () => $('#u2').value = f2(100 / num($('#u1').value, 1), 3); $('#u2').oninput = () => $('#u1').value = f2(100 / num($('#u2').value, 1), 4);
    const ti = src => { let m = src === 3 ? num($('#u3').value, 1) : src === 4 ? 1 / num($('#u4').value, 1) : num($('#u5').value, 60) / 60; if (src !== 3) $('#u3').value = f2(m, 4); if (src !== 4) $('#u4').value = f2(1 / m, 4); if (src !== 5) $('#u5').value = f2(m * 60, 2); };
    $('#u3').oninput = () => ti(3); $('#u4').oninput = () => ti(4); $('#u5').oninput = () => ti(5);
    const ser = () => { const K = num($('#s1').value), I = num($('#s2').value, 1), D = num($('#s3').value); $('#sout').innerHTML = `Kc = ${f2(K * (1 + D / I), 4)} · Ti = ${f2(I + D, 3)} · Td = ${f2(I * D / (I + D), 3)}`; }; $$('#s1,#s2,#s3').forEach(e => e.oninput = ser); ser();
    const eng = () => { const k = (num($('#e1').value) / num($('#e2').value, 1) * 100) / num($('#e3').value, 1); $('#eout').textContent = `K = ${f2(k, 4)} %/%  (ΔPV% = ${f2(num($('#e1').value) / num($('#e2').value, 1) * 100, 3)})`; }; $$('#e1,#e2,#e3').forEach(e => e.oninput = eng); eng();
  }

  /* ---------- LIBRARY ---------- */
  let libF = { q: '', type: 'all', dom: 'all', only: '' };
  function vLibrary() {
    const types = ['all', ...new Set(RES.map(r => r.type))];
    const list = RES.filter(r => (libF.type === 'all' || r.type === libF.type) && (libF.dom === 'all' || r.doms.includes(libF.dom)) && (!libF.q || (r.title + r.by + r.note).toLowerCase().includes(libF.q.toLowerCase())) && (libF.only !== 'bm' || S.bookmarks[r.id]) && (libF.only !== 'unread' || !S.read[r.id]));
    const readN = Object.values(S.read).filter(Boolean).length;
    view.innerHTML = `<h2>Resource library</h2><div class="card"><div class="row"><input id="lq" placeholder="Search ${RES.length} resources…" value="${esc(libF.q)}" style="flex:1;min-width:180px"><select id="ld"><option value="all">All domains</option>${DOMAINS.map(d => `<option value="${d.id}" ${libF.dom === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select><select id="lo"><option value="">All</option><option value="bm" ${libF.only === 'bm' ? 'selected' : ''}>★ Bookmarked</option><option value="unread" ${libF.only === 'unread' ? 'selected' : ''}>Unread</option></select></div>
    <div class="tabs" style="margin:10px 0 0">${types.map(t => `<button class="sm ${libF.type === t ? 'on' : ''}" data-t="${t}">${t === 'all' ? 'All' : t[0].toUpperCase() + t.slice(1) + 's'} (${t === 'all' ? RES.length : RES.filter(r => r.type === t).length})</button>`).join('')}</div>
    <div class="prog" style="margin-top:10px"><i style="width:${readN / RES.length * 100}%"></i></div><div class="tiny muted" style="margin-top:4px">${readN}/${RES.length} marked read</div></div>
    <div class="card">${list.map(r => `<div class="lib-item"><div style="flex:1"><div><span class="type-badge">${r.type}</span> <a class="t" href="${r.url}" target="_blank" rel="noopener">${esc(r.title)}</a></div><div class="small muted">${esc(r.by)} — ${esc(r.note)}</div><div style="margin-top:3px">${r.doms.map(d => `<span class="dot" title="${esc(dom(d).name)}" style="background:${dom(d).color}"></span>`).join(' ')}</div></div><div class="acts"><button class="sm ${S.bookmarks[r.id] ? 'on' : ''}" data-bm="${r.id}" title="bookmark">★</button><button class="sm ${S.read[r.id] ? 'on' : ''}" data-rd="${r.id}" title="mark read">✓</button></div></div>`).join('') || '<p class="muted">No matches.</p>'}</div>
    <div class="card small muted">Links marked as searches (books, vendor pages, scholar) open a Google, Google Scholar or YouTube search so they keep working when publisher URLs change. Free resources include APMonitor, Control Guru, the Rawlings MPC book, Skogestad's papers, Feedback Systems, the Tennessee Eastman code and the Python libraries.</div>${footer()}`;
    $('#lq').oninput = e => { libF.q = e.target.value; const pos = e.target.selectionStart; vLibrary(); const i = $('#lq'); i.focus(); i.setSelectionRange(pos, pos); };
    $('#ld').onchange = e => { libF.dom = e.target.value; vLibrary(); }; $('#lo').onchange = e => { libF.only = e.target.value; vLibrary(); };
    $$('[data-t]').forEach(b => b.onclick = () => { libF.type = b.dataset.t; vLibrary(); });
    $$('[data-bm]').forEach(b => b.onclick = () => { S.bookmarks[b.dataset.bm] = !S.bookmarks[b.dataset.bm]; save(); b.classList.toggle('on'); });
    $$('[data-rd]').forEach(b => b.onclick = () => { S.read[b.dataset.rd] = !S.read[b.dataset.rd]; save(); b.classList.toggle('on'); });
  }

  /* ---------- PROGRESS ---------- */
  function vProgress() {
    const st = achState();
    const hrs = DOMAINS.map(d => { let m = 0; Object.entries(S.mins).forEach(([k, v]) => { const i = dayInfo(k); if (i && i.week.d === d.id) m += num(v); }); return m / 60; });
    view.innerHTML = `<h2>Progress & mastery</h2>
    <div class="grid g4"><div class="kpi"><div class="v">${f2(progressPct(), 0)}%</div><div class="l">program complete</div></div><div class="kpi"><div class="v">🔥 ${streak()}</div><div class="l">day streak</div></div><div class="kpi"><div class="v">${(totalMins() / 60).toFixed(1)} h</div><div class="l">logged</div></div><div class="kpi"><div class="v">${S.stats.loopRuns + S.stats.mpcSteps / 50 | 0}</div><div class="l">lab sessions (approx.)</div></div></div>
    <div class="grid g2" style="margin-top:12px"><div class="card"><h3 style="margin-top:0">Competency self-assessment</h3><canvas id="rad"></canvas><p class="tiny muted">Cyan is your current level and amber is your target. 1 = aware, 2 = can follow, 3 = can do alone, 4 = can lead, 5 = can teach and innovate.</p></div>
    <div class="card"><h3 style="margin-top:0">Rate yourself</h3>${DOMAINS.map(d => `<div class="row" style="margin-bottom:4px"><span class="dot" style="background:${d.color}"></span><span class="small" style="width:150px">${esc(d.short)}</span><input type="range" min="1" max="5" step="1" data-sk="${d.id}" value="${num(S.skills[d.id], 1)}" style="flex:1"><span class="mono small" style="width:20px">${num(S.skills[d.id], 1)}</span><select data-tg="${d.id}" title="target">${[3, 4, 5].map(v => `<option ${num(S.target[d.id], 5) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`).join('')}</div></div>
    <div class="card"><h3 style="margin-top:0">Hours by domain</h3><canvas id="hrs"></canvas></div>
    <div class="card"><h3 style="margin-top:0">Journal</h3><textarea id="jt" placeholder="Reflection, lesson learned, plant insight…"></textarea><div class="row" style="margin-top:6px"><button class="pri" id="ja">Add entry</button><span class="muted small">${S.journal.length} entries</span></div>${S.journal.slice().reverse().slice(0, 30).map((j, i) => `<div class="chk"><div style="flex:1"><div class="tiny muted">${fmtDate(j.d)}</div><div class="small" style="white-space:pre-wrap">${esc(j.t)}</div></div><button class="sm" data-jd="${S.journal.length - 1 - i}">✕</button></div>`).join('')}</div>
    <div class="card"><h3 style="margin-top:0">Achievements</h3><div class="grid g3">${ACH.map(a => `<div class="ach ${S.ach[a.id] ? '' : 'locked'}"><span class="e">${a.icon}</span><div><b>${esc(a.name)}</b><div class="tiny muted">${esc(a.desc)}${S.ach[a.id] ? ' · ' + S.ach[a.id] : ''}</div></div></div>`).join('')}</div></div>
    <div class="card"><h3 style="margin-top:0">Backup</h3><p class="small muted">Your data stays on this device. Export a backup to move it to another device.</p><div class="row"><button id="bx">⬇ Export JSON</button><label class="btn">⬆ Import<input type="file" id="bi" accept=".json" style="display:none"></label></div></div>${footer()}`;
    $$('[data-sk]').forEach(e => e.oninput = () => { S.skills[e.dataset.sk] = +e.value; e.nextElementSibling.textContent = e.value; save(); redraw(); });
    $$('[data-tg]').forEach(e => e.onchange = () => { S.target[e.dataset.tg] = +e.value; save(); redraw(); });
    $('#ja').onclick = () => { const t = $('#jt').value.trim(); if (!t) return; S.journal.push({ d: todayKey(), t }); save(); vProgress(); };
    $$('[data-jd]').forEach(b => b.onclick = () => { if (confirm('Delete this entry?')) { S.journal.splice(+b.dataset.jd, 1); save(); vProgress(); } });
    $('#bx').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = 'apc-mastery-backup-' + todayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove(); };
    $('#bi').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); S = Object.assign(defaults(), o); save(); toast('Backup restored'); vProgress(); } catch (x) { toast('Invalid backup file'); } }); };
    redraw = () => { CH.radar($('#rad'), DOMAINS.map(d => d.short), DOMAINS.map(d => num(S.skills[d.id], 1)), { height: 320, target: DOMAINS.map(d => num(S.target[d.id], 5)), colors: DOMAINS.map(d => d.color) }); CH.bars($('#hrs'), DOMAINS.map(d => d.short), hrs, DOMAINS.map(d => d.color), { height: 300, fmt: v => v.toFixed(1) + ' h' }); }; redraw();
  }

  /* ---------- SETTINGS ---------- */
  function vSettings() {
    view.innerHTML = `<h2>Settings</h2><div class="card"><div class="ctl"><label class="f">Your name<input id="sn" value="${esc(S.settings.name)}"></label><label class="f">Program start date<input type="date" id="ss" value="${S.settings.start}"></label><label class="f">Minutes per day<input type="number" id="sm" value="${S.settings.minutes}"></label><label class="f">Study time (for .ics)<input type="time" id="stm" value="${S.settings.time}"></label><label class="f">Theme<select id="sth"><option value="dark" ${S.settings.theme === 'dark' ? 'selected' : ''}>Control room (dark)</option><option value="light" ${S.settings.theme === 'light' ? 'selected' : ''}>Light</option></select></label></div>
    <p class="small muted">To pause the plan, move the start date forward by the number of days you missed. Completed days keep their calendar dates.</p><div class="row"><button class="pri" id="ssave">Save</button></div></div>
    <div class="card"><h3 style="margin-top:0">Install as an app</h3><ul class="small"><li><b>iPhone/iPad (Safari)</b>: Share → Add to Home Screen.</li><li><b>Android (Chrome)</b>: ⋮ menu → Install app.</li><li><b>Desktop (Chrome/Edge)</b>: the install icon in the address bar.</li></ul><p class="small muted">After the first load, the app works offline: simulators, calendar, articles and flashcards.</p></div>
    <div class="card"><h3 style="margin-top:0">Reset</h3><button id="srst" class="sm">Erase all progress</button></div>
    <div class="card small muted"><b>About.</b> APC Mastery is a self-study companion for advanced process control engineers. The simulators use textbook benchmark models: Wood &amp; Berry (1973) and the Shell heavy-oil fractionator (Prett &amp; Morari, 1987). Their dynamics are simplified, so treat them as training aids, not design tools. Version 1.0.</div>${footer()}`;
    $('#ssave').onclick = () => { Object.assign(S.settings, { name: $('#sn').value || 'Engineer', start: $('#ss').value || S.settings.start, minutes: num($('#sm').value, 45), time: $('#stm').value || '06:00', theme: $('#sth').value }); applyTheme(); save(); toast('Settings saved'); };
    $('#srst').onclick = () => { if (confirm('Erase all progress, notes and settings?')) { S = defaults(); save(); applyTheme(); toast('Reset complete'); route(); } };
  }

  function footer() { return `<footer class="foot">APC Mastery · <b>Parden Web Apps</b><br><a href="mailto:jdparden@gmail.com">✉️ jdparden@gmail.com</a> · <a href="https://venmo.com/u/James-Parden" target="_blank" rel="noopener">💙 Donate via Venmo @James-Parden</a></footer>`; }

  /* ---------- boot ---------- */
  $('#gear').onclick = () => location.hash = '#/settings';
  $('#prog').onclick = () => location.hash = '#/progress';
  route(); checkAch();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) { try { navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { } }
})();
