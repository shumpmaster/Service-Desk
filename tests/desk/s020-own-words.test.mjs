// S-020 AC5 and J2 (ledger L-0207): the events of table rule (x) show the word their own record holds, `other`, and
// `unknown` only where it holds none, or where the word that stood at the event isn't known. Every record is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { stateToken } from '../../src/lib/states.js';

const REPO = 'acme/desk';
let n = 0;
const commit = (day, files, over = {}) => {
  n += 1;
  return { sha: n.toString(16).padStart(40, 'a'), parents: [], commit: { author: { name: 'definer', email: 'definer@agents.invalid', date: `${day}T10:00:00Z` }, committer: { name: 'definer', email: 'definer@agents.invalid', date: `${day}T10:00:00Z` }, message: 'Work' },
    ...(files ? { files: Object.entries(files).map(([filename, status]) => ({ filename, status })) } : {}), ...over };
};
/** The events' words, { 'row name': 'state/word' }, for one file whose main-line commits are `line`, oldest first. */
const words = (path, text, line) => {
  line.forEach((c, i) => { c.parents = i ? [{ sha: line[i - 1].sha }] : []; });
  const { events } = readTimeline({ now: '2026-12-20T18:00:00Z', projects: [{ project: REPO, main: line.at(-1).sha, files: { [path]: text }, commits: [...line].reverse() }] });
  return Object.fromEntries(events.filter((e) => e.kind === 'other').map((e) => [e.kind_name, `${e.state}/${e.state_word}`]));
};
const SPEC = 'specs/S-040.md';
const spec = (l3) => `# Spec S-040 — x\n\nstatus: ${l3}   workstream: P-001\n`;
const added = (day, path = SPEC) => commit(day, { [path]: 'added' });
const changed = (day, path = SPEC) => commit(day, { [path]: 'modified' });

test('a frozen spec\'s freeze says frozen, and its drafting, on an earlier day, the one word the form has before that (S-036 AC2)', () => {
  assert.deepEqual(words(SPEC, spec('frozen   frozen_at: 2026-11-13'), [added('2026-11-10'), changed('2026-11-13')]),
    { 'A spec is drafted': 'other/draft', 'A spec is frozen': 'other/frozen' });
});

test('a spec that came in frozen says so at both, changed since or not', () => {
  for (const line of [[added('2026-11-13')], [added('2026-11-13'), changed('2026-11-20')]]) {
    assert.deepEqual(words(SPEC, spec('frozen   frozen_at: 2026-11-13'), line), { 'A spec is drafted': 'other/frozen', 'A spec is frozen': 'other/frozen' });
  }
});

test('a draft says draft, however often it changed; a superseded spec says so only where nothing changed it since', () => {
  assert.deepEqual(words(SPEC, spec('draft   frozen_at: —'), [added('2026-11-10'), changed('2026-11-13')]), { 'A spec is drafted': 'other/draft' });
  assert.deepEqual(words(SPEC, spec('superseded by S-041   frozen_at: —'), [added('2026-11-10')]), { 'A spec is drafted': 'other/superseded' });
  assert.deepEqual(words(SPEC, spec('superseded by S-041   frozen_at: —'), [added('2026-11-10'), changed('2026-11-13')]), { 'A spec is drafted': 'unknown/Unknown' });
  assert.deepEqual(words(SPEC, '# Spec S-040 — x\n\nNo status line.\n', [added('2026-11-10')]), { 'A spec is drafted': 'unknown/Unknown' });
});

test('a registration says registered; another word of today\'s only where nothing changed it since; none where it holds none', () => {
  const path = 'experiments/P-001-E1.md';
  const exp = (l3) => `# Experiment P-001-E1 — x\n\n${l3}\n`;
  const at = (l3, ...line) => words(path, exp(l3), line)['An experiment is registered'];
  assert.equal(at('status: registered (made before its run); run since, on 2026-11-30   item: P-001', added('2026-11-10', path), changed('2026-11-30', path)), 'other/registered');
  assert.equal(at('status: withdrawn', added('2026-11-10', path)), 'other/withdrawn');
  assert.equal(at('status: withdrawn', added('2026-11-10', path), changed('2026-11-30', path)), 'unknown/Unknown');
  assert.equal(at('*Pre-registered before any run. Frozen once the line below is set.*', added('2026-11-10', path)), 'unknown/Unknown');
});

test('on a page\'s read, which knows only a registration\'s adding commit, a word that may be a later day\'s is not shown', () => {
  const path = 'experiments/P-001-E1.md';
  const at = (word) => words(path, `# Experiment P-001-E1 — x\n\nstatus: ${word}\n`, [commit('2026-11-10', null, { adds: [path] }), commit('2026-11-30', null)])['An experiment is registered'];
  assert.equal(at('registered'), 'other/registered');
  assert.equal(at('withdrawn'), 'unknown/Unknown');
});

test('a library entry holds no state, so its filing stays unknown; the own word is drawn grey', () => {
  const path = 'library/facts/F-x-01.md';
  assert.deepEqual(words(path, '---\nid: F-x-01\nform: fact\ngrade: B\n---\n', [added('2026-11-10', path)]), { 'A fact is filed in the library': 'unknown/Unknown' });
  assert.equal(stateToken('other'), 'text-2');
});
