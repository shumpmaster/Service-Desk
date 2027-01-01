// S-038: the page's asking for a set's newest steps, turn by turn (lib/newest.js newestTurn), on a made project: what it asks for,
// what it says, and L-0292's guard on main's own line. Also what is drawn of it: a list with the newer steps put in, and which of
// them the whole reading puts right (lib/drawn.js). What is confirmed rightly is tests/desk/S-038/cases.mjs's to show.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { commitTime, github, judged, momentAt, numbersMoved, numbersOf, openRepo, phoneAt, readAt, setAt } from './S-038/history.mjs';
import { madeUp } from './S-038/made-up.mjs';
import { newestTurn, openNewest } from '../../src/lib/newest.js';
import { timelinePull } from '../../src/lib/pulls.js';
import { drawnIn, putRight, withNewer, wordsOf } from '../../src/lib/drawn.js';
import { pullOf } from '../../src/lib/pullof.js';
import { sessionFiles } from '../../src/lib/pagerecords.js';

const dir = mkdtempSync(join(tmpdir(), 's038-newest-')); after(() => rmSync(dir, { recursive: true, force: true }));
const made = madeUp(join(dir, 'made')); const R = openRepo({ repo: 'shumpmaster/Service-Desk', from: made.dir, dir: made.dir, pulls: made.pulls });
const at = momentAt(R, R.line[R.line.length - 1]); const set = setAt(R, at, readAt(R, at), 14); const start = { list: set.list, part: set.part };
let clock = commitTime(R, at.commit) + 2 * 864e5; // past the last day a spec here was frozen: a commit of that day may have frozen one, and waits
/** A commit of one more file on `parents[0]`, dated a minute after the one before. */
function commit(parents, path, text, msg) {
  clock += 60_000; const day = new Date(clock).toISOString(); const git = (a, input) => R.git(a, input).toString('utf8').trim();
  const blob = git(['hash-object', '-w', '--stdin'], text); const rows = git(['ls-tree', '-r', '--full-tree', parents[0]]).split('\n').filter((l) => l.split('\t')[1] !== path); rows.push(`100644 blob ${blob}\t${path}`);
  const tree = mk(rows.map((l) => { const [a, p] = l.split('\t'); return [a, p.split('/')]; })); const who = `Builder <builder@agents.invalid> ${Math.floor(clock / 1000)} +0000`;
  const body = `tree ${tree}\n${parents.map((p) => `parent ${p}\n`).join('')}author ${who}\ncommitter ${who}\n\n${msg}\n`; assert.ok(day); return git(['hash-object', '-w', '-t', 'commit', '--stdin'], body);
}
/** Git's trees for `rows`, [mode type sha, path as parts]. */
function mk(rows) {
  const subs = new Map(); const out = []; for (const [a, [n, ...more]] of rows) if (more.length) { if (!subs.has(n)) subs.set(n, []); subs.get(n).push([a, more]); } else out.push(`${a}\t${n}`);
  for (const [n, l] of subs) out.push(`040000 tree ${mk(l)}\t${n}`); return R.git(['mktree'], `${out.join('\n')}\n`).toString('utf8').trim();
}
/** The page's turns with main at `w`: { asked: the items of each turn, r: the last turn's word, held }. */
function turns(w, over = {}) {
  const held = new Map(); const hub = github(R, w); const asked = []; const tree = [...hub.tree].map(([p, e]) => [p, e.sha]); let answers = []; let r;
  for (let n = 0; n < 12; n += 1) {
    r = newestTurn(held, { repo: R.repo, ...(n ? {} : { start: { ...start, ...over } }), answers, head: w.commit, tree: n ? undefined : tree, pulls: { changed: [], more: false }, sessions: {}, now: w.t, pages: [] });
    if (!r.want) break; asked.push(r.want); answers = r.want.map((it) => [it, hub.answer(it)]);
  }
  return { asked, r, held, hub };
}
const now = (head) => momentAt(R, head, { t: clock + 30_000, branches: at.heads });
const plain = () => commit([at.commit], 'src/new.js', 'new', 'A newer piece of work\n\nAgent-Session: session_01A8');

test('a newer commit: its steps are drawn beside the list\'s own, and none of what it says is lost with an ended worker', () => {
  const w = now(plain()); const { asked, r, held } = turns(w); assert.ok(r.ok, JSON.stringify(r).slice(0, 300)); assert.ok(asked.length >= 1);
  assert.ok(r.ok.length > 1); assert.deepEqual(r.newer.map((x) => x.e.kind), ['commit']); assert.equal(r.from, set.part.from);
  assert.deepEqual(newestTurn(new Map(), { repo: R.repo, answers: [], head: w.commit }), { lost: true }, 'a new worker says it holds no such set');
  assert.deepEqual(newestTurn(held, { repo: R.repo, over: true }), {}); assert.equal(held.size, 0, 'nothing is held once it is over');
});

