/* The resource library screen: search, filters, bookmarks and read marks */
/* ---------- LIBRARY ---------- */
let libF = { q: '', type: 'all', dom: 'all', only: '' };
function vLibrary() {
  const types = ['all', ...new Set(RES.map(r => r.type))];
  const list = RES.filter(
    r =>
      (libF.type === 'all' || r.type === libF.type) &&
      (libF.dom === 'all' || r.doms.includes(libF.dom)) &&
      (!libF.q || (r.title + r.by + r.note).toLowerCase().includes(libF.q.toLowerCase())) &&
      (libF.only !== 'bm' || S.bookmarks[r.id]) &&
      (libF.only !== 'unread' || !S.read[r.id])
  );
  const readN = Object.values(S.read).filter(Boolean).length;
  view.innerHTML = `<h2>Resource library</h2><div class="card"><div class="row"><input id="lq" placeholder="Search ${RES.length} resources…" value="${esc(libF.q)}" style="flex:1;min-width:180px"><select id="ld"><option value="all">All domains</option>${DOMAINS.map(d => `<option value="${d.id}" ${libF.dom === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select><select id="lo"><option value="">All</option><option value="bm" ${libF.only === 'bm' ? 'selected' : ''}>★ Bookmarked</option><option value="unread" ${libF.only === 'unread' ? 'selected' : ''}>Unread</option></select></div>
    <div class="tabs" style="margin:10px 0 0">${types.map(t => `<button class="sm ${libF.type === t ? 'on' : ''}" data-t="${t}">${t === 'all' ? 'All' : t[0].toUpperCase() + t.slice(1) + 's'} (${t === 'all' ? RES.length : RES.filter(r => r.type === t).length})</button>`).join('')}</div>
    <div class="prog" style="margin-top:10px"><i style="width:${(readN / RES.length) * 100}%"></i></div><div class="tiny muted" style="margin-top:4px">${readN}/${RES.length} marked read</div></div>
    <div class="card">${list.map(r => `<div class="lib-item"><div style="flex:1"><div><span class="type-badge">${r.type}</span> <a class="t" href="${r.url}" target="_blank" rel="noopener">${esc(r.title)}</a></div><div class="small muted">${esc(r.by)} — ${esc(r.note)}</div><div style="margin-top:3px">${r.doms.map(d => `<span class="dot" title="${esc(dom(d).name)}" style="background:${dom(d).color}"></span>`).join(' ')}</div></div><div class="acts"><button class="sm ${S.bookmarks[r.id] ? 'on' : ''}" data-bm="${r.id}" title="bookmark">★</button><button class="sm ${S.read[r.id] ? 'on' : ''}" data-rd="${r.id}" title="mark read">✓</button></div></div>`).join('') || '<p class="muted">No matches.</p>'}</div>
    <div class="card small muted">Links marked as searches (books, vendor pages, scholar) open a Google, Google Scholar or YouTube search so they keep working when publisher URLs change. Free resources include APMonitor, Control Guru, the Rawlings MPC book, Skogestad's papers, Feedback Systems, the Tennessee Eastman code and the Python libraries.</div>${footer()}`;
  $('#lq').oninput = e => {
    libF.q = e.target.value;
    const pos = e.target.selectionStart;
    vLibrary();
    const i = $('#lq');
    i.focus();
    i.setSelectionRange(pos, pos);
  };
  $('#ld').onchange = e => {
    libF.dom = e.target.value;
    vLibrary();
  };
  $('#lo').onchange = e => {
    libF.only = e.target.value;
    vLibrary();
  };
  $$('[data-t]').forEach(
    b =>
      (b.onclick = () => {
        libF.type = b.dataset.t;
        vLibrary();
      })
  );
  $$('[data-bm]').forEach(
    b =>
      (b.onclick = () => {
        S.bookmarks[b.dataset.bm] = !S.bookmarks[b.dataset.bm];
        save();
        b.classList.toggle('on');
      })
  );
  $$('[data-rd]').forEach(
    b =>
      (b.onclick = () => {
        S.read[b.dataset.rd] = !S.read[b.dataset.rd];
        save();
        b.classList.toggle('on');
      })
  );
}
