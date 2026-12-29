// node six.mjs <sd|ml|po|toy> <days> <points> : why six of S-037's cases no longer go wrong without the rule, tried and not guessed. Counts only.
import { openRepo, wholeAt, formOf, firstSteps, sameOf } from './lib.mjs'; import { listAt, cutAt, makeCase, at, nothing } from './engine.mjs'; import { ALL_CASES as CASES } from './cases2.mjs';
const [k, days, ps] = process.argv.slice(2); const at_ = (x) => new URL(x, import.meta.url).pathname; const R = k === 'toy' ? openRepo('sd', at_('toy/repo'), at_('toy/pulls.json')) : openRepo(k);
const bare = (w0, l, c, w1) => { const still = nothing(R, w0, l, c).left.get('bare'); const x = at(R, w0, w1, c); return x.judged(x.decide({ bare: true })).wrong.filter((w) => !still.has(`${w.id} ${w.why}`)).map((w) => `${w.id.split('/')[2]}${(/#:\d+$/.exec(w.id) || [''])[0]} ${w.why}`); };
// the two readings as S-036 left them, and as they'd be without the word the job reads of a spec's earlier versions
const noWord = (w) => ({ ...w, base: { ...w.base, record_facts: { frozen: {}, words: {} } } });
const count = (o, x) => { o[x] = (o[x] || 0) + 1; }; const out = {};
for (const i of ps.split(',').map(Number)) {
  const w = wholeAt(R, R.line[i]); const l0 = listAt(R, w); const own = { at0: w, own: l0, cut0: cutAt(R, w, l0, Number(days)), days: Number(days) };
  for (const n of ['third 1a: a spec frozen with no day given, changed and changed back', 'third 1b: a spec frozen on this very day, changed and changed back', 'third 1c: an old spec frozen on a day still to come, changed and changed back', 'a recent spec frozen, its day not given']) { if (process.env.OPENER) break;
    const m = makeCase(R, n, own); if (!m || m.list) continue; const o = out[n] ??= {}; count(o, 'made');
    const steps = (a) => { const s = firstSteps(formOf(R, a), a.t); return new Map([...s].filter(([id]) => /\/other\/specs\/|\/commit\//.test(id))); };
    const said = (a, b) => [...a].filter(([id, e]) => { const f = b.get(id); return !f || (/#:/.test(id) ? sameOf(f, m.w1.commit) !== sameOf(e, m.w0.commit) : f.rolls_into !== e.rolls_into); }).length; // the list's spec steps and folds that a later reading has otherwise
    if (said(steps(m.w0), steps(m.w1))) count(o, 'with the word: the later reading moves a spec step or a fold'); if (said(steps(noWord(m.w0)), steps(noWord(m.w1)))) count(o, 'without it: the later reading moves one');
    const A = steps(m.w1); const B = steps(noWord(m.w1)); const f = (s) => [...s.keys()].filter((id) => /#:120$/.test(id)).length; if (f(A) > f(B)) count(o, 'a frozen step only by the word'); const P = at(R, m.w0, m.w1, m.c).P.steps; if (n.startsWith('a recent') && [...A].filter(([id]) => /#:120$/.test(id) && !B.has(id)).every(([id, e]) => P.has(id) && sameOf(P.get(id), m.w1.commit) === sameOf(e, m.w1.commit))) count(o, 'the phone makes that step as the whole reading does');
  }
  // the opener: as it stands, the head commit is made after the pull request was opened. Here half a minute before, too
  const name = 'opener: an open pull request, its head unsigned, that names an old session'; const f = CASES[name]; const o = out[name] ??= {};
  for (const [as, back] of [['as it is, wrong without the rule', false], ['its head made before the opening, wrong without the rule', true]]) {
    CASES[name] = back ? (kk) => f({ ...kk, commit: (c) => kk.commit(c.who === 'someone' ? { ...c, at: kk.w0.t + 20_000 } : c) }) : f; const m = makeCase(R, name, own); if (!m) continue; count(o, back ? 'made, earlier head' : 'made'); const y0 = at(R, m.w0, m.w1, m.c); if (y0.judged(y0.decide()).wrong.length) count(o, 'WRONG WITH THE RULE'); const x = bare(m.w0, m.l, m.c, m.w1); if (x.length) count(o, as); for (const y of x) count(o, `  ${back ? 'earlier head' : 'as it is'}: ${y}`);
  }
  CASES[name] = f;
}
console.log(k, ps, JSON.stringify(out, null, 1));
