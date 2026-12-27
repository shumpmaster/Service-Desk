// Spec S-036 AC1 to AC5, the event reader: a session's state and sittings, the words records held when they were filed, the
// outcomes, openers and sessions records name, every review round, the library's facts and a branch's own commits.
// join-test: S-036/J1
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { sessionIdOf } from '../../src/lib/eventbase.js';
import { roleNamed } from '../../src/lib/reviewrounds.js';
import { statusWord } from '../../src/lib/recordevents.js';
import { unknownIn } from '../../src/tools/ready-unknown.mjs';

const R = 'shumpmaster/Service-Desk';
const NOW = Date.parse('2026-12-20T18:00:00Z');
const t = (hours) => new Date(NOW - hours * 3_600_000).toISOString().replace('.000Z', 'Z');
const sha = (x) => String(x).padStart(40, '0');
/** A commit: `at` hours ago, by a role, with what it added or changed. Commits are given oldest first; `on` names the one before it. */
function line(commits) {
  let last = null;
  return commits.map((c, i) => {
    const id = sha(c.id ?? i + 1);
    const parents = c.parents || (last ? [last] : []);
    if (!c.off) last = id;
    return { sha: id, parents: parents.map((s) => ({ sha: s })), author: null, committer: null, commit: { message: c.message || 'A commit', author: { name: c.by || 'chief-of-staff', email: `${c.by || 'chief-of-staff'}@agents.invalid`, date: t(c.at) }, committer: { name: c.by || 'chief-of-staff', email: 'x@agents.invalid', date: t(c.at) } },
      files: [...(c.adds || []).map((filename) => ({ filename, status: 'added' })), ...(c.changes || []).map((filename) => ({ filename, status: 'modified' }))] };
  });
}
function read(commits, files = {}, more = {}, now = NOW) {
  const l = line(commits);
  const main = [...l].reverse().find((c, i) => !commits[l.length - 1 - i].off).sha;
  return readTimeline({ now: new Date(now).toISOString(), projects: [{ project: R, main, files, commits: l, branches: [], branch_commits: {}, pulls: [], pull_commits: {}, ...more }] });
}
const by = (r, id) => r.events.find((e) => e.id === `${R}/${id}`);
const named = (r, name, path) => r.events.filter((e) => e.kind_name === name && e.source.startsWith(`${path}@`));

// ---------- AC1 ----------
const S1 = 'session_01Sitting0000000000000000';
const FILE = `sessions/chief-of-staff/${S1}.jsonl`;
const jsonl = (...l) => l.map(([event, at, more]) => `${JSON.stringify({ event, session: S1, time: t(at), ...(event === 'start' ? { doing: 'Asking' } : {}), ...more })}\n`).join('');
const HAND = 'docs/handoff/2026-12-01-a.md';
const session = (text, { commits = [], hand = null, now = NOW } = {}) => {
  const r = read([{ at: 200, adds: [FILE, ...(hand ? [HAND] : [])] }, ...commits], { [FILE]: text, ...(hand ? { [HAND]: hand } : {}) }, {}, now);
  return { r, s: r.sessions[0], e: r.events.find((e) => e.kind === 'session start') };
};
const own = (at) => ({ at, message: `Work\n\nAgent-Session: ${S1}/builder-3` });

test('S-036 AC1: a session with no end is "Running" while it recorded something in the last 24 hours, by a line or a commit of its own; after that no end is recorded', () => {
  assert.equal(session(jsonl(['start', 23])).e.state_word, 'Running');
  assert.equal(session(jsonl(['start', 24])).e.state_word, 'Running');
  const silent = session(jsonl(['start', 25]));
  assert.deepEqual([silent.e.state, silent.e.state_word, silent.s.ended_at, silent.s.last_work_at], ['other', 'No end recorded', null, t(25)]);
  const works = session(jsonl(['start', 100]), { commits: [own(23)] });
  assert.deepEqual([works.e.state, works.s.last_work_at], ['running', t(23)]);
  assert.equal(session(jsonl(['start', 100]), { commits: [{ ...own(23), off: true }] }).e.state, 'running', 'a commit on a branch');
  assert.equal(session(jsonl(['start', 100]), { commits: [{ at: 23, message: 'Another one\'s\n\nAgent-Session: session_01Other000000000000' }] }).e.state, 'other');
  assert.equal(session(jsonl(['start', 100], ['checkin', 2])).e.state, 'running');
});

