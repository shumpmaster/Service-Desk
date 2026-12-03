// AC42 — Monitoring V9: the weekly hand check's export (specs/S-018.md line 259).
// The adapter's kind `hand-check` (d3-README.md) runs the script in the desk's tools (src/tools/) for a
// chosen week on a read's records and returns what it exports: a sample of up to 20 events and every step
// that waited on the owner that week, each with every field it showed and the record it names. Real-on-real:
// Service-Desk's main at db65bf82 (the J4 case of 17 November), week 2026-W47 on Chicago's clock. The
// script "reads nothing but the records and the desk's own code": it runs with the network refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3, caseByName, clone, instant, entryFormErrors, waitingOf } from './d3-lib.mjs';
import { readEvents, eventFormErrors, sourceOk } from './s018-lib.mjs';

const base = caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17-answered');
const WEEK = { name: '2026-W47', start: '2026-11-16T06:00:00Z', end: '2026-11-23T06:00:00Z' };
const show = (x) => JSON.stringify(x);
// Canonical JSON (round 1's C3-U): keys sorted at every depth, so two objects with the same fields compare equal
// whatever order the export writes them in.
const canon = (x) => (Array.isArray(x) ? `[${x.map(canon).join(',')}]` : x && typeof x === 'object'
  ? `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${canon(x[k])}`).join(',')}}` : JSON.stringify(x));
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
    else if (canon(twin) !== canon(e)) errs.push(`${e.id}: its fields differ from the reader's (every field it showed)`);
  }
  assert.deepEqual(errs, []);
});

// AC42: "every step that waited on the owner that week, each with every field it showed and the record it names"
// (round 1's C3-K): each exported step is a J4 entry in J4's form, with `record` naming the file it waits on
// (a queue/<id>.md card, a questions/<name>.md question; d3-README.md, additions of brief 3c).
const RECORD = {
  'question:P-005-s012-pr-counted': 'questions/P-005-s012-pr-counted.md',
  'question:P-005-s012-pr-return': 'questions/P-005-s012-pr-return.md',
  'P-005-stop-6': 'queue/P-005-stop-6.md',
  'P-004-dor-fail-1': 'queue/P-004-dor-fail-1.md',
};
test('AC42: the export holds every step that waited on the owner that week, the two s012 questions (answered on 17 November) and the stop and readiness cards, each in J4\'s form naming its record', () => {
  const steps = exportWeek().steps;
  const errs = [];
  for (const [id, rec] of Object.entries(RECORD)) {
    const s = steps.filter((x) => x.id === id);
    if (s.length !== 1) { errs.push(`${id}: ${s.length} in the export, not 1: ${show(steps.map((x) => x.id))}`); continue; }
    for (const m of entryFormErrors(s[0])) errs.push(`${id}: ${m}`);
    if (typeof s[0].record !== 'string' || !s[0].record.includes(rec)) errs.push(`${id}: record ${show(s[0].record)} does not name ${rec}`);
  }
  // each step's values are the ones the waiting list showed (round 2's C3-AC): the s012 questions as listed on
  // 17 November at 06:00 UTC (case sd-2026-11-17), the cards as listed on the export's own records
  const FIELDS = ['id', 'project', 'kind', 'name', 'title', 'due_at', 'changed_at', 'open_key', 'holds_up'];
  const pick = (e) => Object.fromEntries(FIELDS.map((f) => [f, f.endsWith('_at') ? instant(e[f]) : e[f]]));
  const shown = [...waitingOf(caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17')).waiting, ...waitingOf(base).waiting];
  for (const id of Object.keys(RECORD)) {
    const s = steps.find((x) => x.id === id);
    const e = shown.find((x) => x.id === id);
    if (s && !e) errs.push(`${id}: no list shows it (case fault)`);
    else if (s && canon(pick(s)) !== canon(pick(e))) errs.push(`${id}: exported ${canon(pick(s))}, but the list showed ${canon(pick(e))} ("with every field it showed")`);
  }
  for (const s of steps) if (!RECORD[s.id]) {
    for (const m of entryFormErrors(s)) errs.push(`${s.id}: ${m}`);
    if (typeof s.record !== 'string' || !s.record) errs.push(`${s.id}: names no record`);
  }
  assert.deepEqual(errs, []);
});
