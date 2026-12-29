// lookdays.mjs: after the run, judges nothing. How many days fit five times the history at 1158, day by day, worked out as fiveTimes() of engine.mjs does.
import { openRepo, wholeAt } from './lib.mjs'; import { listAt, cutAt } from './engine.mjs'; import { packedSize } from './rule.mjs'; import { packNotes } from './rule40.mjs';
const R = openRepo('sd', `${new URL('.', import.meta.url).pathname}git/Service-Desk`); const w0 = wholeAt(R, R.line[1158]); const l = listAt(R, w0);
for (const d of [14, 11, 8, 7, 6, 5, 4, 3]) {
  const c = cutAt(R, w0, l, d); const N = c.N; const size = packedSize(N, [...c.job.names, ...c.job.extra].map((x) => x.slice(R.repo.length + 1)).sort()); const g = packNotes(R, w0, N, l.list, c.J, c.job.names, 4);
  const grows = packedSize({ cut: 0, said: N.said, commits: [], files: Object.fromEntries(Object.entries(N.files).filter(([p]) => /^(dispatch-log|docs)\//.test(p))), group: { plans: N.group.plans, dispatch: N.group.dispatch }, sessions: {}, branches: N.branches, own: N.own, facts: N.facts, pulls: [] }, []);
  const big = Object.entries(N.files).map(([p, x]) => [p, Buffer.byteLength(x)]).sort((a, b) => b[1] - a[1]).slice(0, 2); const marks = 15 * c.J.unsaid.length;
  console.log(`${d} days: today ${size}; five times: records ${size + 4 * grows}, notes ${g.size}, marks ${marks}, together ${size + 4 * grows + g.size + marks}; largest record ${big.map((b) => b.join(' ')).join(', ')}`);
}
