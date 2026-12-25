/* Achievements: which are earned, unlocking new ones, and the toast message */
/* ---------- achievements ---------- */
function achState() {
  const st = S.stats,
    ph = p => {
      for (let n = p.weeks[0]; n <= p.weeks[1]; n++) if (!weekComplete(n)) return false;
      return true;
    };
  return {
    first_day: totalDone() >= 1,
    streak7: streak() >= 7,
    streak30: streak() >= 30,
    days50: totalDone() >= 50,
    days150: totalDone() >= 150,
    phase1: ph(PHASES[0]),
    phase2: ph(PHASES[1]),
    phase3: ph(PHASES[2]),
    phase4: ph(PHASES[3]),
    loop10: st.loopRuns >= 10,
    robust: !!st.robust,
    arc_all: ['cascade', 'ff', 'smith', 'override', 'ratio', 'split'].every(k => st.arc[k]),
    sysid90: st.bestFit >= 90,
    mpc_run: st.mpcSteps >= 200,
    lp_opt: st.lp >= 1,
    cards50: S.cardReviews >= 50,
    journal10: S.journal.length >= 10,
    library10: Object.values(S.read).filter(Boolean).length >= 10,
  };
}
let achBusy = false;
function checkAch() {
  if (achBusy) return;
  achBusy = true;
  const st = achState();
  const neu = ACH.filter(a => st[a.id] && !S.ach[a.id]);
  if (neu.length) {
    neu.forEach(a => (S.ach[a.id] = keyOf(new Date())));
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
    toast(neu.map(a => a.icon + ' Achievement: ' + a.name).join('<br>'));
  }
  achBusy = false;
}
function toast(html) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = html;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}
