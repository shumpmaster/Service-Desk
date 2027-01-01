// The proof's stand-in for the program that runs the trial's cases (README.md, "The trial's cases"): it makes the answer up
// from the lists, so that s038-trial.test.mjs can be seen to pass, and to catch each fault. Never the desk's. Check author.
//   S038_TRIAL=<this file> [S038_FAULT=wrong | quiet | key | missing | few | unmade | noq | untouched | half | under | moved | alone | skipped | kr] [S038_HISTORY=1] node --test …/s038-trial.test.mjs
// On history `half`: every entry at just as many of its places as are asked, and every case made where it couldn't be, which passes.
// `under`: one entry at one less. `moved`: the same, and at five new places instead. `unmade`: one case not made at one place where it could be;
// `skipped`: at 11 of them. `alone`: the kind `b` never missed. `kr`: both its places lost, and each of its cases at the other's.
import fs from 'node:fs';
import { MADE, REAL, ALONE, GUARDED, NEVER, NONE, UNMADE, UNTOUCHED, POINTS, pairs, least } from './s038-trial.mjs';
const arg = (k) => process.argv[process.argv.indexOf(k) + 1]; const F = process.env.S038_FAULT || ''; const small = arg('--on') === 'made-up';
const none = () => ({ guards: 0, notes: 0, key: {} }); const all = [...new Set([...MADE, ...REAL].map(([n]) => n).concat(NEVER))];
const cases = (small ? ['made-up'] : POINTS).flatMap((x) => all.map((name) => ({ name, at: x, confirmed: F === 'few' ? 1 : 60, wrong: 0, without: none(), otherwise: { rule: 0, key: {} } })));
const by = new Map(cases.map((x) => [`${x.name}\n${x.at}`, x])); const not = new Set(small ? NONE.map((n) => `${n}\nmade-up`) : UNMADE.flatMap(([n, a]) => pairs(n, a)));
if (F !== 'noq') for (const [n, k, p] of UNTOUCHED) for (const x of cases) if (x.name === n && x.at.startsWith(p)) x.otherwise.key[k] = 1; if (F === 'untouched') cases.find((x) => !not.has(`${x.name}\n${x.at}`)).otherwise.rule = 1;
const set = (k, how, v) => { const w = by.get(k).without; if (how.startsWith('key ')) w.key[how.slice(4)] = v; else w[how] = v; };
if (small) for (const [n, how] of MADE) { set(`${n}\nmade-up`, 'guards', 2); set(`${n}\nmade-up`, how, 1); }
else {
  const held = [...REAL, ...ALONE, ...GUARDED]; for (const [n, how, a] of held) for (const k of pairs(n, a)) set(k, how, 1); const cut = ([n, how, a], k) => pairs(n, a).slice(k).forEach((x) => set(x, how, 0)); const one = REAL.find(([n, , a]) => pairs(n, a).length > 5 && pairs(n, a).length < 11 && !UNMADE.some(([m]) => m === n));
  if (F === 'half') for (const e of held) cut(e, least(e[0], e[2])); if (F === 'under' || F === 'moved') cut(one, least(one[0], one[2]) - 1); if (F === 'moved') POINTS.map((p) => `${one[0]}\n${p}`).filter((k) => !pairs(one[0], one[2]).includes(k) && !not.has(k)).slice(0, 5).forEach((k) => set(k, one[1], 1));
  if (F === 'alone') cut(ALONE.find(([, how]) => how === 'key b'), 0); if (F === 'kr') { const kr = ALONE.find(([, how]) => how === 'key kr'); cut(kr, 0); pairs(kr[0], [...kr[2]].reverse()).forEach((k) => set(k, 'key kr', 1)); }
  if (F === 'unmade' || F === 'skipped') POINTS.map((p) => `${NEVER[0]}\n${p}`).filter((k) => !not.has(k)).slice(0, F === 'unmade' ? 1 : 11).forEach((k) => not.add(k));
}
if (F === 'unmade' && small) not.add(`${NEVER[0]}\nmade-up`); if (F === 'half' && !small) not.clear();
if (F === 'wrong') cases.find((x) => x.name === NEVER[3] && !not.has(`${x.name}\n${x.at}`)).wrong = 1; if (F === 'quiet') cases.find((x) => x.without.notes && !Object.keys(x.without.key).length).without.notes = 0; if (F === 'key') cases.find((x) => 'bc' in x.without.key).without.key = {};
for (const k of not) { const x = by.get(k); delete x.confirmed; delete x.wrong; delete x.without; delete x.otherwise; x.none = true; } if (F === 'missing') cases.splice(cases.findIndex((x) => x.name === NEVER[0]), 1);
fs.writeFileSync(arg('--out'), JSON.stringify({ cases }));