test('S-036 AC1: its last start or end decides: ended and opened again is not ended; and each sitting is kept with its end', () => {
  const again = session(jsonl(['start', 100], ['end', 98], ['start', 60]));
  assert.deepEqual([again.e.state_word, again.s.ended_at], ['No end recorded', null]);
  assert.deepEqual(again.s.sittings, [{ started_at: t(100), ended_at: t(98) }, { started_at: t(60), ended_at: null }]);
  const done = session(jsonl(['start', 100], ['end', 98], ['start', 60], ['end', 59]));
  assert.deepEqual([done.e.state, done.s.ended_at, done.s.sittings.length], ['done', t(59), 2]);
});

test('S-036 AC1: a list read says until when a session at work reads so', () => {
  const l = line([{ at: 200, adds: [FILE] }]);
  const turns = [];
  readTimeline({ now: new Date(NOW).toISOString(), projects: [{ project: R, main: l[0].sha, files: { [FILE]: jsonl(['start', 5]) }, commits: l, branches: [], branch_commits: {}, pulls: [], pull_commits: {} }] }, { turns });
  assert.deepEqual(turns.map((x) => [x.id, Date.parse(x.after)]).find(([id]) => id.includes('/session start/')), [`${R}/session start/${S1}`, NOW + 19 * 3_600_000]);
});

// ---------- AC2 ----------
const spec = (id, status) => `# Spec ${id} — A sample\n\nstatus: ${status}   workstream: P-001\n`;
test('S-036 AC2: a spec\'s draft and freeze are told by what the project\'s job read in its history, and its draft by the word it was filed with', () => {
  const files = { 'specs/S-001.md': spec('S-001', 'frozen   frozen_at: 2026-12-01'), 'specs/S-002.md': spec('S-002', 'draft') };
  const commits = [{ at: 90, adds: ['specs/S-001.md', 'specs/S-002.md'] }, { at: 80, changes: ['specs/S-001.md'] }, { at: 70, changes: ['specs/S-001.md'] }];
  const r = read(commits, files, { record_facts: { frozen: { 'specs/S-001.md': sha(2) }, words: { 'specs/S-001.md': 'draft', 'specs/S-002.md': 'draft' } } });
  assert.deepEqual(named(r, 'A spec is frozen', 'specs/S-001.md').map((e) => [e.source, e.recorded_at, e.state_word]), [[`specs/S-001.md@${sha(2)}`, t(80), 'frozen']]);
  assert.deepEqual(['S-001', 'S-002'].map((s) => named(r, 'A spec is drafted', `specs/${s}.md`)[0].state_word), ['draft', 'draft']);
  assert.equal(named(r, 'A spec is frozen', 'specs/S-002.md').length, 0);
});

test('S-036 AC2: an experiment is frozen where its `frozen:` line is filled in; empty, a dash or the form\'s own sample says nothing', () => {
  const exp = (l) => `# Experiment EXP-001 — A trial\n\nspec: S-001\n${l}\n`;
  for (const [l, word] of [['frozen: the last commit before any run', 'frozen'], ['frozen:', null], ['frozen: —', null], ['frozen: <commit that sets this line, before any run>', null], ['', null]]) assert.equal(statusWord(exp(l)), word, l);
  assert.equal(statusWord(spec('S-001', 'superseded by S-002')), 'superseded');
  assert.equal(statusWord('# A page\n\nfrozen: yes\n'), null, 'no experiment');
});

test('S-036 AC2: a source check whose first line is a plain verdict shows it, whatever it quotes below', () => {
  const path = 'research/Q-001-source-check.md';
  const of = (text) => read([{ at: 50, adds: [path] }], { [path]: text }).events.find((e) => e.source.startsWith(path));
  assert.equal(of('Verdict: PASS\n\nThe memo said `Verdict: FAIL` in round 1.\n\n## Round 1\nVerdict: FAIL\n').state, 'passed');
});

