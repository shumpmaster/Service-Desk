// AC42 — Monitoring V9: the weekly hand check's export (specs/S-018.md line 259).
// The adapter's kind `hand-check` (d3-README.md) runs the script in the desk's tools (src/tools/) for a
// chosen week on a read's records and returns what it exports: a sample of up to 20 events and every step
// that waited on the owner that week, each with every field it showed and the record it names. Real-on-real:
// Service-Desk's main at db65bf82 (the J4 case of 17 November), week 2026-W47 on Chicago's clock. The
// script "reads nothing but the records and the desk's own code": it runs with the network refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3, caseByName, clone, instant } from './d3-lib.mjs';
import { readEvents, eventFormErrors, sourceOk } from './s018-lib.mjs';

const base = caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17-answered');
const WEEK = { name: '2026-W47', start: '2026-11-16T06:00:00Z', end: '2026-11-23T06:00:00Z' };
const show = (x) => JSON.stringify(x);
function exportWeek() {
  const r = runD3({ ...clone(base), case: 'S018-D3-AC42-2026-W47', kind: 'hand-check', week: WEEK.name,
    about: 'the hand check\'s export for 2026-W47 on Service-Desk\'s main at db65bf82', spec: ['AC42 line 259'] });
  if (!Array.isArray(r.events) || !Array.isArray(r.steps)) throw new Error('result is not { events: [...], steps: [...] } (d3-README.md, kind hand-check)');
  return r;
}
const inWeek = (e) => [e.occurred_at, e.recorded_at].some((t) => instant(t) >= instant(WEEK.start) && instant(t) < instant(WEEK.end));

test('AC42: the export holds a sample of 20 events of the week (or all, if fewer), each in J1\'s form, naming its record, as the reader gives it', () => {
  const r = exportWeek();
  const all = readEvents({ ...clone(base), kind: 'read' }).filter(inWeek);
  const errs = [];
  if (r.events.length !== Math.min(20, all.length)) errs.push(`${r.events.length} events, not ${Math.min(20, all.length)} (20, or every one of the ${all.length} the week holds)`);
  for (const e of r.events) {
    for (const m of eventFormErrors(e)) errs.push(`${e && e.id}: ${m}`);
    if (!sourceOk(e.source)) errs.push(`${e.id}: names no record (AC1)`);
    if (!inWeek(e)) errs.push(`${e.id}: not in ${WEEK.name}`);
    const twin = all.find((x) => x.id === e.id);
    if (!twin) errs.push(`${e.id}: not an event the reader gives for these records`);
    else if (show(twin) !== show(e)) errs.push(`${e.id}: its fields differ from the reader's (every field it showed)`);
  }
  assert.deepEqual(errs, []);
});

test('AC42: the export holds every step that waited on the owner that week: the two s012 questions (answered on 17 November) and the stop and readiness cards', () => {
  const ids = exportWeek().steps.map((s) => s.id);
  for (const id of ['question:P-005-s012-pr-counted', 'question:P-005-s012-pr-return', 'P-005-stop-6', 'P-004-dor-fail-1']) assert.ok(ids.includes(id), `${id} is not in the export: ${show(ids)}`);
});