test('one row of a pull request\'s card is newer and still grey: the untouched rows beside it are checked all the same', () => {
  // the newer review is filed in a commit that also freezes a spec that day: such a commit, and what it filed, stays grey (mayFreeze)
  const day = new Date(clock).toISOString().slice(0, 10); const first = commit([at.commit], 'specs/S-099.md', `# Spec S-099\n\nstatus: frozen   frozen_at: ${day}\n`, 'Freeze it\n\nAgent-Session: session_01A8');
  const w = now(commit([first], 'reviews/24/owner.md', '# The verdict\n\nVerdict: PASS\n', 'The owner\'s verdict\n\nAgent-Session: session_01A8')); const { r } = turns(w); assert.ok(r.ok, JSON.stringify(r).slice(0, 300));
  const full = [...readAt(R, w).drawn.values()].map((x) => x.e); const card = (l) => l.filter((e) => pullOf(e, full) === '24').map((e) => e.id); const newer = card(full).filter((id) => /reviews\/24\/owner\.md$/.test(id)); const ok = new Set(r.ok);
  assert.equal(newer.length, 1, 'the setting: a newer row on the card'); assert.ok(!ok.has(newer[0]) && !r.newer.some((x) => x.e.id === newer[0]), 'the setting: it is still grey');
  const old = card(full).filter((id) => set.part.right.includes(id)); assert.ok(old.length >= 5 && old.some((id) => /pull request\/24$/.test(id)), 'the setting: the card\'s older rows');
  assert.deepEqual(old.filter((id) => !ok.has(id)), [], 'an untouched row waits for a neighbour');
});

test('a session file whose name the job refuses, new since the list, is no record: the check goes on without it, and no step comes of it', () => {
  const id = 'Q-012:a-round:2026-10-08T17:13:52Z'; const path = `sessions/chief-of-staff/${id}.jsonl`; const line = `${JSON.stringify({ event: 'start', session: id, time: new Date(clock).toISOString(), doing: 'New today' })}\n`;
  const w = now(commit([plain()], path, line, 'Session lines\n\nAgent-Session: session_01A8')); assert.ok(github(R, w).tree.has(path), 'the setting: main holds it');
  const of = (steps) => steps.filter((x) => String(x.e.source).includes(id) || x.e.id.includes(id)).map((x) => x.e.id); assert.deepEqual(of([...readAt(R, w).drawn.values()]), [], 'the full reading has none of it');
  const { r } = turns(w); assert.ok(r.ok, `the check waits for its text: ${JSON.stringify(r).slice(0, 200)}`); assert.deepEqual(of(r.newer), []); assert.equal(phoneAt(R, set, w).confirm().steps.has(`shumpmaster/Service-Desk/session start/${id}`), false, 'nor where its text is given');
  const files = {}; const read = sessionFiles({ tree: new Map([[path, {}], ['sessions/chief-of-staff/session_01A8.jsonl', {}]]), records: new Map() }, files); assert.deepEqual(read.unread, ['sessions/chief-of-staff/session_01A8.jsonl'], 'the page waits for it no more than the check does');
});

// ---------- where a phone and the job count otherwise (the Reviewer's audit of 2026-12-31) ----------
const S = '\n\nAgent-Session: session_01A8';
/** What a phone with the list confirms at `w`, and which of it the full reading has otherwise. */
function held(w, { compare404 = null, from = set } = {}) {
  const hub = github(R, w); const full = readAt(R, w).drawn; const m = openNewest({ repo: R.repo, list: from.list, part: from.part, tests: { on: true } }); const changed = w.pulls.filter((p) => (p.updated ?? 0) >= from.w.t).map(timelinePull);
  const ctx = { head: w.commit, tree: hub.tree, pulls: { changed, more: false }, session: () => null }; for (let n = 0; n < 20; n += 1) { const items = m.needs(ctx); if (!items.length) break; for (const it of items) m.take(it, it.k === 'compare' && it.head === compare404 ? { ok: false, status: 404 } : hub.answer(it)); }
  const open = [JSON.stringify(w.pulls.filter((p) => p.state === 'OPEN').map((p) => ({ number: p.number, title: p.title, body: p.body, state: 'open', created_at: p.createdAt, user: { login: 'x' }, head: { ref: p.head, sha: p.headSha || null }, base: { ref: 'main', repo: { default_branch: 'main' } } })))];
  const r = m.confirm(w.t, open); const row = (x) => x && JSON.stringify([wordsOf(x, w.commit), x.said, x.opens]); return { r, full, wrong: [...r.ok].filter((id) => row(full.get(id)) !== row(r.steps.get(id))), m };
}
const branch = (name, sha) => [[...at.heads.filter(([n]) => n !== name), [name, sha]]][0];
const moment = (head, o = {}) => momentAt(R, head, { t: clock + 30_000, branches: at.heads, pulls: at.pulls, ...o });
const spec = (status) => `# Spec S-097\n\nstatus: ${status}\ndesign_id: P-001   milestones: M1\n\nWords.\n`;

