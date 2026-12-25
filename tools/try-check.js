#!/usr/bin/env node
/* Runs every live example of the Code Compendium in a real browser, the way a reader's phone would, with each of its
   input buttons. Fails if an example throws, shows nothing, runs out of time, or draws an empty picture.
   Usage:  node tools/try-check.js [--only=pattern] [--shots=dir]
   --shots=dir saves a picture of each example as a reader sees it.
   --pages=dir saves pictures of the compendium's own pages (cc_*.png) for the chapters that show how to use it;
   python3 tools/compendium-shots.py dir then copies them in with the app's screenshots.
   Needs playwright (or playwright-core) and Chrome, like tools/smoke.mjs. Run node tools/compendium.mjs first. */
const fs = require('fs'),
  path = require('path'),
  http = require('http');
let pw;
try {
  pw = require('playwright');
} catch (e) {
  pw = require('playwright-core');
}
const ROOT = path.resolve(__dirname, '..'),
  APP = path.join(ROOT, 'compendium');
const arg = k => {
  const a = process.argv.find(x => x.startsWith('--' + k + '='));
  return a && a.split('=')[1];
};
const ONLY = arg('only') ? new RegExp(arg('only')) : null;
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => {
  const p = path.join(APP, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!p.startsWith(APP) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    r.writeHead(404);
    return r.end();
  }
  r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(r);
});
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await pw.chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 900, height: 800 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(base + 'index.html#/examples');
  await page.waitForFunction(() => window.runTry && document.querySelector('.try-list'), null, { timeout: 20000 });
  const list = JSON.parse(fs.readFileSync(path.join(APP, 'data', 'tries.json'), 'utf8')).filter(([id]) => !ONLY || ONLY.test(id));
  let bad = 0;
  for (const [id, title] of list) {
    const res = await page.evaluate(async id => {
      const T = await (await fetch('data/try/' + id + '.json')).json();
      const inputs = T.inputs.length ? T.inputs.map(x => x[1]) : [undefined];
      const out = [];
      for (const inp of inputs) {
        const r = await runTry(T, T.code, inp);
        /* how much of each picture was drawn on */
        const fill = (r.pics || []).map(bm => {
          const c = new OffscreenCanvas(bm.width, bm.height).getContext('2d');
          c.drawImage(bm, 0, 0);
          const d = c.getImageData(0, 0, bm.width, bm.height).data;
          let n = 0;
          for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
          return n / (bm.width * bm.height);
        });
        /* a playable example: make a few moves (the first one offered each time) and check it answers each */
        let played = 0;
        for (let st = r.state, res = r; !res.err && played < 3; played++) {
          const g = res.outs.find(o => o.t === 'grid'),
            b = res.outs.find(o => o.t === 'buttons');
          const offers = g ? g.moves.map(m => m[2]) : b ? b.list.map(m => m[1]) : [];
          if (!offers.length) break;
          st.moves = (st.moves || []).concat([offers[played % offers.length]]);
          res = await runTry(T, T.code, inp, null, st);
          if (res.err) r = { ...r, err: { ...res.err, msg: `after ${played + 1} move(s): ${res.err.msg}` } };
          st = res.state;
        }
        out.push({ inp, err: r.err, outs: r.outs.length, played, kinds: [...new Set(r.outs.map(o => o.t))], fill, ops: r.ops ? r.ops.length : 0, ms: Math.round(r.ms || 0), skips: r.skips || [] });
      }
      return { size: T.size, out };
    }, id);
    const fails = [];
    for (const o of res.out) {
      const tag = o.inp === undefined ? '' : ` [input ${o.inp}]`;
      if (o.err) fails.push(`${tag} ${o.err.line ? 'line ' + o.err.line + ': ' : ''}${o.err.msg}${o.skips.length ? ' (not loaded: ' + o.skips.slice(0, 8).join(', ') + ')' : ''}`);
      else if (!o.outs && !o.ops) fails.push(`${tag} showed nothing`);
      if (o.fill.some(f => f === 0)) fails.push(`${tag} drew an empty picture`);
    }
    const o0 = res.out[0];
    if (fails.length) {
      bad++;
      console.log(`✗ ${id} (${title})`);
      for (const f of fails) console.log('    ' + f.trim());
    } else console.log(`✓ ${id}: ${o0.kinds.join('+') || 'sound'}${o0.played ? `, played ${o0.played} moves` : ''}${o0.ops ? ` (${o0.ops} sound steps)` : ''}, ${o0.ms} ms, ${Math.round(res.size / 1000)} KB of app code`);
  }
  if (arg('shots')) {
    /* each example as a reader sees it, for screenshots */
    const dir = path.resolve(arg('shots'));
    fs.mkdirSync(dir, { recursive: true });
    for (const [id, , , route] of list) {
      await page.goto(base + 'index.html' + route + '?try=' + id);
      const el = await page.waitForSelector(`.try[data-try="${id}"] .try-status:text-matches("Ran|Error")`, { timeout: 20000 }).catch(() => null);
      if (!el) continue;
      await page.waitForTimeout(150);
      await (await page.$(`.try[data-try="${id}"]`)).screenshot({ path: path.join(dir, 'try-' + id + '.png') });
    }
  }
  if (arg('pages')) {
    /* the compendium's own pages, for the chapters that explain how to use it (names start cc_) */
    const dir = path.resolve(arg('pages'));
    fs.mkdirSync(dir, { recursive: true });
    const shoot = async (name, route, o = {}) => {
      const ctx = await browser.newContext({ viewport: o.phone ? { width: 390, height: 844 } : { width: 1100, height: 760 }, deviceScaleFactor: 1, isMobile: !!o.phone, hasTouch: !!o.phone });
      const p = await ctx.newPage();
      await p.goto(base + 'index.html' + route);
      await p.waitForTimeout(400);
      if (o.wait) await p.waitForSelector(o.wait, { timeout: 20000 }).catch(() => null);
      if (o.act) await p.evaluate(o.act);
      await p.waitForTimeout(o.ms || 900);
      const el = o.el ? await p.$(o.el) : null;
      await (el || p).screenshot({ path: path.join(dir, name + '.png') });
      await ctx.close();
    };
    const ran = sel => `${sel} .try-status:text-matches("Ran")`;
    await shoot('cc_file_explained', '#/file/art/0050-sprites-12px-wide-facing-left?tab=explained');
    await shoot('cc_file_code', '#/file/art/0050-sprites-12px-wide-facing-left?tab=code');
    await shoot('cc_file_links', '#/file/art/0050-sprites-12px-wide-facing-left?tab=links');
    await shoot('cc_hooks', '#/hooks');
    await shoot('cc_search', '#/search?q=pShade');
    await shoot('cc_examples', '#/examples');
    /* a live example after an edit, with the app's version beside it */
    const edit = `(() => { const t = document.querySelector('.try[data-try="sprite-pixels"]'); const ta = t.querySelector('textarea');
      ta.value = ta.value.replace("garrick.pal.b = '#3d6fb3'", "garrick.pal.b = '#b33d3d'"); ta.dispatchEvent(new Event('input'));
      setTimeout(() => t.querySelector('.try-cmp').click(), 800); t.scrollIntoView(); })()`;
    await shoot('cc_example_compare', '#/chapter/sprites-and-palettes?try=sprite-pixels', { wait: ran('.try[data-try="sprite-pixels"]'), act: edit, ms: 2500, el: '.try[data-try="sprite-pixels"]' });
    const broken = `(() => { const t = document.querySelector('.try[data-try="exp-curve"]'); const ta = t.querySelector('textarea');
      ta.value = ta.value.replace('levels.push(L);', 'levels.push(L;'); ta.dispatchEvent(new Event('input')); t.scrollIntoView(); })()`;
    await shoot('cc_example_error', '#/chapter/battle-system?try=exp-curve', { wait: ran('.try[data-try="exp-curve"]'), act: broken, ms: 1800, el: '.try[data-try="exp-curve"]' });
    await shoot('cc_example_phone', '#/chapter/music-engine?try=music-write-a-tune', { phone: true, wait: ran('.try[data-try="music-write-a-tune"]'), act: `document.querySelector('.try[data-try="music-write-a-tune"] .try-outs').scrollIntoView({block:'center'})`, ms: 600 });
  }
  for (const e of errs) console.log('page error: ' + e);
  await browser.close();
  server.close();
  console.log(`${list.length - bad}/${list.length} live examples run`);
  process.exit(bad || errs.length ? 1 : 0);
})();
