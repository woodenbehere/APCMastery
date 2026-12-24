/* The Home screen: greeting, today's tasks, this week, radar, tip, quick launch and roadmap */
/* ---------- HOME ---------- */
function vHome() {
  const tk = todayKey(),
    inf = dayInfo(tk),
    st = streak(),
    cw = curWeek();
  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  let today = '';
  if (inf) {
    const w = inf.week,
      d = dom(w.d);
    today = `<div class="card hl"><div class="row"><span class="pill" style="border-color:${inf.phase.color};color:${inf.phase.color}">Phase ${inf.phase.n} · ${esc(inf.phase.name)}</span><span class="pill" style="border-color:${d.color};color:${d.color}">${esc(d.name)}</span><span class="pill">Week ${w.n} · Day ${(inf.idx % 7) + 1}</span></div>
      <h2 style="margin-top:10px">${inf.type.icon} ${inf.type.name}: ${esc(w.t)}</h2><p class="muted small">${esc(inf.type.desc)}</p>
      ${tasks(inf)
        .map(
          (t, i) =>
            `<label class="chk"><input type="checkbox" data-ck="${i}" ${S.checks[tk] && S.checks[tk][i] ? 'checked' : ''}><span>${esc(t.text)} ${t.href ? `<a href="${t.href}">open →</a>` : ''}${t.url ? `<a href="${t.url}" target="_blank" rel="noopener">link ↗</a>` : ''}</span></label>`
        )
        .join('')}
      <div class="row" style="margin-top:12px"><button class="pri" id="markDone">${S.done[tk] ? '✓ Day complete' : 'Mark today complete'}</button><a class="btn" href="#/plan/${tk}">Notes & details</a><a class="btn" href="${labHref(w.lab.id)}">🧪 ${labName(w.lab.id)}</a></div></div>`;
  } else {
    const before = daysBetween(parseKey(S.settings.start), new Date()) < 0;
    today = `<div class="card hl"><h2>${before ? 'Your program starts ' + fmtDate(S.settings.start) : '🏆 Program complete'}</h2><p class="muted">${before ? 'Get a head start: explore the labs, browse the library, and rate your current skills on the Progress page.' : 'You finished the 52-week curriculum. Re-run capstones, teach, and set a new start date for year 2 in Settings.'}</p><div class="row"><a class="btn pri" href="#/lab">Explore the labs</a><a class="btn" href="#/progress">Rate my skills</a><a class="btn" href="#/settings">Change start date</a></div></div>`;
  }
  const strip =
    cw >= 1 && cw <= 52
      ? `<div class="card"><div class="row"><h3 style="margin:0">This week — W${cw}: ${esc(WEEKS[cw - 1].t)}</h3><span class="sp"></span><a href="#/week/${cw}" class="small">week plan →</a></div><div class="week-strip" style="margin-top:10px">${[
          0, 1, 2, 3, 4, 5, 6,
        ]
          .map(i => {
            const k = keyOf(addDays(parseKey(weekStartKey(cw)), i));
            const di = dayInfo(k);
            return `<a class="wd ${k === tk ? 'today' : ''} ${S.done[k] ? 'done' : ''}" href="#/plan/${k}" style="text-decoration:none;color:inherit"><div class="tiny muted">${parseKey(k).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</div><div style="font-size:18px">${di.type.icon}</div><div>${di.type.name}</div>${S.done[k] ? '<div class="good tiny">✓ done</div>' : ''}</a>`;
          })
          .join('')}</div></div>`
      : '';
  view.innerHTML = `
    <div class="card hero"><div class="row"><div style="flex:1;min-width:220px"><div class="muted small">${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div><h2 style="margin:2px 0 4px">${greet}, ${esc(S.settings.name)}.</h2><div class="muted small">52 weeks · 12 domains · 6 simulators · ${RES.length} curated resources</div></div>${CH.ring(progressPct(), 96)}</div>
    <div class="grid g4" style="margin-top:12px"><div class="kpi"><div class="v">🔥 ${st}</div><div class="l">day streak</div></div><div class="kpi"><div class="v">${totalDone()}</div><div class="l">study days done</div></div><div class="kpi"><div class="v">${(totalMins() / 60).toFixed(1)}</div><div class="l">hours logged</div></div><div class="kpi"><div class="v">${Object.keys(S.ach).length}/${ACH.length}</div><div class="l">achievements</div></div></div></div>
    ${today}${strip}
    <div class="grid g2"><div class="card"><div class="row"><h3 style="margin:0">Competency radar</h3><span class="sp"></span><a class="small" href="#/progress">rate →</a></div><canvas id="radar"></canvas></div>
    <div class="card"><h3 style="margin-top:0">💡 Tip of the day</h3><p>${esc(TIPS[(new Date().getDate() + new Date().getMonth()) % TIPS.length])}</p><h3>Quick launch</h3><div class="grid g2"><a class="btn" href="#/lab/loop/temp">🎛️ Loop Tuning</a><a class="btn" href="#/lab/arc/cascade">🧩 ARC Studio</a><a class="btn" href="#/lab/sysid">🔬 System ID</a><a class="btn" href="#/lab/mpc/woodberry">🧠 MPC Studio</a><a class="btn" href="#/lab/lp">📐 LP Optimizer</a><a class="btn" href="#/learn/cards">🃏 Flashcards</a></div></div></div>
    <div class="card"><div class="row"><h3 style="margin:0">52-week roadmap</h3><span class="sp"></span><a class="small" href="#/learn">curriculum →</a></div><canvas id="gantt"></canvas><p class="tiny muted">Each block is a week, placed in its domain row. Solid blocks are completed weeks. Tap the Learn tab to open any week.</p></div>
    ${footer()}`;
  $$('[data-ck]').forEach(
    c =>
      (c.onchange = () => {
        S.checks[tk] = S.checks[tk] || {};
        S.checks[tk][c.dataset.ck] = c.checked;
        const all = tasks(inf).every((_, i) => S.checks[tk][i]);
        if (all && !S.done[tk]) {
          S.done[tk] = true;
          if (!S.mins[tk]) S.mins[tk] = S.settings.minutes;
          toast('✓ Day complete — nice work!');
        }
        save();
        vHome();
      })
  );
  const md = $('#markDone');
  if (md)
    md.onclick = () => {
      S.done[tk] = !S.done[tk];
      if (S.done[tk] && !S.mins[tk]) S.mins[tk] = S.settings.minutes;
      save();
      vHome();
    };
  redraw = () => {
    CH.radar(
      $('#radar'),
      DOMAINS.map(d => d.short),
      DOMAINS.map(d => num(S.skills[d.id], 1)),
      { height: 300, target: DOMAINS.map(d => num(S.target[d.id], 5)), colors: DOMAINS.map(d => d.color) }
    );
    const done = {};
    for (let n = 1; n <= 52; n++) done[n] = weekComplete(n);
    CH.gantt($('#gantt'), WEEKS, PHASES, DOMAINS, cw, done, { height: 260 });
  };
  redraw();
}