test('a line of a session\'s file the desk leaves out comes to the check from the desk without it, and so it does in these trials', () => {
  const id = 'session_01NEWLINE'; const line = (session) => JSON.stringify({ event: 'start', session, time: new Date(clock).toISOString(), doing: 'New today' }); const start_ = `${R.repo}/session start/${id}`;
  const at_ = (text) => judged(R, set, moment(commit([at.commit], `sessions/chief-of-staff/${id}.jsonl`, text, `Session lines${S}`)))().wrong;
  assert.deepEqual(at_(`${line(id)}\n`), []); assert.deepEqual(at_(`${line('session_01OTHER')}\n{"event":\n`), [], `no ${start_}`);
});

test('a branch with a merge inside it has its commits in the order GitHub gives them, by the job and by the phone', () => {
  // two lines of work on one branch, their commits dated in turns: by parents alone one line comes whole before the other
  const x1 = commit([at.commit], 'src/x1.js', '1', `One${S}`); const y1 = commit([at.commit], 'src/y1.js', '1', `Two${S}`); const x2 = commit([x1], 'src/x2.js', '1', `Three${S}`); const y2 = commit([y1], 'src/y2.js', '1', `Four${S}`);
  const tip = commit([x2, y2], 'src/z.js', '1', `Merge branch 'y'${S}`); const w = moment(plain(), { branches: branch('claude/two-lines', tip) }); const { full, wrong, r } = held(w); assert.deepEqual(wrong, []);
  const id = `${R.repo}/branch/claude/two-lines`; assert.ok(r.ok.has(id), 'the setting: its step is confirmed'); assert.deepEqual(full.get(id).e.supported_by.map((u) => u.split('/').pop()).filter((s) => [x1, y1, x2, y2, tip].includes(s)), [x1, y1, x2, y2, tip], 'the job\'s list has them by date, as GitHub');
});

for (const [what, one, two] of [['a draft in place of a frozen one', 'frozen', 'draft'], ['frozen in place of a frozen one', 'frozen', 'frozen']]) test(`a spec added on two branches, the older one merged last: ${what}`, () => {
  const say = (s) => spec(s === 'frozen' ? `frozen   frozen_at: 2026-10-01` : s); const b = commit([at.commit], 'specs/S-097.md', `${say(two)}Two.\n`, `Two adds it${S}`); const a = commit([at.commit], 'specs/S-097.md', `${say(one)}One.\n`, `One adds it${S}`);
  const m1 = commit([at.commit, a], 'specs/S-097.md', `${say(one)}One.\n`, "Merge branch 'one'"); const m2 = commit([m1, b], 'specs/S-097.md', `${say(two)}Two.\n`, "Merge branch 'two'"); const { wrong, r } = held(moment(m2)); assert.ok(r.ok.size > 90, `${r.all}`); assert.deepEqual(wrong, []);
});

test('an experiment added on two branches, the older one merged last', () => {
  const x = (s, t) => `# Experiment registration — EXP-097\n\nstatus: ${s}\n\n${t}\n`; const p = 'experiments/EXP-097.md'; const b = commit([at.commit], p, x('frozen', 'Two'), `Two adds it${S}`); const a = commit([at.commit], p, x('running', 'One'), `One adds it${S}`);
  const m1 = commit([at.commit, a], p, x('running', 'One'), "Merge branch 'one'"); const { wrong, r } = held(moment(commit([m1, b], p, x('frozen', 'Two'), "Merge branch 'two'"))); assert.ok(r.ok.size > 90); assert.deepEqual(wrong, []);
});

test('a pull request open by the list, moved to another branch since: neither it nor its branch is confirmed from the list', () => {
  const tip = commit([at.commit], 'src/open.js', '1', `Open work${S}`); const t = commitTime(R, tip) + 60_000; const branches = branch('claude/open-one', tip);
  const one = { number: 990, title: 'Open work', state: 'OPEN', createdAt: new Date(t - 30_000).toISOString(), mergedAt: null, mergeCommit: null, head: 'claude/open-one', headSha: tip, body: '', closedAt: null, updated: t - 30_000 };
  const w0 = momentAt(R, at.commit, { t, branches, pulls: [one, ...at.pulls] }); const from = setAt(R, w0, readAt(R, w0), 14); clock += 120_000; const head = plain(); const b = `${R.repo}/branch/claude/open-one`;
  const still = held(moment(head, { branches, pulls: w0.pulls }), { from }); assert.deepEqual(still.wrong, []); assert.ok(still.r.ok.has(b), 'the setting: where it is open still, its branch is confirmed'); assert.ok(still.r.ok.size > 90);
  const { wrong, r } = held(moment(head, { branches }), { from }); assert.deepEqual(wrong, []); assert.ok(!r.ok.has(b)); assert.ok(r.ok.size > 90, 'and nothing else waits');
});

