/* Program logic: which week and day type a date falls on, each day's tasks, streaks and overall progress */
/* ---------- program logic ---------- */
const dayInfo = k => {
  const idx = daysBetween(parseKey(S.settings.start), parseKey(k));
  if (idx < 0 || idx >= 364) return null;
  const w = WEEKS[Math.floor(idx / 7)];
  return {
    idx,
    week: w,
    type: DAY_TYPES[idx % 7],
    key: k,
    phase: PHASES.find(p => w.n >= p.weeks[0] && w.n <= p.weeks[1]),
  };
};
const weekStartKey = n => keyOf(addDays(parseKey(S.settings.start), (n - 1) * 7));
const curWeek = () => {
  const i = dayInfo(todayKey());
  if (i) return i.week.n;
  const d = daysBetween(parseKey(S.settings.start), new Date());
  return d < 0 ? 0 : 53;
};
const weekDaysDone = n => {
  let c = 0;
  for (let i = 0; i < 7; i++) if (S.done[keyOf(addDays(parseKey(weekStartKey(n)), i))]) c++;
  return c;
};
const weekComplete = n => !!S.weekDone[n] || weekDaysDone(n) >= 6;
const labHref = id => {
  if (!id) return '#/lab';
  const [a, b] = id.split(':');
  if (a === 'loop') return '#/lab/loop/' + b;
  if (a === 'arc') return '#/lab/arc/' + b;
  if (a === 'mpc') return '#/lab/mpc/' + b;
  if (a === 'tool') return '#/tools/' + b;
  return '#/lab/' + a;
};
const labName = id =>
  ({
    loop: 'Loop Tuning Studio',
    arc: 'ARC Studio',
    mpc: 'MPC Studio',
    sysid: 'System ID Workbench',
    lp: 'LP Optimizer',
    tool: 'Tools',
  })[id.split(':')[0]];
const resById = id => RES.find(r => r.id === id);
function tasks(info) {
  const w = info.week,
    t = info.type.id,
    a = ARTS[w.a];
  switch (t) {
    case 'learn':
      return [{ text: 'Study: ' + (a ? a.title : w.t), href: '#/learn/topic/' + w.a }].concat(
        w.o.map(o => ({ text: 'Objective: ' + o }))
      );
    case 'read':
      return w.r
        .map(id => {
          const r = resById(id);
          return r ? { text: 'Read: ' + r.title + ' — ' + r.by, url: r.url } : null;
        })
        .filter(Boolean)
        .concat([{ text: "Derive the key equations from today's topic by hand, in your notebook" }]);
    case 'lab':
      return [{ text: w.lab.task, href: labHref(w.lab.id) }, { text: "Record 3 observations in today's notes" }];
    case 'apply':
      return [{ text: w.apply }, { text: 'Pull a historian trend that illustrates the concept' }];
    case 'review':
      return [
        { text: 'Review flashcards: ' + dom(w.d).name, href: '#/learn/cards/' + w.d },
        { text: 'Journal: what surprised you this week? What will you do differently at work?', href: '#/progress' },
        { text: 'Re-rate your ' + dom(w.d).short + ' skill (Progress)', href: '#/progress' },
      ];
    case 'build':
      return [{ text: 'Deliverable: ' + w.build }, { text: 'Save it to your APC portfolio folder' }];
    default:
      return [
        { text: 'Watch something light on this topic', url: window.APCDATA.yt(w.kw) },
        { text: 'Rest. Mastery is built over long, steady stretches of work.' },
      ];
  }
}
function streak() {
  let s = 0;
  let d = new Date();
  for (let i = 0; i < 400; i++) {
    const k = keyOf(d);
    const inf = dayInfo(k);
    if (S.done[k]) s++;
    else if (i === 0 || (inf && inf.type.id === 'rest')) {
    } else break;
    d = addDays(d, -1);
  }
  return s;
}
const totalDone = () => Object.values(S.done).filter(Boolean).length;
const totalMins = () => Object.values(S.mins).reduce((a, b) => a + num(b), 0);
const progressPct = () => {
  let c = 0;
  for (let n = 1; n <= 52; n++) if (weekComplete(n)) c++;
  return (c / 52) * 100;
};
