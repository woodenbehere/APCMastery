/* Flashcards with spaced repetition (Leitner boxes) */
function vCards(filter, tabs) {
  const now = Date.now();
  const IV = [0, 1, 3, 7, 14, 30, 60];
  const pool = CARDS.filter(c => !filter || filter === 'all' || c.d === filter);
  const due = pool.filter(c => {
    const s = S.cards[c.id];
    return !s || s.due <= now;
  });
  const card = due[Math.floor(Math.random() * due.length)] || pool[Math.floor(Math.random() * pool.length)];
  const learned = pool.filter(c => S.cards[c.id] && S.cards[c.id].box >= 3).length;
  view.innerHTML = `<h2>Flashcards</h2>${tabs}<div class="row"><select id="cf"><option value="all">All domains (${CARDS.length})</option>${DOMAINS.map(d => `<option value="${d.id}" ${filter === d.id ? 'selected' : ''}>${esc(d.name)} (${CARDS.filter(c => c.d === d.id).length})</option>`).join('')}</select><span class="muted small">${due.length} due · ${learned}/${pool.length} learned · ${S.cardReviews} reviews</span></div>
    <div class="card" style="margin-top:12px">${
      card
        ? `<div class="flash" id="fl"><div><div class="tiny muted" style="margin-bottom:8px">${esc(dom(card.d).name)} · tap to flip</div><div id="fq">${esc(card.q)}</div></div></div>
    <div class="row" style="margin-top:12px;justify-content:center"><button id="again">↺ Again</button><button id="hard">Hard</button><button class="pri" id="good">✓ Got it</button></div><p class="tiny muted" style="text-align:center">Spaced repetition: correct answers come back after 1, 3, 7, 14, 30, then 60 days.</p>`
        : '<p>No cards.</p>'
    }</div>
    <div class="card"><h3 style="margin-top:0">Leitner boxes</h3><canvas id="boxes"></canvas></div>${footer()}`;
  $('#cf').onchange = e => (location.hash = '#/learn/cards/' + e.target.value);
  if (card) {
    let flipped = false;
    $('#fl').onclick = () => {
      flipped = !flipped;
      $('#fq').textContent = flipped ? card.a : card.q;
      $('#fl').classList.toggle('back', flipped);
    };
    const grade = g => {
      const s = S.cards[card.id] || { box: 0 };
      s.box = g === 'good' ? Math.min(6, s.box + 1) : g === 'hard' ? Math.max(1, s.box) : 0;
      s.due = now + IV[s.box] * 864e5;
      S.cards[card.id] = s;
      S.cardReviews++;
      save();
      vCards(filter, tabs);
    };
    $('#again').onclick = () => grade('again');
    $('#hard').onclick = () => grade('hard');
    $('#good').onclick = () => grade('good');
  }
  redraw = () => {
    const b = [0, 0, 0, 0, 0, 0, 0];
    pool.forEach(c => b[S.cards[c.id] ? S.cards[c.id].box : 0]++);
    CH.bars(
      $('#boxes'),
      ['New/again', 'Box 1 (1d)', 'Box 2 (3d)', 'Box 3 (7d)', 'Box 4 (14d)', 'Box 5 (30d)', 'Box 6 (60d)'],
      b,
      ['#64748b', '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#22d3ee'],
      { height: 200, fmt: v => v.toFixed(0) }
    );
  };
  redraw();
}