test('a new branch GitHub can\'t compare with main stays grey', () => {
  const root = commit([at.commit], 'src/r.js', '1', `x${S}`); const a = R.git(['-c', 'user.name=Builder', '-c', 'user.email=builder@agents.invalid', 'commit-tree', `${root}^{tree}`, '-m', `Apart${S}`]).toString('utf8').trim(); const tip = commit([a], 'src/r2.js', '2', `Apart too${S}`);
  const { wrong, r } = held(moment(plain(), { branches: branch('claude/apart', tip) }), { compare404: tip }); assert.ok(r.ok.size > 90, `${r.all}`); assert.deepEqual(wrong, []); assert.ok(!r.ok.has(`${R.repo}/branch/claude/apart`));
});

test('GitHub cut main\'s own list of files short: nothing is confirmed', () => {
  const w = now(plain()); const sets = new Map(); const tree = [...github(R, w).tree].map(([p, e]) => [p, e.sha]).slice(0, 20);
  assert.deepEqual(newestTurn(sets, { repo: R.repo, start, answers: [], head: w.commit, tree, short: true, pulls: { changed: [], more: false }, sessions: {}, now: w.t, pages: [] }), { all: 'main\'s list of files is too long to read' });
});

test('S-056 AC2: where a row says its pull request\'s number, itself or by a heading, holds nothing: it is checked though a grey, newer neighbour gives it a heading', () => {
  // a review of the open pull request 991, come with another one's merge on a day that may have frozen a spec: it stays grey, and in full it stands beside 991's own row
  clock = commitTime(R, at.commit) + 60_000; const text = '# Review\n\nVerdict: PASS\n'; const c = commit([at.commit], 'reviews/991/reviewer.md', text, `Review it${S}`); const h = commit([at.commit, c], 'reviews/991/reviewer.md', text, 'Merge pull request #992 from shumpmaster/claude/reviews'); const iso = (t) => new Date(t).toISOString();
  const one = (number, title, more) => ({ number, title, state: 'OPEN', mergedAt: null, mergeCommit: null, body: '', words: null, closedAt: null, updated: clock, ...more });
  const w = moment(h, { pulls: [one(992, 'The reviews', { state: 'MERGED', createdAt: iso(clock - 110_000), mergedAt: iso(clock), mergeCommit: h, head: 'claude/reviews', closedAt: clock }), one(991, 'A newer piece', { createdAt: iso(clock - 100_000), head: 'claude/newer' }), ...at.pulls] });
  const r = phoneAt(R, set, w).confirm({}); const full = readAt(R, w).list.built.value; const id = `${R.repo}/pull request/991`; const beside = `${R.repo}/review/reviews/991/reviewer.md`;
  const card = full.events.filter((e) => pullOf(e, full.events) === '991').map((e) => e.id); assert.ok(card.includes(id) && card.includes(beside), 'the setting: two rows of it in full'); assert.ok(!r.ok.has(beside), 'the setting: the other is grey');
  assert.ok(r.ok.has(id)); assert.deepEqual(numbersMoved(set, r, full, w.t), []);
});

test('S-056 AC2: nor does a grey step that may come to part two rows of one pull request, or what is folded into them', () => {
  // the shape of a real day (Service-Desk, 15 November): a pull request opened, then its merge, a heading over the two; the handover's other version is of the time between
  const p = 'docs/handoff/2026-12-01-chief-of-staff-p001-26.md'; const text = (n) => `# Handover, ${n}\n\nWords.\n`; const iso = (t) => new Date(t).toISOString(); clock = commitTime(R, at.commit) + 60_000; const opened = clock;
  const other = commit([at.commit], p, text('one'), `Its first version${S}`); const mine = commit([at.commit], 'src/w.js', '1', `Work${S}`); const merge = commit([at.commit, mine], 'src/w.js', '1', 'Merge pull request #993 from shumpmaster/claude/work'); const merged = clock;
  const own = commit([merge], p, text('two'), `Its second version${S}`); const pulls = [{ number: 993, title: 'Work', state: 'MERGED', createdAt: iso(opened), mergedAt: iso(merged), mergeCommit: merge, head: 'claude/work', body: '', words: null, closedAt: merged, updated: merged }, ...at.pulls];
  const w0 = moment(own, { pulls }); const from = setAt(R, w0, readAt(R, w0), 14); const last = commit([own, other], p, text('one'), 'Merge pull request #994 from shumpmaster/claude/one');
  const w = moment(last, { pulls: [{ number: 994, title: 'One', state: 'MERGED', createdAt: iso(clock - 5000), mergedAt: iso(clock), mergeCommit: last, head: 'claude/one', body: '', words: null, closedAt: clock, updated: clock }, ...pulls] });
  const r = phoneAt(R, from, w).confirm({}); const full = readAt(R, w).list.built.value; const id = `${R.repo}/merge/${merge}`; const folded = `${R.repo}/commit/${mine}`; assert.equal(r.steps.get(folded).e.rolls_into, id);
  assert.ok(r.ok.has(id) && r.ok.has(folded)); assert.deepEqual(numbersMoved(from, r, full, w.t), []);
});