// ---------- AC3 ----------
test('S-036 AC3: a review\'s outcome counts after blank lines; a merge has its own `Outcome:` line, wherever it stands', () => {
  const path = 'reviews/12/reviewer.md';
  const r = read([{ at: 50, id: 1 }, { at: 41, id: 2, off: true, parents: [sha(1)] }, { at: 40, id: 3, parents: [sha(1), sha(2)], message: 'Merge pull request #12 from o/build/a\n\nA title\n\nOutcome: It is quicker now.\n\n## Why\nx' }, { at: 30, id: 4, adds: [path] }], { [path]: '# Review\n\nVerdict: PASS\n\n\nOutcome: Nothing was found.\n' });
  assert.equal(by(r, `review/${path}`).outcome, 'Nothing was found.');
  assert.equal(r.events.find((e) => e.kind === 'merge').outcome, 'It is quicker now.');
});

test('S-036 AC3: a pull request was opened by the author of its newest commit at that moment; with none that old, it is not recorded', () => {
  const pull = (created) => ({ number: 9, title: 'A change', body: '', state: 'open', created_at: t(created), updated_at: t(created), merged_at: null, head: { ref: 'build/builder/a', sha: sha(12) }, base: { ref: 'main', sha: sha(1) }, user: { login: 'shumpmaster' } });
  const commits = [{ at: 90, id: 1 }, { at: 20, id: 11, by: 'builder', off: true, parents: [sha(1)], message: own(0).message }, { at: 10, id: 12, by: 'design-reviewer', off: true, parents: [sha(11)], message: own(0).message }];
  const who = (created) => { const l = line(commits); return read(commits, {}, { pulls: [pull(created)], pull_commits: { 9: l.slice(1) } }).events.find((e) => e.kind === 'pull request').who; };
  assert.deepEqual([who(15), who(5), who(30)], ['builder', 'design-reviewer', 'not recorded']);
});

test('S-036 AC3: a session named by its file\'s path is that session', () => {
  assert.deepEqual([sessionIdOf(FILE), sessionIdOf(`${S1}/builder-1`), sessionIdOf(S1), sessionIdOf('')], [S1, S1, S1, '']);
});

// ---------- AC4 ----------
const round = (v, outcome) => `# A round\n\nVerdict: ${v}\nOutcome: ${outcome}\n`;
test('S-036 AC4: a file under reviews/ that main got since 6 December with a line that is exactly a verdict is a step, folded into its folder\'s final verdict; a copy makes none', () => {
  const files = { 'reviews/48/reviewer.md': round('PASS', 'All closed'), 'reviews/48/_reviewer-r1-verbatim.md': round('FAIL', 'Three faults'), 'reviews/48/a-form-not-yet-invented.txt.md': round('PASS', 'A new form'), 'reviews/48/_reviewer-r2-verbatim.md': round('PASS', 'All closed'),
    'reviews/48/_notes.md': '# Notes\n\nWe expect Verdict: PASS soon.\n', 'reviews/S-040-pieces/_critic-round1.md': round('FAIL', 'It stands alone'), 'reviews/40/_reviewer-round1.md': round('FAIL', 'From before') };
  const old = (NOW - Date.parse('2026-12-06T05:59:59Z')) / 3_600_000;
  const r = read([{ at: old, adds: ['reviews/40/_reviewer-round1.md'] }, { at: 50, by: 'reviewer', adds: Object.keys(files).filter((p) => !p.startsWith('reviews/40/')) }], files);
  const steps = r.events.filter((e) => e.kind === 'review').map((e) => [e.source.replace(/@.*/, '').slice(8), e.state, e.who, e.rolls_into && e.rolls_into.slice(e.rolls_into.indexOf('reviews/') + 8)]).sort();
  assert.deepEqual(steps, [['48/_reviewer-r1-verbatim.md', 'failed', 'reviewer', '48/reviewer.md'], ['48/a-form-not-yet-invented.txt.md', 'passed', steps[1][2], '48/reviewer.md'], ['48/reviewer.md', 'passed', 'reviewer', null], ['S-040-pieces/_critic-round1.md', 'failed', 'critic', null]]);
});

test('S-036 AC4: a copy: the same words from the verdict line on, under any heading; where nothing follows the verdict, the same file. Two reviews with the same bare verdict are two steps', () => {
  const bare = (top, words, end = '\n') => `# ${top}\n\n${words}\n\nVerdict: PASS\n${end}`;
  const files = { 'reviews/49/reviewer.md': bare('A round', 'The pages are right.'), 'reviews/49/_look-a.md': bare('A look', 'The steps hold.'), 'reviews/49/_look-b.md': bare('A second look', 'The last gap is closed.'),
    'reviews/49/_look-c.md': bare('A look', 'The steps  hold.', '\n\n'), 'reviews/49/_words-a.md': round('FAIL', 'Two gaps').replace('A round', 'The first heading'), 'reviews/49/_words-b.md': round('FAIL', 'Two gaps').replace('A round', 'Another heading') };
  const r = read([{ at: 50, by: 'reviewer', adds: Object.keys(files) }], files);
  assert.deepEqual(r.events.filter((e) => e.kind === 'review').map((e) => e.source.replace(/@.*/, '').slice(11)).sort(), ['_look-a.md', '_look-b.md', '_words-a.md', 'reviewer.md']);
});

