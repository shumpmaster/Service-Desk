// The first rows of Model-Lab and of the operating model on a weak signal: no slower than the code before, timed in turns on
// one day (L-0282, in the place of L-0275's 6.0 seconds and S-036's 5.5; S-038 is named in it). How that is judged is S-049's
// rule and no other (L-0286): its 0.15 seconds, its looks at 16, 32, 48 and 64 rounds, and "can't tell" is no pass. The rule
// is read out of its locked script, as S-051's turns read it (S-051/s051-turns.mjs). Check author, 30 December 2026, from
// specs/S-038.md AC1 (frozen 2026-12-27). Not a test file; s038-turns.test.mjs tries it on made-up times.
import { judge, order, LOOKS, SLACK, ROUNDS } from '../S-051/s051-turns.mjs';
import { mid, time, byTurns } from './s038-judge.mjs';

export { order, LOOKS, SLACK, ROUNDS, byTurns };
const s = (n) => (Number.isFinite(n) ? n.toFixed(2) : n > 0 ? 'never' : 'no bound'); const signed = (n) => (Number.isFinite(n) ? `${n >= 0 ? '+' : ''}${n.toFixed(2)}` : 'no bound'); const told = (l) => `median ${s(mid(l))} s, from ${s(Math.min(...l))} to ${s(Math.max(...l))}`;
// The rounds that count: those where both openings are a weak phone's.
export const pairs = (before, now) => now.map((g, i) => [before[i], g]).filter(([b, g]) => b && g && !b.untrue && !g.untrue);
// { is: 'no slower' | 'slower' | 'unsure' | 'missed', n, by, low, high, said }. A time can be too good by `short`: a pass must
// hold with this work's times that much later too. `most`: the rounds of this look, and no more. A slowdown shown is a miss, whatever the error.
export function slower(before, now, most = Infinity) {
  const l = pairs(before, now).slice(0, most); const [was, is] = [l.map(([b]) => time(b, 'rows')), l.map(([, g]) => time(g, 'rows'))]; const n = l.length; if (was.includes(Infinity)) throw new Error('the setting is broken: the code before never showed its first rows, so there is nothing to compare with');
  if (is.includes(Infinity)) return { is: 'missed', n, said: `the first rows never showed, in ${is.filter((x) => x === Infinity).length} of ${n} rounds` }; if (!n) return { is: 'unsure', n, said: 'no round counts' };
  const d = is.map((x, i) => x - was[i]); const v = judge(d); if (v.is === 'no slower' && judge(d.map((x, i) => x + ((l[i][1].short || {}).rows || 0))).is !== 'no slower') v.is = 'unsure';
  return { ...v, n, said: `${n} rounds. Now: ${told(is)}. Before: ${told(was)}. By turns ${signed(v.by)} s, the truth between ${signed(v.low)} and ${signed(v.high)}` };
}
