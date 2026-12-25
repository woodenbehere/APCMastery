/* Learn: the curriculum roadmap, the topic list and a topic guide */
/* ---------- LEARN ---------- */
function vLearn(p) {
  const sub = p[0] || 'roadmap';
  const tabs = `<div class="tabs">${[
    ['roadmap', '🗺️ Roadmap'],
    ['topics', '📘 Topics'],
    ['cards', '🃏 Flashcards'],
  ]
    .map(
      ([k, l]) =>
        `<a class="btn sm ${sub === k || (sub === 'topic' && k === 'topics') ? 'on' : ''}" href="#/learn/${k}">${l}</a>`
    )
    .join('')}</div>`;
  if (sub === 'topic') return vTopic(p[1], tabs);
  if (sub === 'topics') return vTopics(tabs);
  if (sub === 'cards') return vCards(p[1], tabs);
  const cw = curWeek();
  view.innerHTML = `<h2>Curriculum</h2>${tabs}
    ${PHASES.map(ph => {
      let c = 0;
      for (let n = ph.weeks[0]; n <= ph.weeks[1]; n++) if (weekComplete(n)) c++;
      const tot = ph.weeks[1] - ph.weeks[0] + 1;
      return `<div class="card"><div class="row"><h3 style="margin:0;color:${ph.color}">Phase ${ph.n}: ${esc(ph.name)}</h3><span class="sp" style="flex:1"></span><span class="small muted">${c}/${tot} weeks</span></div><p class="small muted">${esc(ph.goal)}</p><div class="prog"><i style="width:${(c / tot) * 100}%"></i></div>
      ${WEEKS.filter(w => w.n >= ph.weeks[0] && w.n <= ph.weeks[1])
        .map(w => {
          const d = dom(w.d);
          return `<details ${w.n === cw ? 'open' : ''}><summary><span class="dot" style="background:${d.color}"></span> W${w.n} · ${esc(w.t)} ${weekComplete(w.n) ? '<span class="good">✓</span>' : ''} ${w.n === cw ? '<span class="pill">current</span>' : ''}</summary><div class="small" style="margin-top:6px"><div class="muted">${esc(d.name)} · starts ${fmtDate(weekStartKey(w.n))}</div><ul>${w.o.map(o => `<li>${esc(o)}</li>`).join('')}</ul><div class="row"><a class="btn sm" href="#/week/${w.n}">Week plan</a><a class="btn sm" href="#/learn/topic/${w.a}">📘 Topic</a><a class="btn sm" href="${labHref(w.lab.id)}">🧪 Lab</a></div></div></details>`;
        })
        .join('')}</div>`;
    }).join('')}
    <div class="card"><h3 style="margin-top:0">Domain map</h3><canvas id="gantt"></canvas></div>${footer()}`;
  redraw = () => {
    const done = {};
    for (let n = 1; n <= 52; n++) done[n] = weekComplete(n);
    CH.gantt($('#gantt'), WEEKS, PHASES, DOMAINS, cw, done, { height: 260 });
  };
  redraw();
}
function vTopics(tabs) {
  view.innerHTML = `<h2>Knowledge base</h2>${tabs}<p class="muted small">${Object.keys(ARTS).length} topic guides with diagrams and equations, organised by domain.</p>
    ${DOMAINS.map(d => {
      const as = Object.values(ARTS).filter(a => a.dom === d.id);
      if (!as.length) return '';
      return `<div class="card"><h3 style="margin-top:0;color:${d.color}">${esc(d.name)}</h3>${as
        .map(
          a =>
            `<div class="chk"><a href="#/learn/topic/${a.id}">${esc(a.title)}</a><span class="sp" style="flex:1"></span><span class="tiny muted">W${WEEKS.filter(
              w => w.a === a.id
            )
              .map(w => w.n)
              .join(', ')}</span></div>`
        )
        .join('')}</div>`;
    }).join('')}${footer()}`;
}
function vTopic(id, tabs) {
  const a = ARTS[id];
  if (!a) {
    location.hash = '#/learn/topics';
    return;
  }
  const d = dom(a.dom);
  const wks = WEEKS.filter(w => w.a === id);
  const rs = RES.filter(r => r.doms.includes(a.dom)).slice(0, 8);
  view.innerHTML = `${tabs}<div class="card article"><span class="pill" style="color:${d.color};border-color:${d.color}">${esc(d.name)}</span><h2 style="margin-top:10px">${esc(a.title)}</h2>${a.body}
    ${wks.length ? `<h3>In the curriculum</h3><div class="row">${wks.map(w => `<a class="btn sm" href="#/week/${w.n}">W${w.n}: ${esc(w.t)}</a>`).join('')}</div>` : ''}
    <h3>Go deeper</h3><ul>${rs.map(r => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.title)}</a> <span class="muted small">— ${esc(r.by)}</span></li>`).join('')}</ul></div>${footer()}`;
}
