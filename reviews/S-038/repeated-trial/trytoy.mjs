// node trytoy.mjs [part of a name] [place] : the whole machinery on the made-up project in toy/, before anything is frozen. Not a trial.
// KEY: sd (v3, here with the newest 20 pull requests kept, not 300) or po (none read but the open ones). TOY: repo or repo2 (no log).
import { openRepo, wholeAt } from './lib.mjs';
import { listAt, cutAt, runCase, nothing, filesOf, setFrom, EVERY, needsOf, at, lostOf } from './engine.mjs';
const [want = '', place = ''] = process.argv.slice(2); const toy = process.env.TOY || 'repo'; const key = process.env.KEY || 'sd';
const R = openRepo(key, new URL(`./toy/${toy}`, import.meta.url).pathname, new URL(`./toy/${toy === 'repo' ? 'pulls' : 'pulls2'}.json`, import.meta.url).pathname, 20);
const i = place ? Number(place) : R.line.length - 1; const w0 = wholeAt(R, R.line[i]); const l = listAt(R, w0); const days = 14; const c = cutAt(R, w0, l, days);
console.log(key, toy, 'point', i, 'steps', l.list.size, 'same list', l.same, 'named', c.job.names.size, 'of', c.job.newest, JSON.stringify(c.job.off), 'extra', c.job.extra.size, 'marks', c.J.unsaid.length, JSON.stringify(c.J.byKind), 'sessions', Object.keys(c.N.sessions).length, 'of', Object.keys(w0.sessions).length);
console.log('lost', JSON.stringify(lostOf(R, setFrom(R, filesOf(R, w0, l, c, true), w0.tree), c.J, w0)));
if (!place && !want) {
  const x = R.line.length - 13; const a0 = wholeAt(R, R.line[x]); const al = listAt(R, a0); const ac = cutAt(R, a0, al, days); console.log('same', al.same);
  for (const y of [1, 3, 6, 12]) { const w1 = wholeAt(R, R.line[x + y]); const g = at(R, a0, w1, ac); const C = g.decide(); const V = g.judged(C); const B = g.judged(g.decide({ bare: true })); console.log('from', x, 'by', y, 'wrong', V.wrong.length, V.wrong.slice(0, 3), V.two, 'control', B.wrong.length, 'all', C.all, C.n, 'silent', g.silent(C).out.length, JSON.stringify(C.grey), JSON.stringify(g.asked)); }
}
const none0 = nothing(R, w0, l, c); console.log('do nothing: wrong', none0.wrong.length, 'bare', [...none0.left.get('bare')]);
let bad = 0;
for (const name of EVERY.filter((n) => n.includes(want))) {
  let r; try { r = runCase(R, name, { at0: w0, own: l, cut0: c, days, none0 }); } catch (e) { console.log('BROKE', name, e.stack.split('\n').slice(0, 5).join(' | ')); bad += 1; continue; }
  if (!r) { console.log('none ', name); continue; } if (r.list) { console.log('LIST ', name); bad += 1; continue; }
  if (r.wrong.length || r.still.length) bad += 1; const n = needsOf(name);
  console.log(r.wrong.length || r.still.length ? 'WRONG' : n && !r.single[n] ? 'no use' : 'ok   ', name, '| ok', r.ok, '/', r.of, 'bare', r.bare.length, 'standing', r.standing, 'no notes', r.noNotes.length, JSON.stringify(r.single), JSON.stringify(r.guards), r.all || '', ...r.wrong.slice(0, 3).map((x) => `${x.id} ${x.why}`), process.env.GREY ? JSON.stringify(r.grey) : '');
}
console.log('bad', bad);
