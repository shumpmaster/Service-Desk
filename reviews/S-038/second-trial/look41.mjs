// look41.mjs: written after the run. The third project's point 40, one case: counts only, nothing judged, no title or text.
import { NAMES, openRepo, wholeAt, formOf, recordsOf } from './lib.mjs'; import { listAt, cutAt, makeCase } from './engine.mjs';
const R = openRepo('po', new URL(`./git/${NAMES.po}`, import.meta.url).pathname); const w0 = wholeAt(R, R.line[40]); const own = listAt(R, w0); const cut0 = cutAt(R, w0, own, 14);
const x = makeCase(R, "spec: a recent verdict's pull request, merged since with commits naming an old spec", { at0: w0, own, cut0, days: 14 });
const was = new Map(w0.pulls.map((p) => [p.number, p])); const p = x.w1.pulls.find((q) => q.state === 'MERGED' && was.get(q.number).state !== 'MERGED');
const named = (w) => w.base.commits.filter((c) => new RegExp(`Merge pull request #${p.number} |\\(#${p.number}\\)`).test(c.commit.message.split('\n')[0]));
const f = formOf(R, x.w1); const m = (f.form || f).pulls.find((q) => q.number === p.number);
console.log({ before: was.get(p.number).state, namedInList: named(w0).length, namedNow: named(x.w1).length, madeUp: Boolean(m && m.from_merge), itsMergeKnown: Boolean(m && m.merge_commit_sha), commits: ((f.form || f).pull_commits || {})[p.number]?.length ?? 0 });
