// AC57 — every card in plain words (specs/S-018.md line 191; DecodedCard; docs/design/cards/README.md,
// "The shape of a card", lines 24-43), with AC55's batch 1 row for cards (line 174).
// The adapter's kind `decoded-card` (d3-README.md) opens the card of one waiting step on a read's records
// and returns its parts. Real-on-real: one card of each waiting kind the real records hold (a stop card,
// a readiness card, a gate, a question, a deploy), on the J4 cases' records, none of which holds a batch 1
// record. What the card looks like is the rubric's (review-rubric-d3.md, D3-R6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, caseByName, clone, NR } from './d3-lib.mjs';

const cases = loadCases('d3-ac57');
const show = (x) => JSON.stringify(x);
// The parts that read the batch 1 records for T21, T24 (AC55 line 174), "not recorded" until they exist.
const BATCH1 = ['idea', 'established', 'not_yet', 'sure', 'next', 'heading', 'outlook'];

function card(data) {
  const base = caseByName('d3-j4', data.records_from);
  const r = runD3({ ...clone(data), now: base.now, projects: base.projects });
  const c = r.card;
  if (!c || typeof c !== 'object' || !c.parts || !Array.isArray(c.parts.choices)) throw new Error(`case ${data.case}: result.card.parts with a choices list is missing (d3-README.md, kind decoded-card)`);
  return c.parts;
}

for (const { file, data } of cases) {
  test(`AC57 ${data.case}: with no batch 1 records, each plain part reads "not recorded", no outlook mark is drawn, each choice shows its key, none is picked`, () => {
    const p = card(data);
    const errs = [];
    for (const f of BATCH1) if (p[f] !== NR) errs.push(`${f} is ${show(p[f])}, not "not recorded" (AC55: until the batch 1 record exists)`);
    if (!Array.isArray(p.marks) || p.marks.length) errs.push(`marks ${show(p.marks)}: no outlook mark is drawn until T21's record exists`);
    for (const ch of p.choices) {
      for (const f of ['brings', 'asks']) if (ch[f] !== NR) errs.push(`choice ${ch.key}: ${f} ${show(ch[f])}, not "not recorded" (T13, T23)`);
      if (ch.picked === true) errs.push(`choice ${ch.key} is picked for the owner`);
    }
    if (data.expect.choices) {
      const keys = p.choices.map((c) => c.key);
      for (const k of data.expect.choices) if (!keys.includes(k)) errs.push(`no choice ${k} (the card's own words, as the record gives them): ${show(keys)}`);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
  test(`AC57 ${data.case}: "Can't be undone" is on every choice that closes or ends work, and on no other`, () => {
    const p = card(data);
    const errs = [];
    for (const ch of p.choices) {
      const closes = data.expect.closing.includes(ch.key);
      const known = !data.expect.choices || data.expect.choices.includes(ch.key);
      if (closes && ch.cant_be_undone !== true) errs.push(`${ch.key} closes work but does not carry "Can't be undone"`);
      if (!closes && known && ch.cant_be_undone === true) errs.push(`${ch.key} does not close work but carries "Can't be undone"`);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}
