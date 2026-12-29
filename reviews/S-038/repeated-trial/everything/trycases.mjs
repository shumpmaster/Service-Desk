// node trycases.mjs <sd|ml|po|toy> <i> <days> <regex> : cases tried at one point, with their controls. Counts only.
import { openRepo, wholeAt } from './lib.mjs'; import { listAt, cutAt, runCase, nothing, EVERY } from './engine.mjs';
const [k, i, days, re] = process.argv.slice(2); const key = k === 'toy' ? 'sd' : k; const R = k === 'toy' ? openRepo('sd', new URL('toy/repo', import.meta.url).pathname, new URL('toy/pulls.json', import.meta.url).pathname) : openRepo(key);
const w0 = wholeAt(R, R.line[i]); const l = listAt(R, w0); const cut0 = cutAt(R, w0, l, Number(days)); const own = { at0: w0, own: l, cut0, days: Number(days), none0: nothing(R, w0, l, cut0) };
for (const n of EVERY.filter((x) => new RegExp(re).test(x))) { const r = runCase(R, n, own); console.log(k, i, n, r ? JSON.stringify(r.list ? r : { wrong: r.wrong.length, ok: r.ok, of: r.of, newer: r.newer, bare: r.bare.length, noNotes: r.noNotes.length, single: r.single, guards: r.guards, silent: r.silent }) : 'none'); }
