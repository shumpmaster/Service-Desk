// S-020 locked check. Check author, written from specs/S-020.md (frozen 2026-12-06 at draft 4) before any work
// exists. Stdlib only.
// AC57 — every card in plain words (specs/S-020.md:474), "one card of each waiting kind (nine: the six S-018 named
// and the three, drawn as above)". It supersedes, for S-020, d3-ac57-card.test.mjs:25 and :40 and
// d3-ac57b-card.test.mjs:52 (specs/S-020.md:784): S-018's cases are run here unchanged by the same two tests, and
// the cases add a hold card, a merge card and a card that went missing, each drawn as "The three kinds S-019 adds"
// says: DecodedCard, each part from its record (its card file, or its status file for a card that went missing) or
// "not recorded", one line in the desk's own words ("a held loop", "a merge to do by hand", "a card that went
// missing"), Open on GitHub its one action, no closing choice. d3-ac57b-card.test.mjs:17's per-case test stands and
// runs from S-018; its coverage test (:52) is superseded by the one below, which adds the hold and merge cards.
// The adapter's kind `decoded-card` with S-020's additions (README.md): `card.parts.kind_line` (the one line on what
// the kind is; null for the six) and `card.actions` (the actions the card offers, by their words).
// Real-on-real: S-018's cases/d3-ac57 and cases/d3-ac57b (unchanged) on S-018's J4 records, and S-019's cases/ac57
// on S-019's cases/j4 (Service-Desk's real hold card at 40d198f0; the sample merge card on Q-028's real tip; P-004's
// real status file with its card taken out); the batch 1 blocks are SAMPLES, as S-018's d3-ac57b are.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, caseByName, clone, NR } from './d3-lib.mjs';
import { loadCases20, case20, show } from './s020-lib.mjs';

const OLD = loadCases('d3-ac57');
const NEW = loadCases20('ac57');
const BATCH1 = ['idea', 'established', 'not_yet', 'sure', 'next', 'heading', 'outlook'];
const PLAIN = ['idea', 'established', 'not_yet', 'next', 'heading', 'outlook'];
const norm = (s) => (typeof s === 'string' ? s.trim().replace(/\s+/g, ' ') : s);
// AC57 quotes the desk's words for the one line ("a held loop", ...) but fixes neither case nor a closing full stop
// (specs/S-020.md:474): "A held loop." meets it. Compared without regard to case and to one trailing full stop.
const kindWords = (s) => (typeof s === 'string' ? norm(s).toLowerCase().replace(/\.$/, '') : s);

function open(data) {
  const base = clone(data.records_from19 ? case20('j4', data.records_from19) : caseByName('d3-j4', data.records_from));
  for (const [p, text] of Object.entries(data.overlay || {})) base.projects[0].files[p] = text;
  const c = clone(data);
  for (const k of ['records_from19', 'kind_of', 'expect', 'overlay']) delete c[k];
  const r = runD3({ ...c, now: base.now, projects: base.projects });
  const card = r.card;
  if (!card || typeof card !== 'object' || !card.parts || !Array.isArray(card.parts.choices)) throw new Error(`case ${data.case}: result.card.parts with a choices list is missing (d3-README.md, kind decoded-card)`);
  return card;
}

// Supersedes d3-ac57-card.test.mjs:25, its cases and S-019's three.
for (const { file, data } of [...OLD, ...NEW.filter((x) => !x.data.overlay)]) {
  test(`AC57 ${data.case}: with no batch 1 records, each plain part reads "not recorded", no outlook mark is drawn, each choice shows its key, none is picked`, () => {
    const card = open(data);
    const p = card.parts;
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
      if (data.kind_of && keys.length) errs.push(`choices ${show(keys)}: the ${data.kind_of} card offers no choice, Open on GitHub its one action (AC57; J6)`);
    }
    if (data.kind_of) {
      if (kindWords(p.kind_line) !== kindWords(data.expect.kind_line)) errs.push(`its one line on what it is reads ${show(p.kind_line)}, not the desk's words ${show(data.expect.kind_line)}`);
      if (show(card.actions) !== show(data.expect.actions)) errs.push(`its actions are ${show(card.actions)}, not Open on GitHub alone`);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
  // Supersedes d3-ac57-card.test.mjs:40.
  test(`AC57 ${data.case}: "Can't be undone" is on every choice that closes or ends work, and on no other`, () => {
    const p = open(data).parts;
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

// S-019's batch 1 cases for the hold and merge cards ("then with them and checks each part's value").
for (const { file, data } of NEW.filter((x) => x.data.overlay)) {
  test(`AC57 ${data.case}: with the batch 1 block, each plain part reads its value; Open on GitHub its one action`, () => {
    const card = open(data);
    const p = card.parts;
    const x = data.expect;
    const errs = [];
    for (const f of PLAIN) if (norm(p[f]) !== norm(x[f])) errs.push(`${f} is ${show(p[f])}, not the record's ${show(x[f])}`);
    if (!Array.isArray(p.marks) || show([...p.marks].sort()) !== show([...x.marks].sort())) errs.push(`marks ${show(p.marks)}, not the record's ${show(x.marks)} (OutlookMark)`);
    if (p.choices.length) errs.push(`choices ${show(p.choices.map((c) => c.key))}: none is offered`);
    if (show(card.actions) !== show(x.actions)) errs.push(`actions ${show(card.actions)}, not Open on GitHub alone`);
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

// Supersedes d3-ac57b-card.test.mjs:52: the cases cover the nine kinds, the batch 1 cases a question, a stop card,
// a gate, a handover, a hold card and a merge card (a card that went missing has no form for the block: open point).
test('AC57: one card of each of the nine waiting kinds is opened with no batch 1 records, and the batch 1 cases cover a question, a stop card, a gate, a handover, a hold card and a merge card (case fault)', () => {
  const noB = [...OLD.map(({ data }) => data.open.id), ...NEW.filter((x) => !x.data.overlay).map(({ data }) => data.open.id)];
  for (const want of [/-stop-\d+$/, /-dor-fail-\d+$/, /-failure-\d+$/, /-dor-\d+$/, /^question:/, /^pr:\d+$/, /^deploy:/, /^ci-hold-[0-9a-f]{12}$/, /-merge-(by-hand|conflict)$/, /^status:/]) {
    assert.ok(noB.some((i) => want.test(i)), `no card opened without batch 1 records matches ${want}`);
  }
  const withB = [...loadCases('d3-ac57b').map(({ data }) => data.open.id), ...NEW.filter((x) => x.data.overlay).map(({ data }) => data.open.id)];
  for (const want of [/^question:/, /-stop-\d+$/, /-dor-\d+$/, /^handover:/, /^ci-hold-/, /-merge-/]) assert.ok(withB.some((i) => want.test(i)), String(want));
  for (const { data } of NEW.filter((x) => x.data.overlay)) for (const f of PLAIN) assert.notEqual(data.expect[f], NR, `${data.case}: ${f}`);
});