test('S-036 AC4: who, by the file\'s name, else its folder\'s, else not recorded', () => {
  assert.deepEqual(['reviews/48/_design-page-round2.md', 'reviews/48/_critic-r1.md', 'reviews/48/x.md'].map((p) => roleNamed(p, R)), ['design-reviewer', 'critic', 'not recorded']);
});

// ---------- AC5 ----------
test('S-036 AC5: a library fact is folded into the memo it names, one that names none, or one main has not, stands alone', () => {
  const memo = 'research/Q-301-memo.md';
  const fact = (m, id = 'x') => `---\nid: ${id}\nform: fact\n${m ? `memo: ${m}\n` : ''}---\n`;
  const files = { [memo]: '# Research question Q-301 — a sample\n\nasked: 2026-12-01\n\n# Memo\nx\n', 'library/facts/F-a-01.md': fact(`${memo} (F-12)`, 'F-a-01'), 'library/P-b-01.md': fact(`"${memo}"`, 'P-b-01'), 'library/facts/F-c-01.md': fact(null, 'F-c-01'), 'library/facts/F-d-01.md': '---\nmemo: research/Q-999-memo.md\n---\n' };
  const r = read([{ at: 50, adds: Object.keys(files) }], files);
  const it = r.events.find((e) => e.kind === 'research').id;
  assert.deepEqual(r.events.filter((e) => e.kind_name === 'A fact is filed in the library').map((e) => [e.title, e.rolls_into]).sort(), [['F-a-01', it], ['F-c-01', null], ['P-b-01', it], ['not recorded', null]]);
});

test('S-036 AC5: each commit of a branch not merged is folded into that branch\'s row; one two branches hold into the nearer one\'s; main\'s own into none', () => {
  const commits = [{ at: 90, id: 1 }, { at: 40, id: 11, off: true, parents: [sha(1)] }, { at: 30, id: 12, off: true, parents: [sha(11)] }, { at: 20, id: 13, off: true, parents: [sha(12)] }];
  const l = line(commits);
  const branch = (name, i) => ({ name, commit: { sha: l[i].sha }, protected: false });
  const r = read(commits, {}, { branches: [branch('build/b', 2), branch('build/a', 3)], branch_commits: { 'build/b': l.slice(1, 3), 'build/a': l.slice(1, 4) } });
  const into = (n) => (r.events.find((e) => e.kind === 'commit' && e.id.endsWith(sha(n))) || {}).rolls_into;
  assert.deepEqual([11, 12, 13].map((n) => (into(n) || '').split('/').slice(-2).join('/')), ['build/b', 'build/b', 'build/a']);
  assert.equal(into(1), null);
});

// ---------- AC8 ----------
test('S-036 AC8: what the records hold that the desk doesn\'t know is named, and no more than its word', () => {
  const files = { [FILE]: `${jsonl(['start', 9], ['end', 8])}${JSON.stringify({ event: 'paused', session: S1, secret: 'x y z' })}\n{broken\n`, 'specs/S-001.md': spec('S-001', 'withdrawn'), 'specs/S-002.md': spec('S-002', 'draft'),
    'reviews/1/x.md': '# x\n\nVerdict: ACCEPTED WITH NOTES and more\n', 'reviews/1/y.md': round('PASS', 'x'), 'reviews/1/z.md': 'Verdict: MAYBE\n' };
  const said = unknownIn(files, (p) => (p === 'reviews/1/z.md' ? Date.parse('2026-12-01T00:00:00Z') : NOW));
  assert.deepEqual(said, ['reviews/1/x.md: a review form the desk doesn\'t know, "ACCEPTED WITH NOTES"', `${FILE}: a session line the desk doesn't know, "paused"`, 'specs/S-001.md: a state the desk doesn\'t know, "withdrawn"']);
});
