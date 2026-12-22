// join-test: S-018/J12
// J12 — the weekly value record -> the desk's value targets (specs/S-018.md line 429), with AC43 (line 260).
// The adapter's kind `value-targets` (d3-README.md) reads a connected project's records as the desk reads
// them and returns, for V7, V8 and V9, the figure, unit, window and state the view shows. Real-on-real:
// the portfolio's real main (no value/ folder yet); AC43's own sample record on it (no such record exists).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, instant } from './d3-lib.mjs';

const cases = loadCases('d3-j12');
const show = (x) => JSON.stringify(x);

for (const { file, data } of cases) {
  test(`J12/AC43 ${data.case}: ${data.about}`, () => {
    const r = runD3(data);
    assert.ok(r.targets && typeof r.targets === 'object', 'result.targets is missing (d3-README.md, kind value-targets)');
    const errs = [];
    for (const [t, w] of Object.entries(data.expect_targets)) {
      const g = r.targets[t];
      if (!g) { errs.push(`${t}: not shown (V7, V8 and V9 each show beside the desk's others)`); continue; }
      if (g.state !== w.state) errs.push(`${t}: state ${show(g.state)}, not ${show(w.state)}`);
      if (show(g.figure) !== show(w.figure)) errs.push(`${t}: figure ${show(g.figure)}, not ${show(w.figure)} (shown as written; never a figure no record gives)`);
      for (const f of ['window_start', 'window_end']) if (w[f] && instant(g[f]) !== instant(w[f])) errs.push(`${t}: ${f} ${show(g[f])}, not ${w[f]} (the latest entry's window)`);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}
