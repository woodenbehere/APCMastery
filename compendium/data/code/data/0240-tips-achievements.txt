/* Tips of the day, the achievements list, and the export */
const TIPS = [
  "Before you tune, check the valve. A sticky valve can't be fixed with tuning.",
  'Most loops in manual are telling you something — ask the operator why.',
  'Move suppression is your friend when the model is uncertain.',
  "A controller that operators don't understand will be switched off.",
  'Time-align your lab data before you trust any inferential.',
  'Test with the plant, not on the plant: involve operations in every step test.',
  'If the LP keeps jumping, look at costs and gain ratios — not tuning.',
  'Cascade only helps if the inner loop is meaningfully faster.',
  'The best benefit studies use the same-limit rule and real historian variance.',
  'Every MPC needs an owner, KPIs and a sustainment plan from day one.',
  'Deadtime is the enemy: every second you remove buys you gain.',
  'Gain consistency checks on model matrices catch the costliest errors.',
  'Range control frees degrees of freedom — use zones where specs allow.',
  'Ambient temperature is the hidden DV in every LNG train.',
  'Write the FDS before you build the controller, not after.',
  'Document every tuning change: date, reason, before/after trends.',
  'When in doubt, plot PV, SP and OP together on the same time axis.',
  'A healthy base layer is worth more than a fancy MPC on a bad one.',
];

const ACH = [
  { id: 'first_day', icon: '🌱', name: 'First Step', desc: 'Complete your first study day.' },
  { id: 'streak7', icon: '🔥', name: 'On a Roll', desc: '7-day study streak.' },
  { id: 'streak30', icon: '⚡', name: 'Unstoppable', desc: '30-day study streak.' },
  { id: 'days50', icon: '📈', name: 'Fifty Days', desc: 'Complete 50 study days.' },
  { id: 'days150', icon: '🏔️', name: 'Long Haul', desc: 'Complete 150 study days.' },
  { id: 'phase1', icon: '🥉', name: 'Foundations', desc: 'Finish all Phase 1 weeks.' },
  { id: 'phase2', icon: '🥈', name: 'ARC Craftsman', desc: 'Finish all Phase 2 weeks.' },
  { id: 'phase3', icon: '🥇', name: 'MPC Practitioner', desc: 'Finish all Phase 3 weeks.' },
  { id: 'phase4', icon: '🏆', name: 'APC Master', desc: 'Finish the whole 52-week program.' },
  { id: 'loop10', icon: '🎛️', name: 'Loop Tuner', desc: 'Run 10 Loop Tuning simulations.' },
  { id: 'robust', icon: '🛡️', name: 'Robust by Design', desc: 'Tune a loop with Ms ≤ 1.4 and no overshoot > 5 %.' },
  { id: 'arc_all', icon: '🧩', name: 'ARC Collector', desc: 'Run every ARC scenario.' },
  { id: 'sysid80', icon: '🔬', name: 'Identifier', desc: 'Get > 90 % fit in System ID.' },
  { id: 'mpc_run', icon: '🧠', name: 'Predictive Mind', desc: 'Run MPC Studio for 200 executions.' },
  { id: 'lp_opt', icon: '📐', name: 'Vertex Hunter', desc: 'Solve an LP in the optimizer.' },
  { id: 'cards50', icon: '🃏', name: 'Card Shark', desc: 'Review 50 flashcards.' },
  { id: 'journal10', icon: '📓', name: 'Reflective Engineer', desc: 'Write 10 journal entries.' },
  { id: 'library10', icon: '📚', name: 'Well Read', desc: 'Mark 10 resources as read.' },
];

const D = { DOMAINS, PHASES, DAY_TYPES, WEEKS, RES, CARDS, TIPS, ACH, g, yt, sch };
if (typeof module !== 'undefined' && module.exports) module.exports = D;
else root.APCDATA = D;