test('S-056 AC2: which pull request a row belongs to is held where it rests on a merge: a spec waits where the list has none', () => {
  // a spec on main by a merge of no pull request; since then GitHub says it is 997's. Nothing the spec's own row says changes with that
  clock = commitTime(R, at.commit) + 2 * 864e5; const iso = (t) => new Date(t).toISOString(); const text = '# Spec S-096\n\nstatus: draft\n\nWords.\n'; const own = commit([at.commit], 'specs/S-096.md', text, `A spec${S}`); const c = commit([at.commit, own], 'specs/S-096.md', text, 'Take the spec in\n\nMerged-By: orchestrator\nAgent-Session: session_01A8'); const T = iso(clock).replace('.000', ''); const list = commit([c], 'src/list.js', '1', `The list's own${S}`); const w0 = moment(list); const from = setAt(R, w0, readAt(R, w0), 14); const next = commit([list], 'src/q.js', '1', `Next${S}`);
  const w = moment(next, { pulls: [{ number: 997, title: 'The spec', state: 'MERGED', createdAt: iso(clock - 200_000), mergedAt: T, mergeCommit: c, head: 'claude/spec', body: '', words: null, closedAt: clock, updated: clock }, ...at.pulls] });
  const phone = phoneAt(R, from, w); const full = readAt(R, w).list.built.value; const { events } = from.list.built.value; const e = full.events.find((x) => x.source === `specs/S-096.md@${c}`);
  assert.equal(pullOf(e, full.events), '997', 'the setting: in full it is 997\'s'); assert.equal(pullOf(events.find((x) => x.id === e.id), events), null, 'the setting: the list has it with none');
  const r = phone.confirm({}); assert.ok(!r.ok.has(e.id)); assert.deepEqual(numbersMoved(from, r, full, w.t), []); assert.ok(r.ok.size > 90, 'and the rest is confirmed');
  const without = phone.confirm({ skip: new Set(['pull']) }); assert.ok(without.ok.has(e.id), 'the setting: without the rule it is checked'); assert.ok(numbersMoved(from, without, full, w.t).includes(`${e.id}: its number, "" on the way`));
});

test('a session\'s start waits where its commits come to stand in another part', () => {
  const line = JSON.stringify({ event: 'start', session: 'session_01B7', time: new Date(clock).toISOString(), doing: 'A piece', project: ['P-001'] });
  const done = commit([commit([at.commit], 'sessions/chief-of-staff/session_01B7.jsonl', `${line}\n`, `Session lines${S}`)], 'src/p.js', '1', 'A piece\n\nAgent-Session: session_01B7\nSpec: S-097'); const w0 = moment(done); const from = setAt(R, w0, readAt(R, w0), 14);
  const w = moment(commit([done], 'specs/S-097.md', spec('draft'), `Its spec${S}`)); const phone = phoneAt(R, from, w); const full = readAt(R, w).list.built.value; const id = `${R.repo}/session start/session_01B7`; const without = phone.confirm({ skip: new Set(['part']) }); const r = phone.confirm({});
  assert.ok(numbersMoved(from, without, full, w.t).some((x) => x.startsWith(`${id}: the part it stands in`)), 'the setting: without the rule it moves'); assert.deepEqual(numbersMoved(from, r, full, w.t), []); assert.ok(!r.ok.has(id));
});

test('a spec waits where the merge that brought it is grey: which pull request it belongs to rests on that merge', () => {
  // the merge names an old spec the phone lacks, and its pull request says nothing itself: so its own step waits (events.js, a merge's milestone)
  clock = commitTime(R, at.commit) + 2 * 864e5; const tip = commit([at.commit], 'specs/S-096.md', '# Spec S-096\n\nstatus: draft\n\nWords.\n', `A spec${S}`); const text = R.git(['show', `${tip}:specs/S-096.md`]).toString('utf8');
  const merge = commit([at.commit, tip], 'specs/S-096.md', text, 'Merge pull request #998 from shumpmaster/claude/spec\n\nSpec: S-002'); const day = new Date(clock).toISOString();
  const base = momentAt(R, merge, { t: clock + 30_000, branches: at.heads }); const w = { ...base, pulls: [{ number: 998, title: 'The spec', state: 'MERGED', createdAt: new Date(clock - 12e4).toISOString(), mergedAt: day, mergeCommit: merge, head: 'claude/spec', headSha: tip, words: '', body: '', closedAt: clock, updated: clock }, ...base.pulls] };
  const phone = phoneAt(R, set, w); const full = readAt(R, w).list.built.value; const id = full.events.find((e) => /S-096/.test(e.id) && e.kind !== 'commit' && pullOf(e, full.events) === '998').id;
  const without = phone.confirm({ skip: new Set(['pull']) }); assert.ok(!without.ok.has(`${R.repo}/merge/${merge}`), 'the setting: the merge is grey'); assert.ok(without.ok.has(id)); assert.ok(numbersMoved(set, without, full, w.t).some((x) => x.startsWith(id)), 'the setting: without the rule it goes wrong');
  const r = phone.confirm({}); assert.ok(!r.ok.has(id)); assert.deepEqual(numbersMoved(set, r, full, w.t), []);
});

