// AC11 — going back through a project's history (specs/S-018.md line 154): earlier events load in
// pages, back to the project's first record, never all at once on opening. Real records:
// cases/d2/S018-D2-history.json (60 commits on Service-Desk's main). The page size is the Builder's;
// the spec gives none (d2-README open point D2-9), so this check holds only that 60 events are not all
// drawn on opening and that loading earlier pages reaches the first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, readOf, view, projectAddress, when } from './d2-lib.mjs';

const { file, data } = loadD2('S018-D2-history');

function drawn(r) {
  const s = new Set();
  for (const x of r.rows) {
    if (x.event) s.add(x.event);
    for (const id of x.rolled_up) s.add(id);
  }
  return s;
}

test('AC11: opening a project with 60 events does not draw them all at once, and offers earlier events', () => {
  const ev = readOf(data);
  // C2-AA: with every fold open, so that "not all at once" is the paging's, not the folding's
  const r = view(data, { address: projectAddress(ev[0].project), do: ['open folds'] });
  const d = drawn(r);
  assert.ok(d.size < ev.length, `${file}: all ${ev.length} events drawn on opening (folds opened)`);
  assert.ok(d.size > 0, 'no event drawn on opening');
  assert.ok(r.rows.some((x) => x.item === 'earlier'), 'no row to load earlier events');
  // what is drawn first is the newest part, ending at Now
  const newest = ev.reduce((a, b) => (when(b) > when(a) ? b : a));
  assert.ok(d.has(newest.id) || r.rows.some((x) => x.rolled_up.includes(newest.id)), 'the newest event is not drawn on opening');
});

test('AC11: loading earlier events, page by page, reaches the project\'s first record, each page adding to the last', () => {
  const ev = readOf(data);
  const address = projectAddress(ev[0].project);
  let before = drawn(view(data, { address, do: ['open folds'] })).size;
  let k = 0;
  let r;
  do {
    k += 1;
    r = view(data, { address, do: ['open folds', ...Array(k).fill('load earlier')] });
    const now = drawn(r).size;
    assert.ok(now >= before, `page ${k}: fewer events drawn (${now}) than before (${before})`);
    if (now === before) break;
    before = now;
  } while (k < 60);
  const d = drawn(r);
  const missing = ev.filter((e) => !d.has(e.id)).map((e) => e.id);
  assert.deepEqual(missing, [], `after ${k} pages, events never drawn`);
  assert.ok(!r.rows.some((x) => x.item === 'earlier'), 'a row to load earlier events after the first record is drawn');
});
