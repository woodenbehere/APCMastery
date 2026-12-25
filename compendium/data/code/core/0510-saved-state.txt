/* Saved progress: defaults, loading from localStorage, saving, and the theme */
/* ---------- state ---------- */
const KEY = 'apc-mastery.v1';
const defaults = () => ({
  settings: { name: 'JD', start: nextMonday(), minutes: 45, time: '06:00', theme: 'system' },
  done: {},
  checks: {},
  notes: {},
  mins: {},
  skills: {},
  target: {},
  bookmarks: {},
  read: {},
  cards: {},
  cardReviews: 0,
  journal: [],
  ach: {},
  weekDone: {},
  stats: { loopRuns: 0, arc: {}, mpcSteps: 0, bestFit: 0, lp: 0, robust: false },
});
let S;
try {
  S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}'));
  S.stats = Object.assign(defaults().stats, S.stats);
  S.settings = Object.assign(defaults().settings, S.settings);
  migrate();
} catch (e) {
  S = defaults();
}
/* older saved data: the Identifier achievement was stored as sysid80 before its id matched its 90 % target */
function migrate() {
  if (S.ach && S.ach.sysid80) {
    S.ach.sysid90 = S.ach.sysid90 || S.ach.sysid80;
    delete S.ach.sysid80;
  }
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
  checkAch();
};
/* the theme: Dark, Light, or System (follow the phone's own light/dark setting, the default for new users) */
const sysLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
const applyTheme = () =>
  document.documentElement.classList.toggle(
    'light',
    S.settings.theme === 'light' || (S.settings.theme === 'system' && !!(sysLight && sysLight.matches))
  );
applyTheme();
if (sysLight && sysLight.addEventListener)
  sysLight.addEventListener('change', () => {
    applyTheme();
    if (redraw) redraw(); // charts read the theme's colours when they are drawn
  });