/**
 * A session with one piece of work before the new records and one within them, handed over; since the list, the first piece's spec moved from M1
 * to M2. So the handover stands in no part now, as its session's commits share none, and the list has it under the first milestone still.
 * `touch`: what its commits change is a record of the plan's own work; `project`: its start line names its piece of work, or its commits place it;
 * `filed`: its start line's file came before the first piece ('early') or with the end line; `third`: one more commit, a record of nothing;
 * `apart`: the second and a third piece stand in two milestones as it is; `moves`: the spec that moves, the third piece's from M2 to M1.
 */
let nth = 0;
function long({ touch = false, project = ['P-001'], filed = 'end', third = false, apart = false, moves = 'S-094' }) {
  nth += 1; const sid = `session_01C${nth}`; const X = `\n\nAgent-Session: ${sid}`; const at_ = (n) => (touch ? `decisions/P-001/piece-${nth}-${n}.md` : `src/piece-${nth}-${n}.js`); clock = commitTime(R, at.commit) + 2 * 864e5;
  const of = (id, m) => `# Spec ${id}\n\nstatus: draft\ndesign_id: P-001   milestones: ${m}\n\nWords ${nth}.\n`; let head = at.commit; const put = (path, text, msg) => (head = commit([head], path, text, msg));
  put('specs/S-094.md', of('S-094', 'M1'), `Its spec${S}`); const line = (event, more = {}) => `${JSON.stringify({ event, session: sid, time: new Date(clock).toISOString(), ...more })}\n`; const file = `sessions/chief-of-staff/${sid}.jsonl`;
  const first = line('start', { doing: 'Two pieces', ...(project ? { project } : {}) }); if (filed === 'early') put(file, first, `Session lines${S}`); const early = put(at_(1), 'One.\n', `The first piece${X}\nSpec: S-094`);
  clock += 24 * 864e5; for (let i = 0; i < 12; i += 1) put('src/g.js', `${nth} ${i}`, `Other work ${i}${S}`); put('specs/S-095.md', of('S-095', 'M1'), `Another${S}`); put('specs/S-097.md', of('S-097', 'M2'), `A third${S}`);
  put(at_(2), 'Two.\n', `The second piece${X}\nSpec: S-095`); if (apart) put(at_(3), 'Three.\n', `The third piece${X}\nSpec: S-097`); if (third) put(`src/more-${nth}.js`, 'x', `Some more${X}`);
  put(`docs/handoff/2026-12-26-chief-of-staff-p001-${30 + nth}.md`, `# Handover, the pieces\n\nWritten by the Chief of Staff (${sid})\n`, `Hand over${X}`); put(file, first + line('end'), `Session lines${S}`);
  const w0 = moment(head); const from = setAt(R, w0, readAt(R, w0), 14); const w = moment(put(`specs/${moves}.md`, of(moves, moves === 'S-097' ? 'M1' : 'M2'), `Move it${S}`)); const full = readAt(R, w).list.built.value;
  const e = full.events.find((x) => x.kind === 'handover' && x.source.includes(`p001-${30 + nth}.md`)); const start = full.events.find((x) => x.kind === 'session start' && x.session.id === sid); assert.ok(e && start, 'the setting: a handover and its session\'s start'); assert.equal(start.reconstructed, !project, 'the setting: how its session is placed');
  return { from, w, full, id: e.id, early: `${R.repo}/commit/${early}`, phone: phoneAt(R, from, w), bad: (r) => numbersMoved(from, r, full, w.t) };
}
const PART = { skip: new Set(['part']) };
for (const [name, o] of [['', {}], [', its start placed by its commits', { touch: true, project: null, filed: 'early' }], [', its start placed by its commits and filed late', { touch: true, project: null }], [', its start placed by its commits, and another commit that places nothing', { touch: true, project: null, filed: 'early', third: true }]]) {
  test(`a handover waits where its session has a commit older than the new records${name}: the list alone has it, and where it stands may have changed`, () => {
    const c = long(o); const without = c.phone.confirm(PART); const r = c.phone.confirm({}); assert.ok(!r.steps.has(c.early), 'the setting: the phone lacks the first piece');
    assert.ok(without.ok.has(c.id)); assert.ok(c.bad(without).includes(`${c.id}: the part it stands in, "Design / M1" on the way`), 'the setting: without the rule it goes wrong'); assert.ok(!r.ok.has(c.id)); assert.deepEqual(c.bad(r), []);
    if (o.project === null) return;
    // with the head of the list alone, nothing says that the session has an older commit at all
    const small = phoneAt(R, c.from, c.w, { head: 0.01 }); const there = new Set(small.list.built.value.events.map((x) => x.id)); assert.ok(there.has(c.id) && !there.has(c.early), 'the setting: the head has the handover and not that commit');
    assert.ok(small.confirm(PART).ok.has(c.id)); assert.ok(!small.confirm({}).ok.has(c.id));
  });
}
test('a handover whose checked commits share no part already is checked, whatever the older ones do: one more can\'t make them share one', () => {
  const c = long({ apart: true }); const r = c.phone.confirm({}); assert.ok(!r.steps.has(c.early), 'the setting: the phone lacks the first piece'); assert.ok(r.ok.has(c.id)); assert.equal(numbersOf(c.full).part.get(c.id), ''); assert.deepEqual(c.bad(r), []);
});

