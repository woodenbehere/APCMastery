/* The week plan: objectives, topic, resources, lab, plant task, deliverable and the seven days */
/* ---------- WEEK ---------- */
function vWeek(p) {
  const n = Math.max(1, Math.min(52, parseInt(p[0]) || 1)),
    w = WEEKS[n - 1],
    d = dom(w.d),
    ph = PHASES.find(x => n >= x.weeks[0] && n <= x.weeks[1]);
  view.innerHTML = `<div class="row"><a class="btn sm" href="#/week/${Math.max(1, n - 1)}">‹ W${Math.max(1, n - 1)}</a><span style="flex:1"></span><a class="btn sm" href="#/week/${Math.min(52, n + 1)}">W${Math.min(52, n + 1)} ›</a></div>
    <div class="card hl" style="margin-top:10px"><div class="row"><span class="pill" style="color:${ph.color};border-color:${ph.color}">Phase ${ph.n} · ${esc(ph.name)}</span><span class="pill" style="color:${d.color};border-color:${d.color}">${esc(d.name)}</span><span class="pill">starts ${fmtDate(weekStartKey(n))}</span></div>
    <h2 style="margin-top:10px">Week ${n}: ${esc(w.t)}</h2>
    <h3>Objectives</h3><ul>${w.o.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    <h3>Core topic</h3><p><a href="#/learn/topic/${w.a}">📘 ${esc(ARTS[w.a].title)}</a></p>
    <h3>Resources</h3><ul>${w.r
      .map(id => {
        const r = resById(id);
        return `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.title)}</a> <span class="muted small">— ${esc(r.by)}</span></li>`;
      })
      .join(
        ''
      )}<li><a href="${window.APCDATA.yt(w.kw)}" target="_blank" rel="noopener">YouTube: “${esc(w.kw)}”</a></li></ul>
    <h3>Lab</h3><p>${esc(w.lab.task)}</p><a class="btn" href="${labHref(w.lab.id)}">🧪 Open ${labName(w.lab.id)}</a>
    <h3>Apply to your plant</h3><p>${esc(w.apply)}</p><h3>Deliverable</h3><p>${esc(w.build)}</p>
    <div class="row" style="margin-top:12px"><button class="pri" id="wd">${weekComplete(n) ? '✓ Week complete' : 'Mark week complete'}</button><span class="muted small">${weekDaysDone(n)}/7 days done</span></div></div>
    <div class="card"><h3 style="margin-top:0">Day by day</h3>${[0, 1, 2, 3, 4, 5, 6]
      .map(i => {
        const k = keyOf(addDays(parseKey(weekStartKey(n)), i));
        const di = dayInfo(k);
        return `<div class="chk"><span style="font-size:18px">${di.type.icon}</span><div style="flex:1"><a href="#/plan/${k}"><b>${di.type.name}</b></a> <span class="muted small">${fmtDate(k)}</span><div class="small muted">${esc(tasks(di)[0].text)}</div></div>${S.done[k] ? '<span class="good">✓</span>' : ''}</div>`;
      })
      .join('')}</div>${footer()}`;
  $('#wd').onclick = () => {
    S.weekDone[n] = !weekComplete(n);
    save();
    vWeek([n]);
  };
}
