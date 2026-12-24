/* Shared data, small DOM and number helpers, and date helpers (local dates as YYYY-MM-DD keys) */
const { DOMAINS, PHASES, DAY_TYPES, WEEKS, RES, CARDS, TIPS, ACH } = window.APCDATA;
const ARTS = window.APCART.A;
const $ = (s, el = document) => el.querySelector(s),
  $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const dom = id => DOMAINS.find(d => d.id === id) || DOMAINS[0];
const num = (v, d = 0) => {
  const x = parseFloat(v);
  return isFinite(x) ? x : d;
};
const f2 = (v, n = 2) => (v == null || !isFinite(v) ? '—' : (+v).toFixed(n));

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const daysBetween = (a, b) => Math.round((parseKey(keyOf(b)) - parseKey(keyOf(a))) / 864e5);
const todayKey = () => keyOf(new Date());
const nextMonday = () => {
  const d = new Date();
  const w = d.getDay();
  return keyOf(addDays(d, w === 1 ? 0 : (8 - w) % 7));
};
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const fmtDate = k => {
  const d = parseKey(k);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};
