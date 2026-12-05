// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9, 5631ec2f; item/P-005
// at aeaf4bef) before any work exists. Stdlib only. It supersedes, for S-019, the tests of
// tests/acceptance/S-018/d2-j14-last-look.test.mjs that the spec's section "Locked checks whose meaning S-019 changes" changes
// (specs/S-019.md:723): J14, AC50, the address only.
// Below the marker line is S-018's file with only those tests kept, each address written out moved under `#/t/`
// (and `#\/` in a pattern under `#\/t\/`), and its imports of S-018's standing helpers naming S-018's files;
// nothing else differs (s019-ledger.test.mjs holds that). Its import of ./d2-lib.mjs or ./d3-lib.mjs is S-019's copy.
// The tests of the S-018 file not copied here stand and run from tests/acceptance/S-018/ (run.cjs).
// ---- copied from tests/acceptance/S-018/d2-j14-last-look.test.mjs ----
// join-test: S-018/J14
// J14 — the last look -> the bell, the new marks and home's project line (specs/S-018.md line 431),
// with AC50 (line 164). Real-on-real: the events are the reader's, from the 60 real commits of
// cases/d2/S018-D2-history.json; the last look is a moment between them. The count the test expects is
// worked out from those same events by J14's rule: per project, the events whose occurred_at (else
// recorded_at) is after the last look, each rolled-up event counted in the step it rolls into, waiting
// steps left out, an event whose time is "not recorded" not counted (d2-README open point D2-5).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, readOf, view, has, flat, when, iso, projectAddress, instant, deskKey } from './d2-lib.mjs';

const { file, data } = loadD2('S018-D2-history');
const FIRST_LABEL = 'Since you last looked: nothing to compare yet, this is your first look';
const FIRST_SHEET = 'Nothing to compare yet: this is your first look';

function expected(events, look) {
  const t = instant(look);
  const per = {};
  for (const e of events) {
    if (e.waits_on_owner) continue;
    const w = when(e);
    if (Number.isNaN(w) || !(w > t)) continue;
    const step = e.rolls_into || e.id;
    (per[e.project] ||= new Set()).add(step);
  }
  return Object.fromEntries(Object.entries(per).map(([p, s]) => [p, s.size]));
}
function middle(events) {
  const ts = events.map(when).filter((x) => !Number.isNaN(x)).sort((a, b) => a - b);
  return iso(Math.floor((ts[Math.floor(ts.length / 2)] + ts[Math.floor(ts.length / 2) - 1]) / 2));
}

test('J14: the bell, its label and each project\'s count read the last look: events after it, rolled-up ones in their step, waiting ones left out (AC50)', () => {
  const events = readOf(data);
  const look = middle(events);
  const want = expected(events, look);
  const total = Object.values(want).reduce((a, b) => a + b, 0);
  assert.ok(total > 0, `${file}: no event after the chosen last look ${look}`);
  const r = view(data, { address: '#/t/bell', device: { last_look: look } });
  assert.equal(r.bell.dot, true, 'something is new, so the bell carries its dot');
  for (const [p, n] of Object.entries(want)) assert.equal(r.bell.counts[p], n, `${p}: the bell counts ${r.bell.counts[p]}, J14's rule gives ${n} after ${look}`);
  assert.ok(flat(r.bell.label).includes(`New since you last looked: ${total}`), `the label ${JSON.stringify(r.bell.label)} is not "New since you last looked: ${total}"`);
  assert.equal(r.last_look, look, 'the last look kept on the device is the one it held');
  // the same count on the project's page and home's project line (NewMark, ProjectLine)
  for (const [p, n] of Object.entries(want)) {
    const page = view(data, { address: projectAddress(p), device: { last_look: look } });
    assert.ok(has(page, `${n} new since you looked`), `${p}: the phase heading does not read "${n} new since you looked" (NewMark)`);
    assert.equal(page.bell.counts[p], n, `${p}: the project's page reads another count`);
    const newRows = page.rows.filter((x) => x.marks.includes('new'));
    assert.ok(newRows.length > 0, `${p}: no row carries the new dot`);
  }
});

test('J14: Mark as seen writes the moment it was pressed and clears every count, dot and new mark', () => {
  const events = readOf(data);
  const look = middle(events);
  const r = view(data, { address: '#/t/bell', device: { last_look: look }, do: ['mark as seen'] });
  assert.equal(instant(r.last_look), instant(data.now), `the last look kept is ${r.last_look}, not the moment of Mark as seen (${data.now})`);
  assert.equal(r.bell.dot, false);
  for (const [p, n] of Object.entries(r.bell.counts)) assert.equal(n, 0, `${p} still counts ${n}`);
  const page = view(data, { address: projectAddress(events[0].project), device: { last_look: r.last_look } });
  assert.equal(page.rows.filter((x) => x.marks.includes('new')).length, 0, 'rows still marked new after Mark as seen');
});

test('J14: no last look (a first open, storage cleared) -> the first-open state: no dot, no count, no new mark, the first-look words (AC50)', () => {
  for (const address of ['#/t/bell', '#/t/', projectAddress(readOf(data)[0].project)]) {
    const r = view(data, { address, device: { last_look: null } });
    assert.equal(r.bell.dot, false, `${address}: a dot with no last look`);
    assert.ok(Object.values(r.bell.counts).every((n) => n === 0), `${address}: counts with no last look`);
    assert.ok(flat(r.bell.label).includes(flat(FIRST_LABEL)), `${address}: the bell's label is ${JSON.stringify(r.bell.label)}`);
    assert.equal(r.rows.filter((x) => x.marks.includes('new')).length, 0, `${address}: rows marked new with no last look`);
    assert.ok(!/\d+ new since you looked/.test(flat(r.text)), `${address}: a "new since you looked" count with no last look`);
    if (address === '#/t/bell') assert.ok(has(r, FIRST_SHEET), `the bell's sheet does not say "${FIRST_SHEET}"`);
  }
});

test('J14: storage that cannot be written -> the first-open state each time, and Mark as seen says it cannot be kept on this device', () => {
  const r = view(data, { address: '#/t/bell', device: { last_look: 'unwritable' }, do: ['mark as seen'] });
  assert.equal(r.bell.dot, false);
  assert.equal(r.last_look, null);
  assert.ok(/can(no|')t be kept on this device/i.test(flat(r.text)), 'Mark as seen does not say it cannot be kept on this device');
  const again = view(data, { address: '#/t/bell', device: { last_look: 'unwritable' } });
  assert.ok(flat(again.bell.label).includes(flat(FIRST_LABEL)), 'not the first-open state when storage cannot be written');
});

test('J14: an event whose time is "not recorded" is never counted as new', () => {
  const c = loadD2('S018-D2-J3-times').data;
  const r = view(c, { address: '#/t/bell', device: { last_look: '2000-01-01T00:00:00Z' } });
  const want = expected(c.events, '2000-01-01T00:00:00Z')[c.events[0].project] || 0;
  const p = deskKey(r.bell.counts, c.events[0].project); // the desk's own key for the project
  assert.equal(r.bell.counts[p], want, `the bell counts ${r.bell.counts[p]}; the two events with no time are not new, so ${want}`);
});
