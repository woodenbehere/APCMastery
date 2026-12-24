/* Tools: the benefits estimator (same-limit rule) and the unit converters */
function tBen(tabs) {
  view.innerHTML = `<h2>Benefits estimator (same-limit rule)</h2>${tabs}<div class="card"><div class="ctl"><label class="f">CV name<input id="bn" value="C3 compressor power"></label><label class="f">Limit<input type="number" step="any" id="bl" value="100"></label><label class="f">Limit type<select id="bt"><option value="hi">High limit</option><option value="lo">Low limit</option></select></label><label class="f">Current mean<input type="number" step="any" id="bm" value="94"></label><label class="f">Current σ<input type="number" step="any" id="bs" value="2.5"></label><label class="f">σ reduction with APC (%)<input type="number" step="any" id="br" value="45"></label><label class="f">k (σ to limit)<input type="number" step="any" id="bk" value="2"></label><label class="f">Value per unit shift ($/h)<input type="number" step="any" id="bv" value="1800"></label><label class="f">On-stream (h/yr)<input type="number" step="any" id="bh" value="8200"></label><label class="f">Service factor (%)<input type="number" step="any" id="bsf" value="92"></label><label class="f">Project cost ($)<input type="number" step="any" id="bc" value="1500000"></label></div></div>
    <div class="grid g4" id="bout"></div><div class="card"><canvas id="bc1"></canvas></div><div class="card small muted">Method: the new mean sits k·σ<sub>new</sub> from the limit (same violation probability). The shift Δ = new mean − old mean is valued at $/h per unit and annualised with on-stream hours and the APC service factor. If the current mean is already further from the limit than k·σ, part of the benefit comes from the operator moving closer even without APC.</div>${footer()}`;
  const calc = () => {
    const L = num($('#bl').value),
      hi = $('#bt').value === 'hi',
      m = num($('#bm').value),
      s = num($('#bs').value, 1),
      r = num($('#br').value) / 100,
      k = num($('#bk').value, 2),
      v = num($('#bv').value),
      h = num($('#bh').value),
      sf = num($('#bsf').value) / 100,
      cost = num($('#bc').value);
    const s2 = s * (1 - r),
      m2 = hi ? L - k * s2 : L + k * s2;
    const dm = hi ? m2 - m : m - m2;
    const ann = Math.max(0, dm) * v * h * sf;
    const pay = ann > 0 ? (cost / ann) * 12 : Infinity;
    $('#bout').innerHTML =
      `<div class="kpi"><div class="v">${f2(s2, 2)}</div><div class="l">new σ</div></div><div class="kpi"><div class="v">${f2(m2, 2)}</div><div class="l">new target mean</div></div><div class="kpi"><div class="v">${f2(dm, 2)}</div><div class="l">shift toward limit</div></div><div class="kpi"><div class="v good">$${(ann / 1e6).toFixed(2)}M</div><div class="l">annual benefit</div></div><div class="kpi"><div class="v">${isFinite(pay) ? f2(pay, 1) + ' mo' : '—'}</div><div class="l">simple payback</div></div>`;
    redraw = () => {
      const lo = Math.min(m - 4 * s, m2 - 4 * s2, L - 1),
        hi2 = Math.max(m + 4 * s, m2 + 4 * s2, L + 1);
      const xs = Array.from({ length: 300 }, (_, i) => lo + ((hi2 - lo) * i) / 299);
      const pdf = (x, mu, sg) => Math.exp(-0.5 * ((x - mu) / sg) ** 2) / (sg * Math.sqrt(2 * Math.PI));
      CH.line($('#bc1'), {
        series: [
          { x: xs, y: xs.map(x => pdf(x, m, s)), color: '#ef4444', label: 'before APC' },
          { x: xs, y: xs.map(x => pdf(x, m2, s2)), color: '#22c55e', label: 'with APC' },
        ],
        vlines: [{ x: L, label: 'limit', color: '#f59e0b' }],
        title: $('#bn').value + ': operating distribution',
        height: 250,
        yMin: 0,
      });
    };
    redraw();
  };
  $$('#bout ~ *, .card input, .card select').forEach(e => (e.oninput = calc));
  calc();
}
function tUnits(tabs) {
  view.innerHTML = `<h2>Converters</h2>${tabs}<div class="grid g2"><div class="card"><h4 style="margin-top:0">Gain ↔ proportional band</h4><div class="ctl"><label class="f">Kc<input type="number" step="any" id="u1" value="1.25"></label><label class="f">PB %<input type="number" step="any" id="u2" value="80"></label></div></div>
    <div class="card"><h4 style="margin-top:0">Integral units</h4><div class="ctl"><label class="f">Ti (min/repeat)<input type="number" step="any" id="u3" value="2"></label><label class="f">repeats/min<input type="number" step="any" id="u4" value="0.5"></label><label class="f">Ti (s)<input type="number" step="any" id="u5" value="120"></label></div></div>
    <div class="card"><h4 style="margin-top:0">Series (interacting) → ideal (ISA)</h4><div class="ctl"><label class="f">Kc′<input type="number" step="any" id="s1" value="1"></label><label class="f">Ti′<input type="number" step="any" id="s2" value="10"></label><label class="f">Td′<input type="number" step="any" id="s3" value="2"></label></div><p class="mono small" id="sout"></p></div>
    <div class="card"><h4 style="margin-top:0">Engineering units → %/% gain</h4><div class="ctl"><label class="f">ΔPV (eng)<input type="number" step="any" id="e1" value="5"></label><label class="f">PV span (eng)<input type="number" step="any" id="e2" value="200"></label><label class="f">ΔOP (%)<input type="number" step="any" id="e3" value="10"></label></div><p class="mono small" id="eout"></p></div></div>${footer()}`;
  $('#u1').oninput = () => ($('#u2').value = f2(100 / num($('#u1').value, 1), 3));
  $('#u2').oninput = () => ($('#u1').value = f2(100 / num($('#u2').value, 1), 4));
  const ti = src => {
    let m = src === 3 ? num($('#u3').value, 1) : src === 4 ? 1 / num($('#u4').value, 1) : num($('#u5').value, 60) / 60;
    if (src !== 3) $('#u3').value = f2(m, 4);
    if (src !== 4) $('#u4').value = f2(1 / m, 4);
    if (src !== 5) $('#u5').value = f2(m * 60, 2);
  };
  $('#u3').oninput = () => ti(3);
  $('#u4').oninput = () => ti(4);
  $('#u5').oninput = () => ti(5);
  const ser = () => {
    const K = num($('#s1').value),
      I = num($('#s2').value, 1),
      D = num($('#s3').value);
    $('#sout').innerHTML = `Kc = ${f2(K * (1 + D / I), 4)} · Ti = ${f2(I + D, 3)} · Td = ${f2((I * D) / (I + D), 3)}`;
  };
  $$('#s1,#s2,#s3').forEach(e => (e.oninput = ser));
  ser();
  const eng = () => {
    const k = ((num($('#e1').value) / num($('#e2').value, 1)) * 100) / num($('#e3').value, 1);
    $('#eout').textContent =
      `K = ${f2(k, 4)} %/%  (ΔPV% = ${f2((num($('#e1').value) / num($('#e2').value, 1)) * 100, 3)})`;
  };
  $$('#e1,#e2,#e3').forEach(e => (e.oninput = eng));
  eng();
}
