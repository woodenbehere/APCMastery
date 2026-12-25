/* Lint for the app's sources. The code is five modules (tools/modules.json), each with its own scope: a name
   declared at the top of any file in a module counts as defined in every file of that module (tools/globals.json,
   rebuilt by `node tools/codemap.mjs`). Every module also sees `root` (the window it exports to) and the other
   modules' exports on window. */
import fs from 'node:fs';
const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const browser = {};
for (const g of read('./tools/browser-globals.json')) browser[g] = 'readonly';
const perModule = read('./tools/globals.json');
const rules = {
  'no-undef': 'error',
  'no-dupe-keys': 'error',
  'no-dupe-else-if': 'error',
  'no-duplicate-case': 'error',
  'no-self-assign': 'error',
  'no-unreachable': 'warn',
  'no-unsafe-negation': 'error',
  'no-cond-assign': ['warn', 'except-parens'],
  'use-isnan': 'error',
  'valid-typeof': 'error',
  'no-compare-neg-zero': 'error',
  'no-sparse-arrays': 'off',
  'no-constant-condition': 'off',
};
export default read('./tools/modules.json').map(m => {
  const globals = { ...browser, root: 'readonly', module: 'readonly', globalThis: 'readonly', SIM: 'readonly', CH: 'readonly' };
  for (const g of perModule[m.name] || []) globals[g] = 'writable';
  return {
    files: m.folders.map(f => `src/js/${f}/**/*.js`),
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules,
  };
});
