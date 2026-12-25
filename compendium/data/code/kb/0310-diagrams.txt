/* The SVG diagrams used in the topic guides: loop, hierarchy, FOPDT, cascade, feedforward and more */
const D = {};
D.loop = svg(
  640,
  190,
  sum(70, 80) +
    ar('20,80 57,80') +
    tx(30, 70, 'SP') +
    box(110, 55, 100, 50, 'Controller|C(s)', 'c1') +
    ar('81,80 108,80') +
    tx(92, 70, 'e') +
    box(250, 55, 90, 50, 'Valve', 'c2') +
    ar('210,80 248,80') +
    tx(229, 70, 'OP') +
    box(380, 55, 100, 50, 'Process|G(s)', 'c3') +
    ar('340,80 378,80') +
    sum(530, 80) +
    ar('480,80 517,80') +
    ar('530,20 530,67') +
    tx(530, 14, 'Disturbance d') +
    ar('541,80 620,80') +
    tx(600, 70, 'PV') +
    box(380, 125, 100, 40, 'Transmitter') +
    ar('580,80 580,145 482,145') +
    ar('378,145 70,145 70,93') +
    tx(63, 120, '−', 'end')
);
D.hier = svg(
  640,
  330,
  [
    ['Planning & scheduling', 'days–weeks', '#f59e0b', 0],
    ['Real-time optimisation (RTO)', 'hours', '#6366f1', 1],
    ['Model predictive control (MPC)', '1 s – 1 min execution', '#a855f7', 2],
    ['Advanced regulatory control (ARC)', 'seconds', '#14b8a6', 3],
    ['Regulatory PID (DCS)', '0.1–1 s', '#22c55e', 4],
    ['Field: instruments & valves', 'ms', '#94a3b8', 5],
  ]
    .map(([n, t, c, i]) => {
      const y = 15 + i * 50,
        inset = 150 - i * 25;
      return (
        `<polygon points="${inset + 20},${y} ${640 - inset - 120},${y} ${640 - inset - 120 + 25},${y + 44} ${inset - 5},${y + 44}" fill="${c}" fill-opacity=".22" stroke="${c}"/>` +
        tx((inset + 640 - inset - 120) / 2 + 10, y + 20, n, 'middle', 'b') +
        tx((inset + 640 - inset - 120) / 2 + 10, y + 36, t)
      );
    })
    .join('') +
    box(545, 170, 85, 140, 'SIS|independent|IEC 61511', 'c4') +
    tx(555, 330 - 5, '')
);
D.fopdt = (function () {
  let p = '';
  for (let i = 0; i <= 100; i++) {
    const t = i * 4;
    const y = t < 80 ? 0 : 1 - Math.exp(-(t - 80) / 90);
    p += `${80 + t},${170 - y * 120} `;
  }
  return svg(
    600,
    220,
    ln('80,170 560,170') +
      ln('80,30 80,175') +
      `<polyline class="dl c3 thick" points="${p}"/>` +
      ln('80,50 560,50', 'dash') +
      tx(565, 54, 'K·Δu', 'start') +
      ln('160,175 160,40', 'dash') +
      tx(120, 190, 'θ (deadtime)') +
      ln('250,175 250,40', 'dash') +
      tx(205, 205, 'τ') +
      `<circle cx="250" cy="${170 - 0.632 * 120}" r="4" class="dot"/>` +
      tx(256, 170 - 0.632 * 120 - 6, '63.2 %', 'start') +
      ln('160,170 250,50', 'dash2') +
      tx(330, 205, 'time →') +
      tx(60, 40, 'PV', 'end') +
      ln('20,170 80,170 80,150 140,150', 'c2') +
      tx(30, 145, 'OP step', 'start')
  );
})();
D.cascade = svg(
  680,
  170,
  sum(55, 70) +
    ar('10,70 43,70') +
    tx(15, 60, 'SP', 'start') +
    box(85, 45, 90, 50, 'Primary|TIC', 'c1') +
    ar('66,70 83,70') +
    sum(215, 70) +
    ar('175,70 203,70') +
    tx(190, 60, 'SP₂') +
    box(245, 45, 90, 50, 'Secondary|FIC', 'c1') +
    ar('226,70 243,70') +
    box(360, 45, 70, 50, 'Valve', 'c2') +
    ar('335,70 358,70') +
    box(455, 45, 85, 50, 'Inner|process', 'c3') +
    ar('430,70 453,70') +
    box(565, 45, 85, 50, 'Outer|process', 'c3') +
    ar('540,70 563,70') +
    ar('497,10 497,43') +
    tx(497, 8, 'd₂ (fuel pressure)') +
    ar('650,70 675,70') +
    ar('520,70 520,120 215,120 215,83') +
    tx(370, 135, 'flow PV₂ (fast)') +
    ar('660,70 660,160 55,160 55,83') +
    tx(370, 156, 'temperature PV₁ (slow)')
);
D.ff = svg(
  640,
  220,
  box(250, 6, 120, 44, 'FF: −Gd/Gp|lead-lag + θ', 'c4') +
    ar('120,28 248,28') +
    tx(60, 24, 'measured d', 'middle') +
    ln('20,28 120,28') +
    ar('120,28 120,170 418,170') +
    sum(60, 90) +
    ar('10,90 48,90') +
    tx(15, 80, 'SP', 'start') +
    box(95, 68, 90, 44, 'PID', 'c1') +
    ar('71,90 93,90') +
    sum(225, 90) +
    ar('185,90 213,90') +
    ar('310,50 310,62 225,62 225,78') +
    box(260, 68, 100, 44, 'Gp', 'c3') +
    ar('236,90 258,90') +
    box(420, 150, 100, 40, 'Gd', 'c3') +
    sum(470, 90) +
    ar('360,90 458,90') +
    ar('470,150 470,102') +
    ar('481,90 620,90') +
    tx(600, 80, 'PV') +
    ar('590,90 590,210 60,210 60,103')
);
D.override = svg(
  640,
  230,
  box(40, 30, 120, 50, 'FIC (normal)', 'c1') +
    box(40, 130, 120, 50, 'PIC (constraint)', 'c4') +
    box(230, 80, 80, 50, '< LS', 'c2') +
    ar('160,55 228,95') +
    ar('160,155 228,115') +
    box(370, 80, 80, 50, 'Valve', 'c2') +
    ar('310,105 368,105') +
    ar('450,105 520,105') +
    tx(565, 110, 'process') +
    ln('270,130 270,210 20,210 20,60 38,60', 'dash') +
    ln('20,160 38,160', 'dash') +
    tx(150, 225, 'external reset feedback = selected output')
);
D.split = (function () {
  return svg(
    600,
    220,
    ln('60,180 560,180') +
      ln('60,20 60,185') +
      tx(310, 210, 'Controller OP (%)') +
      tx(40, 25, '100', 'end') +
      tx(40, 184, '0', 'end') +
      `<polyline class="dl c4 thick" points="60,20 310,180"/>` +
      `<polyline class="dl c3 thick" points="310,180 560,20"/>` +
      tx(140, 60, 'Valve A (vent)') +
      tx(470, 60, 'Valve B (inert gas)') +
      ln('310,15 310,185', 'dash') +
      tx(310, 12, 'split @ 50 %') +
      tx(60, 200, '0') +
      tx(560, 200, '100')
  );
})();
D.smith = svg(
  640,
  230,
  sum(50, 60) +
    ar('5,60 38,60') +
    tx(10, 50, 'SP', 'start') +
    box(80, 38, 90, 44, 'PI', 'c1') +
    ar('61,60 78,60') +
    box(240, 38, 130, 44, 'Plant  G·e^(−θs)', 'c3') +
    ar('170,60 238,60') +
    ar('370,60 620,60') +
    tx(600, 50, 'PV') +
    box(240, 110, 130, 40, 'Model G₀', 'c4') +
    box(240, 170, 130, 40, 'Model G₀·e^(−θs)', 'c4') +
    ln('200,60 200,190 238,190') +
    ar('200,130 238,130') +
    sum(450, 150) +
    ar('370,130 440,143') +
    ar('370,190 440,157') +
    tx(430, 138, '+', 'end') +
    tx(430, 172, '−', 'end') +
    ar('520,60 520,150 461,150') +
    ar('450,139 450,100 50,100 50,73') +
    tx(250, 96, 'PV + (model without θ − model with θ)')
);
D.mpc = (function () {
  let cv = '',
    pr = '',
    mv = '',
    fm = '';
  for (let i = 0; i <= 30; i++) {
    const x = 40 + i * 9;
    const y = 120 - 30 * Math.sin(i / 6) * Math.exp(-i / 40) + (i > 20 ? (i - 20) * 1.5 : 0);
    cv += `${x},${y} `;
  }
  for (let i = 0; i <= 30; i++) {
    const x = 310 + i * 10;
    const y = 150 - 70 * (1 - Math.exp(-i / 7)) - 0;
    pr += `${x},${y} `;
  }
  for (let i = 0; i < 30; i++) {
    const x = 40 + i * 9;
    const y = 270 - (i > 10 ? 15 : 0) - (i > 20 ? 10 : 0);
    mv += `${x},${y} ${x + 9},${y} `;
  }
  let y0 = 245;
  for (let i = 0; i < 6; i++) {
    const x = 310 + i * 18;
    const y = y0 - [8, 6, 4, 2, 1, 0][i];
    fm += `${x},${y0} ${x},${y} ${x + 18},${y} `;
    y0 = y;
  }
  return svg(
    640,
    300,
    ln('310,10 310,290', 'dash') +
      tx(310, 8, 'now (k)') +
      tx(170, 22, 'past') +
      tx(470, 22, 'future: prediction horizon P') +
      ln('40,80 620,80', 'c4 dash') +
      tx(625, 84, 'SP', 'start') +
      `<polyline class="dl c1 thick" points="${cv}"/>` +
      `<polyline class="dl c3 thick dash2" points="${pr}"/>` +
      tx(560, 72, 'predicted CV') +
      tx(150, 140, 'measured CV') +
      `<polyline class="dl c2 thick" points="${mv}"/>` +
      `<polyline class="dl c2 thick dash2" points="${fm}"/>` +
      tx(370, 270, 'planned moves (control horizon M) — only the first is sent') +
      tx(150, 292, 'past MV')
  );
})();
D.lifecycle = svg(
  660,
  250,
  [
    ['Benefits|study', 20, 20],
    ['Functional|design (FDS)', 180, 20],
    ['Pre-test &|base-layer fix', 340, 20],
    ['Plant step|testing', 500, 20],
    ['Model|identification', 500, 140],
    ['Build & offline|simulation', 340, 140],
    ['Commission|& train', 180, 140],
    ['Post-audit &|sustain', 20, 140],
  ]
    .map(([t, x, y], i) => box(x, y, 135, 60, t, i < 4 ? 'c1' : 'c3'))
    .join('') +
    ar('155,50 178,50') +
    ar('315,50 338,50') +
    ar('475,50 498,50') +
    ar('567,80 567,138') +
    ar('498,170 477,170') +
    ar('338,170 317,170') +
    ar('178,170 157,170') +
    ar('87,138 87,82', 'dash') +
    tx(120, 115, 'continuous improvement', 'start')
);
D.lp = svg(
  520,
  300,
  ln('60,260 500,260') +
    ln('60,20 60,265') +
    tx(280, 290, 'MV1 (e.g. reflux)') +
    tx(20, 140, 'MV2', 'middle') +
    `<polygon points="110,240 420,240 460,160 330,60 130,90" class="feas"/>` +
    ln('80,40 480,40', 'dash c4') +
    ln('20,10 0,0') +
    tx(470, 34, 'MV2 high') +
    ln('480,240 470,240') +
    ln('360,20 500,230', 'c4') +
    tx(495, 210, 'CV1 high', 'end') +
    ln('40,110 380,40', 'c4') +
    tx(150, 72, 'CV2 high') +
    `<circle cx="460" cy="160" r="7" class="dot opt"/>` +
    tx(470, 150, 'optimum vertex', 'start') +
    ar('260,200 300,170') +
    tx(250, 215, 'cost gradient', 'middle')
);
D.inferential = svg(
  640,
  200,
  box(20, 20, 130, 40, 'Tray temperatures') +
    box(20, 75, 130, 40, 'Pressure, flows') +
    box(20, 130, 130, 40, 'Ambient, feed') +
    box(220, 60, 150, 70, 'Inferential model|(regression / PLS / FP)', 'c1') +
    ar('150,40 218,80') +
    ar('150,95 218,95') +
    ar('150,150 218,110') +
    sum(430, 95) +
    ar('370,95 418,95') +
    ar('441,95 620,95') +
    tx(560, 85, 'estimated quality') +
    box(430, 150, 150, 40, 'Lab / analyser bias', 'c4') +
    ar('505,150 505,130 430,130 430,108') +
    tx(510, 196, 'time-aligned, filtered update')
);
D.compressor = (function () {
  let s = '',
    c = '';
  for (let i = 0; i <= 20; i++) {
    const x = 80 + i * 6;
    s += `${x},${250 - (x - 80) * 1.5 - i * i * 0.1} `;
  }
  for (let i = 0; i <= 20; i++) {
    const x = 105 + i * 6;
    c += `${x},${250 - (x - 105) * 1.5 - i * i * 0.1} `;
  }
  return svg(
    600,
    290,
    ln('60,260 560,260') +
      ln('60,20 60,265') +
      tx(300, 285, 'Volumetric flow (Q)') +
      tx(30, 140, 'Head') +
      `<polyline class="dl c4 thick" points="${s}"/>` +
      `<polyline class="dl c2 thick dash" points="${c}"/>` +
      tx(140, 40, 'surge line', 'start') +
      tx(250, 90, 'surge control line (margin)', 'start') +
      [0, 1, 2]
        .map(
          i =>
            `<path class="dl c3" d="M ${130 + i * 30},${200 - i * 50} Q ${330 + i * 40},${190 - i * 55} ${520},${240 - i * 30}"/>`
        )
        .join('') +
      tx(520, 235, 'speed lines', 'end') +
      `<circle cx="330" cy="170" r="6" class="dot"/>` +
      tx(340, 168, 'operating point', 'start') +
      ar('330,170 270,170') +
      tx(250, 185, 'recycle opens here', 'end')
  );
})();
D.stiction = (function () {
  let op = '',
    pv = '';
  for (let i = 0; i <= 120; i++) {
    const x = 40 + i * 4.6;
    const ph = (i % 40) / 40;
    const o = ph < 0.5 ? ph * 2 : 2 - ph * 2;
    op += `${x},${70 - o * 40} `;
    const p = i % 40 < 6 ? (i % 40) / 6 : i % 40 < 20 ? 1 : i % 40 < 26 ? 1 - ((i % 40) - 20) / 6 : 0;
    pv += `${x},${170 - p * 50} `;
  }
  return svg(
    620,
    200,
    tx(30, 55, 'OP', 'end') +
      `<polyline class="dl c1 thick" points="${op}"/>` +
      tx(30, 150, 'PV', 'end') +
      `<polyline class="dl c3 thick" points="${pv}"/>` +
      tx(320, 195, 'Stiction signature: triangular OP (integral ramping) + square PV (valve sticks then jumps)')
  );
})();
D.rto = svg(
  640,
  170,
  box(20, 60, 110, 50, 'Steady-state|detection') +
    box(150, 60, 110, 50, 'Data|reconciliation') +
    box(280, 60, 110, 50, 'Parameter|estimation') +
    box(410, 60, 100, 50, 'Optimise|(NLP)', 'c1') +
    box(530, 60, 100, 50, 'Targets →|MPC', 'c3') +
    ar('130,85 148,85') +
    ar('260,85 278,85') +
    ar('390,85 408,85') +
    ar('510,85 528,85') +
    ar('580,110 580,150 75,150 75,112', 'dash') +
    tx(330, 165, 'plant responds, cycle repeats every 1–4 h')
);
D.column = svg(
  520,
  330,
  `<rect class="db" x="200" y="40" width="70" height="250" rx="30"/>` +
    tx(235, 170, 'column') +
    box(330, 20, 80, 36, 'Condenser') +
    box(330, 80, 80, 40, 'Reflux drum') +
    ar('270,60 328,40') +
    ar('370,56 370,78') +
    ar('330,110 280,110 272,90') +
    tx(300, 105, 'L', 'middle') +
    ar('410,100 500,100') +
    tx(480, 90, 'D') +
    box(330, 280, 80, 36, 'Reboiler') +
    ar('270,280 328,295') +
    ar('330,300 272,270') +
    tx(300, 265, 'V') +
    ar('235,290 235,325') +
    tx(250, 322, 'B', 'start') +
    ar('120,170 198,170') +
    tx(110, 174, 'Feed F', 'end') +
    `<circle class="db c1" cx="440" cy="140" r="16"/>` +
    tx(440, 144, 'LC') +
    `<circle class="db c4" cx="160" cy="90" r="16"/>` +
    tx(160, 94, 'AC') +
    tx(160, 70, 'XD') +
    `<circle class="db c4" cx="160" cy="250" r="16"/>` +
    tx(160, 254, 'TC') +
    tx(160, 232, 'tray T')
);
