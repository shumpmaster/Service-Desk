// AC57's second half (specs/S-018.md line 191: "then with them and checks each part's value"), with AC55's
// batch 1 row for cards (line 174). Round 1's C3-G: batch 1's forms are in force (Personal-Org-Operating-Model
// OPERATING_MODEL.md:73 and template-v3/questions/_TEMPLATE.md for a card's `## In plain words` block and its
// option parts; Service-Desk governance/checks/v3_checks.py:2638-2726 for a session's end line and its
// `snapshot`), but no real card or session line carries them yet. So each case here is a SAMPLE on a real
// card: the real file with the block written in, put over the records of the J4 case it names (`overlay`),
// or the sample session lines of cases/d3-j4/S018-D3-J4-sd-handover-sample.json (d3-README.md, "Samples").
// The adapter's kind `decoded-card` opens the card; each part must read the record's value.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, caseByName, clone, NR } from './d3-lib.mjs';

const cases = loadCases('d3-ac57b');
const show = (x) => JSON.stringify(x);
const PLAIN = ['idea', 'established', 'not_yet', 'next', 'heading', 'outlook'];
const norm = (s) => (typeof s === 'string' ? s.trim().replace(/\s+/g, ' ') : s);

function card(data) {
  const base = clone(caseByName('d3-j4', data.records_from));
  for (const [path, text] of Object.entries(data.overlay || {})) base.projects[0].files[path] = text;
  const r = runD3({ ...clone(data), now: base.now, projects: base.projects });
  const c = r.card;
  if (!c || typeof c !== 'object' || !c.parts || !Array.isArray(c.parts.choices)) throw new Error(`case ${data.case}: result.card.parts with a choices list is missing (d3-README.md, kind decoded-card)`);
  return c.parts;
}

for (const { file, data } of cases) {
  test(`AC57 ${data.case}: with the batch 1 record, each plain part reads its value`, () => {
    const p = card(data);
    const x = data.expect;
    const errs = [];
    for (const f of PLAIN) if (norm(p[f]) !== norm(x[f])) errs.push(`${f} is ${show(p[f])}, not the record's ${show(x[f])}`);
    if (!Array.isArray(p.marks) || show([...p.marks].sort()) !== show([...x.marks].sort())) errs.push(`marks ${show(p.marks)}, not the record's ${show(x.marks)} (OutlookMark)`);
    if ('sure' in x && norm(p.sure) !== norm(x.sure)) errs.push(`sure is ${show(p.sure)}, not the recommendation's \`Sure:\` ${show(x.sure)}`);
    if ('would_change' in x && norm(p.would_change) !== norm(x.would_change)) errs.push(`would_change is ${show(p.would_change)}, not the recommendation's \`Would change it:\` ${show(x.would_change)} (d3-README.md, additions of brief 3c)`);
    for (const [key, w] of Object.entries(x.choices || {})) {
      const ch = p.choices.find((c) => c.key === key);
      if (!ch) { errs.push(`no choice ${key}: ${show(p.choices.map((c) => c.key))}`); continue; }
      if (norm(ch.brings) !== norm(w.brings)) errs.push(`choice ${key}: brings ${show(ch.brings)}, not ${show(w.brings)}`);
      if (norm(ch.asks) !== norm(w.asks)) errs.push(`choice ${key}: asks ${show(ch.asks)}, not ${show(w.asks)}`);
      if ((ch.cant_be_undone === true) !== w.cant_be_undone) errs.push(`choice ${key}: "Can't be undone" ${ch.cant_be_undone}, not ${w.cant_be_undone}`);
      if (ch.picked === true) errs.push(`choice ${key} is picked for the owner`);
    }
    if (x.recommended) {
      const rec = p.choices.filter((c) => c.recommended === true).map((c) => c.key);
      if (show(rec) !== show([x.recommended])) errs.push(`recommended ${show(rec)}, not ${x.recommended} alone, marked and never picked (d3-README.md, additions of brief 3c)`);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

test('AC57: the batch 1 cases cover a question, a stop card, a gate and a handover (case fault)', () => {
  const ids = cases.map(({ data }) => data.open.id);
  for (const want of [/^question:/, /-stop-\d+$/, /-dor-\d+$/, /^handover:/]) assert.ok(ids.some((i) => want.test(i)), String(want));
  for (const { data } of cases) for (const f of PLAIN) assert.notEqual(data.expect[f], NR, `${data.case}: ${f}`);
});
