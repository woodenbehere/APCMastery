#!/usr/bin/env node
/* Builds index.html from src/.
   src/index.template.html        the page, with markers for the CSS and the script
   src/css/NNNN-name.css          the stylesheet, one file per part of the page, joined in number order
   src/js/<folder>/NNNN-name.js   the code, one file per feature, run in number order.
   tools/modules.json             APC Mastery's code is five modules (sim, data, kb, charts, app). Each module has
                                  its own private scope: the build wraps that module's files in the module's
                                  head "(function (root) { 'use strict';" and tail "})(…);", exactly as the original
                                  five script files were written. Modules talk to each other only through window
                                  (window.SIM, window.APCDATA, window.APCART, window.CH).
   sw.js                          VERSION = "apcmastery-vN" is the one place the version lives; the build puts N
                                  wherever the sources say @@VERSION@@.
   Usage:  node tools/build.mjs            write index.html (whitespace-minified, names kept)
           node tools/build.mjs --dev      write index.html unminified (handy for debugging)
           node tools/build.mjs --check    exit 1 if index.html is out of date with src/ (used by CI)
           node tools/build.mjs --out=FILE write somewhere else */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const args = process.argv.slice(2);
const dev = args.includes('--dev'),
  check = args.includes('--check');
const outArg = (args.find(a => a.startsWith('--out=')) || '').slice(6);

/* every NNNN-name file under dir, in number order; two files may not share a number */
export function numbered(dir, ext) {
  const out = [];
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (new RegExp(`^\\d{4}-.*\\${ext}$`).test(e.name)) out.push(p);
    }
  };
  walk(dir);
  out.sort((a, b) => parseInt(path.basename(a)) - parseInt(path.basename(b)));
  const seen = new Map();
  for (const f of out) {
    const n = parseInt(path.basename(f));
    if (seen.has(n)) throw new Error(`two files share number ${n}: ${seen.get(n)} and ${f}`);
    seen.set(n, f);
  }
  return out;
}
export const jsFiles = () => numbered(path.join(SRC, 'js'), '.js');
export const cssFiles = () => numbered(path.join(SRC, 'css'), '.css');
export const modules = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'modules.json'), 'utf8'));
/* which module a file belongs to: the module that lists its folder */
export function moduleOf(file) {
  const folder = path.relative(path.join(SRC, 'js'), file).split(path.sep)[0];
  const m = modules().find(m => m.folders.includes(folder));
  if (!m) throw new Error(`src/js/${folder}/ is not listed in any module in tools/modules.json`);
  return m;
}

export function version() {
  const m = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/VERSION\s*=\s*["']apcmastery-v(\d+)["']/);
  if (!m) throw new Error('sw.js: VERSION = "apcmastery-vN" not found');
  return m[1];
}

/* the script: each module's head, its files in number order, its tail; modules in the order of modules.json.
   A module's files must form one unbroken run of numbers, so the order of the whole script is plain to see. */
export function script() {
  const read = f => fs.readFileSync(f, 'utf8');
  const files = jsFiles();
  let js = '',
    seen = new Set(),
    prev = null;
  for (const f of files) {
    const m = moduleOf(f);
    if (!prev || m.name !== prev.name) {
      if (seen.has(m.name)) throw new Error(`${f}: module ${m.name} is split by another module`);
      if (prev) js += prev.tail;
      js += m.head;
      seen.add(m.name);
    }
    js += read(f);
    prev = m;
  }
  if (prev) js += prev.tail;
  const order = modules().map(m => m.name).filter(n => seen.has(n));
  if (order.join() !== [...seen].join()) throw new Error('modules are not in the order of tools/modules.json');
  return js;
}

export function sources() {
  const v = version(),
    read = f => fs.readFileSync(f, 'utf8');
  return {
    v,
    tpl: read(path.join(SRC, 'index.template.html')).replace(/@@VERSION@@/g, v),
    css: cssFiles().map(read).join(''),
    js: script().replace(/@@VERSION@@/g, v),
  };
}

async function esbuild() {
  for (const p of [process.env.ESBUILD, 'esbuild', '/opt/npm-tools/node_modules/esbuild/lib/main.js'])
    if (p)
      try {
        const m = await import(p);
        return m.default || m;
      } catch (e) {}
  return null;
}
/* whitespace and syntax only: names are kept, so the browser console can still reach the app's functions */
export async function minify(js, css) {
  const esb = await esbuild();
  if (!esb) {
    console.warn('esbuild not found: writing unminified');
    return { js, css };
  }
  const o = { minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, legalComments: 'none', charset: 'utf8' };
  /* The script is a row of module IIFEs with nothing declared at the top level, so it is minified as it is.
     (Wrapping it in one more function would let esbuild inline the app module and rename SIM.) */
  const j = (await esb.transform(js, { ...o, target: 'es2020' })).code.trim();
  /* Prettier writes "--bg: #fff"; the space after a custom property's colon means nothing, so drop it */
  const c = (await esb.transform(css, { ...o, loader: 'css' })).code.trim().replace(/([{;](--[\w-]+)):\s+/g, '$1:');
  return { js: j, css: c };
}

export const page = (S, js, css) =>
  S.tpl.replace('/*@@CSS@@*/', () => css + '\n').replace('/*@@JS@@*/', () => js + '\n');

async function main() {
  const S = sources();
  const out = outArg || path.join(ROOT, 'index.html');
  if (check) {
    const m = await minify(S.js, S.css),
      have = fs.readFileSync(out, 'utf8');
    if (have !== page(S, m.js, m.css) && have !== page(S, S.js, S.css)) {
      console.error('index.html is out of date: run  node tools/build.mjs');
      process.exit(1);
    }
    console.log('index.html is up to date');
    return;
  }
  const m = dev ? { js: S.js, css: S.css } : await minify(S.js, S.css);
  const html = page(S, m.js, m.css);
  fs.writeFileSync(out, html);
  console.log(
    `wrote ${path.relative(ROOT, out)} v${S.v}: ${(html.length / 1024).toFixed(0)} KB from ${jsFiles().length} script and ${cssFiles().length} style files${dev ? ' (unminified)' : ''}`
  );
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
