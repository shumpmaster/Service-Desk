// join-test: S-018/J10
// J10 — the card-making code -> the home-screen widget's copy (P-004) (specs/S-018.md line 427), with AC37
// (line 216). While no copy is in src/widget/ (P-004 not built), the test passes by finding none there
// (AC37: "the check for this criterion and J10's test pass only by finding no copy there"); this checks
// only that the folder holds no file, and reads none. Once a copy is there, the adapter's kind
// `widget-list` (d3-README.md) runs the widget's copy on the same records as `waiting-list`, and the two
// lists must be the same. Real-on-real: the J4 cases' records.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadCases, runD3, waitingOf } from './d3-lib.mjs';

const dir = path.join(ROOT, 'src/widget');
const copyThere = () => fs.existsSync(dir) && fs.readdirSync(dir, { recursive: true }).some((f) => fs.statSync(path.join(dir, String(f))).isFile());

test('J10/AC37: the widget\'s copy and the desk\'s card-making code give the same waiting list for the same records (passes by finding no copy in src/widget/ while P-004 is not built)', () => {
  if (!copyThere()) return; // AC37: no copy, nothing regenerated; the check passes by finding none
  const errs = [];
  for (const { file, data } of loadCases('d3-j4')) {
    const desk = waitingOf(data).waiting;
    const w = runD3({ ...data, case: data.case + '-widget', kind: 'widget-list' });
    if (!Array.isArray(w.waiting)) { errs.push(`${file}: the widget's result.waiting is not a list`); continue; }
    const pick = (l) => JSON.stringify(l.map((e) => ({ id: e.id, project: e.project, kind: e.kind, name: e.name, title: e.title, due_at: e.due_at, changed_at: e.changed_at, rank: e.rank })));
    if (pick(w.waiting) !== pick(desk)) errs.push(`${file}: the widget's list differs from the desk's`);
  }
  assert.deepEqual(errs, []);
});
