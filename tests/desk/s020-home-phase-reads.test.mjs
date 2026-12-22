// S-020 AC52 (home's PhaseSeries), the owner's ruling "Fix home's reading (Recommended)"
// (decisions/questions/P-005-home-phase.md): the read plan (src/lib/model.js neededReads) loads the rulings of the
// gates the open project item has passed, decisions/<item>/{dor,criteria,launch}-<n>.md, even when their cards were
// never raised in the two log months, so home's phase (src/lib/tl-home.js phaseOf, as src/public/timeline.js calls it)
// comes out from the desk's first read as the project's page names it. The Builder's own test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { neededReads, parseRecord } from '../../src/lib/model.js';
import { phaseOf } from '../../src/lib/tl-home.js';
import { SD } from './helpers.mjs';

const NOW = new Date('2026-12-20T12:00:00Z');

// Service-Desk's shape on main: P-005 open (kind "project"), its DoR and criteria gates passed months before the two log
// months (no `card` line for them there), earlier held rulings, a stop ruling, the Chief of Staff's notes, a closed item.
const FILES = {
  'status/P-005.toml': 'kind = "project"\nstage = 5\nstate = "dispatched"\nrole = "checks"\ncard = 13\ngate_n = 3\n',
  'status/P-001.toml': 'kind = "project"\nstage = 6\nstate = "closed"\n',
  'status/Q-001.toml': 'kind = "research"\nstate = "ready"\n',
  'governance/ROUTING.toml': '',
  'dispatch-log/2026-11.jsonl': '',
  'dispatch-log/2026-12.jsonl': '',
  'decisions/P-005/dor-2.md': 'Decision: hold\n',
  'decisions/P-005/dor-3.md': 'Decision: proceed\n',
  'decisions/P-005/dor-3-notes.md': 'Notes for the owner.\n',
  'decisions/P-005/criteria-8.md': 'Decision: hold\n',
  'decisions/P-005/criteria-9.md': 'Decision: proceed\n',
  'decisions/P-005/criteria-12.md': 'Decision: proceed\n',
  'decisions/P-005/stop-11.md': 'Decision: checks-wrong\n',
  'decisions/P-001/dor-1.md': 'Decision: proceed\n',
  'decisions/P-001/criteria-1.md': 'Decision: proceed\n',
  'decisions/P-001/launch-1.md': 'Decision: proceed\n',
};

function treeOf(files) {
  const m = new Map();
  let i = 0;
  for (const p of Object.keys(files)) m.set(p, { sha: (++i).toString(16).padStart(40, 'e'), size: 100 });
  return m;
}

// The scheduler's loop, reduced: ask the read plan, read every blob it names (required and optional), until it names
// nothing new. Returns the records read and the paths each pass named as required.
function readAll(files) {
  const tree = treeOf(files);
  const records = new Map();
  const required = new Set();
  for (let pass = 0; pass < 10; pass++) {
    const need = neededReads(SD, tree, records, NOW);
    for (const b of need.blobs) required.add(b.path);
    const fresh = [...need.blobs, ...need.optional.blobs].filter((b) => !records.has(b.path));
    if (!fresh.length) return { tree, records, required };
    for (const b of fresh) records.set(b.path, parseRecord(b.kind, files[b.path], b.path));
  }
  throw new Error('the read plan never settled');
}

// home's reading, exactly as src/public/timeline.js builds it from the desk's snapshot
function homePhase(tree, records) {
  const statusOf = (path) => { const r = records.get(path); return r && r.ok ? r.fields : null; };
  const decisionOf = (path) => { const r = records.get(path); return r && typeof r.verdict === 'string' ? r.verdict : null; };
  return phaseOf([...tree.keys()], statusOf, decisionOf);
}

test('home\'s phase: the open project item\'s passed-gate rulings are read though no card of theirs was raised, so home says Build from the desk\'s first read', () => {
  const { tree, records, required } = readAll(FILES);
  assert.deepEqual(homePhase(tree, records), { item: 'P-005', current: 'Build' });
  // the open item's phase-gate rulings are required reads, read with the project's read itself
  for (const p of ['decisions/P-005/dor-2.md', 'decisions/P-005/dor-3.md', 'decisions/P-005/criteria-8.md',
    'decisions/P-005/criteria-9.md', 'decisions/P-005/criteria-12.md']) assert.ok(required.has(p), `${p} is read`);
  // and nothing else: not the notes, not a stop ruling never raised, not a closed item's rulings
  for (const p of ['decisions/P-005/dor-3-notes.md', 'decisions/P-005/stop-11.md', 'decisions/P-001/dor-1.md',
    'decisions/P-001/criteria-1.md', 'decisions/P-001/launch-1.md']) assert.ok(!records.has(p), `${p} is not read`);
});

test('home\'s phase: each gate counts only in order and only on `proceed`; a launch ruling read too', () => {
  const held = { ...FILES };
  delete held['decisions/P-005/criteria-9.md'];
  delete held['decisions/P-005/criteria-12.md'];
  const a = readAll(held);
  assert.deepEqual(homePhase(a.tree, a.records), { item: 'P-005', current: 'Design' });
  const launched = { ...FILES, 'decisions/P-005/launch-14.md': 'Decision: proceed\n' };
  const b = readAll(launched);
  assert.ok(b.required.has('decisions/P-005/launch-14.md'));
  assert.deepEqual(homePhase(b.tree, b.records), { item: 'P-005', current: 'Launch' });
});

test('home\'s phase: with no open project item, no ruling is read for it and home has no phase', () => {
  const files = { ...FILES, 'status/P-005.toml': 'kind = "project"\nstate = "done"\n' };
  const { tree, records } = readAll(files);
  assert.equal(homePhase(tree, records), null);
  for (const p of Object.keys(files)) if (p.startsWith('decisions/')) assert.ok(!records.has(p), `${p} is not read`);
});

test('home\'s phase: the newest open project item\'s rulings are the ones read', () => {
  const files = { ...FILES, 'status/P-007.toml': 'kind = "project"\nstate = "ready"\n', 'decisions/P-007/dor-1.md': 'Decision: proceed\n' };
  const { tree, records, required } = readAll(files);
  assert.deepEqual(homePhase(tree, records), { item: 'P-007', current: 'Design' });
  assert.ok(required.has('decisions/P-007/dor-1.md'));
  assert.ok(!records.has('decisions/P-005/dor-3.md'));
});
