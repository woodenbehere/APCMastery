/* Saved progress: defaults, loading from localStorage, saving, and the theme */
/* ---------- state ---------- */
const KEY = 'apc-mastery.v1';
const defaults = () => ({
  settings: { name: 'JD', start: nextMonday(), minutes: 45, time: '06:00', theme: 'dark' },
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
} catch (e) {
  S = defaults();
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
  checkAch();
};
const applyTheme = () => document.documentElement.classList.toggle('light', S.settings.theme === 'light');
applyTheme();
