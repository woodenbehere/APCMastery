/* The study calendar: month grid, day details, checklist, notes and minutes */
/* ---------- PLAN / CALENDAR ---------- */
let calMonth = null;
function vPlan(p, keepMonth) {
  const sel = p[0] && /^\d{4}-\d{2}-\d{2}$/.test(p[0]) ? p[0] : todayKey();
  if (!calMonth || !keepMonth) {
    const d = parseKey(sel);
    calMonth = new Date(d.getFullYear(), d.getMonth(), 1);
  }
  const first = new Date(calMonth),
    startDow = (first.getDay() + 6) % 7;
  const gridStart = addDays(first, -startDow);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = addDays(gridStart, i);
    const k = keyOf(d);
    const inf = dayInfo(k);
    cells.push(
      `<div class="d ${d.getMonth() !== calMonth.getMonth() ? 'out' : ''} ${k === todayKey() ? 'today' : ''} ${k === sel ? 'sel' : ''} ${S.done[k] ? 'done' : ''}" data-k="${k}"><div class="n">${d.getDate()}</div>${inf ? `<span class="ic">${inf.type.icon}</span><div class="wk">W${inf.week.n} ${esc(inf.type.name)}</div><div class="bar" style="background:${dom(inf.week.d).color}"></div>` : ''}</div>`
    );
  }
  const inf = dayInfo(sel);
  let detail = `<div class="card"><h3 style="margin-top:0">${fmtDate(sel)}</h3><p class="muted">Outside the 52-week program window. Program starts ${fmtDate(S.settings.start)}.</p></div>`;
  if (inf) {
    const w = inf.week,
      d = dom(w.d),
      ts = tasks(inf);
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
  $$('.cal .d').forEach(
    c =>
      (c.onclick = () => {
        location.hash = '#/plan/' + c.dataset.k;
      })
  );
  $('#pm').onclick = () => {
    calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1);
    vPlanKeep(sel);
  };
  $('#nm').onclick = () => {
    calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1);
    vPlanKeep(sel);
  };
  $('#tm').onclick = () => {
    calMonth = null;
    location.hash = '#/plan/' + todayKey();
  };
  $('#ics').onclick = exportICS;
  if (inf) {
    $$('[data-ck]').forEach(
      c =>
        (c.onchange = () => {
          S.checks[sel] = S.checks[sel] || {};
          S.checks[sel][c.dataset.ck] = c.checked;
          if (tasks(inf).every((_, i) => S.checks[sel][i])) {
            S.done[sel] = true;
            if (!S.mins[sel]) S.mins[sel] = S.settings.minutes;
          }
          save();
          vPlanKeep(sel);
        })
    );
    $('#dd').onclick = () => {
      S.done[sel] = !S.done[sel];
      if (S.done[sel] && !S.mins[sel]) S.mins[sel] = S.settings.minutes;
      save();
      vPlanKeep(sel);
    };
    $('#notes').oninput = e => {
      S.notes[sel] = e.target.value;
      save();
    };
    $('#mins').onchange = e => {
      S.mins[sel] = num(e.target.value);
      save();
    };
  }
}
function vPlanKeep(sel) {
  if (location.hash !== '#/plan/' + sel) history.replaceState(null, '', '#/plan/' + sel);
  vPlan([sel], true);
}
