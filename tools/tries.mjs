/* Live examples ("try" blocks) for the Code Compendium.

   A chapter or explanation can hold a block like this:

     ```try
     id: exp-curve                      unique name (also where edits are saved on the reader's device)
     title: How much experience each level needs
     kind: rules                        art | music | rules | logic (sets the icon and the hint text)
     show: expAt, EXP_NEXT_PTS          the game's own code to put in the editor, copied from src/js on every build
     pull: makeBus                      more of the game to load (what "show" and the code below need is found by itself)
     cut: S                             names never to load (the example sets them up itself)
     inputs: Level 5 = 5 | Level 40 = 40    buttons; the chosen one is the variable `input`
     ideas: Double EXP_MUL | Make level 99 the top   things to try, shown under the example
     ---
     table(...)                         the "try it" code that uses the game's code and shows a result
     ```

   SND.build in show/pull means the function build inside the SND module (a const set to an arrow function that runs
   at once). The game's code is never rewritten: what the editor shows is the source text, and what runs beside it is
   the rest of the game's declarations that the example needs, found by following names from one declaration to the
   next. Declarations of values are loaded one by one inside try { }, so one that needs the real page (a canvas on
   screen, say) is skipped instead of stopping the example. */
import path from 'node:path';

const walk = (n, f, parent) => {
  if (!n || typeof n.type !== 'string') return;
  if (f(n, parent) === false) return;
  for (const k in n) {
    if (k === 'start' || k === 'end' || k === 'loc') continue;
    const v = n[k];
    if (Array.isArray(v)) for (const c of v) walk(c, f, n);
    else if (v && typeof v.type === 'string') walk(v, f, n);
  }
};
/* names a piece of code reads from outside itself (an over-careful guess: a name declared anywhere inside counts as
   local everywhere inside) */
