// how many of the newest steps note everything, by the read that notes it: counts only
import { openRepo, wholeAt, timeOf } from './lib.mjs'; import { listAt, cutAt } from './engine.mjs';
const [key, days, ...ps] = process.argv.slice(2); const R = openRepo(key);
for (const i of ps.map(Number)) { const w0 = wholeAt(R, R.line[i]); const l = listAt(R, w0); const { N, job, J } = cutAt(R, w0, l, Number(days)); const o = {};
  for (const [id, e] of l.list) { if (timeOf(e) < N.cut) continue; const every = J.full(id).keys.has('*'); const own = J.notes.get(id).keys.has('*');
    const what = id.includes('/docs/LEDGER.md#') ? 'ledger ruling' : /\/_owner-/.test(id) ? `owner's words${/_owner-answer-q\d/.test(id) ? ' on a question' : ''}` : /#:(116|120)$/.test(id) ? 'spec' : 'the rest'; const c = o[what] ??= { steps: 0, every: 0, own: 0, named: 0 }; c.steps += 1; if (every) c.every += 1; if (own) c.own += 1; if (job.names.has(id)) c.named += 1; }
  console.log(key, i, JSON.stringify({ same: l.same, ...o })); }
