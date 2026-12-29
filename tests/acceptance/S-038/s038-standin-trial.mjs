// The proof's stand-in for the program that runs the trial's cases (README.md, "The trial's cases"): it makes the answer up
// from the lists, so that s038-trial.test.mjs can be seen to pass, and to catch each fault. Never the desk's. Check author.
//   S038_TRIAL=<this file> [S038_FAULT=wrong | quiet | key | missing | few | third | unmade | noq | untouched] [S038_HISTORY=1] node --test …/s038-trial.test.mjs
import fs from 'node:fs';
import { MADE, REAL, NEVER, NONE, UNTOUCHED } from './s038-trial.mjs';
const arg = (k) => process.argv[process.argv.indexOf(k) + 1]; const F = process.env.S038_FAULT || '';
const none = () => ({ guards: 0, notes: 0, key: {} }); const all = [...new Set([...MADE, ...REAL].map(([n]) => n).concat(NEVER))];
const at = arg('--on') === 'made-up' ? ['made-up'] : [...new Set(REAL.flatMap(([,, a]) => Object.entries(a).flatMap(([p, l]) => (Array.isArray(l) ? l.map((i) => `${p} ${i}`) : []))))].concat([1, 2, 3, 4, 5].map((i) => `PO ${i}`));
while (at.length > 1 && at.length < 20) at.push(`SD ${at.length}`);
const cases = at.flatMap((x) => all.map((name) => ({ name, at: x, confirmed: F === 'few' ? 1 : 60, wrong: 0, without: none(), otherwise: { rule: 0, key: {} } })));
if (F !== 'noq') for (const [n, k, p] of UNTOUCHED) { const x = cases.find((y) => y.name === n && y.at.startsWith(p)); if (x) x.otherwise.key[k] = 1; } if (F === 'untouched') cases[9].otherwise.rule = 1;
const by = new Map(cases.map((x) => [`${x.name}\n${x.at}`, x])); const bite = (n, how, a) => { const w = by.get(`${n}\n${a}`).without; w.guards = 2; if (how !== 'guards') w.notes = 1; if (how.startsWith('key ')) w.key[how.slice(4)] = 1; };
for (const [n, how] of MADE) if (at[0] === 'made-up') bite(n, how, 'made-up'); for (const [n, how, a] of REAL) if (at[0] !== 'made-up') for (const [p, l] of Object.entries(a)) if (p !== 'at least') for (const i of Array.isArray(l) ? l : [1, 2, 3, 4, 5].slice(0, F === 'third' ? l - 1 : l)) bite(n, how, `${p} ${i}`);
if (F === 'wrong') cases.find((x) => x.name === NEVER[3]).wrong = 1; if (F === 'quiet') cases.find((x) => x.without.notes && !Object.keys(x.without.key).length).without.notes = 0; if (F === 'key') cases.find((x) => 'bc' in x.without.key).without.key = {}; if (F === 'missing') cases.splice(cases.findIndex((x) => x.name === NEVER[0]), 1);
if (at[0] === 'made-up') for (const x of cases) if (NONE.includes(x.name) || (F === 'unmade' && x.name === NEVER[0])) { delete x.confirmed; delete x.wrong; delete x.without; x.none = true; }
fs.writeFileSync(arg('--out'), JSON.stringify({ cases }));
