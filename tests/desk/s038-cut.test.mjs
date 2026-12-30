// S-038 J1, the job's side: the records cut in two and joined again, the notes and marks written and read back, and a set that
// fails its own proof (src/tools/ready-cut.mjs, src/lib/notes.js, src/lib/ready.js cutReads and joinReads).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { joinReads } from '../../src/lib/ready.js';
import { KINDS, asksThen, closure, keysAway, kindOf, readMarks, readNotes, writeMarks } from '../../src/lib/notes.js';
import { cutAt, cutReads, cutToFit } from '../../src/tools/ready-cut.mjs';
import { cutSet, makeSet, packSet, saidOf } from '../../src/tools/ready-list.mjs';
import { FIXED_AT, fixedPulls, makeRepo } from './ready-records.mjs';
import { SD } from './helpers.mjs';

const dir = mkdtempSync(join(tmpdir(), 'cut-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const git = makeRepo(dir);
const set = makeSet({ project: SD, dir, commit: git(['rev-parse', 'main']).trim(), pulls: fixedPulls(SD, git), at: FIXED_AT, run: '7' });
const back = (x) => JSON.parse(JSON.stringify(x));

test('S-038 J1: the records cut anywhere and joined again are the records as they were, in their own order, and no text stands in both', () => {
  const { keep } = set.reads; const shas = keep.commits.map((c) => c.sha); const paths = Object.keys(keep.files); const all = (keep.pulls || { list: [] }).list.map((p) => p.number);
  for (const [n, k] of [[0, 1], [1, 1], [1, 2], [2, 3], [1, 5]]) {
    const some = (l) => new Set(l.filter((_, i) => i % k < n)); const { fresh, old } = cutReads(set.reads, { shas: some(shas), files: some(paths), pulls: some(all) });
    const whole = joinReads(back(fresh), back(old)); assert.deepEqual(whole, back(set.reads), `${n} in ${k}`);
    for (const t of Object.keys(keep)) if (t !== 'texts') assert.equal(JSON.stringify(whole.keep[t]), JSON.stringify(keep[t]), t); // a text is asked for by its name, never gone over
    assert.deepEqual(Object.keys(fresh.keep.texts).filter((s) => s in old.keep.texts), []);
    assert.ok(!('ledgerTexts' in fresh.keep) && Object.keys(old.keep.ledgerTexts.at).length > 0, 'the ledger is the old records\'');
  }
  const { fresh, old } = cutReads(set.reads, { shas: new Set(shas.slice(0, 2)), files: new Set(), pulls: new Set() });
  assert.throws(() => joinReads({ ...fresh, order: { ...fresh.order, commits: [1] } }, old), /not of one read/);
});

test('S-038 AC5: the notes and the marks read back are those the door gave; a mark says no less than was marked', () => {
  const c = cutAt(set.whole, 3); const x = back(c.fresh); const events = set.whole.value.events;
  assert.ok(x.right.length > 0 && !('unproved' in x)); const got = readNotes(x.notes, { names: x.right, events, held: c.held, tree: set.whole.tree });
  for (const id of x.right) { assert.deepEqual([...got.notes.get(id).keys].sort(), [...c.noted.notes.get(id).keys].sort(), id); assert.deepEqual([...closure(got.notes)(id).keys].sort(), [...closure(c.noted.notes)(id).keys].sort()); }
  for (const [k, rs] of got.answers) assert.deepEqual([...rs].sort(), [...(c.noted.answers.get(k) || [])].sort(), k);
  const marked = readMarks(x.marks); assert.deepEqual(c.untold.filter((k) => !marked(k)), []); assert.ok(!marked('m nothing'));
  assert.throws(() => readMarks('AAA='), /form/); assert.throws(() => readNotes({ ...x.notes, steps: x.notes.steps.slice(1) }, { names: x.right, events, held: c.held, tree: set.whole.tree }), /form/);
  assert.ok(Buffer.from(writeMarks(c.untold), 'base64').length <= 3 * c.untold.length);
});

test('S-038 AC5: a step of the list that the new records alone don\'t build right isn\'t named; a kind left out of what the phone gets fails the proof, and then none is', () => {
  const c = cutAt(set.whole, 3); const kinds = new Set([...c.untold, ...c.fresh.right.flatMap((id) => [...c.noted.notes.get(id).keys])].map(kindOf)); let failed = 0;
  for (const leave of KINDS) {
    const y = cutAt({ ...set.whole, leave }, 3).fresh;
    if (!kinds.has(leave)) { assert.deepEqual(y, c.fresh, leave); continue; }
    failed += 1; assert.ok(KINDS.includes(y.unproved), leave); assert.deepEqual([y.right, y.made, y.marks], [[], [], '']);
  }
  assert.ok(failed > 8, String(failed));
  // a step told otherwise in the list than its records say
  const value = back(set.whole.value); const one = c.fresh.right[0]; value.events.find((e) => e.id === one).title = 'Otherwise';
  const z = cutAt({ ...set.whole, value, drawn: null }, 3).fresh; assert.ok(!z.right.includes(one) && z.right.length === c.fresh.right.length - 1);
});

test('S-038 J1: a set under the limit isn\'t cut; one over it is, its files are checked and join to the uncut one; the job says when its proof failed', async () => {
  assert.equal(cutToFit(set.whole, 1e6), null); assert.equal(cutSet(set, { most: 1e6 }), set); assert.equal(cutSet(set, { most: 10 }), set, 'even three days are too heavy');
  assert.equal(cutSet({ ...set, whole: { ...set.whole, pulls: null } }, { most: 1 }).fresh, undefined, 'GitHub\'s open pull requests alone');
  const c = cutAt(set.whole, 14); const cut = { ...set, reads: c.old, fresh: c.fresh, share: 1 }; const files = await packSet(cut);
  assert.deepEqual(Object.keys(files).sort(), ['list', 'new', 'reads']); assert.deepEqual(joinReads(files.new.value, files.reads.value), back(set.reads));
  assert.deepEqual(saidOf(set), []); assert.deepEqual(saidOf(cut), []); assert.match(saidOf({ ...cut, share: 0.899 })[0], /89% .* 9 in 10/);
  const bad = cutAt({ ...set.whole, leave: 'm' }, 14); assert.match(saidOf({ ...cut, fresh: bad.fresh })[0], new RegExp(`failed its proof`)); assert.match(saidOf({ ...cut, fresh: bad.fresh })[0], new RegExp(`kind ${bad.fresh.unproved}\\b`));
});

test('S-038 AC5: what the phone works out of main as a whole is what the job was answered', () => {
  const c = cutAt(set.whole, 3); assert.deepEqual([...asksThen(set.whole.value.events, c.held, set.whole.tree, set.commit)], [...c.noted.asks]);
  const { away, untold } = keysAway(c.noted.records, { repo: SD.repo, events: set.whole.value.events, held: c.held, tree: set.whole.tree }); assert.ok(away.size > untold.length && untold.length > 0);
});
