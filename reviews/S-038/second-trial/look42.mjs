// look42.mjs: written after the run. One case at Model-Lab 129, both readings of the steps it adds; saves no result.
import { NAMES, openRepo, wholeAt } from './lib.mjs'; import { listAt, cutAt, runCase } from './engine.mjs';
const R = openRepo('ml', new URL(`./git/${NAMES.ml}`, import.meta.url).pathname); const w0 = wholeAt(R, R.line[129]); const own = listAt(R, w0); const cut0 = cutAt(R, w0, own, 3);
const r = runCase(R, 'a branch rewritten, one deleted, new ones at an old and a new commit', { at0: w0, own, cut0, days: 3 });
const show = (s) => s && { when: s.when || s.at, title: String(s.title).slice(0, 60), rolls_into: s.rolls_into };
for (const id of r.P.steps.keys()) { if (own.list.has(id)) continue; console.log(id.slice(-60)); console.log('  whole', JSON.stringify(show(r.F.get(id)))); console.log('  phone', JSON.stringify(show(r.P.steps.get(id)))); }
console.log('grey', r.grey, 'wrong', r.wrong.length, 'bare', r.bare.length);
