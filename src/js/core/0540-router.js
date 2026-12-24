/* The router: hash routes (#/plan, #/lab/mpc/…) pick which screen to draw */
/* ---------- router ---------- */
const view = $('#view');
let cleanup = null,
  redraw = null;
window.addEventListener('resize', () => {
  clearTimeout(window._rz);
  window._rz = setTimeout(() => redraw && redraw(), 150);
});
function route() {
  if (cleanup) {
    try {
      cleanup();
    } catch (e) {}
    cleanup = null;
  }
  redraw = null;
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const p = h.split('/');
  $$('nav.bottom a').forEach(a => a.classList.toggle('on', a.dataset.r === p[0]));
  window.scrollTo(0, 0);
  const R = {
    home: vHome,
    plan: vPlan,
    learn: vLearn,
    lab: vLab,
    tools: vTools,
    library: vLibrary,
    progress: vProgress,
    settings: vSettings,
    week: vWeek,
  };
  (R[p[0]] || vHome)(p.slice(1));
}
window.addEventListener('hashchange', route);
