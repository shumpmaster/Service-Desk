// S-038 AC5: the door (src/lib/door.js): every question the event reader asks goes by a key and is noted on the step it is
// asked for; a line held in part, and what has no key, note "everything"; and the page's two forms of one read give one list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDoor, HELD, NOT_HERE, KEPT } from '../../src/lib/door.js';
import { readTimeline, readProject } from '../../src/lib/eventreader.js';
import { broughtBy, onMain, rollOf } from '../../src/lib/pullcommits.js';
import { verdictWords, blobOf } from '../../src/lib/filing.js';

const REPO = 'o/Made-Up'; const NOW = '2026-12-20T12:00:00Z';
const sha = (n) => String(n).padStart(2, '0').repeat(20);
const at = (h) => `2026-12-10T${String(h).padStart(2, '0')}:00:00Z`;
const commit = (n, parents, message, over = {}) => ({ sha: sha(n), parents: parents.map((x) => ({ sha: sha(x) })), commit: { message, author: { name: 'builder', date: at(n) }, committer: { date: at(n) } }, ...over });
const SAID = '\n\nAgent-Session: session_01ABC';
// 1 is the root; 2 and 3 come in by merge 4 (pull request 7); 5 stands on main; 6 is an open branch's
const C = [commit(1, [], `Start${SAID}`), commit(2, [1], `One${SAID}\nSpec: S-001`), commit(3, [2], `Two${SAID}`, { adds: ['specs/S-001-a.md'] }), commit(4, [1, 3], 'Merge pull request #7 from o/x\n\nSeven'), commit(5, [4], `Five${SAID}`)];
const FILES = { 'specs/S-001-a.md': '# A\n\nstatus: frozen   design_id: P-001   milestones: M1\n', 'reviews/7/reviewer.md': 'Verdict: PASS\n\nGood\n' };
const PULL = { number: 7, title: 'Seven', body: '', state: 'merged', created_at: at(1), merged_at: at(4), merge_commit_sha: sha(4), head: { ref: 'x' }, html_url: `https://github.com/${REPO}/pull/7` };
const base = (over = {}) => ({ project: REPO, main: sha(5), commits: C, files: FILES, files_at: {}, branches: [{ name: 'y', commit: commit(6, [5], `Six${SAID}`) }], branch_commits: { y: [commit(6, [5], `Six${SAID}`)] }, pulls: [PULL], ...over });
const page = (over) => ({ ...base(over), pulls_past: () => false });
const read = (r, o = {}) => { const { door, book } = makeDoor(r, o); return { ...readProject(door, { now: NOW }), notes: book.notes(), book }; };
const id = (kind, x) => `${REPO}/${kind}/${x}`;

test('S-038 AC5: a merged pull request\'s commits are worked out from main\'s merges, and the list is the same as when they are handed in', () => {
  const handed = readTimeline({ now: NOW, projects: [base({ pulls: [{ ...PULL, head: { ref: 'x', sha: sha(3) } }], pull_commits: { 7: [C[1], C[2]] } })] });
  const asked = read(page());
  assert.deepEqual(asked.events, handed.events);
  assert.equal(asked.events.find((e) => e.id === id('commit', sha(2))).rolls_into, id('merge', sha(4)));
  assert.equal(asked.events.find((e) => e.id === id('commit', sha(6))).rolls_into, id('branch', 'y'));
});

test('S-038 AC5: each step\'s notes name what it asks, and a question outside any place, or one the door has no name for, stops the reader', () => {
  const { notes } = read(page());
  const two = notes.get(id('commit', sha(2)));
  for (const k of [`m ${sha(2)}`, `in ${sha(2)}`, `pm ${sha(4)}`, 'sp S-001']) assert.ok(two.keys.has(k), k);
  assert.equal(two.keys.has('*'), false); assert.equal(two.miss.size, 0);
  assert.ok(notes.get(id('review', 'reviews/7/reviewer.md')).keys.has('p 7'));
  const { door } = makeDoor(page());
  assert.throws(() => door.ask('p 7'), /outside any place/);
  assert.throws(() => door.files, /round the door/);
  assert.throws(() => Object.keys(door), /looks through the door/);
});

test('S-038 AC5: an answer is held, none, or known but not held, and the third is noted as a miss', () => {
  const { door } = makeDoor(page(), { kept: (k) => k === 'p 9' });
  door.place(() => { assert.equal(door.ask('p 7').state, HELD); assert.equal(door.ask('p 8').state, NOT_HERE); assert.equal(door.ask('p 9').state, KEPT); });
  const { notes } = read(page(), { kept: (k) => k === 'sp S-001' });
  assert.ok(notes.get(id('commit', sha(2))).miss.has('sp S-001'));
  assert.equal(notes.get(id('commit', sha(5))).miss.size, 0);
});

test('S-038 AC5: where main\'s line isn\'t held to its beginning, what is asked of it notes everything, and a merge brings its head alone', () => {
  const cut = page({ commits: C.slice(1) });
  const { door } = makeDoor(cut);
  door.place(() => {
    assert.equal(broughtBy(door, sha(3)).merge.sha, sha(4)); assert.equal(rollOf(door, sha(3)), sha(4));
    assert.equal(broughtBy(door, sha(2)), null, 'never a guess'); assert.equal(onMain(door, sha(2)), true);
  });
  for (const [k, n] of read(cut).notes) if (k.includes('/commit/')) assert.ok(n.keys.has('*'), k);
  const old = read(cut, { older: (s) => s === sha(1) }); // main is known to have held the first commit before
  assert.equal(old.events.find((e) => e.id === id('commit', sha(2))).rolls_into, id('merge', sha(4)));
  assert.equal(old.notes.get(id('commit', sha(2))).keys.has('*'), false);
});

test('S-038 AC5: runs, deployments and statuses, and an earlier list\'s sessions, have no key: their steps rest on everything', () => {
  const run = { id: 5, name: 'Checks', path: '.github/workflows/checks.yml', status: 'completed', conclusion: 'success', head_sha: sha(5), created_at: at(5), updated_at: at(6) };
  const held = { session: { session: 'session_01OLD', started_at: at(2), ended_at: at(3), handover: null, projects: 'not recorded', doing: 'x', last_work_at: at(3) }, path: 'sessions/chief-of-staff/a.jsonl', line: 1 };
  const { notes, events } = read(page({ runs: [run], sessions_held: [held] }));
  for (const x of [id('check', 5), id('session start', 'session_01OLD')]) { assert.ok(events.some((e) => e.id === x), x); assert.ok(notes.get(x).keys.has('*'), x); }
  assert.equal(notes.get(id('commit', sha(5))).keys.has('*'), false);
});

test('S-038: what tells a verdict from another is its words, white space aside; a text\'s own name is Git\'s', () => {
  const v = (t) => verdictWords(t);
  assert.equal(v('# A\r\n\r\nVerdict: PASS\r\n\r\nGood  work\n'), 'Verdict: PASS Good work');
  assert.equal(v('# B\nVerdict: PASS\nGood work'), v('# A\n\nVerdict: PASS\n\nGood\twork\n'));
  assert.equal(v('# B\nx\nVerdict: PASS\n'), '# B x Verdict: PASS', 'nothing after it: the whole file');
  assert.equal(v('Verdict: PASS, mostly\n'), ''); assert.equal(v(null), '');
  assert.equal(v('\uFEFFVerdict: FAIL\nNo'), 'Verdict: FAIL No');
  assert.equal(blobOf('é\n'), 'blob 3\0é\n');
});