function freeNames(node) {
  const used = new Set(),
    local = new Set();
  const pattern = p =>
    walk(p, (x, par) => {
      if (x.type === 'Identifier' && !(par && par.type === 'Property' && par.key === x && !par.shorthand) && !(par && par.type === 'AssignmentPattern' && par.right === x)) local.add(x.name);
      if (x.type === 'AssignmentPattern') {
        pattern(x.left);
        walk(x.right, collect);
        return false;
      }
      if (x.type === 'Property' && x.computed) walk(x.key, collect);
    });
  const collect = (n, parent) => {
    if (/Function/.test(n.type)) {
      if (n.id) local.add(n.id.name);
      for (const p of n.params) pattern(p);
    } else if (n.type === 'VariableDeclarator') pattern(n.id);
    else if (n.type === 'ClassDeclaration' || n.type === 'ClassExpression') {
      if (n.id) local.add(n.id.name);
    } else if (n.type === 'CatchClause' && n.param) pattern(n.param);
    else if (n.type === 'Identifier') {
      if (parent && parent.type === 'MemberExpression' && parent.property === n && !parent.computed) return;
      if (parent && parent.type === 'Property' && parent.key === n && !parent.computed && !parent.shorthand) return;
      if (parent && (parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') && parent.key === n && !parent.computed) return;
      if (parent && (parent.type === 'LabeledStatement' || parent.type === 'BreakStatement' || parent.type === 'ContinueStatement')) return;
      used.add(n.name);
    }
  };
  walk(node, collect);
  for (const n of local) used.delete(n);
  return used;
}
/* the names a statement changes: SPR[k].grey = …, LIST.push(…), Object.assign(T, …) */
const MUTATE = new Set(['push', 'unshift', 'splice', 'set', 'add', 'delete', 'sort', 'fill']);
const rootOf = n => {
  while (n && (n.type === 'MemberExpression' || n.type === 'ChainExpression')) n = n.type === 'ChainExpression' ? n.expression : n.object;
  return n && n.type === 'Identifier' ? n.name : null;
};
function targetsOf(st) {
  const out = new Set();
  walk(st, n => {
    if (/Function/.test(n.type)) return false;
    if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression') out.add(rootOf(n.left));
    else if (n.type === 'UpdateExpression' && n.argument.type === 'MemberExpression') out.add(rootOf(n.argument));
    else if (n.type === 'UnaryExpression' && n.operator === 'delete') out.add(rootOf(n.argument));
    else if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && !n.callee.computed) {
      const m = n.callee.property.name;
      if (MUTATE.has(m)) out.add(rootOf(n.callee.object));
      else if (m === 'assign' && rootOf(n.callee.object) === 'Object' && n.arguments[0]) out.add(rootOf(n.arguments[0]));
    }
  });
  out.delete(null);
  return out;
}
const iifeBody = init => {
  if (!init || init.type !== 'CallExpression' || init.arguments.length) return null;
  const f = init.callee;
  if (!/FunctionExpression|ArrowFunctionExpression/.test(f.type) || f.params.length || f.body.type !== 'BlockStatement') return null;
  return f.body.body;
};

/* every declaration of the game, in the order the game runs them */
export function indexGame(GAME, acorn) {
  const D = new Map(); /* key ('name' or 'NS.name') -> decl */
  const STMTS = [];
  let order = 0;
  for (const F of GAME) {
    const comments = [];
    const ast = acorn.parse(F.code, { ecmaVersion: 'latest', allowReturnOutsideFunction: true, locations: true, onComment: comments });
    const lead = node => {
      /* the comment lines right above a declaration travel with it */
      let s = node.start;
      for (let i = comments.length - 1; i >= 0; i--) {
        const c = comments[i];
        if (c.end > s) continue;
        const gap = F.code.slice(c.end, s);
        if (!/^[ \t]*\n?[ \t]*$/.test(gap)) break;
        const lineStart = F.code.lastIndexOf('\n', c.start - 1) + 1;
        if (F.code.slice(lineStart, c.start).trim()) break;
        if (/^\s*#?region|^\s*#endregion/.test(c.value)) break;
        s = c.start;
      }
      return s;
    };
    const lineAt = pos => F.code.slice(0, pos).split('\n').length;
    /* the text shown in the editor: with the comments above it and a comment at the end of its last line, moved
       left if it sat inside a module */
    const shownOf = (a, b) => {
      const ls = F.code.lastIndexOf('\n', a - 1) + 1;
      const rest = F.code.slice(b, (F.code.indexOf('\n', b) + 1 || F.code.length + 1) - 1);
      if (/^\s*(\/\*.*\*\/|\/\/.*)\s*$/.test(rest)) b += rest.length;
      const lines = (F.code.slice(ls, a).replace(/\S/g, ' ') + F.code.slice(a, b)).split('\n');
      const pad = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
      return lines.map(l => l.slice(pad)).join('\n');
    };
    const addScope = (body, ns) => {
      for (const st of body) {
        const at = ++order;
        if (st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration') {
          const key = (ns ? ns + '.' : '') + st.id.name;
          if (!D.has(key))
            D.set(key, { key, name: st.id.name, ns, fn: st.type === 'FunctionDeclaration', cls: st.type === 'ClassDeclaration', text: F.code.slice(st.start, st.end), shown: shownOf(lead(st), st.end), init: null, names: [st.id.name], free: freeNames(st), order: at, p: F.p, l: st.loc.start.line });
        } else if (st.type === 'VariableDeclaration') {
          for (const d of st.declarations) {
            const names = [];
            walk(d.id, (x, par) => {
              if (x.type === 'Identifier' && !(par && par.type === 'Property' && par.key === x && !par.shorthand) && !(par && par.type === 'AssignmentPattern' && par.right === x)) names.push(x.name);
            });
            const one = st.declarations.length === 1;
            const text = one ? F.code.slice(st.start, st.end) : `${st.kind} ${F.code.slice(d.start, d.end)};`;
            const shown = one ? shownOf(lead(st), st.end) : text;
            const free = d.init ? freeNames(d.init) : new Set();
            if (d.id.type !== 'Identifier') for (const n of freeNames({ type: 'Program', body: [{ type: 'ExpressionStatement', expression: d.id }] })) if (!names.includes(n)) free.add(n);
            const entry = { name: names[0], ns, fn: false, kind: st.kind, pattern: d.id.type !== 'Identifier' ? F.code.slice(d.id.start, d.id.end) : null, init: d.init ? F.code.slice(d.init.start, d.init.end) : 'undefined', text, shown, names, free, order: at, p: F.p, l: lineAt(d.start) };
            for (const n of names) {
              const key = (ns ? ns + '.' : '') + n;
              if (!D.has(key)) D.set(key, { ...entry, key });
            }
            /* a module: a const set to a function that runs at once; its inner declarations can be shown one by one */
            const inner = !ns && d.id.type === 'Identifier' && iifeBody(d.init);
            if (inner) addScope(inner, d.id.name);
          }
        } else if (!ns) {
          /* a statement that changes tables the game declared (SPR[k].grey = …, EXTRA_TILES.push(…)) */
          const S = { text: F.code.slice(st.start, st.end), free: freeNames(st), targets: targetsOf(st), order: at, p: F.p };
          STMTS.push(S);
          /* MON_ART.slime = (a, C, sh) => {…}: can be shown in the editor like a declaration */
          const x = st.type === 'ExpressionStatement' && st.expression;
          /* openParty = function () {…} in ui/0670: a whole replacement, shown as openParty@0670 */
          if (x && x.type === 'AssignmentExpression' && x.operator === '=' && x.left.type === 'Identifier' && /Function/.test(x.right.type)) {
            const key = x.left.name + '@' + path.basename(F.p).slice(0, 4);
            if (!D.has(key)) D.set(key, { key, name: key, ns: null, fn: false, assign: S, text: S.text, shown: shownOf(lead(st), st.end), names: [], free: S.free, order: at, p: F.p, l: st.loc.start.line });
          }
          /* APC Mastery: any dotted name, so SIM.arc.override and SIM.sysid.fitARX can be shown too */
          const dotted = n => (n.type === 'Identifier' ? n.name : n.type === 'MemberExpression' && !n.computed && n.property.type === 'Identifier' && dotted(n.object) ? dotted(n.object) + '.' + n.property.name : null);
          if (x && x.type === 'AssignmentExpression' && x.operator === '=' && x.left.type === 'MemberExpression' && dotted(x.left)) {
            const key = dotted(x.left);
            if (!D.has(key)) D.set(key, { key, name: key, ns: null, fn: false, assign: S, text: S.text, shown: shownOf(lead(st), st.end), names: [], free: S.free, order: at, p: F.p, l: st.loc.start.line });
          }
        }
      }
    };
    addScope(ast.body, null);
  }
  return { D, STMTS };
}

const parseSpec = src => {
  const m = src.match(/^([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { err: 'needs a line with only --- between the settings and the code' };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const k = line.match(/^(\w+):\s*(.*)$/);
    if (k) meta[k[1]] = k[2].trim();
  }
  return { meta, driver: m[2].replace(/\s+$/, '') + '\n' };
};
const list = s => (s || '').split(/[,\s]+/).filter(Boolean);
export const SPLIT = '// ── Try it ──';

/* one example: the code for the editor, and the game code that runs before (early) and after (late) its top part */
export function buildTry(idx, src, acorn) {
  const { D, STMTS } = idx;
  const { meta, driver, err } = parseSpec(src);
  if (err) return { problems: [err] };
  const problems = [];
  const id = meta.id;
  if (!id || !/^[a-z0-9-]+$/.test(id)) problems.push(`try block needs an id made of a-z, 0-9 and - (got "${id}")`);
  const resolve = (name, ns) => (ns && D.has(ns + '.' + name) ? ns + '.' + name : D.has(name) ? name : null);
  const show = list(meta.show).map(n => {
    if (!D.has(n)) problems.push(`${id}: show: ${n} is not declared in the game`);
    return n;
  });
  /* stub: names loaded as an empty object instead of the game's (MAPS holds every map; one example needs one) */
  const stubs = list(meta.stub);
  const cut = new Set([...list(meta.cut), ...stubs]);
  let drv;
  try {
    drv = acorn.parse(driver, { ecmaVersion: 'latest', allowReturnOutsideFunction: true });
  } catch (e) {
    problems.push(`${id}: the try-it code doesn't parse: ${e.message}`);
    return { problems };
  }
  /* the declarations the example needs, following names */
  const need = new Set();
  const viaStmt = new Set(); /* names loaded only because a table-filling statement needed them */
  const edges = new Map();
  const add = (key, via) => {
    if (!key || need.has(key) || cut.has(key) || cut.has(D.get(key).name)) return;
    need.add(key);
    if (via) viaStmt.add(key);
    const d = D.get(key);
    const out = new Set();
    for (const n of d.free) {
      const k = resolve(n, d.ns);
      if (k && k !== key) out.add(k);
    }
    edges.set(key, out);
    for (const k of out) add(k, via);
  };
  for (const n of show) if (D.has(n)) add(n);
  for (const n of list(meta.pull)) {
    if (!D.has(n)) problems.push(`${id}: pull: ${n} is not declared in the game`);
    else add(n);
  }
  /* names in the try-it code: the game's globals, or the inner names of the modules it shows */
  const nsOf = new Set([...show, ...list(meta.pull)].filter(k => D.has(k) && D.get(k).ns).map(k => D.get(k).ns));
  const inputSrc = (meta.inputs || '')
    .split('|')
    .map(x => x.split('=').slice(1).join('='))
    .filter(x => x.trim())
    .map(x => `(${x});`)
    .join('\n');
  let inp = { type: 'Program', body: [] };
  try {
    inp = acorn.parse(inputSrc, { ecmaVersion: 'latest' });
  } catch (e) {
    problems.push(`${id}: an input doesn't parse: ${e.message}`);
  }
  for (const n of new Set([...freeNames(drv), ...freeNames(inp)])) {
    let k = resolve(n, null);
    for (const ns of nsOf) if (!k && D.has(ns + '.' + n)) k = ns + '.' + n;
    add(k);
  }
  /* statements that fill in tables the example loads (SPR[k].grey = …) come too, with what they need, except for
     tables listed in bare: (MON_ART holds every monster's drawing; an example showing one wants only that one) */
  const bare = new Set(list(meta.bare));
  const shownStmts = new Set(show.filter(k => D.has(k) && D.get(k).assign).map(k => D.get(k).assign));
  /* how much code a declaration brings with it (stops counting at the limit) */
  const weightMemo = new Map();
  const weight = (k0, limit = 20001) => {
    if (weightMemo.has(k0)) return weightMemo.get(k0);
    const seen = new Set([k0]),
      todo = [k0];
    let w = 0;
    while (todo.length && w < limit) {
      const d = D.get(todo.pop());
      w += d.text.length;
      for (const n of d.free) {
        const k = resolve(n, d.ns);
        if (k && !seen.has(k) && !need.has(k) && !cut.has(k)) {
          seen.add(k);
          todo.push(k);
        }
      }
    }
    weightMemo.set(k0, w);
    return w;
  };
  for (let grew = true; grew; ) {
    grew = false;
    for (const s of STMTS) {
      /* only short statements: a big block that also adds to a table is a feature of its own, not the table's filling */
      if (s.used || shownStmts.has(s) || s.text.length > 1500 || /\bhook\(|\blayer\(/.test(s.text)) continue;
      if (![...s.targets].some(n => need.has(n) && !viaStmt.has(n) && !bare.has(n))) continue;
      /* …and only if what it needs besides is small (SPR's grey palettes need greyOf; a building that adds a solid
         tile and also touches every map is left out) */
      const extra = [...s.free].map(n => resolve(n, null)).filter(k => k && !need.has(k) && !cut.has(k));
      if (extra.some(k => weight(k) > 20000)) continue;
      s.used = true;
      const before = need.size;
      for (const n of s.free) add(resolve(n, null), true);
      if (need.size !== before) grew = true;
    }
  }
  for (const s of STMTS) delete s.used;
  /* the shown code may also use names from its own module */
  /* names in one run share one scope: two modules' inner names must not collide */
  const byName = new Map();
  for (const k of need) {
    const d = D.get(k);
    for (const n of d.names) {
      if (byName.has(n) && byName.get(n) !== k && D.get(byName.get(n)).text !== d.text) problems.push(`${id}: two different declarations named ${n} are needed (${byName.get(n)} and ${k}); add one of them to cut:`);
      byName.set(n, k);
    }
  }
  const shownSet = new Set(show);
  /* value declarations whose start-up value needs the shown code wait until after it (late) */
  const late = new Set();
  const reach = (k, seen = new Set()) => {
    if (shownSet.has(k)) return true;
    if (seen.has(k)) return false;
    seen.add(k);
    for (const e of edges.get(k) || []) if (reach(e, seen)) return true;
    return false;
  };
  for (const k of need) if (!shownSet.has(k) && !D.get(k).fn && [...(edges.get(k) || [])].some(e => reach(e))) late.add(k);
  /* the same declaration under several names (const a = 1, b = 2 is two; [a, b] = f() is one) is emitted once */
  const emitted = new Set();
  const emit = d => {
    if (emitted.has(d.text + '@' + d.order)) return '';
    emitted.add(d.text + '@' + d.order);
    /* functions and classes are emitted as written (a class has no init to assign) */
    if (d.fn || d.cls) return d.text + '\n';
    const v = `var ${d.names.join(', ')};\n`;
    const set = d.pattern ? (d.pattern.startsWith('{') ? `(${d.pattern} = ${d.init})` : `${d.pattern} = ${d.init}`) : `${d.name} = ${d.init}`;
    return `${v}try {\n${set};\n} catch (e) { __skip(${JSON.stringify(d.names.join(', '))}, e); }\n`;
  };
  const decls = [...need].filter(k => !shownSet.has(k) && !D.get(k).assign).map(k => D.get(k));
  const shownDecls = show.filter(n => D.has(n)).map(n => D.get(n));
  const pulledStmts = new Set([...need].filter(k => D.get(k).assign && !shownSet.has(k)).map(k => D.get(k).assign));
  const loaded = new Set([...need].flatMap(k => D.get(k).names));
  const stmts = STMTS.filter(s => {
    const names = [...s.free].filter(n => D.has(n));
    if (shownStmts.has(s) || /\bhook\(|\blayer\(/.test(s.text)) return false;
    if (pulledStmts.has(s)) return true;
    if ([...s.targets].some(n => bare.has(n))) return false;
    return names.length && names.every(n => loaded.has(n));
  });
  const all = [...decls.map(d => ({ d, late: late.has(d.key) })), ...stmts.map(s => ({ s, late: [...s.free].some(n => D.has(n) && reach(n)) }))].sort((a, b) => (a.d || a.s).order - (b.d || b.s).order);
  let early = stubs.map(n => `var ${n} = {};\n`).join(''),
    lateCode = '';
  for (const x of all) {
    const code = x.d ? emit(x.d) : `try {\n${x.s.text}\n} catch (e) { __skip('a statement in ${path.basename(x.s.p)}', e); }\n`;
    if (x.late) lateCode += code;
    else early += code;
  }
  /* the editor: the game's own code, then the try-it code */
  const seenText = new Set();
  const shownText = shownDecls
    .sort((a, b) => a.order - b.order)
    .filter(d => !seenText.has(d.text) && seenText.add(d.text))
    .map(d => `// From ${d.p.replace(/^src\/js\//, '')}, line ${d.l}${d.ns ? ` (inside ${d.ns})` : ''}\n${d.shown}`)
    .join('\n\n');
  const code = shownText ? `${shownText}\n\n${SPLIT}${'─'.repeat(30)}\n${driver}` : driver;
  /* a shown function that later files wrap isn't the whole story: say so, or the example must not show it */
  const hooked = show.filter(n => idx.hooked && idx.hooked.has(n));
  for (const n of hooked) if (!list(meta.hooked).includes(n)) problems.push(`${id}: ${n} is changed by later hooks; add "hooked: ${n}" once the text around the example says what they add`);
  if (early.length + lateCode.length > 400000) problems.push(`${id}: needs ${Math.round((early.length + lateCode.length) / 1000)} KB of the game; cut: something`);
  const inputs = (meta.inputs || '')
    .split('|')
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => {
      const m = s.match(/^(.*?)\s*=\s*([\s\S]+)$/);
      return m ? [m[1], m[2]] : [s, JSON.stringify(s)];
    });
  return {
    problems,
    id,
    out: {
      id,
      title: meta.title || id,
      kind: meta.kind || 'logic',
      code,
      early,
      late: lateCode,
      inputs,
      ideas: (meta.ideas || '').split('|').map(s => s.trim()).filter(Boolean),
      src: shownDecls.map(d => [d.ns ? d.ns + '.' + d.name : d.name, d.p, d.l]),
      hooked,
      time: +meta.time || undefined,
      play: meta.play === 'yes' || undefined,
      size: early.length + lateCode.length,
    },
  };
}
