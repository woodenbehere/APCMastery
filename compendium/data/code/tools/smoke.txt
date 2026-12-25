#!/usr/bin/env node
/* Smoke test: opens the built index.html in headless Chrome at the three phone widths (Samsung folded 344,
   iPhone 390, Samsung unfolded 884), in light and dark, creates a PIN if the app asks for one, checks the footer
   version, and walks through the app the way it's used. Fails on any script error.
   Usage:  node tools/smoke.mjs [--out=DIR]   (screenshots go to DIR, default smoke-out/)
   Needs Chrome (CHROME=/path/to/chrome to choose) and playwright-core. */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { ROOT, version } from './build.mjs';

const require = createRequire(import.meta.url);
let pw;
for (const p of ['playwright-core', 'playwright', '/opt/npm-tools/node_modules/playwright-core'])
  try {
    pw = require(p);
    break;
  } catch (e) {}
if (!pw) throw new Error('playwright-core not found: npm i --no-save playwright-core');
const CHROME =
  process.env.CHROME ||
  ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const OUT = path.resolve(
  (process.argv.find(a => a.startsWith('--out=')) || '').slice(6) || path.join(ROOT, 'smoke-out')
);
fs.mkdirSync(OUT, { recursive: true });

/* a tiny static server for the repo, so the service worker and manifest load as they do on GitHub Pages */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const f = p.endsWith('/') ? p + 'index.html' : p;
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL0 = `http://localhost:${server.address().port}/index.html`;

