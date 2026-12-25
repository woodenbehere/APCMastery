/* Link helpers, the 12 domains, the 4 phases and the 7 day types of the weekly rhythm */
const g = q => 'https://www.google.com/search?q=' + encodeURIComponent(q);
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const sch = q => 'https://scholar.google.com/scholar?q=' + encodeURIComponent(q);

const DOMAINS = [
  { id: 'dyn', name: 'Process Dynamics & Modeling', short: 'Dynamics', color: '#38bdf8' },
  { id: 'inst', name: 'Instruments, Valves & Safety', short: 'Instr/Safety', color: '#a3a3a3' },
  { id: 'pid', name: 'PID & Regulatory Control', short: 'PID', color: '#22c55e' },
  { id: 'arc', name: 'Advanced Regulatory Control', short: 'ARC', color: '#14b8a6' },
  { id: 'cpm', name: 'Control Performance Monitoring', short: 'CPM', color: '#eab308' },
  { id: 'sid', name: 'System Identification', short: 'SysID', color: '#f97316' },
  { id: 'mpc', name: 'Model Predictive Control', short: 'MPC', color: '#a855f7' },
  { id: 'inf', name: 'Inferentials & Soft Sensors', short: 'Inferentials', color: '#ec4899' },
  { id: 'opt', name: 'Optimization & RTO', short: 'Optimization', color: '#6366f1' },
  { id: 'proc', name: 'Unit Operations & Process Knowledge', short: 'Process', color: '#ef4444' },
  { id: 'plat', name: 'Platforms, Data & Implementation', short: 'Platforms', color: '#0ea5e9' },
  { id: 'proj', name: 'Projects, Benefits & Leadership', short: 'Leadership', color: '#f59e0b' },
];

const PHASES = [
  {
    n: 1,
    name: 'Foundations',
    weeks: [1, 12],
    color: '#38bdf8',
    goal: 'Rock-solid dynamics, instrumentation and PID fundamentals. You can model, tune and audit any single loop.',
  },
  {
    n: 2,
    name: 'Regulatory & ARC Mastery',
    weeks: [13, 24],
    color: '#14b8a6',
    goal: 'Design and commission cascade, feedforward, override, split-range, deadtime compensation and decoupling. Read a unit like a control engineer.',
  },
  {
    n: 3,
    name: 'Multivariable & MPC',
    weeks: [25, 40],
    color: '#a855f7',
    goal: 'Inferentials, plant testing, model identification, MPC design, tuning and commissioning across the commercial platforms.',
  },
  {
    n: 4,
    name: 'Optimization, Programs & Mastery',
    weeks: [41, 52],
    color: '#f59e0b',
    goal: 'LNG/ethylene/utilities deep dives, RTO, benefits, sustainment, safety, people and running an APC program.',
  },
];

const DAY_TYPES = [
  { id: 'learn', name: 'Learn', icon: '📘', desc: "Study the week's core topic and objectives." },
  {
    id: 'read',
    name: 'Read & Derive',
    icon: '📐',
    desc: 'Work through the linked references; derive the key equations by hand.',
  },
  { id: 'lab', name: 'Lab', icon: '🧪', desc: 'Run the simulator exercise and record what you observed.' },
  { id: 'apply', name: 'Apply to Plant', icon: '🏭', desc: 'Map the concept onto a real unit you support.' },
  { id: 'review', name: 'Review', icon: '🧠', desc: 'Flashcards, self-check and journal reflection.' },
  { id: 'build', name: 'Build', icon: '🛠️', desc: "Produce the week's deliverable for your portfolio." },
  { id: 'rest', name: 'Rest & Watch', icon: '☕', desc: 'Light: a video or podcast on the topic, then rest.' },
];