test('the trials see another number, one that comes or goes, and a step confirmed without the one it is folded into; not where a number stands', () => {
  const r = phoneAt(R, set, at).confirm({}); const v = set.list.built.value; const told = (value, ok = r.ok) => numbersMoved(set, { ...r, ok }, value, at.t); assert.deepEqual(told(v), []);
  const none = numbersOf(v).on; const row = v.events.find((e) => none.get(e.id) === '' && e.kind !== 'session start' && e.kind !== 'handover' && r.ok.has(e.id)); const linked = (n) => ({ ...v, events: v.events.map((e) => (e === row ? { ...e, links: [`https://github.com/${R.repo}/pull/${n}`] } : e)) });
  const says = (list, value) => numbersMoved({ ...set, list: { ...set.list, built: { value: list } } }, r, value, at.t).filter((x) => x.startsWith(`${row.id}: its number`));
  assert.deepEqual(says(v, linked(998)), [`${row.id}: its number, "" on the way`]); assert.deepEqual(says(linked(998), v), [`${row.id}: its number, "#998" on the way`]); assert.deepEqual(says(linked(997), linked(998)), [`${row.id}: its number, "#997" on the way`]); assert.deepEqual(says(linked(998), linked(998)), []);
  const card = v.events.filter((e) => none.get(e.id) === '#24'); assert.ok(card.length > 1, 'the setting: a card'); const alone = { ...v, events: v.events.filter((e) => e === card[0] || !card.includes(e)) }; assert.deepEqual(told(alone).filter((x) => /number/.test(x)), [], 'its last row says it itself now');
  const child = [...r.ok].find((id) => r.steps.get(id).e.rolls_into); const host = r.steps.get(child).e.rolls_into; assert.ok(told(v, new Set([...r.ok].filter((id) => id !== host))).includes(`${child}: confirmed without the step it is folded into`));
});

test('nothing newer: every step named stands, and none is new', () => {
  const { r } = turns(at); assert.deepEqual(r.newer, []); assert.ok(r.ok.length > 0 && r.ok.every((id) => set.part.right.includes(id)));
});

test('L-0292: main\'s own line no longer leads to the list\'s commit: all stays grey, its cause is told, and nothing more is asked for', () => {
  // a branch from before the list that took main in, and that main was then moved to: GitHub still says it is ahead
  const before = R.g('rev-parse', `${at.commit}^`).trim(); const side = commit([before], 'src/side.js', 'side', 'Work on a side branch\n\nAgent-Session: session_01A8'); const head = commit([side, at.commit], 'src/side.js', 'side', "Merge branch 'main' into claude/side");
  const { asked, r } = turns(now(head)); assert.deepEqual(r, { all: 'main\'s own line no longer leads to the list\'s commit' });
  const straight = turns(now(commit([at.commit, commit([before], 'src/side.js', 'side', 'Work on a side branch\n\nAgent-Session: session_01A8')], 'src/side.js', 'side', 'Merge pull request #26 from o/claude/side\n\nSide work')));
  assert.ok(straight.r.ok, 'the same work merged the ordinary way greys nothing');
  const kinds = (l) => l.flat().map((it) => it.k); assert.deepEqual(kinds(asked), kinds(straight.asked.slice(0, asked.length)), 'what was asked for up to then is the ordinary turn\'s'); assert.ok(asked.length <= straight.asked.length && !kinds(asked).some((k) => ['blob', 'history', 'fileAt'].includes(k)), JSON.stringify(kinds(asked)));
});

