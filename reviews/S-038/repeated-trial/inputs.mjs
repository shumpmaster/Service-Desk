// node inputs.mjs <sd|ml|po|toy> [history] : builds every case at every point of the run, and says only whether each input is one GitHub could
// give (engine.mjs cantBe). It confirms nothing, judges nothing and prints no verdict. `history`: the points themselves and the pushes after them.
import { NAMES, openRepo, wholeAt } from './lib.mjs';
import { listAt, cutAt, makeCase, cantBe, EVERY } from './engine.mjs';
const POINTS = { sd: [14, [237, 334, 431, 528, 625, 721, 818, 915, 1012, 1109]], ml: [3, [70, 85, 100, 114, 129]], po: [14, [8, 24, 40, 55, 71]], toy: [14, [48]] };
const [key, history] = process.argv.slice(2); const [days, points] = POINTS[key]; const here = new URL('.', import.meta.url).pathname;
const R = key === 'toy' ? openRepo('sd', `${here}toy/repo`, `${here}toy/pulls.json`) : openRepo(key, `${here}git/${NAMES[key]}`);
const kinds = (xs) => { const o = {}; for (const x of xs) { const k = x.replace(/^#\d+ /, '').replace(/^branch \S+/, 'branch').replace(/^#\d+/, 'a number'); (o[k] = o[k] || []).push((/^#(\d+)/.exec(x) || [])[1] || ''); } return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, key === 'po' ? v.length : `${v.length}: ${v.slice(0, 6).join(' ')}`])); };
const say = (what, xs) => console.log(xs.length ? 'CAN NOT BE' : 'can be', what, xs.length ? JSON.stringify(kinds(xs)) : '');
if (history) { const { setsOf, othersOf } = await import('./sets.mjs'); const at = new Set([...points, ...(key === 'sd' ? setsOf() : othersOf(key)).flatMap((j) => [j.i, j.i + j.k])]); let n = 0; for (const i of [...at].sort((a, b) => a - b)) { const x = cantBe(R, wholeAt(R, R.line[i])); if (x.length) say(`${key} ${i}`, x); else n += 1; } console.log(key, 'moments that can be', n, 'of', at.size); process.exit(0); }
let made = 0; let none = 0; let bad = 0;
// not mended, only counted: an open pull request of this repository whose branch is gone or stands at another commit (GitHub would have closed or moved it)
const loose = new Map(); const look = (name, w, i) => { const b = new Map(w.heads); for (const p of w.pulls) if (p.state === 'OPEN' && b.get(p.head) !== p.headSha) { loose.set(name, (loose.get(name) || new Set()).add(i)); return; } };
for (const i of points) {
  const w0 = wholeAt(R, R.line[i]); const own = listAt(R, w0); const cut0 = cutAt(R, w0, own, days);
  for (const name of EVERY) {
    if (key !== 'toy' && name.startsWith('key up')) continue; // as run40.mjs has it
    let c; try { c = makeCase(R, name, { at0: w0, own, cut0, days }); } catch (e) { if (!/GitHub can't|twice/.test(e.message)) throw e; bad += 1; made += 1; console.log('CAN NOT BE', key, i, name, '| at its list:', e.message.slice(0, 400)); continue; }
    if (!c) { none += 1; continue; } if (c.list) throw new Error(c.list); made += 1;
    look(name, c.w1, i); const xs = [...cantBe(R, c.w0), ...cantBe(R, c.w1, c.w0)]; if (xs.length) { bad += 1; say(`${key} ${i} ${name}`, xs); }
  }
  console.log('point', key, i, 'made so far', made, 'nothing of the kind', none, 'can not be', bad);
}
console.log('open pull request apart from its branch, results by case:', JSON.stringify(Object.fromEntries([...loose].map(([n, x]) => [n, x.size]))));
console.log('done', key);