const browser = await pw.chromium.launch({ executablePath: CHROME });
const problems = [];
const want = 'v' + version();
let n = 0;
for (const width of [344, 390, 884])
  for (const scheme of ['light', 'dark']) {
    const tag = `${width}-${scheme}`;
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    /* the app's light theme is chosen in Settings, not by the phone: start the light runs with it chosen */
    if (scheme === 'light')
      await ctx.addInitScript(() => {
        if (!localStorage.getItem('apc-mastery.v1')) localStorage.setItem('apc-mastery.v1', JSON.stringify({ settings: { theme: 'light' } }));
      });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => problems.push(`${tag}: ${e.message}`));
    pg.on('console', m => {
      if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|fonts\.g/.test(m.text()))
        problems.push(`${tag}: console: ${m.text()}`);
    });
    const step = async (what, fn) => {
      try {
        await fn();
      } catch (e) {
        problems.push(`${tag}: ${what}: ${e.message.split('\n')[0]}`);
      }
    };
    const shot = async (name, full) => pg.screenshot({ path: path.join(OUT, `${tag}-${name}.png`), fullPage: !!full });
    const tap = sel => pg.evaluate(s => document.querySelector(s).click(), sel);
    await pg.goto(URL0);
    await pg.waitForTimeout(300);

    const hasPin = await pg.evaluate(() => !!document.getElementById('keypad') && !document.getElementById('lockScreen')?.hidden);
    if (hasPin) await shot('0-pin');
    if (hasPin) await step('create a PIN', async () => {
      for (let k = 0; k < 2; k++) {
        for (const d of '1234') await tap(`#keypad [data-k="${d}"]`);
        await pg.waitForTimeout(300); // the app checks the PIN 140 ms after the fourth digit
      }
      await pg.waitForTimeout(300);
      if (!(await pg.evaluate(() => $('lockScreen').hidden))) throw new Error('still locked after creating a PIN');
    });
    await step('footer version', async () => {
      const v = await pg.evaluate(() => (document.querySelector('footer') || document.body).textContent);
      if (!v.includes(want)) throw new Error(`the footer doesn't show ${want} (the version in sw.js)`);
    });
    await pg.waitForTimeout(hasPin ? 1800 : 300); // let any 'PIN saved' message fade
    await shot('1-home', true);

    /* ---- the app's own walk-through: every tab and every simulator, the way it's used ---- */
    const go = async (hash, wait = 450) => {
      await pg.evaluate(h => (location.hash = h), hash);
      await pg.waitForTimeout(wait);
    };
    const text = sel => pg.evaluate(s => (document.querySelector(s) || {}).textContent || '', sel);
    await step('calendar: tick a task and mark the day done', async () => {
      const start = await pg.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
      await pg.evaluate(s => { const o = JSON.parse(localStorage.getItem('apc-mastery.v1') || '{}'); o.settings = Object.assign(o.settings || {}, { start: s }); localStorage.setItem('apc-mastery.v1', JSON.stringify(o)); }, start);
      await pg.reload();
      await pg.waitForTimeout(300);
      await go('#/plan/' + start);
      await tap('[data-ck="0"]');
      await pg.waitForTimeout(200);
      await tap('#dd');
      await pg.waitForTimeout(300);
      const done = await pg.evaluate(s => JSON.parse(localStorage.getItem('apc-mastery.v1')).done[s], start);
      if (!done) throw new Error('the day was not saved as done');
    });
    await shot('2-calendar', true);
    await step('week plan', async () => {
      await go('#/week/13');
      if (!(await text('main h2')).includes('Cascade')) throw new Error('week 13 is not Cascade control');
    });
    await shot('3-week', true);
    await step('topic guide with diagram', async () => {
      await go('#/learn/topic/cascade');
      if (!(await pg.evaluate(() => !!document.querySelector('.article svg.diag')))) throw new Error('no diagram');
    });
    await shot('4-topic');
    await step('flashcard flips and is graded', async () => {
      await go('#/learn/cards');
      await tap('#fl');
      await tap('#good');
      await pg.waitForTimeout(200);
      const n = await pg.evaluate(() => JSON.parse(localStorage.getItem('apc-mastery.v1')).cardReviews);
      if (n !== 1) throw new Error('review count is ' + n);
    });
    await shot('5-cards');
    await step('loop tuning: apply a rule and run', async () => {
      await go('#/lab/loop/temp', 900);
      await tap('#apply');
      await pg.waitForTimeout(600);
      if (!(await text('#kpis')).includes('IAE')) throw new Error('no metrics');
      if (!(await text('#rob')).includes('Gain margin')) throw new Error('no robustness');
    });
    await shot('6-loop', true);
    for (const sc of ['cascade', 'ff', 'smith', 'override', 'ratio', 'split'])
      await step('ARC scenario ' + sc, async () => {
        await go('#/lab/arc/' + sc, 700);
        if (!(await pg.evaluate(() => document.querySelectorAll('#acharts canvas').length))) throw new Error('no charts');
      });
    await shot('7-arc-override', true);
    await step('system ID: test, identify, reveal', async () => {
      await go('#/lab/sysid');
      await tap('#srun');
      await pg.waitForTimeout(300);
      await tap('#sfit');
      await pg.waitForTimeout(1500);
      await tap('#srev');
      await pg.waitForTimeout(400);
      if (!(await text('#sres')).includes('True process')) throw new Error('no results');
    });
    await shot('8-sysid', true);
    for (const plant of ['woodberry', 'shell'])
      await step('MPC ' + plant + ': 40 executions after a setpoint change', async () => {
        await go('#/lab/mpc/' + plant, 700);
        await pg.evaluate(() => {
          const i = document.querySelector('[data-cv="0"][data-f="sp"]');
          i.value = +i.value + (i.value > 50 ? 0.5 : 0.2);
          i.dispatchEvent(new Event('change'));
        });
        for (let k = 0; k < 40; k++) await tap('#mstep');
        const s = await text('#mstat');
        if (!/exec #4[0-9]/.test(s)) throw new Error('status: ' + s);
      });
    await shot('9-mpc', true);
    await step('LP optimizer', async () => {
      await go('#/lab/lp/lng');
      if (!(await text('#lpr')).includes('Active constraints')) throw new Error('no optimum');
    });
    await shot('10-lp', true);
    for (const t of ['tune', 'fit', 'rga', 'benefit', 'units'])
      await step('tool ' + t, async () => {
        await go('#/tools/' + t);
      });
    await shot('11-tools-units');
    await step('library search', async () => {
      await go('#/library');
      await pg.fill('#lq', 'MPC');
      await pg.waitForTimeout(300);
      if (!(await pg.evaluate(() => document.querySelectorAll('.lib-item').length))) throw new Error('no results');
    });
    await shot('12-library');
    await step('progress: rate a skill', async () => {
      await go('#/progress');
      await pg.evaluate(() => {
        const r = document.querySelector('[data-sk="mpc"]');
        r.value = 4;
        r.dispatchEvent(new Event('input'));
      });
      const v = await pg.evaluate(() => JSON.parse(localStorage.getItem('apc-mastery.v1')).skills.mpc);
      if (v !== 4) throw new Error('skill not saved');
    });
    await shot('13-progress', true);
    await go('#/settings');
    await shot('14-settings', true);

    /* a well-used app: five weeks in, with sample (made-up, generic) history, for the compendium's screenshots */
    await step('sample history', async () => {
      await pg.evaluate(theme => {
        const pad = n => String(n).padStart(2, '0');
        const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
        const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return key(d); };
        const o = { settings: { name: 'JD', start: day(-36), minutes: 45, time: '06:00', theme }, done: {}, mins: {}, notes: {}, checks: {}, weekDone: {} };
        for (let i = -36; i <= -1; i++) if ((i + 36) % 7 !== 6 && i !== -20 && i !== -11) { o.done[day(i)] = true; o.mins[day(i)] = 40 + ((i * 7) % 25); }
        o.notes[day(-2)] = 'Cascade lab: inner loop at least 3x faster than outer made the fuel-pressure upset nearly invisible.';
        o.skills = { dyn: 4, inst: 3, pid: 4, arc: 3, cpm: 3, sid: 3, mpc: 4, inf: 2, opt: 2, proc: 4, plat: 3, proj: 3 };
        o.target = { dyn: 5, inst: 4, pid: 5, arc: 5, cpm: 4, sid: 5, mpc: 5, inf: 4, opt: 4, proc: 5, plat: 4, proj: 5 };
        o.journal = [{ d: day(-9), t: 'Lambda tuning on the exchanger loop: Ms 1.2 and no overshoot. Much calmer than the old settings.' }, { d: day(-3), t: 'Wrote up the cascade review for the furnace. Two inner loops were running slower than their outer loops.' }];
        o.cardReviews = 64; o.stats = { loopRuns: 14, arc: { cascade: 1, ff: 1, smith: 1 }, mpcSteps: 120, bestFit: 86, lp: 3, robust: true };
        localStorage.setItem('apc-mastery.v1', JSON.stringify(o));
      }, scheme);
      await pg.evaluate(() => (location.hash = '#/home'));
      await pg.reload();
      await pg.waitForTimeout(3600); // let the achievement toast for the sample history fade
      if (!(await text('main')).includes('Week 6')) throw new Error('sample history: home is not in week 6');
    });
    await shot('15-home-used', true);
    await go('#/progress');
    await shot('16-progress-used', true);
    await go('#/plan');
    await shot('17-calendar-used', true);
    await ctx.close();
    n++;
  }
await browser.close();
server.close();
if (problems.length) {
  console.error(`smoke test: ${problems.length} problem(s)\n  ` + problems.join('\n  '));
  process.exit(1);
}
console.log(`smoke test passed: ${n} widths × themes, screenshots in ${path.relative(ROOT, OUT) || OUT}`);
