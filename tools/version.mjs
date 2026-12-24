#!/usr/bin/env node
/* Bumps the app's version. sw.js holds it (VERSION = "apcmastery-vN"); the build copies it into the footer and
   APP_VERSION, so the two can't drift apart. Then rebuilds index.html.
   Usage:  node tools/version.mjs        next version
           node tools/version.mjs 42     a given version */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, version } from './build.mjs';
const now = +version(),
  next = process.argv[2] ? +process.argv[2] : now + 1;
if (!(next > now)) throw new Error(`new version ${next} must be above ${now}`);
const f = path.join(ROOT, 'sw.js');
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/apcmastery-v\d+/, 'apcmastery-v' + next));
console.log(`v${now} → v${next}`);
execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build.mjs')], { stdio: 'inherit' });
