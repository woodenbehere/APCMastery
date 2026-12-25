/* Progress: skills radar, hours by domain, journal, achievements and backup */
/* ---------- PROGRESS ---------- */
function vProgress() {
  const hrs = DOMAINS.map(d => {
    let m = 0;
    Object.entries(S.mins).forEach(([k, v]) => {
      const i = dayInfo(k);
      if (i && i.week.d === d.id) m += num(v);
    });
    return m / 60;
  });
  view.innerHTML = `<h2>Progress & mastery</h2>
    <div class="grid g4"><div class="kpi"><div class="v">${f2(progressPct(), 0)}%</div><div class="l">program complete</div></div><div class="kpi"><div class="v">🔥 ${streak()}</div><div class="l">day streak</div></div><div class="kpi"><div class="v">${(totalMins() / 60).toFixed(1)} h</div><div class="l">logged</div></div><div class="kpi"><div class="v">${(S.stats.loopRuns + S.stats.mpcSteps / 50) | 0}</div><div class="l">lab sessions (approx.)</div></div></div>
    <div class="grid g2" style="margin-top:12px"><div class="card"><h3 style="margin-top:0">Competency self-assessment</h3><canvas id="rad"></canvas><p class="tiny muted">Cyan is your current level and amber is your target. 1 = aware, 2 = can follow, 3 = can do alone, 4 = can lead, 5 = can teach and innovate.</p></div>
    <div class="card"><h3 style="margin-top:0">Rate yourself</h3>${DOMAINS.map(d => `<div class="row" style="margin-bottom:4px"><span class="dot" style="background:${d.color}"></span><span class="small" style="width:150px">${esc(d.short)}</span><input type="range" min="1" max="5" step="1" data-sk="${d.id}" value="${num(S.skills[d.id], 1)}" style="flex:1"><span class="mono small" style="width:20px">${num(S.skills[d.id], 1)}</span><select data-tg="${d.id}" title="target">${[3, 4, 5].map(v => `<option ${num(S.target[d.id], 5) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`).join('')}</div></div>
    <div class="card"><h3 style="margin-top:0">Hours by domain</h3><canvas id="hrs"></canvas></div>
    <div class="card"><h3 style="margin-top:0">Journal</h3><textarea id="jt" placeholder="Reflection, lesson learned, plant insight…"></textarea><div class="row" style="margin-top:6px"><button class="pri" id="ja">Add entry</button><span class="muted small">${S.journal.length} entries</span></div>${S.journal
      .slice()
      .reverse()
      .slice(0, 30)
      .map(
        (j, i) =>
          `<div class="chk"><div style="flex:1"><div class="tiny muted">${fmtDate(j.d)}</div><div class="small" style="white-space:pre-wrap">${esc(j.t)}</div></div><button class="sm" data-jd="${S.journal.length - 1 - i}">✕</button></div>`
      )
      .join('')}</div>
    <div class="card"><h3 style="margin-top:0">Achievements</h3><div class="grid g3">${ACH.map(a => `<div class="ach ${S.ach[a.id] ? '' : 'locked'}"><span class="e">${a.icon}</span><div><b>${esc(a.name)}</b><div class="tiny muted">${esc(a.desc)}${S.ach[a.id] ? ' · ' + S.ach[a.id] : ''}</div></div></div>`).join('')}</div></div>
    <div class="card"><h3 style="margin-top:0">Backup</h3><p class="small muted">Your data stays on this device. Export a backup to move it to another device.</p><div class="row"><button id="bx">⬇ Export JSON</button><label class="btn">⬆ Import<input type="file" id="bi" accept=".json" style="display:none"></label></div></div>${footer()}`;
  $$('[data-sk]').forEach(
    e =>
      (e.oninput = () => {
        S.skills[e.dataset.sk] = +e.value;
        e.nextElementSibling.textContent = e.value;
        save();
        redraw();
      })
  );
  $$('[data-tg]').forEach(
    e =>
      (e.onchange = () => {
        S.target[e.dataset.tg] = +e.value;
        save();
        redraw();
      })
  );
  $('#ja').onclick = () => {
    const t = $('#jt').value.trim();
    if (!t) return;
    S.journal.push({ d: todayKey(), t });
    save();
    vProgress();
  };
  $$('[data-jd]').forEach(
    b =>
      (b.onclick = () => {
        if (confirm('Delete this entry?')) {
          S.journal.splice(+b.dataset.jd, 1);
          save();
          vProgress();
        }
      })
  );
  $('#bx').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
    a.download = 'apc-mastery-backup-' + todayKey() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  $('#bi').onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    f.text().then(t => {
      try {
        const o = JSON.parse(t);
        if (!o || typeof o !== 'object' || !o.settings) throw new Error('not a backup');
        const days = Object.keys(o.done || {}).length;
        if (
          !confirm(
            `Replace ALL current progress with this backup (${days} study days, ${(o.journal || []).length} journal entries)? This can't be undone.`
          )
        ) {
          e.target.value = '';
          return;
        }
        S = Object.assign(defaults(), o);
        migrate();
        save();
        toast('Backup restored');
        vProgress();
      } catch (x) {
        toast('Invalid backup file');
      }
    });
  };
  redraw = () => {
    CH.radar(
      $('#rad'),
      DOMAINS.map(d => d.short),
      DOMAINS.map(d => num(S.skills[d.id], 1)),
      { height: 320, target: DOMAINS.map(d => num(S.target[d.id], 5)), colors: DOMAINS.map(d => d.color) }
    );
    CH.bars(
      $('#hrs'),
      DOMAINS.map(d => d.short),
      hrs,
      DOMAINS.map(d => d.color),
      { height: 300, fmt: v => v.toFixed(1) + ' h' }
    );
  };
  redraw();
}
