// S-027 AC6: the count so far. The locked tests hold each source back on the real page; these hold the parts under it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homeModel, badgeOf, countWords, sentenceParts } from '../../src/lib/tl-home.js';
import { knownSoFar, waitBegan } from '../../src/lib/tl-waiting.js';

const NOW = Date.parse('2026-12-23T12:00:00Z');
const step = (project, id) => ({ project, id, kind: 'question', name: 'Question', title: id, due_at: '2026-12-22T12:00:00Z', changed_at: '2026-12-22T12:00:00Z', holds_up: 'not recorded', open_key: id, order: 1, rank: 1 });
const proj = (name, soFar, state = 'ok') => ({ project: `o/${name}`, name, soFar, read: { last: state === 'ok' ? '2026-12-23T11:59:00Z' : null, ok: state === 'ok' }, runs: [], events: [] });
const words = (m) => { const s = sentenceParts(m); return [s.lead, ...[s.rest].flat(9)].join('').replace(/\s+/g, ' '); };

test('S-027 AC6: one plus sign, taken with the count from one place, while any project is known only so far', () => {
  assert.deepEqual([countWords(3, true), countWords(3, false)], ['3+', '3']);
  const home = (a, b) => homeModel({ now: NOW, opened: NOW - 1000, projects: [proj('Alpha', a), proj('Beta', b)], waiting: [step('o/Alpha', 'question:x')] });
  const some = home(false, true);
  assert.deepEqual(badgeOf(some), { count: 1, more: true, label: 'Needs you, 1 so far, may be more' });
  assert.match(words(some), /^1 thing needs you so far\. Still checking Beta\./);
  assert.ok(!some.quiet.some((p) => p.name === 'Beta'), 'a project still being checked is not said to be quiet');
  const all = home(false, false);
  assert.deepEqual(badgeOf(all), { count: 1, label: 'Needs you, 1 waiting' });
  assert.ok(!/so far|Still checking/.test(words(all)));
});

test('S-027 AC6: with nothing known yet there is no number, and never "Nothing needs you" while a source is out', () => {
  const m = homeModel({ now: NOW, opened: NOW - 1000, projects: [proj('Alpha', true)], waiting: [] });
  assert.equal(m.calm, false);
  assert.ok(!/\d/.test(String((badgeOf(m) || {}).count || '')));
});

test('S-027 AC6: a step shows once its own records are read; a merge by hand waits for every needed one', () => {
  const tree = new Map([['questions/P-001-a.md', {}], ['questions/P-001-b.md', {}], ['queue/P-001-stop-1.md', {}], ['decisions/P-001/stop-1-notes.md', {}]]);
  const e = [{ kind: 'question', id: 'question:P-001-a' }, { kind: 'question', id: 'question:P-001-b' }, { kind: 'card', id: 'P-001-stop-1' }, { kind: 'merge', id: 'Q-1-merge-by-hand' }];
  const ids = (records, whole) => knownSoFar(e, { tree, records: new Map(records.map((x) => [x, {}])), whole }).map((x) => x.id);
  assert.deepEqual(ids(['questions/P-001-a.md', 'queue/P-001-stop-1.md'], false), ['question:P-001-a']);
  assert.deepEqual(ids(['queue/P-001-stop-1.md', 'decisions/P-001/stop-1-notes.md'], false), ['P-001-stop-1']);
  assert.equal(ids([], true).length, 4);
});

test('S-027 AC6: the commit that began a missing card\'s wait, told from the versions read, or not yet told', () => {
  const at = (card) => `state = "waiting-owner"\ngate = "stop"\ncard = ${card}\n`;
  const commits = [{ sha: 'c', parents: [{ sha: 'b' }] }, { sha: 'b', parents: [{ sha: 'a' }] }];
  assert.equal(waitBegan(commits, new Map(), 'stop', 2, false), null);
  assert.equal(waitBegan(commits, new Map([['b', at(1)]]), 'stop', 2, false), 'c');
  assert.equal(waitBegan(commits, new Map([['b', at(2)]]), 'stop', 2, false), 'b', 'the file\'s first commit');
  assert.equal(waitBegan(commits, new Map([['b', at(2)]]), 'stop', 2, true), null, 'older commits are not read yet');
});