test('a line the phone can\'t follow back to the list\'s commit is one main moved from', () => {
  const head = plain(); const w = now(head); const held = new Map(); const hub = github(R, w); let answers = []; let r;
  for (let n = 0; n < 6; n += 1) { r = newestTurn(held, { repo: R.repo, ...(n ? {} : { start }), answers, head, tree: n ? undefined : [...hub.tree].map(([p, e]) => [p, e.sha]), pulls: { changed: [], more: false }, sessions: {}, now: w.t, pages: [] }); if (!r.want) break; answers = r.want.map((it) => [it, it.k === 'compare' ? { ...hub.answer(it), commits: [] } : hub.answer(it)]); }
  assert.equal(r.all, 'main\'s own line no longer leads to the list\'s commit');
});

test('the causes that keep all grey are told: the job\'s failed proof, another reader\'s notes, a list of files cut short, what can\'t be read', () => {
  const w = now(plain()); assert.match(turns(w, { part: { ...set.part, unproved: 'rx' } }).r.all, /the job's own proof of this list failed, on rx/);
  assert.match(turns(w, { part: { ...set.part, reader: 'another' } }).r.all, /another version/);
  const say = (change) => { const held = new Map(); const hub = github(R, w); let answers = []; let r; for (let n = 0; n < 12; n += 1) { r = newestTurn(held, { repo: R.repo, ...(n ? {} : { start }), answers, head: w.commit, tree: n ? undefined : [...hub.tree].map(([p, e]) => [p, e.sha]), pulls: { changed: [], more: false }, sessions: {}, now: w.t, pages: [] }); if (!r.want) break; answers = r.want.map((it) => [it, change(it, hub.answer(it))]); } return r; };
  assert.match(say((it, a) => (it.k === 'tree' ? { ...a, truncated: true } : a)).all, /too long/);
  assert.match(say((it, a) => (it.k === 'compare' ? { ...a, status: 'diverged' } : a)).all, /no longer holds its commit/);
  assert.match(say((it, a) => (it.k === 'compare' ? { ok: false, status: 502 } : a)).all, /can't be read/, 'after three tries');
});

test('a list with its newer steps put in: each after what stands in its part, and the list itself as it was', () => {
  const w = now(plain()); const { r } = turns(w); const value = set.list.built.value; const was = JSON.stringify(value); const v = withNewer(value, r.newer);
  assert.equal(JSON.stringify(value), was); assert.equal(v.events.length, value.events.length + r.newer.length); assert.deepEqual(v.events.slice(0, value.events.length), value.events);
  const numbers = v.events.map((e) => e.number).filter((n) => n != null); assert.equal(new Set(numbers).size, numbers.length, 'no number is given twice'); assert.equal(withNewer(value, []), value);
});

test('what the whole reading has otherwise, or lacks, is put right; its number, and the commit main stood at, are no difference', () => {
  const value = set.list.built.value; const all = drawnIn(value); const ids = set.part.right.filter((id) => all.has(id)).slice(0, 3); assert.equal(ids.length, 3); const ok = new Set(ids);
  const other = (f) => { const v = structuredClone(value); f(v); return v; }; const ev = (v, id) => v.events.find((e) => e.id === id); const say = (v) => putRight(ok, value, v, [at.commit], at.commit);
  assert.deepEqual(say(value), []);
  assert.deepEqual(say(other((v) => { ev(v, ids[0]).title = 'Otherwise'; })), [ids[0]]);
  assert.deepEqual(say(other((v) => { v.events = v.events.filter((e) => e.id !== ids[1]); })), [ids[1]]);
  assert.deepEqual(say(other((v) => { const e = ev(v, ids[2]); if (e.number != null) e.number = `${e.number}9`; })), []);
});

test('a handover whose checked commits shared no part waits again where one of them moves to the other\'s', () => {
  const c = long({ apart: true, moves: 'S-097' }); const r = c.phone.confirm({}); assert.ok(!r.steps.has(c.early), 'the setting: the phone lacks the first piece'); assert.match(numbersOf(c.full).part.get(c.id), /M1/, 'the setting: all three stand in one part now'); assert.equal(numbersOf(c.from.list.built.value).part.get(c.id), '', 'the setting: in none by the list');
  assert.ok(!r.ok.has(c.id)); assert.deepEqual(c.bad(r), []);
});

test('the trials\' phone reads no session file where the project\'s operating model has none, as the desk doesn\'t: the check waits, and nothing is confirmed', () => {
  const line = `${JSON.stringify({ event: 'start', session: 'session_01NONE', time: new Date(clock).toISOString(), doing: 'New today' })}\n`; const w = moment(commit([at.commit], 'sessions/chief-of-staff/session_01NONE.jsonl', line, `Session lines${S}`));
  assert.ok(phoneAt(R, set, w).confirm({}).ok.size > 0, 'the setting: a project that has them'); const r = phoneAt({ ...R, project: { ...R.project, model: 'v2.5' } }, set, w).confirm({}); assert.equal(r.ok.size, 0); assert.match(r.all, /waits/);
});
