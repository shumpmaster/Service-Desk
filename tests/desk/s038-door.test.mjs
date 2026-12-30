// S-038 AC5: the door (src/lib/door.js): every question the event reader asks goes by a key and is noted on the step it is
// asked for; a line held in part, and what has no key, note "everything"; and the page's two forms of one read give one list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDoor, HELD, NOT_HERE, KEPT } from '../../src/lib/door.js';
import { readTimeline, readProject } from '../../src/lib/eventreader.js';
import { broughtBy, onMain, rollOf } from '../../src/lib/pullcommits.js';
import { verdictWords } from '../../src/lib/filing.js';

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

test('S-038: what tells a verdict from another is its words, white space aside', () => {
  const v = (t) => verdictWords(t);
  assert.equal(v('# A\r\n\r\nVerdict: PASS\r\n\r\nGood  work\n'), 'Verdict: PASS Good work');
  assert.equal(v('# B\nVerdict: PASS\nGood work'), v('# A\n\nVerdict: PASS\n\nGood\twork\n'));
  assert.equal(v('# B\nx\nVerdict: PASS\n'), '# B x Verdict: PASS', 'nothing after it: the whole file');
  assert.equal(v('Verdict: PASS, mostly\n'), ''); assert.equal(v(null), '');
  assert.equal(v('\uFEFFVerdict: FAIL\nNo'), 'Verdict: FAIL No');
});

// ---- what the Reviewer of part 1 found: the list is the one from before the door, to the word
const PLAN = '# One\n\n## 3. Milestones\n- First (M1) · phase: Design\n- Second (M2) · phase: Build · sprints: PR #7\n\n## 4. x\n';

test('S-038: a sprint that names the pull request at main\'s head holds that pull request\'s own steps, and those told by a record as main holds it; no others', () => {
  // main stands at pull request 7's merge, and 8 is another commit straight on main before it
  const own = { ...C[0], commit: { ...C[0].commit, message: `Start${SAID}\nMilestone: M2` } }; const r = page({ main: sha(4), commits: [own, ...C.slice(1, 4)], branches: [], branch_commits: {}, files: { 'docs/projects/P-001.md': PLAN, 'reviews/7/reviewer.md': FILES['reviews/7/reviewer.md'] } });
  const { events } = readTimeline({ now: NOW, projects: [r] }); const steps = new Map(events.map((e) => [e.id, e]));
  const parts = (kind, x) => String(steps.get(id(kind, x)).number).split('.').length;
  assert.equal(parts('merge', sha(4)), 4, 'the merge itself is in the sprint'); assert.equal(parts('commit', sha(2)), 4, 'a commit its merge brought too');
  assert.equal(parts('commit', sha(1)), 3, 'a commit of the same milestone that isn\'t its own stays beside the sprint');
});

test('S-038: a log line that can\'t be read still names the review file its words name, as one whose record stands deeper does', () => {
  const path = 'reviews/S-001/_critic-checks.md'; const text = '# Review\n\n## Round 1\nVerdict: FAIL\n\n## Round 2\nVerdict: PASS\n';
  const made = (log) => read(page({ files: { ...FILES, [path]: text, 'dispatch-log/2026-12.jsonl': log } })).events.filter((e) => e.id.includes(path)).length;
  const none = made('{"action":"x"}\n'); assert.ok(none > 0, 'the file makes steps of its own where no line names it');
  for (const line of [`{"trigger":"outcome","record":"${path}"`, `{"trigger":"outcome","more":{"record":"${path}"}}`, `["record","${path}"] "record":"${path}"`]) assert.equal(made(`${line}\n`), 0, line);
  assert.equal(made(`{"trigger":"outcome","record":"${path}x"\n`), none);
});

test('S-038: a branch\'s commit is done once main\'s own list or a merged pull request holds it, and not before', () => {
  // main took the branch in by a merge with no pull request, and the page's read of main's commits hasn't the commit yet
  const six = commit(6, [5], `Six${SAID}`); const merge = commit(7, [5, 6], "Merge branch 'y'"); const word = (commits) => read(page({ main: sha(7), commits, branches: [{ name: 'y', commit: six }], branch_commits: { y: [six] } })).events.find((e) => e.id === id('commit', sha(6))).state_word;
  assert.equal(word([...C, merge]), 'Unknown'); assert.equal(word([...C, six, merge]), 'Done');
});

test('S-038: a pull request\'s link finds the session\'s first commit where words follow the session in its trailer', () => {
  const link = { ...PULL, number: 9, title: 'Nine', merged_at: null, merge_commit_sha: null, state: 'open', created_at: at(1).replace('T01', 'T00'), head: { ref: 'z', sha: sha(8) }, body: 'https://claude.ai/code/session_01ABC', html_url: `https://github.com/${REPO}/pull/9` };
  const first_ = commit(5, [4], 'Five\n\nAgent-Session: session_01ABC (sessions/chief-of-staff/session_01ABC.jsonl)', {}); first_.commit.author = { ...first_.commit.author, name: 'chief-of-staff' };
  const of = (c) => { const { events, notes } = read(page({ commits: [c, ...C.slice(0, 4).reverse()], branches: [], branch_commits: {}, pulls: [PULL, link] })); return { e: events.find((x) => x.id === id('pull request', '9')), notes }; };
  const { e, notes } = of(first_); assert.equal(e.who, 'chief-of-staff'); assert.ok(notes.get(e.id).keys.has('s session_01ABC'));
  // one that gives the session as a path isn't what the link means, as before
  assert.notEqual(of({ ...first_, commit: { ...first_.commit, message: 'Five\n\nAgent-Session: sessions/chief-of-staff/session_01ABC.jsonl' } }).e.who, 'chief-of-staff');
});

test('S-038 AC5: a handover known only by an earlier list\'s session rests on that list, and says so', () => {
  const path = 'docs/handoff/2026-12-10.md'; const own = { path: 'sessions/chief-of-staff/session_01XYZ.jsonl', line: 1, session: { session: 'session_01XYZ', started_at: at(1), last_work_at: at(2), ended_at: null, handover: null, projects: [], doing: 'Work' } };
  const of = (over) => { const r = read(page({ files: { ...FILES, [path]: '# Handover\n\nWritten by the Chief of Staff (session_01XYZ)\n' }, ...over })); return { e: r.events.find((x) => x.id === id('handover', path)), notes: r.notes }; };
  assert.equal(of({}).e, undefined, 'no session names its writer'); const got = of({ sessions_held: [own] }); assert.ok(got.e); assert.ok(got.notes.get(got.e.id).keys.has('*'));
});
